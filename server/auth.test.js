import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'
import { once } from 'node:events'
import { fileURLToPath } from 'node:url'
import { openDatabase, resolveDatabasePath } from './database.js'
import { createApp } from './index.js'

async function createTestServer(filename = ':memory:') {
  const db = openDatabase(filename)
  const staticRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'solarsmart-auth-'))
  fs.writeFileSync(path.join(staticRoot, 'index.html'), '<!doctype html><title>SolarSmart</title>')
  const app = createApp({
    db,
    sessionSecret: 'test-secret-with-more-than-thirty-two-bytes',
    isProduction: false,
    staticRoot,
  })
  const server = app.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const address = server.address()
  const origin = `http://127.0.0.1:${address.port}`
  let closed = false

  return {
    origin,
    app,
    async close() {
      if (closed) return
      closed = true
      await new Promise((resolve, reject) => {
        server.close((error) => error ? reject(error) : resolve())
      })
      db.close()
      fs.rmSync(staticRoot, { recursive: true, force: true })
    },
  }
}

test('relative database paths resolve from the project, not the launch directory', () => {
  const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
  assert.equal(resolveDatabasePath('./data/solarsmart.sqlite'), path.join(projectRoot, 'data', 'solarsmart.sqlite'))
})

function registerDetails(overrides = {}) {
  return {
    fullName: 'Solar Tester',
    email: 'solar.tester@example.test',
    username: 'solar_tester',
    password: 'a-secure-sample-passphrase',
    termsAccepted: true,
    ...overrides,
  }
}

async function postJson(origin, endpoint, body, cookie) {
  return fetch(`${origin}/api/auth/${endpoint}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Origin: origin,
      ...(cookie ? { Cookie: cookie } : {}),
    },
    body: JSON.stringify(body),
  })
}

function getSessionCookie(response) {
  const header = response.headers.get('set-cookie')
  assert.ok(header, 'expected a session cookie')
  assert.match(header, /HttpOnly/i)
  assert.match(header, /SameSite=Lax/i)
  return header.split(';', 1)[0]
}

test('registration validates input, prevents duplicates, and never stores a plaintext password', async (t) => {
  const server = await createTestServer()
  t.after(() => server.close())

  const empty = await postJson(server.origin, 'register', {})
  assert.equal(empty.status, 400)

  const response = await postJson(server.origin, 'register', registerDetails())
  assert.equal(response.status, 201)
  const { user } = await response.json()
  assert.equal(user.email, 'solar.tester@example.test')
  assert.equal('password' in user, false)
  getSessionCookie(response)

  const duplicate = await postJson(
    server.origin,
    'register',
    registerDetails({ email: 'SOLAR.TESTER@example.test' }),
  )
  assert.equal(duplicate.status, 409)

  const storedPassword = serverDbPassword(server)
  assert.match(storedPassword, /^scrypt\$/)
  assert.notEqual(storedPassword, registerDetails().password)
})

test('registration persists a hashed account and login restores a session from the same SQLite file', async (t) => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'solarsmart-auth-persistence-'))
  const filename = path.join(directory, 'auth.sqlite')
  let registrationServer
  let loginServer
  try {
    registrationServer = await createTestServer(filename)
    const registration = await postJson(registrationServer.origin, 'register', registerDetails({
      email: 'persistent.tester@example.test',
      username: 'persistent_tester',
    }))
    assert.equal(registration.status, 201)
    const { user } = await registration.json()
    const stored = registrationServer.app.locals.database
      .prepare('SELECT email, password_hash FROM users WHERE id = ?').get(user.id)
    assert.equal(stored.email, 'persistent.tester@example.test')
    assert.match(stored.password_hash, /^scrypt\$/)
    assert.notEqual(stored.password_hash, registerDetails().password)
    await registrationServer.close()

    loginServer = await createTestServer(filename)
    const incorrect = await postJson(loginServer.origin, 'login', {
      identifier: 'persistent.tester@example.test',
      password: 'incorrect-password',
    })
    assert.equal(incorrect.status, 401)

    const login = await postJson(loginServer.origin, 'login', {
      identifier: 'PERSISTENT.TESTER@example.test',
      password: registerDetails().password,
    })
    assert.equal(login.status, 200)
    const cookie = getSessionCookie(login)
    const session = await fetch(`${loginServer.origin}/api/auth/session`, {
      headers: { Cookie: cookie },
    })
    assert.equal((await session.json()).user.id, user.id)
    const dashboard = await fetch(`${loginServer.origin}/dashboard`, {
      headers: { Cookie: cookie, Accept: 'text/html' },
      redirect: 'manual',
    })
    assert.equal(dashboard.status, 200)
  } finally {
    if (loginServer) await loginServer.close()
    if (registrationServer) await registrationServer.close()
    fs.rmSync(directory, { recursive: true, force: true })
  }
})

function serverDbPassword(server) {
  return server.app.locals.database
    .prepare('SELECT password_hash FROM users WHERE username = ?')
    .get('solar_tester').password_hash
}

test('login, protected direct access, session refresh, and logout work', async (t) => {
  const server = await createTestServer()
  t.after(() => server.close())

  const registration = await postJson(server.origin, 'register', registerDetails())
  assert.equal(registration.status, 201)
  let cookie = getSessionCookie(registration)

  const logout = await postJson(server.origin, 'logout', {}, cookie)
  assert.equal(logout.status, 204)

  const incorrectLogin = await postJson(server.origin, 'login', {
    identifier: 'solar_tester',
    password: 'incorrect-password',
  })
  assert.equal(incorrectLogin.status, 401)

  const login = await postJson(server.origin, 'login', {
    identifier: 'solar_tester',
    password: registerDetails().password,
    rememberMe: true,
  })
  assert.equal(login.status, 200)
  cookie = getSessionCookie(login)
  const expires = new Date(login.headers.get('set-cookie').match(/Expires=([^;]+)/i)[1]).getTime()
  assert.ok(expires > Date.now() + 13 * 24 * 60 * 60 * 1000)

  const session = await fetch(`${server.origin}/api/auth/session`, {
    headers: { Cookie: cookie },
  })
  assert.equal(session.status, 200)
  assert.equal((await session.json()).user.username, 'solar_tester')

  const protectedPage = await fetch(`${server.origin}/dashboard`, {
    headers: { Cookie: cookie, Accept: 'text/html' },
    redirect: 'manual',
  })
  assert.equal(protectedPage.status, 200)
  assert.match(await protectedPage.text(), /SolarSmart/)

  const signedOut = await postJson(server.origin, 'logout', {}, cookie)
  assert.equal(signedOut.status, 204)
  const blockedPage = await fetch(`${server.origin}/dashboard`, {
    headers: { Accept: 'text/html' },
    redirect: 'manual',
  })
  assert.equal(blockedPage.status, 302)
  assert.match(blockedPage.headers.get('location'), /^\/login\?redirect=/)
  const blockedProfile = await fetch(`${server.origin}/profile`, {
    headers: { Accept: 'text/html' },
    redirect: 'manual',
  })
  assert.equal(blockedProfile.status, 302)
  assert.match(blockedProfile.headers.get('location'), /^\/login\?redirect=/)
})

test('state-changing auth requests reject cross-origin requests', async (t) => {
  const server = await createTestServer()
  t.after(() => server.close())

  const response = await fetch(`${server.origin}/api/auth/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Origin: 'https://attacker.example',
    },
    body: JSON.stringify(registerDetails()),
  })
  assert.equal(response.status, 403)
})

test('production sessions require a sufficiently long configured secret', () => {
  const db = openDatabase(':memory:')
  assert.throws(
    () => createApp({ db, sessionSecret: 'short', isProduction: true }),
    /SESSION_SECRET/,
  )
  db.close()
})

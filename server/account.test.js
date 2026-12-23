import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'
import { once } from 'node:events'
import Database from 'better-sqlite3'
import { openDatabase } from './database.js'
import { createApp } from './index.js'

async function createTestServer() {
  const db = openDatabase(':memory:')
  const app = createApp({
    db,
    sessionSecret: 'account-test-secret-with-more-than-thirty-two-bytes',
    isProduction: false,
  })
  const server = app.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const address = server.address()
  const origin = `http://127.0.0.1:${address.port}`

  return {
    origin,
    app,
    async close() {
      await new Promise((resolve, reject) => {
        server.close((error) => error ? reject(error) : resolve())
      })
      db.close()
    },
  }
}

function details(overrides = {}) {
  return {
    fullName: 'Profile Tester',
    email: 'profile.tester@example.test',
    username: 'profile_tester',
    password: 'a-secure-profile-password',
    termsAccepted: true,
    ...overrides,
  }
}

async function postJson(origin, endpoint, body, cookie, method = 'POST') {
  return fetch(`${origin}${endpoint}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      Origin: origin,
      ...(cookie ? { Cookie: cookie } : {}),
    },
    body: JSON.stringify(body),
  })
}

function cookieFrom(response) {
  const header = response.headers.get('set-cookie')
  assert.ok(header, 'expected a session cookie')
  return header.split(';', 1)[0]
}

async function register(server, accountDetails = details()) {
  const response = await postJson(server.origin, '/api/auth/register', accountDetails)
  assert.equal(response.status, 201)
  return { cookie: cookieFrom(response), user: (await response.json()).user }
}

test('database migration adds calculation idempotency without losing existing rows', () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'solarsmart-account-migration-'))
  const filename = path.join(directory, 'legacy.sqlite')
  const legacy = new Database(filename)
  legacy.exec(`
    CREATE TABLE users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      username TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE sessions (sid TEXT PRIMARY KEY, sess TEXT NOT NULL, expires INTEGER NOT NULL, user_id INTEGER);
    CREATE TABLE user_calculations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id),
      calculation_type TEXT NOT NULL,
      data TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    INSERT INTO users (full_name, email, username, password_hash) VALUES ('Migration Tester', 'migration@example.test', 'migration_user', 'hash');
    INSERT INTO user_calculations (user_id, calculation_type, data) VALUES (1, 'solar', '{"monthlyGeneration":42}');
  `)
  legacy.close()

  const migrated = openDatabase(filename)
  try {
    const columns = migrated.pragma('table_info(user_calculations)').map((column) => column.name)
    assert.ok(columns.includes('request_key'))
    assert.equal(migrated.prepare('SELECT COUNT(*) AS count FROM user_calculations').get().count, 1)
    assert.equal(migrated.prepare('SELECT full_name FROM users WHERE id = 1').get().full_name, 'Migration Tester')
  } finally {
    migrated.close()
    fs.rmSync(directory, { recursive: true, force: true })
  }
})

test('profile endpoint returns only the authenticated user and profile edits enforce unique usernames', async (t) => {
  const server = await createTestServer()
  t.after(() => server.close())

  const unauthorized = await fetch(`${server.origin}/api/account/profile`)
  assert.equal(unauthorized.status, 401)

  const first = await register(server)
  const second = await register(server, details({
    fullName: 'Another Member',
    email: 'another.member@example.test',
    username: 'another_member',
  }))

  const profileResponse = await fetch(`${server.origin}/api/account/profile`, {
    headers: { Cookie: first.cookie },
  })
  assert.equal(profileResponse.status, 200)
  const profile = (await profileResponse.json()).user
  assert.equal(profile.fullName, 'Profile Tester')
  assert.equal(profile.username, 'profile_tester')
  assert.equal(profile.email, 'profile.tester@example.test')
  assert.ok(profile.createdAt)
  assert.equal('password_hash' in profile, false)

  const update = await postJson(server.origin, '/api/account/profile', {
    fullName: 'Updated Profile',
    username: 'updated_profile',
  }, first.cookie, 'PATCH')
  assert.equal(update.status, 200)
  assert.equal((await update.json()).user.fullName, 'Updated Profile')

  const duplicate = await postJson(server.origin, '/api/account/profile', {
    fullName: 'Updated Profile',
    username: 'another_member',
  }, first.cookie, 'PATCH')
  assert.equal(duplicate.status, 409)

  const otherProfile = await fetch(`${server.origin}/api/account/profile?userId=${first.user.id}`, {
    headers: { Cookie: second.cookie },
  })
  assert.equal((await otherProfile.json()).user.id, second.user.id)
})

test('password changes verify the current password and replace the stored password hash', async (t) => {
  const server = await createTestServer()
  t.after(() => server.close())
  const account = await register(server)

  const wrongCurrent = await postJson(server.origin, '/api/account/password', {
    currentPassword: 'incorrect-current-password',
    newPassword: 'a-different-secure-password',
  }, account.cookie)
  assert.equal(wrongCurrent.status, 400)
  assert.match((await wrongCurrent.json()).error, /current password is incorrect/i)

  const changed = await postJson(server.origin, '/api/account/password', {
    currentPassword: details().password,
    newPassword: 'a-different-secure-password',
  }, account.cookie)
  assert.equal(changed.status, 200)
  assert.match(server.app.locals.database
    .prepare('SELECT password_hash FROM users WHERE id = ?').get(account.user.id).password_hash, /^scrypt\$/)

  const oldLogin = await postJson(server.origin, '/api/auth/login', {
    identifier: details().username,
    password: details().password,
  })
  assert.equal(oldLogin.status, 401)

  const newLogin = await postJson(server.origin, '/api/auth/login', {
    identifier: details().username,
    password: 'a-different-secure-password',
  })
  assert.equal(newLogin.status, 200)
})

test('calculation records are validated, persisted, and private to their owner', async (t) => {
  const server = await createTestServer()
  t.after(() => server.close())
  const first = await register(server)
  const second = await register(server, details({
    fullName: 'Second Member',
    email: 'second.member@example.test',
    username: 'second_member',
  }))

  const invalid = await postJson(server.origin, '/api/account/calculations', {
    type: 'electricity',
    data: { monthlyConsumptionKwh: -5 },
  }, first.cookie)
  assert.equal(invalid.status, 400)

  const saved = await postJson(server.origin, '/api/account/calculations', {
    type: 'electricity',
    requestId: '00000000-0000-4000-8000-000000000001',
    data: {
      dailyConsumptionKwh: 2,
      monthlyConsumptionKwh: 60,
      tariffPerKwh: 8,
      monthlyBill: 480,
      appliances: [{
        name: 'Ceiling fan',
        wattage: 100,
        quantity: 2,
        hoursPerDay: 10,
        daysPerMonth: 30,
        monthlyKwh: 60,
      }],
    },
  }, first.cookie)
  assert.equal(saved.status, 201)
  const savedResult = await saved.json()
  assert.equal(savedResult.calculation.type, 'electricity')

  const repeatedSave = await postJson(server.origin, '/api/account/calculations', {
    type: 'electricity',
    requestId: '00000000-0000-4000-8000-000000000001',
    data: savedResult.calculation.data,
  }, first.cookie)
  assert.equal(repeatedSave.status, 200)
  assert.equal((await repeatedSave.json()).duplicate, true)

  const filteredHistory = await fetch(`${server.origin}/api/account/calculations?type=electricity&search=ceiling%20fan`, {
    headers: { Cookie: first.cookie },
  })
  const filtered = await filteredHistory.json()
  assert.equal(filtered.total, 1)
  assert.equal(filtered.records[0].id, savedResult.calculation.id)
  assert.equal(filtered.analytics.totals.electricity, 1)
  assert.equal(filtered.analytics.monthlyTrends.length, 1)

  const solarSaved = await postJson(server.origin, '/api/account/calculations', {
    type: 'solar',
    requestId: '00000000-0000-4000-8000-000000000002',
    data: {
      systemSizeKw: 3.2,
      monthlyGeneration: 400,
      annualGeneration: 4800,
      installationCost: 200000,
      monthlySavings: 3000,
      annualSavings: 36000,
      monthlyConsumption: 500,
      monthlyBill: 4000,
      tariff: 8,
      roofArea: 500,
      roofType: 'Flat',
      city: 'Bengaluru',
      systemType: 'on-grid',
    },
  }, first.cookie)
  assert.equal(solarSaved.status, 201)
  assert.equal((await solarSaved.json()).calculation.data.monthlyConsumption, 500)

  const firstHistory = await fetch(`${server.origin}/api/account/activity`, {
    headers: { Cookie: first.cookie },
  })
  assert.equal((await firstHistory.json()).calculations.length, 2)

  const secondHistory = await fetch(`${server.origin}/api/account/activity`, {
    headers: { Cookie: second.cookie },
  })
  assert.deepEqual((await secondHistory.json()).calculations, [])
  const secondHistoryPage = await fetch(`${server.origin}/api/account/calculations?userId=${first.user.id}`, {
    headers: { Cookie: second.cookie },
  })
  assert.equal((await secondHistoryPage.json()).total, 0)

  const otherDelete = await postJson(
    server.origin,
    `/api/account/calculations/${savedResult.calculation.id}`,
    {},
    second.cookie,
    'DELETE',
  )
  assert.equal(otherDelete.status, 404)

  const deleted = await postJson(
    server.origin,
    `/api/account/calculations/${savedResult.calculation.id}`,
    {},
    first.cookie,
    'DELETE',
  )
  assert.equal(deleted.status, 204)
  const refreshedHistory = await fetch(`${server.origin}/api/account/calculations?type=electricity`, {
    headers: { Cookie: first.cookie },
  })
  assert.equal((await refreshedHistory.json()).total, 0)

  const logout = await postJson(server.origin, '/api/auth/logout', {}, first.cookie)
  assert.equal(logout.status, 204)
  const blocked = await fetch(`${server.origin}/api/account/activity`, {
    headers: { Cookie: first.cookie },
  })
  assert.equal(blocked.status, 401)
})

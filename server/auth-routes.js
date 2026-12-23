import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import express from 'express'
import { rateLimit } from 'express-rate-limit'

const scrypt = promisify(scryptCallback)
const KEY_LENGTH = 64
const SCRYPT_OPTIONS = { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 }
const REMEMBER_ME_AGE = 14 * 24 * 60 * 60 * 1000
const DUMMY_SALT = randomBytes(16)
const DUMMY_HASH = randomBytes(KEY_LENGTH)
export const SESSION_COOKIE_NAME = 'solarsmart.sid'

function asyncHandler(handler) {
  return (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next)
}

function rateLimitResponse(message, limit) {
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    limit,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: message },
  })
}

function validateRegistration(body = {}) {
  const fullName = typeof body.fullName === 'string' ? body.fullName.trim() : ''
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
  const username = typeof body.username === 'string' ? body.username.trim().toLowerCase() : ''
  const password = typeof body.password === 'string' ? body.password : ''

  if (!fullName || fullName.length > 80) return { error: 'Enter your name using 1 to 80 characters.' }
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: 'Enter a valid email address.' }
  }
  if (!/^[a-z0-9._-]{3,32}$/.test(username)) {
    return { error: 'Username must be 3 to 32 characters and use letters, numbers, dots, underscores or hyphens.' }
  }
  if (password.length < 12 || Buffer.byteLength(password, 'utf8') > 128) {
    return { error: 'Password must be at least 12 characters and no more than 128 bytes.' }
  }
  if (body.termsAccepted !== true) return { error: 'Accept the terms to create an account.' }
  return { fullName, email, username, password }
}

function serializeUser(user) {
  return {
    id: user.id,
    fullName: user.full_name,
    email: user.email,
    username: user.username,
    createdAt: user.created_at,
  }
}

export async function hashPassword(password) {
  const salt = randomBytes(16)
  const hash = await scrypt(password, salt, KEY_LENGTH, SCRYPT_OPTIONS)
  return `scrypt$${salt.toString('hex')}$${Buffer.from(hash).toString('hex')}`
}

export async function verifyPassword(password, encodedHash) {
  const parts = typeof encodedHash === 'string' ? encodedHash.split('$') : []
  const validHash = parts.length === 3 && parts[0] === 'scrypt'
    && /^[\da-f]{32}$/i.test(parts[1])
    && /^[\da-f]{128}$/i.test(parts[2])
  const salt = validHash ? Buffer.from(parts[1], 'hex') : DUMMY_SALT
  const expected = validHash ? Buffer.from(parts[2], 'hex') : DUMMY_HASH
  const actual = Buffer.from(await scrypt(password, salt, KEY_LENGTH, SCRYPT_OPTIONS))
  const matches = timingSafeEqual(actual, expected)
  return validHash && matches
}

export function requireSameOrigin(req, res, next) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next()
  const origin = req.get('origin')
  const expectedOrigin = `${req.protocol}://${req.get('host')}`
  if (origin && origin === expectedOrigin) return next()
  return res.status(403).json({ error: 'This request could not be verified. Reload the page and try again.' })
}

function regenerateSession(req, user, rememberMe) {
  return new Promise((resolve, reject) => {
    req.session.regenerate((error) => {
      if (error) return reject(error)
      req.session.userId = user.id
      req.session.cookie.maxAge = rememberMe ? REMEMBER_ME_AGE : null
      req.session.save((saveError) => {
        if (saveError) return reject(saveError)
        return resolve()
      })
    })
  })
}

export default function createAuthRouter(db) {
  const router = express.Router()
  router.use(express.json({ limit: '10kb', strict: true }))
  router.use(requireSameOrigin)

  router.post('/register', rateLimitResponse('Too many registration attempts. Try again later.', 5), asyncHandler(async (req, res) => {
    const registration = validateRegistration(req.body)
    if (registration.error) return res.status(400).json({ error: registration.error })

    const existing = db.prepare('SELECT id FROM users WHERE email = ? OR username = ?')
      .get(registration.email, registration.username)
    if (existing) return res.status(409).json({ error: 'An account with that email or username already exists.' })

    const passwordHash = await hashPassword(registration.password)
    try {
      const result = db.prepare(`
        INSERT INTO users (full_name, email, username, password_hash)
        VALUES (?, ?, ?, ?)
      `).run(registration.fullName, registration.email, registration.username, passwordHash)
      const user = db.prepare('SELECT id, full_name, email, username, created_at FROM users WHERE id = ?').get(result.lastInsertRowid)
      await regenerateSession(req, user, true)
      return res.status(201).json({ user: serializeUser(user) })
    } catch (error) {
      if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
        return res.status(409).json({ error: 'An account with that email or username already exists.' })
      }
      throw error
    }
  }))

  router.post('/login', rateLimitResponse('Too many login attempts. Try again later.', 10), asyncHandler(async (req, res) => {
    const identifier = typeof req.body?.identifier === 'string' ? req.body.identifier.trim().toLowerCase() : ''
    const password = typeof req.body?.password === 'string' ? req.body.password : ''
    if (!identifier || !password || Buffer.byteLength(password, 'utf8') > 128) {
      return res.status(400).json({ error: 'Enter your email or username and password.' })
    }

    const user = db.prepare(`
      SELECT id, full_name, email, username, password_hash, created_at
      FROM users
      WHERE email = ? OR username = ?
    `).get(identifier, identifier)
    const passwordMatches = await verifyPassword(password, user?.password_hash)
    if (!user || !passwordMatches) {
      return res.status(401).json({ error: 'Email/username or password is incorrect.' })
    }

    await regenerateSession(req, user, req.body?.rememberMe === true)
    return res.json({ user: serializeUser(user) })
  }))

  router.get('/session', asyncHandler(async (req, res) => {
    if (!Number.isInteger(req.session?.userId)) return res.json({ user: null })
    const user = db.prepare('SELECT id, full_name, email, username, created_at FROM users WHERE id = ?')
      .get(req.session.userId)
    return res.json({ user: user ? serializeUser(user) : null })
  }))

  router.post('/logout', asyncHandler(async (req, res) => {
    if (!req.session) return res.sendStatus(204)
    req.session.destroy((error) => {
      if (error) return res.status(500).json({ error: 'Unable to log out. Please try again.' })
      res.clearCookie(SESSION_COOKIE_NAME, {
        httpOnly: true,
        path: '/',
        sameSite: 'lax',
        secure: req.secure,
      })
      return res.sendStatus(204)
    })
  }))

  return router
}

import express from 'express'
import { rateLimit } from 'express-rate-limit'
import { hashPassword, requireSameOrigin, verifyPassword } from './auth-routes.js'

function asyncHandler(handler) {
  return (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next)
}

function requireAuthenticatedUser(db) {
  return (req, res, next) => {
    const userId = req.session?.userId
    if (!Number.isSafeInteger(userId)) return res.status(401).json({ error: 'Please sign in to continue.' })
    const user = db.prepare('SELECT id FROM users WHERE id = ?').get(userId)
    if (!user) return res.status(401).json({ error: 'Please sign in to continue.' })
    req.accountUserId = user.id
    return next()
  }
}

function normalizeProfile(body = {}) {
  const fullName = typeof body.fullName === 'string' ? body.fullName.trim() : ''
  const username = typeof body.username === 'string' ? body.username.trim().toLowerCase() : ''

  if (!fullName || fullName.length > 80) {
    return { error: 'Enter your name using 1 to 80 characters.' }
  }
  if (!/^[a-z0-9._-]{3,32}$/.test(username)) {
    return { error: 'Username must be 3 to 32 characters and use letters, numbers, dots, underscores or hyphens.' }
  }
  return { fullName, username }
}

function serializeProfile(user) {
  return {
    id: user.id,
    fullName: user.full_name,
    email: user.email,
    username: user.username,
    createdAt: user.created_at,
  }
}

function validNumber(value, minimum = 0, maximum = 1e15) {
  if (typeof value !== 'number' && (typeof value !== 'string' || value.trim() === '')) return false
  const number = Number(value)
  return Number.isFinite(number) && number >= minimum && number <= maximum
}

function validateCalculation(type, data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return { error: 'Calculation data must be an object.' }
  }

  if (type === 'solar') {
    const requiredNumbers = ['systemSizeKw', 'monthlyGeneration', 'annualGeneration', 'installationCost']
    if (!requiredNumbers.every((key) => validNumber(data[key]))) {
      return { error: 'Enter valid solar calculation results.' }
    }

    const clean = Object.fromEntries(requiredNumbers.map((key) => [key, Number(data[key])]))
    for (const key of ['monthlySavings', 'annualSavings', 'currentMonthlyBill', 'monthlyConsumption', 'monthlyBill', 'tariff', 'roofArea', 'peakSunHours', 'performanceRatio', 'panelCount', 'panelWattage', 'selfConsumption', 'installationCostPerKw', 'exportCreditPerKwh', 'essentialLoad', 'backupHours']) {
      if (data[key] === null) {
        clean[key] = null
      } else if (data[key] !== undefined) {
        if (!validNumber(data[key])) {
          return { error: 'Enter valid solar calculation results.' }
        }
        clean[key] = Number(data[key])
      }
    }
    for (const key of ['city', 'state', 'systemType', 'rooftopStatus', 'shading', 'roofType']) {
      if (data[key] !== undefined) {
        if (typeof data[key] !== 'string' || data[key].length > 80) {
          return { error: 'Solar calculation details are invalid.' }
        }
        clean[key] = data[key]
      }
    }
    return { data: clean }
  }

  if (type === 'electricity') {
    const numberFields = ['dailyConsumptionKwh', 'monthlyConsumptionKwh', 'tariffPerKwh', 'monthlyBill']
    if (!numberFields.every((key) => validNumber(data[key])) || !validNumber(data.tariffPerKwh, Number.MIN_VALUE, 1000)) {
      return { error: 'Enter valid electricity calculation results.' }
    }
    if (!Array.isArray(data.appliances) || data.appliances.length < 1 || data.appliances.length > 100) {
      return { error: 'Include between 1 and 100 appliances.' }
    }
    const appliances = []
    for (const appliance of data.appliances) {
      if (
        !appliance || typeof appliance.name !== 'string' || !appliance.name.trim()
        || appliance.name.length > 80
        || !validNumber(appliance.wattage, 0.1, 100000)
        || !validNumber(appliance.quantity, 1, 1000) || !Number.isInteger(Number(appliance.quantity))
        || !validNumber(appliance.hoursPerDay, 0.1, 24)
        || !validNumber(appliance.daysPerMonth, 1, 31) || !Number.isInteger(Number(appliance.daysPerMonth))
        || !validNumber(appliance.monthlyKwh)
      ) {
        return { error: 'Appliance details are invalid.' }
      }
      appliances.push({
        name: appliance.name.trim(),
        wattage: Number(appliance.wattage),
        quantity: Number(appliance.quantity),
        hoursPerDay: Number(appliance.hoursPerDay),
        daysPerMonth: Number(appliance.daysPerMonth),
        monthlyKwh: Number(appliance.monthlyKwh),
      })
    }
    return {
      data: {
        ...Object.fromEntries(numberFields.map((key) => [key, Number(data[key])])),
        appliances,
      },
    }
  }

  return { error: 'Calculation type is not supported.' }
}

export default function createAccountRouter(db) {
  const router = express.Router()
  router.use(express.json({ limit: '20kb', strict: true }))
  router.use(requireSameOrigin)
  router.use(requireAuthenticatedUser(db))

  router.get('/profile', (req, res) => {
    const user = db.prepare(`
      SELECT id, full_name, email, username, created_at
      FROM users
      WHERE id = ?
    `).get(req.accountUserId)
    if (!user) return res.status(401).json({ error: 'Please sign in to continue.' })
    return res.json({ user: serializeProfile(user) })
  })

  router.patch('/profile', (req, res) => {
    const profile = normalizeProfile(req.body)
    if (profile.error) return res.status(400).json({ error: profile.error })

    const duplicate = db.prepare('SELECT id FROM users WHERE username = ? AND id != ?')
      .get(profile.username, req.accountUserId)
    if (duplicate) return res.status(409).json({ error: 'That username is already in use.' })

    try {
      db.prepare('UPDATE users SET full_name = ?, username = ? WHERE id = ?')
        .run(profile.fullName, profile.username, req.accountUserId)
    } catch (error) {
      if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
        return res.status(409).json({ error: 'That username is already in use.' })
      }
      throw error
    }

    const user = db.prepare(`
      SELECT id, full_name, email, username, created_at
      FROM users
      WHERE id = ?
    `).get(req.accountUserId)
    return res.json({ user: serializeProfile(user) })
  })

  router.post('/password', rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many password-change attempts. Try again later.' },
  }), asyncHandler(async (req, res) => {
    const currentPassword = typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : ''
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : ''
    if (!currentPassword || Buffer.byteLength(currentPassword, 'utf8') > 128) {
      return res.status(400).json({ error: 'Enter your current password.' })
    }
    if (newPassword.length < 12 || Buffer.byteLength(newPassword, 'utf8') > 128) {
      return res.status(400).json({ error: 'New password must be at least 12 characters and no more than 128 bytes.' })
    }
    if (currentPassword === newPassword) {
      return res.status(400).json({ error: 'Choose a new password that is different from your current password.' })
    }

    const user = db.prepare('SELECT password_hash FROM users WHERE id = ?').get(req.accountUserId)
    if (!user || !(await verifyPassword(currentPassword, user.password_hash))) {
      return res.status(400).json({ error: 'The current password is incorrect.' })
    }

    const passwordHash = await hashPassword(newPassword)
    db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(passwordHash, req.accountUserId)
    return res.json({ message: 'Your password has been changed.' })
  }))

  router.get('/activity', (req, res) => {
    const rows = db.prepare(`
      SELECT id, calculation_type, data, created_at
      FROM user_calculations
      WHERE user_id = ?
      ORDER BY created_at DESC, id DESC
      LIMIT 100
    `).all(req.accountUserId)
    return res.json({
      calculations: rows.map((row) => ({
        id: row.id,
        type: row.calculation_type,
        data: JSON.parse(row.data),
        createdAt: row.created_at,
      })),
    })
  })

  router.get('/calculations', (req, res) => {
    const { type, from, to, search = '' } = req.query
    if (type !== undefined && !['solar', 'electricity'].includes(type)) {
      return res.status(400).json({ error: 'Calculation type filter is invalid.' })
    }
    if (from !== undefined && !isValidDate(from)) return res.status(400).json({ error: 'Start date must use YYYY-MM-DD format.' })
    if (to !== undefined && !isValidDate(to)) return res.status(400).json({ error: 'End date must use YYYY-MM-DD format.' })
    if (typeof search !== 'string' || search.length > 100) {
      return res.status(400).json({ error: 'Search must be no more than 100 characters.' })
    }
    if (from && to && from > to) return res.status(400).json({ error: 'Start date must not be after end date.' })

    const conditions = ['user_id = ?']
    const parameters = [req.accountUserId]
    if (type) {
      conditions.push('calculation_type = ?')
      parameters.push(type)
    }
    if (from) {
      conditions.push("date(created_at) >= date(?)")
      parameters.push(from)
    }
    if (to) {
      conditions.push("date(created_at) <= date(?)")
      parameters.push(to)
    }
    if (search.trim()) {
      conditions.push('LOWER(data) LIKE ?')
      parameters.push(`%${search.trim().toLowerCase()}%`)
    }
    const where = conditions.join(' AND ')
    const page = parsePage(req.query.page)
    if (page === null) return res.status(400).json({ error: 'Page number must be a positive integer.' })
    const pageSize = 20
    const total = db.prepare(`SELECT COUNT(*) AS count FROM user_calculations WHERE ${where}`).get(...parameters).count
    const rows = db.prepare(`
      SELECT id, calculation_type, data, created_at
      FROM user_calculations
      WHERE ${where}
      ORDER BY created_at DESC, id DESC
      LIMIT ? OFFSET ?
    `).all(...parameters, pageSize, (page - 1) * pageSize)

    const counts = db.prepare(`
      SELECT calculation_type, COUNT(*) AS count
      FROM user_calculations
      WHERE user_id = ?
      GROUP BY calculation_type
    `).all(req.accountUserId)
    const monthlyTrends = db.prepare(`
      SELECT
        strftime('%Y-%m', created_at) AS month,
        ROUND(AVG(CASE WHEN calculation_type = 'electricity'
          THEN CAST(json_extract(data, '$.monthlyConsumptionKwh') AS REAL) END), 2) AS electricityKwh,
        ROUND(AVG(CASE WHEN calculation_type = 'electricity'
          THEN CAST(json_extract(data, '$.monthlyBill') AS REAL) END), 2) AS electricityCost,
        ROUND(AVG(CASE WHEN calculation_type = 'solar'
          THEN CAST(json_extract(data, '$.monthlyGeneration') AS REAL) END), 2) AS solarGeneration,
        ROUND(AVG(CASE WHEN calculation_type = 'solar'
          THEN CAST(json_extract(data, '$.monthlySavings') AS REAL) END), 2) AS solarSavings
      FROM user_calculations
      WHERE user_id = ? AND created_at >= datetime('now', '-12 months')
      GROUP BY strftime('%Y-%m', created_at)
      ORDER BY month
    `).all(req.accountUserId)

    return res.json({
      records: rows.map((row) => ({
        id: row.id,
        type: row.calculation_type,
        data: JSON.parse(row.data),
        createdAt: row.created_at,
      })),
      total,
      page,
      pageSize,
      analytics: {
        totals: {
          electricity: counts.find((row) => row.calculation_type === 'electricity')?.count || 0,
          solar: counts.find((row) => row.calculation_type === 'solar')?.count || 0,
        },
        monthlyTrends,
      },
    })
  })

  router.post('/calculations', (req, res) => {
    const type = req.body?.type
    const calculation = validateCalculation(type, req.body?.data)
    if (calculation.error) return res.status(400).json({ error: calculation.error })
    const requestId = req.body?.requestId
    if (typeof requestId !== 'string' || !/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(requestId)) {
      return res.status(400).json({ error: 'Calculation request identifier is invalid.' })
    }

    const serialized = JSON.stringify(calculation.data)
    if (Buffer.byteLength(serialized, 'utf8') > 15 * 1024) {
      return res.status(400).json({ error: 'Calculation data is too large.' })
    }
    const existing = db.prepare(`
      SELECT id, calculation_type, data, created_at
      FROM user_calculations
      WHERE user_id = ? AND request_key = ?
    `).get(req.accountUserId, requestId)
    if (existing) {
      return res.json({
        calculation: {
          id: existing.id,
          type: existing.calculation_type,
          data: JSON.parse(existing.data),
          createdAt: existing.created_at,
        },
        duplicate: true,
      })
    }
    const result = db.prepare(`
      INSERT INTO user_calculations (user_id, calculation_type, data, request_key)
      VALUES (?, ?, ?, ?)
    `).run(req.accountUserId, type, serialized, requestId)
    const row = db.prepare(`
      SELECT id, calculation_type, data, created_at
      FROM user_calculations
      WHERE id = ? AND user_id = ?
    `).get(result.lastInsertRowid, req.accountUserId)
    return res.status(201).json({
      calculation: {
        id: row.id,
        type: row.calculation_type,
        data: JSON.parse(row.data),
        createdAt: row.created_at,
      },
      duplicate: false,
    })
  })

  router.delete('/calculations/:id', (req, res) => {
    const id = Number(req.params.id)
    if (!Number.isSafeInteger(id) || id < 1) return res.status(400).json({ error: 'Calculation identifier is invalid.' })
    const result = db.prepare('DELETE FROM user_calculations WHERE id = ? AND user_id = ?')
      .run(id, req.accountUserId)
    if (result.changes === 0) return res.status(404).json({ error: 'Calculation was not found.' })
    return res.sendStatus(204)
  })

  return router
}

function isValidDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(`${value}T00:00:00.000Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
}

function parsePage(value) {
  const page = Number(value || 1)
  return Number.isSafeInteger(page) && page >= 1 && page <= 100000 ? page : null
}

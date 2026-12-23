import 'dotenv/config'
import fs from 'node:fs'
import path from 'node:path'
import { randomBytes } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import express from 'express'
import session from 'express-session'
import helmet from 'helmet'
import { openDatabase } from './database.js'
import createAuthRouter, { SESSION_COOKIE_NAME } from './auth-routes.js'
import createAccountRouter from './account-routes.js'
import SQLiteSessionStore from './sqlite-session-store.js'

function getSessionSecret(isProduction) {
  const configuredSecret = process.env.SESSION_SECRET
  if (configuredSecret && Buffer.byteLength(configuredSecret, 'utf8') >= 32) return configuredSecret
  if (isProduction) {
    throw new Error('Set SESSION_SECRET to a random value of at least 32 bytes before starting in production.')
  }
  console.warn('SESSION_SECRET is unset or too short; using a temporary development-only secret.')
  return randomBytes(32).toString('hex')
}

export function createApp(options = {}) {
  const isProduction = options.isProduction ?? process.env.NODE_ENV === 'production'
  const sessionSecret = options.sessionSecret ?? getSessionSecret(isProduction)
  if (Buffer.byteLength(sessionSecret, 'utf8') < 32) {
    throw new Error('SESSION_SECRET must contain at least 32 bytes.')
  }
  const db = options.db ?? openDatabase()
  const { staticRoot } = options
  const app = express()
  app.disable('x-powered-by')
  app.set('trust proxy', process.env.TRUST_PROXY === '1' ? 1 : false)
  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        baseUri: ["'self'"],
        connectSrc: ["'self'"],
        fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
        formAction: ["'self'"],
        frameAncestors: ["'none'"],
        imgSrc: ["'self'", 'data:', 'blob:'],
        objectSrc: ["'none'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
      },
    },
  }))
  app.use(session({
    name: SESSION_COOKIE_NAME,
    secret: sessionSecret,
    store: new SQLiteSessionStore(db),
    resave: false,
    saveUninitialized: false,
    rolling: true,
    cookie: {
      httpOnly: true,
      secure: isProduction,
      sameSite: 'lax',
      path: '/',
    },
  }))
  app.use('/api/auth', createAuthRouter(db))
  app.use('/api/account', createAccountRouter(db))
  app.use('/api', (req, res) => res.status(404).json({ error: 'API route not found.' }))

  if (staticRoot) {
    const root = path.resolve(staticRoot)
    const indexPath = path.join(root, 'index.html')
    app.use(express.static(root, { index: false }))
    app.use((req, res, next) => {
      if (req.method !== 'GET' || !req.accepts('html')) return next()
      const protectedPage = req.path === '/dashboard' || req.path.startsWith('/dashboard/')
        || req.path === '/profile' || req.path.startsWith('/profile/')
        || req.path === '/energy-history' || req.path.startsWith('/energy-history/')
      if (protectedPage && !req.session.userId) {
        return res.redirect(302, `/login?redirect=${encodeURIComponent(req.originalUrl)}`)
      }
      if (!fs.existsSync(indexPath)) return res.status(503).send('Frontend build is missing. Run npm run build first.')
      return res.sendFile(indexPath)
    })
  }

  app.use((error, req, res, next) => {
    if (res.headersSent) return next(error)
    console.error('SolarSmart request failed.', error)
    if (req.path.startsWith('/api/')) {
      return res.status(500).json({ error: 'An unexpected server error occurred.' })
    }
    return res.status(500).send('An unexpected server error occurred.')
  })

  app.locals.database = db
  return app
}

const invokedPath = process.argv[1] ? path.resolve(process.argv[1]) : ''
if (invokedPath && fileURLToPath(import.meta.url) === invokedPath) {
  const app = createApp({ staticRoot: path.resolve(process.cwd(), 'dist') })
  const port = Number(process.env.PORT) || (process.env.NODE_ENV === 'production' ? 3000 : 3001)
  const server = app.listen(port, '0.0.0.0', () => {
    console.log(`SolarSmart server listening on port ${port}.`)
  })
  const shutdown = () => {
    server.close(() => {
      app.locals.database.close()
      process.exit(0)
    })
  }
  process.once('SIGINT', shutdown)
  process.once('SIGTERM', shutdown)
}

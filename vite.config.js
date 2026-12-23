import 'dotenv/config'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const apiOrigin = process.env.API_ORIGIN || `http://127.0.0.1:${process.env.API_PORT || 3001}`

function protectDashboardInDevelopment() {
  return {
    name: 'solarsmart-dashboard-route-guard',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.method !== 'GET' || !req.url) return next()
        const requestUrl = new URL(req.url, 'http://localhost')
        if (requestUrl.pathname !== '/dashboard' && !requestUrl.pathname.startsWith('/dashboard/')) {
          return next()
        }

        fetch(new URL('/api/auth/session', apiOrigin), {
          headers: { cookie: req.headers.cookie || '' },
        }).then(async (response) => {
          if (!response.ok) throw new Error(`Session check returned ${response.status}.`)
          const { user } = await response.json()
          if (user) return next()
          res.statusCode = 302
          res.setHeader('Location', `/login?redirect=${encodeURIComponent(req.url)}`)
          return res.end()
        }).catch((error) => {
          console.error('Unable to verify dashboard access.', error)
          if (res.headersSent) return
          res.statusCode = 503
          res.setHeader('Content-Type', 'text/plain; charset=utf-8')
          return res.end('Authentication service is unavailable.')
        })
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), protectDashboardInDevelopment()],
  server: {
    host: '127.0.0.1',
    proxy: {
      '/api': {
        target: apiOrigin,
        changeOrigin: false,
      },
    },
  },
})

<<<<<<< HEAD
# SolarSmart

SolarSmart is a React 19 and Vite solar-energy portal with a Node.js/SQLite authentication service.

## Run locally

Requirements: Node.js 20 or newer and npm.

```powershell
npm install
npm run dev
```

`npm run dev` starts the API on `127.0.0.1:3001` and the Vite website on `127.0.0.1:5173`. The development server proxies `/api` requests to the API. The SQLite database is created at `data/solarsmart.sqlite`, resolved from the project root even if the server is launched from another working directory. Relative `DATABASE_PATH` values are also resolved from the project root.

The development server generates a temporary session secret if `SESSION_SECRET` is not set. For persistent sessions across restarts, create a local `.env` based on `.env.example` and set `SESSION_SECRET` to a unique random value of at least 32 bytes. Keep `.env` private.

## Production

Build and run the integrated Node server:

```powershell
npm run build
$env:SESSION_SECRET = (node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))")
npm start
```

The server listens on port `3000` by default. Configure `PORT`, `DATABASE_PATH`, and `SESSION_SECRET` through the hosting environment. Keep the SQLite database on persistent storage, back it up regularly, and use HTTPS in production. If a reverse proxy is used, set `TRUST_PROXY=1` only when the app is behind a trusted proxy.

The existing Vercel configuration serves a static SPA and does not provide a persistent Node process or SQLite disk. It cannot host this authentication implementation as-is. Deploy the integrated server to a Node host with persistent disk; no cloud database is used.

## Authentication behavior

- Registration validates the account fields on the client and server, requires a 12-character minimum password, and automatically signs in the new account.
- Passwords are hashed with Node's asynchronous `scrypt`; plaintext passwords are never stored or returned.
- Sessions are stored in SQLite and issued as HTTP-only, same-site cookies. “Remember me” extends the cookie to 14 days; otherwise it is a browser-session cookie.
- The dashboard and profile are private pages. Calculators, awareness, services, search, and other existing pages remain public.
- Dashboard and profile access is checked by the React route guard; the dashboard is also checked by the server on direct requests.
- The signed-in profile page is available at `/profile`; profile updates and password changes use authenticated `/api/account` endpoints.
- Signed-in users can review, search, filter and delete their private calculation history at `/energy-history`. Its analytics summarize real saved estimates only.
- Signed-in solar and electricity calculations are stored in SQLite and scoped to their account. Existing browser-only estimates are not automatically assigned to an account. Energy reports are downloaded to the device and are not currently stored by the server.
- Login and registration are rate-limited, and state-changing authentication requests require a same-origin `Origin` header.
- Self-service password reset is not configured because this project has no email-delivery service. The Forgot Password page explains that limitation.

## Checks

```powershell
npm test
npm run lint
npm run build
```
=======
# solarsmart
>>>>>>> 92dd8ffd4ecaef5542298ac1ab9972c6340d6a74

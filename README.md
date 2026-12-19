# Exchange (Binance Clone)

A full-stack crypto exchange front end. Users can create an account, log in, and browse live spot-market prices pulled from Binance's public API. The market and profile pages sit behind authentication.

## Features

- **Accounts:** sign up with username, email and password; log in; log out.
- **Persistent sessions:** the session survives page reloads via an `httpOnly` cookie, and expires after 1 day.
- **Show/hide password** toggle on the login and signup forms.
- **Protected pages:** `/stocks` and `/profile` redirect to `/login` when signed out, then return you to the page you wanted after login.
- **Live spot markets:** 10 USDT pairs (BTC, ETH, BNB, SOL, XRP, DOGE, ADA, TRX, LINK, AVAX) showing last price, 24h change, 24h high and 24h low. Data refreshes every 10 seconds.
- **Sorted by gain:** the biggest 24h gainer is listed first.
- **Search:** filter pairs by typing part of the symbol (`btc` or `btc/usdt`).
- **Profile page** showing your username and email.
- **Welcome email** sent on signup through Resend (printed to the terminal when no API key is set).
- **404 page** for unknown routes.

## Architecture

```
┌────────────────────────────┐        ┌──────────────────────────────┐
│ Frontend (React + Vite)    │  REST  │ Backend (Express on Bun)     │
│ http://localhost:3000      │◄──────►│ http://localhost:4000/api    │
│                            │ cookie │                              │
│ - React Router             │        │ - Zod validation             │
│ - TanStack Query           │        │ - bcrypt + JWT session       │──► MongoDB
│ - Zustand (auth state)     │        │ - Resend welcome email       │──► Resend
└─────────────┬──────────────┘        └──────────────────────────────┘
              │ GET /ticker/24hr
              ▼
     Binance public market data API
```

The frontend talks to two APIs: **its own backend** (auth, with credentials sent) and **Binance directly** (market data, no auth needed). Market data never passes through the backend.

### Backend (`backend/`)

```
src/
├── index.ts                 # app setup: CORS, JSON, cookies, routes, DB connect
├── routes/auth.route.ts     # route table for /api/auth
├── controllers/auth.controller.ts   # signup, login, me, logout
├── middleware/auth.middleware.ts    # requireUser: verifies the session cookie
├── models/user.model.ts     # Mongoose User schema
├── utils/validation.ts      # Zod schemas for signup/signin
├── utils/session.ts         # create/clear the JWT cookie
└── lib/                     # env parsing, DB connection, email
```

**API**

| Method | Path               | Auth   | Description                                    |
| ------ | ------------------ | ------ | ---------------------------------------------- |
| POST   | `/api/auth/signup` | –      | Create user, send welcome email, start session |
| POST   | `/api/auth/signin` | –      | Verify credentials, start session              |
| GET    | `/api/auth/me`     | cookie | Return the current user (401 if not signed in) |
| POST   | `/api/auth/logout` | –      | Clear the session cookie                       |
| GET    | `/health`          | –      | Health check                                   |

**Auth flow**

1. Request bodies are validated with Zod (email, password 8–72 chars, username 2–30 chars).
2. Passwords are hashed with bcrypt before saving and are excluded from queries by default (`select: false`).
3. A signed JWT containing the user id is set as an `httpOnly`, `sameSite=lax` cookie (`secure` in production).
4. `requireUser` reads and verifies that cookie on protected routes and attaches `userId` to the request.

**User model:** `username`, `email` (unique, lowercased), `password` (hash), plus timestamps.

### Frontend (`frontend/`)

```
src/
├── App.tsx                  # QueryClientProvider, router, routes
├── pages/                   # Home, Login, Signup, Stocks, Profile, NotFound
├── components/
│   ├── PageLayout.tsx       # shared shell (navbar + page outlet)
│   ├── Navbar.tsx           # links, user name, logout
│   ├── AuthForm.tsx         # shared login/signup form
│   ├── ProtectedRoute.tsx   # redirects signed-out users to /login
│   └── MarketRow.tsx        # one row of the markets table
├── hooks/
│   ├── useSession.ts        # checks GET /auth/me on load
│   ├── useAuth.ts           # signup / signin / logout mutations
│   └── useMarkets.ts        # fetches Binance 24h tickers every 10s
├── store/useAuthStore.ts    # Zustand store holding the current user
└── lib/                     # api.ts (backend client), binance.ts, format.ts
```

**State:** the logged-in user lives in a small Zustand store. Server data (the session check and market prices) is handled by TanStack Query.

**Routes**

| Path                | Access    | Page                                                     |
| ------------------- | --------- | -------------------------------------------------------- |
| `/`                 | public    | Landing page                                             |
| `/login`, `/signup` | public    | Auth forms (redirect to `/profile` if already signed in) |
| `/stocks`           | signed in | Live markets table with search                           |
| `/profile`          | signed in | Account details                                          |
| `*`                 | public    | 404 page                                                 |

## Getting started

**Requirements:** Node.js, [Bun](https://bun.sh), and a MongoDB instance (local or Atlas).

**1. Backend**

```bash
cd backend
cp .env.example .env     # then fill in the values below
bun install
bun run dev              # http://localhost:4000
```

| Variable         | Description                                          |
| ---------------- | ---------------------------------------------------- |
| `PORT`           | API port (default `4000`)                            |
| `MONGODB_URI`    | MongoDB connection string                            |
| `JWT_SECRET`     | Random string, at least 32 characters                |
| `CLIENT_ORIGIN`  | Exact URL the frontend runs on (used for CORS)       |
| `NODE_ENV`       | `development` or `production`                        |
| `RESEND_API_KEY` | Optional. Without it, welcome emails are only logged |
| `EMAIL_FROM`     | Sender address for emails                            |

**2. Frontend**

```bash
cd frontend
npm install
npm run dev
```

Vite serves on port 5173 by default, while `.env.example` sets `CLIENT_ORIGIN` to port 3000. Either set `CLIENT_ORIGIN=http://localhost:5173` in the backend `.env` or run `npm run dev -- --port 3000`. If they don't match, the browser blocks the login cookie.

The frontend expects the API at `http://localhost:4000/api` (set in `frontend/src/lib/api.ts`).

## Scripts

| Where    | Command             | What it does                        |
| -------- | ------------------- | ----------------------------------- |
| backend  | `bun run dev`       | Start the API with file watching    |
| backend  | `bun run typecheck` | Type-check the backend              |
| frontend | `npm run dev`       | Start the Vite dev server           |
| frontend | `npm run build`     | Type-check and build for production |
| frontend | `npm run lint`      | Run ESLint                          |

## Possible next steps

- Stream prices over Binance WebSockets instead of polling.
- Add price charts and order books (the landing page already promises them).
- Make the markets table sortable by any column.
- Rate-limit the auth routes and add email verification.

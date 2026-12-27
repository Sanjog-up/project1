# Service Marketplace API

![CI](https://github.com/Sanjog-up/project1/actions/workflows/ci.yml/badge.svg)

**Live API:** https://project1-ncdy.onrender.com

> Hosted on a free tier: the first request after a period of inactivity can take about 50 seconds while the server wakes up.

Urban Company-style backend: customers post a service request, nearby verified workers accept it, and both sides rate each other afterwards.

**Stack:** Node.js, Express 5, TypeScript, MongoDB(Mongoose), Zod, JWT, Cloudinary, Vitest + Supertest.

## Run locally
```bash
npm install
cp .env.example .env  # fill in your values
npm run seed          # creates the admin user and base services
npm run dev
```

> Fill in `DB_URI`, `JWT_SECRET`, `JWT_EXPIRY`, `ALLOW_ORIGIN`, the three `CLOUDINARY_*` values, and `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` in `.env` before running the seed or dev commands.

## Scripts
| Command | What it does |
|---|---|
| `npm run dev` | start with auto-reload |
| `npm test` | run tests (in-memory MongoDB, no setup needed) |
| `npm run build` | compile typescript to `dist/` |

## Main endpoints
- `POST /api/auth/register`, `/login`, `/be-worker`; `GET /api/auth/me`
- `GET/POST /api/services`, `PUT /api/services/:id` (admin)
- `POST /api/bookings`, `GET /api/bookings/available` (workers), `PATCH /api/bookings/:id/{accept,en-route,start,complete,cancel,release,mark-paid}`
- `POST /api/ratings`, `GET /api/ratings/user/:userId`
- `PATCH /api/workers/availability`
- Admin: `GET /api/workers/pending`, `PATCH /api/workers/:id/verify`, `GET /api/workers/:id/documents`

# Service Marketplace API

![CI](https://github.com/Sanjog-up/project1/actions/workflows/ci.yml/badge.svg)

Urban Company-Style backend: customers post a service request, nearby verified workers accept it, and both sides rate each other afterwards.

**Stack:** Node.js, Express 5, TypeScript, MongoDB(Mongoose), Zod, JWT, Cloudinary, Vitest + Supertest.

## Run locally
```bash
npm install
cp .env.example .env
npm run seed  # fill in yopur values
npm run dev   # creates the admin user and base services
```

##Scripts
| Command | What it does |
|---|---|
| `npm run dev` | start with auto-reload |
| `npm test` | run tests (in-memory MongoDM, no setup needed) |
| `npm run build` | compile typescript to `dist/` |

##Main endpoints
- `POST /api/auth/register`, `/login`, `/be-worker`; `GET /api/auth/me`
- `GET/POST /api/services`, `PUT /api/services/:id` (admin)
- `POST /api/booikngs`, `GET /api/bookings/available` (workers), `PATCH /api/bookings/:id/{accept,en-route,start,complete,cancel,release,mark-paid}`
- `POST /api/ratings`, `GET /api/ratings/user/:userId`
- `PATCH /api/workers/availablity`, admin: `/api/workers/pendings`, `/:id/verify`, `/:id/documents`

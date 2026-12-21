# LostLink — Lost & Found Management Platform

**Lost Something? Let's Find It Together.**

**Frigga Cloud Labs · MERN Stack Technical Assessment**

LostLink is a campus-focused lost-and-found application. Students and staff can report lost or found items, search community reports, see deterministic possible matches, and send ownership claims for the finder to review.

## Problem and solution

Lost property is often reported in disconnected chats, office desks, or noticeboards. LostLink gives a campus community one searchable place to report items, compare likely matches, and manage the return of an item without publishing private contact details on public reports.

## Features

- Account registration, login, signed JWT sessions, profile updates, and protected actions.
- Responsive landing page and authenticated dashboard with statistics queried from MongoDB.
- Create, edit, resolve, and delete lost/found reports; explore with search and category, type, location, and status filters.
- Deterministic matching between open lost and found reports, including score and matching attributes.
- Ownership claims with private verification details and owner-only approval or rejection.
- Loading, empty, validation, error, and confirmation states across the main workflows.
- Local seed data with ten reports and intentional item pairs for demonstrating matches.

## Technology

| Area | Stack |
|---|---|
| MERN core | MongoDB, Express 4, React 18, Node.js |
| Client | Vite, JavaScript, Tailwind CSS, React Router, Axios, Lucide React |
| Server | JWT, bcryptjs, Zod, Helmet, express-rate-limit |
| Persistence | MongoDB and Mongoose |
| Tests | Vitest, Supertest, Testing Library, mongodb-memory-server |

Framer Motion is listed in the client dependencies but is not currently used for application interactions.

## Architecture

```mermaid
flowchart LR
  Browser[React client] -->|Axios / JSON REST| API[Express API]
  API --> Auth[JWT auth and validation]
  API --> Services[Matching and claim services]
  API --> Models[Mongoose models]
  Models --> DB[(MongoDB)]
```

The API uses a small MVC-inspired structure: routes validate and dispatch, controllers coordinate requests, services hold matching/business rules, and Mongoose models own persistence rules. Public report reads expose only the reporter's display name; account endpoints return explicit public user fields, never password hashes.

## Data model

- **User:** `name`, normalized unique `email`, password hash (excluded from ordinary queries), timestamps.
- **Report:** `userId` reference, `itemName`, `reportType`, `category`, `description`, `color`, `location`, `date`, optional `imageUrl`, `status`, timestamps. Text and filter fields are indexed.
- **Claim:** `reportId` and `claimantId` references, `verificationDescription`, `status`, timestamps. A claimant can make one claim per report.

## Matching formula

Each lost report is compared with open found reports in the same category. Scores are deterministic and do not call an external AI service:

| Attribute | Weight | Scoring |
|---|---:|---|
| Category | 30 | Exact normalized category match. Candidates are category-filtered. |
| Location | 25 | Exact match = 100% of weight; contained location = 80%; otherwise token Jaccard similarity. |
| Color | 15 | Exact normalized color match. |
| Description | 20 | Jaccard similarity of normalized keywords after removing common stop words. |
| Date proximity | 10 | Linear decay: `max(0, 1 - absoluteDays / 30)`; no date points at 30+ days. |

The weighted sum is rounded to an integer and clamped to 0–100. Candidates below 15 are omitted, then sorted by score and report recency. A matching attribute label is shown when its component is meaningfully similar (location >= 0.5, description >= 0.2, date >= 0.5; category and color are exact). This is a ranking aid, not proof of ownership; claims still require human review.

## Project structure

```text
client/
  src/
    components/       Shared cards, page headings, loading states
    context/          Authentication and toast contexts
    layouts/          Authenticated navigation shell
    pages/            Landing, auth, explore, report, match, claim, profile pages
    services/         Axios API client
    styles.css        Tailwind setup and responsive design system
server/
  src/
    config/           MongoDB connection
    controllers/      Auth, reports, matching, claims
    middleware/       Auth, validation, error handling
    models/           User, Report, Claim
    routes/           REST route definitions
    services/         Matching engine
    utils/            Validation and async helpers
    seed.js           Local demo data loader
  tests/              Unit and API workflow tests
```

## Setup

Requirements: Node.js 20+, npm, and a MongoDB instance (local or hosted).

1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env` in the repository root.
3. Set `MONGODB_URI` and replace `JWT_SECRET` with a long random secret. Set `DEMO_PASSWORD` to a local-only password (at least eight characters) if you plan to seed demo accounts.
4. Start the API and Vite client together with `npm run dev`.
5. Open the Vite URL shown in the terminal (normally `http://localhost:5173`).
6. To seed demo data in the configured database, run `npm run seed`. The script only replaces reports and claims belonging to its two demo accounts; it does not clear other users' data.

To run either process by itself: `npm run dev --workspace server` or `npm run dev --workspace client`. The client reads root `.env` through Vite's `envDir` setting. Never commit `.env`.

## Environment variables

See `.env.example`:

- `PORT`: API port (default 5000).
- `MONGODB_URI`: MongoDB connection string.
- `JWT_SECRET`: signing secret; required for auth.
- `JWT_EXPIRES_IN`: token duration (default `7d`).
- `CLIENT_URL`: allowed browser origin.
- `VITE_API_URL`: client API base URL.
- `DEMO_PASSWORD`: local seed-account password; seed refuses to run if unset or too short.

## REST API

All routes are prefixed by `/api`; protected routes require `Authorization: Bearer <token>`.

| Method | Path | Access | Purpose |
|---|---|---|---|
| POST | `/auth/register` | Public | Create an account |
| POST | `/auth/login` | Public | Sign in |
| GET, PATCH | `/auth/me` | Signed in | Read/update profile name |
| GET | `/reports` | Public | Search, filter, sort newest first, paginate |
| GET | `/reports/:id` | Public | Read one report |
| POST | `/reports` | Signed in | Create report |
| PUT, DELETE | `/reports/:id` | Owner | Edit or delete report |
| PATCH | `/reports/:id/resolve` | Owner | Mark report resolved |
| GET | `/reports/mine` | Signed in | Own reports and related claims |
| GET | `/reports/stats` | Signed in | Database counts, own possible-match count, recent reports |
| GET | `/matches` | Signed in | Ranked matches for own open lost reports |
| GET | `/matches/:reportId` | Report owner | Ranked matches for one lost report |
| GET | `/claims/mine`, `/claims/received` | Signed in | Claims submitted or received |
| POST | `/claims/reports/:reportId` | Signed in | Submit a verification claim |
| PATCH | `/claims/:id/review` | Report owner | Approve or reject a pending claim |
| GET | `/health` | Public | API health check |

Reports accept `search`, `category`, `reportType`, `location`, `status`, `page`, and `limit` query parameters. Validation errors use HTTP 400; missing sessions use 401, ownership failures 403, missing resources 404, and duplicate records 409.

## Tests and build

Run:

```sh
npm test --workspace server
npm test --workspace client
npm run build --workspace client
```

**Automated results (Code0 run):** `npm test --workspace server` passed — 3 test files, 15 tests. Coverage includes matching score cases and MongoDB-backed registration/login, duplicate registration, report create/search/edit/delete and ownership checks, dashboard statistics/resolution, and claim submission/authorization/approval/rejection. `npm test --workspace client` passed — 1 test file, 1 registration-validation test. `npm run build --workspace client` succeeded. The backend workflow tests use an isolated in-memory MongoDB; they do not depend on a developer database.

**Manual results (project owner):** frontend and backend startup; backend health endpoint; user registration; logout followed by login; and creation of a lost-item report. No other workflow is claimed as manually verified.

## Screenshots

These are the existing application captures in [`docs/screenshots`](docs/screenshots/). Captions describe the visible screen rather than infer a workflow was manually tested.

### Dashboard

![LostLink dashboard showing community statistics and a recent report](docs/screenshots/dashboard.png.png)

### My reports

![My reports page with a reported lost item and report actions](docs/screenshots/report-item.png.png)

### Item details

![Lost item detail page with location, date, category, and color](docs/screenshots/smart-matches.png.png)

### Explore items

![Explore items page showing search and category, report type, status, and location filters](docs/screenshots/claims.png.png)

The current screenshot set does not include dedicated captures of the smart-matches or claim-review pages.

## Known limitations and future work

- Images are referenced by URL; uploads, image moderation, and storage are not included.
- Account email verification, password reset, and notification delivery are not implemented.
- The explore UI currently displays the first API page; backend pagination is available, but page controls are a follow-up.
- A possible match is a ranking suggestion and may be incorrect; the report owner must review claims.
- Production hosting, monitoring, and a managed MongoDB deployment are not configured.
- The recorded `npm install` reported 15 dependency vulnerabilities (6 moderate, 2 high, 7 critical). This is the install-time report, not a freshly run audit; the advisories remain unresolved and must be reviewed before public deployment.

## Code0 development notes

See [CODE0-EXPERIENCE.md](CODE0-EXPERIENCE.md) for a factual account of the CodeZero-assisted implementation, checks performed, and review still outstanding.

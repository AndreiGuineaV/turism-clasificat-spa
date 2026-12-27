# Architecture

## Overview

**TurismClasificat** is a full-stack Single-Page Application (Vue 3 + Vue Router + Pinia + Vuetify 3) backed by an Express REST API and Google Cloud Firestore (via Firebase Admin SDK), with Firebase Authentication. Travelers can check whether a Romanian accommodation unit is officially classified for vacation vouchers (*vouchere de vacanță*) and explore classification benefits versus drawbacks, while authenticated users perform full CRUD operations on related entities (`classificationTypes` and `accommodations`) exclusively through the Express API.

## Components

| Component | Location | Responsibility |
| --- | --- | --- |
| Vue 3 SPA | `web/` (`src/main.js`, `src/App.vue`, `src/plugins/vuetify.js`, `src/router/`, `src/services/apiClient.js`, `src/views/`) | Responsive Romanian Vuetify 3 shell (`turismLight` theme, `@mdi/font`), Vue Router (`/` & catch-all 404), Pinia setup, Vite `/api` proxy to `:3000`, and `apiClient.js` health check; catalog, auth, and CRUD views added in later tasks |
| Express REST API | `api/` (`src/app.js`, `src/server.js`, `src/config/env.js`, `src/routes/`, `src/middleware/`) | Express 5 ESM app factory (`createApp`) separated from `server.js`, env config validation, `GET /api/health`, restricted CORS, `100kb` JSON cap, `morgan` logging, centralized JSON error handling; domain endpoints and auth middleware added in later tasks |
| Firestore Access Module | `api/src/config/firestore.js` | Initializes Firebase Admin SDK and exports the Firestore `db` instance and Auth verifier |
| Firestore Security Rules | `firestore.rules` | Production-mode rules blocking all direct browser reads/writes to Firestore (`allow read, write: if false;`) |
| Seed Script | `api/scripts/seed.js` | Populates Firestore with realistic Romanian classification types and accommodations using `@faker-js/faker` |

## Data model

Data is modeled in NoSQL style around application read queries: each `accommodations` document embeds a denormalized snapshot of its `classificationType` and nested domain structures so a single document read renders the full detail and voucher-eligibility page.

| Entity | Fields | Stored in |
| --- | --- | --- |
| `classificationTypes` | `name: string`, `ratingUnit: "stele" \| "margarete" \| "none"`, `isOfficialClassification: boolean`, `standardBenefits: string[]`, `standardDrawbacks: string[]`, `unitCount: number`, `createdBy: string`, `createdAt: Timestamp`, `updatedAt: Timestamp` | Firestore collection `classificationTypes` |
| `accommodations` | `name: string`, `county: string`, `locality: string`, `address: string`, `classificationType: { id: string, name: string, ratingUnit: string, isOfficialClassification: boolean }`, `classification: { status: "active" \| "expired" \| "pending" \| "unclassified", certificateNumber: string \| null, stars: number, issuedDate: string \| null, expiryDate: string \| null }`, `vouchers: { accepted: boolean, providers: string[], conditions: string }`, `pricing: { pricePerNightRon: number, includesBreakfast: boolean, acceptsCard: boolean }`, `capacity: { totalRooms: number, byRoomType: { single: number, double: number, suite: number } }`, `benefits: string[]`, `drawbacks: string[]`, `createdBy: string`, `createdAt: Timestamp`, `updatedAt: Timestamp` | Firestore collection `accommodations` |

### Relationship & consistency rules

- **Single-read detail view**: `GET /api/accommodations/:id` fetches one Firestore document containing its embedded `classificationType`, voucher rules, room capacity map, benefits, and drawbacks.
- **Denormalized update sync**: Updating a `classificationType` (`name`, `ratingUnit`, or `isOfficialClassification`) queries `accommodations` with `where('classificationType.id', '==', id)` and updates all matching documents in a Firestore batch.
- **Referential integrity on delete**: Deleting a `classificationType` that still has linked `accommodations` is rejected with `409 Conflict` to prevent orphaned references or accidental mass deletion.
- **Atomic counters & capacity maps**: Creating/deleting an accommodation updates `classificationTypes.unitCount` atomically via `FieldValue.increment(1 / -1)` inside a batch/transaction; room capacity changes update `capacity.byRoomType.<type>` and `capacity.totalRooms` atomically.

## Main flow

1. **Public verification & browsing**: User opens the Vue 3 SPA (`web/`), enters a unit name, county, or certificate number, and applies filters/multi-criteria sort -> Pinia store calls `GET /api/accommodations?...` via Vite proxy -> Express validates query params -> Admin SDK queries Firestore -> API returns JSON -> Vuetify UI displays the eligibility badge (active/expired/unclassified), accepted voucher providers, and classification benefits vs. drawbacks.
2. **Authenticated CRUD write**: Authenticated user signs in via Firebase Authentication (`web/`) -> submits create/edit/delete form -> Pinia sends `Authorization: Bearer <idToken>` with JSON payload to Express (`POST/PUT/DELETE /api/accommodations` or `/api/classification-types`) -> `requireAuth` middleware verifies token via Firebase Admin Auth -> validation middleware validates payload (returning `400` on invalid input) -> service writes to Firestore via Admin SDK (using batch/transaction for denormalized fields and counters) -> API returns `201`/`200`/`204` -> Pinia updates store state and UI confirms the action.

## Decisions

| ID | Decision | Reason | Task |
| --- | --- | --- | --- |
| D1 | Monorepo with `web/` (Vue 3 + Vite + Pinia + Vue Router + Vuetify 3) and `api/` (Express + ESM) | Meets project requirements, keeps frontend and backend versioned together, and uses Material Design components for clean responsive UX; alternatives: separate repos, Tailwind CSS, pure CSS | initial-setup |
| D2 | All Firestore reads and writes go exclusively through Express API via Firebase Admin SDK; `firestore.rules` denies all client access | Enforces centralized server-side validation, business rules (voucher eligibility, `409 Conflict` delete guard, batch denormalization), and eliminates risk of client-side tampering; alternative: direct Firestore reads from browser with complex security rules | initial-setup |
| D3 | Denormalized NoSQL schema embedding `classificationType` summary and nested `vouchers`/`capacity`/`benefits`/`drawbacks` inside each `accommodations` document | Enables single-read detail views and atomic `FieldValue.increment()` updates on room maps, avoiding SQL-style joins across collections; alternative: normalized relational collections requiring multiple reads per screen | initial-setup |
| D4 | Reject deletion of a `classificationType` that still has accommodations with `409 Conflict` | Prevents accidental data loss of linked accommodations while keeping API semantics explicit; alternative: cascade-delete all accommodations in a batch | initial-setup |
| D5 | Firebase Authentication in `web/` paired with Firebase Admin ID token verification middleware (`requireAuth`) in `api/` | Industry-standard, stateless authentication integrated with Firebase without managing custom password hashing; alternatives: custom JWT + bcrypt, Express sessions | initial-setup |
| D6 | Automated testing with built-in `node:test` (`api/`) and Vitest (`web/`) plus ESLint in both packages | Zero-config native Node test runner for Express and first-class Vite/Vue test runner for frontend; alternatives: Jest, Mocha | initial-setup |
| D7 | Express `5.3.0` (`createApp` factory separate from `server.js`) with `morgan` request logging, `cors({ origin: [corsOrigin] })`, `100kb` JSON limit, and `x-powered-by` disabled | Native async error forwarding to centralized `errorHandler`, clean ephemeral-port testing, human-readable logs, and dynamic CORS header omission for disallowed origins per `SEC-5`; alternatives: Express 4, `pino-http`, `helmet` | `express-api-setup` |
| D8 | Node.js native `--env-file-if-exists=.env` and `--watch` flags in `api/package.json` scripts | Zero extra runtime/dev dependencies and safe shell-env precedence on Node `>= 22`; alternatives: `dotenv`, `nodemon` | `express-api-setup` |
| D9 | Vuetify `3.13.8` (`turismLight` custom theme + `@mdi/font`) with unified `vite.config.js` (`@` alias, `/api` proxy, Vitest `jsdom` + `server.deps.inline: ['vuetify']`) and `jsdom@^29.1.1` | Matches `VUE-5` and Node `24.13.0` engine support, gives immediate Romanian tourism visual identity, and runs Vuetify component tests cleanly in `jsdom`; alternatives: Vuetify 4, default theme, `happy-dom` | `vue-app-setup` |
| D10 | Dedicated `web/src/services/apiClient.js` (`ApiError`, `apiRequest`, `checkHealth`) targeting `VITE_API_BASE_URL` (default `/api`) with safe JSON parsing and no dead placeholder routes | Enforces `VUE-2`, proves the Vite `/api` proxy end-to-end on `HomeView`, handles offline/non-JSON responses gracefully, and avoids unused route debt; alternatives: static-only shell, placeholder `/catalog`/`/login` routes | `vue-app-setup` |

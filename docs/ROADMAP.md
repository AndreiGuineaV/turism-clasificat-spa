# Roadmap

Each item is one increment, developed as a task (see `AGENTS.md`). Status: `planned` or `done`.
The order follows the mandatory development stages, followed by the selected bonus increments.

| # | Slug | Increment | Status | Pull request |
| --- | --- | --- | --- | --- |
| 1 | `express-api-setup` | Express API scaffold in `api/`: app structure, JSON/CORS/logging middleware, env config, health route, ESLint, and `node:test` setup | done | [#1](https://github.com/AndreiGuineaV/turism-clasificat-spa/pull/1) |
| 2 | `vue-app-setup` | Vue 3 SPA scaffold in `web/` via `create-vue` with Vue Router, Pinia, Vuetify 3 responsive layout shell, Vite `/api` proxy, ESLint, and Vitest setup | done | [#2](https://github.com/AndreiGuineaV/turism-clasificat-spa/pull/2) |
| 3 | `firestore-connection` | Firebase Admin SDK connection module in `api/`, production-mode `firestore.rules`, and Firestore connectivity check | planned | |
| 4 | `read-api-endpoints` | Public REST GET endpoints for `classification-types` and `accommodations` (list, detail, voucher eligibility, county, and certificate filters) with tests | planned | |
| 5 | `read-ui-catalog` | Responsive Vuetify catalog, quick accommodation & voucher eligibility checker, detail view showing benefits vs. drawbacks, and Pinia read stores | planned | |
| 6 | `seed-test-data` | Faker seed script (`api/scripts/seed.js`) generating realistic Romanian classification types and classified/unclassified accommodations | planned | |
| 7 | `auth-api-middleware` | Firebase Auth ID token verification middleware (`requireAuth`), `/api/auth/me` endpoint, and auth guard wiring for mutating routes | planned | |
| 8 | `auth-ui-guards` | Firebase Authentication login/register views in `web/`, Pinia auth store, authenticated API client, and Vue Router navigation guards | planned | |
| 9 | `write-api-classification-types` | Authenticated POST, PUT, and DELETE endpoints for `classification-types` with validation, denormalized batch propagation, and `409 Conflict` delete guard | planned | |
| 10 | `write-api-accommodations` | Authenticated POST, PUT, PATCH (capacity), and DELETE endpoints for `accommodations` with validation, eligibility rules, ownership checks, and atomic `unitCount` updates | planned | |
| 11 | `crud-ui-management` | Authenticated create, edit, and delete views/dialogs for accommodations and classification types, wired to Pinia stores and API write endpoints | planned | |
| 12 | `frontend-validation-ux` | Client-side validation rules mirroring API constraints, Romanian field-level messages, and structured API error handling in UI | planned | |
| 13 | `advanced-multi-sort` | Bonus (+5 pts): Multi-criteria sorting in API and UI (e.g., eligibility status, star rating, price per night, name) with configurable sort priority | planned | |
| 14 | `infinite-scroll-pagination` | Bonus (+5 pts): Cursor-based Firestore pagination in `GET /api/accommodations` and infinite scroll loading in the Vuetify catalog | planned | |

## Follow-ups

Items found while working on other tasks, not yet scheduled.

| Slug | Description | Found in |
| --- | --- | --- |
| None | | |

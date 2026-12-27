---
task: express-api-setup
artifact: scope
version: 1
status: confirmed
branch: express-api-setup
roadmap_item: express-api-setup
---

# Scope: Express API scaffold (`express-api-setup`)

## Goal

Developers can install, lint, test, and run the Express 5 REST API skeleton in `api/`, exposing a verified `GET /api/health` endpoint with CORS, JSON parsing, request logging, environment configuration, and centralized JSON error handling.

## Requirements

| ID | Requirement | Acceptance criterion |
| --- | --- | --- |
| R1 | Configure `api/package.json` as ES Modules (`"type": "module"`) with `express`, `cors`, `morgan`, ESLint flat config (`eslint`, `@eslint/js`, `globals`), and `start`, `dev`, `test`, `lint` scripts using Node native `--env-file-if-exists=.env` and `--watch`. | Given installed dependencies (`npm --prefix api ci`), when `npm --prefix api run lint` and `npm --prefix api test` run, then both exit non-interactively with code `0` and zero lint issues. |
| R2 | Provide `api/.env.example` (`PORT`, `CORS_ORIGIN`, `GOOGLE_APPLICATION_CREDENTIALS`) and `api/src/config/env.js` loading `port` (default `3000`) and `corsOrigin` (default `http://localhost:5173`) without requiring Firestore credentials yet. | Given unset environment variables, when config loads, then `port` is `3000` and `corsOrigin` is `http://localhost:5173`, while valid env overrides apply and an invalid `PORT` throws on startup. |
| R3 | Implement `createApp(options)` in `api/src/app.js` separately from `api/src/server.js`, with layered `src/` directories (`config/`, `middleware/`, `routes/`), disabled `x-powered-by`, `express.json({ limit: '100kb' })`, restricted `cors()`, and `morgan` logging (disabled in tests). | Given an app from `createApp()`, when handling requests, then `x-powered-by` is omitted, CORS allows only `corsOrigin`, valid JSON parses, and payloads over `100kb` return `413`. |
| R4 | Expose `GET /api/health` returning `200 OK` JSON `{ status: "ok", timestamp }` with no database status field yet. | Given the running Express app, when a client calls `GET /api/health`, then it receives `200` JSON with `status === "ok"` and a valid ISO-8601 `timestamp`. |
| R5 | Handle unmatched routes with `404` JSON (`{ error }`), malformed JSON bodies with `400` JSON, and unexpected errors via a single centralized `errorHandler` returning `{ error, details? }` without stack traces in responses. | Given an unknown path, malformed JSON payload, or a throwing route, when requested, then the API returns JSON status `404`, `400`, or `500` with an `error` message and no stack trace. |
| R6 | Add isolated automated tests in `api/test/` using `node:test` and `node:assert/strict` against `createApp()` bound to an ephemeral port (`0`), requiring no `.env` file, Firestore, or network access. | Given an offline environment without `api/.env`, when `npm --prefix api test` executes, then tests for R2–R5 pass deterministically and exit cleanly. |

## Out of scope

- Firebase Admin SDK initialization, `firestore.rules`, and Firestore connectivity (`firestore-connection`).
- Domain routes, validators, and services for `classification-types` and `accommodations` (`read-api-endpoints`, `write-api-*`).
- Firebase Authentication middleware and `/api/auth/me` (`auth-api-middleware`).
- `helmet` HTTP security headers middleware (sticking strictly to `SEC-5`).
- Vue 3 frontend scaffold (`vue-app-setup`).

## Options considered

| Option | Pros | Cons | Decision |
| --- | --- | --- | --- |
| Express `5.3.0` vs Express `4.x` | Native async error forwarding to `errorHandler`, active default branch on Node 24 | Stricter `path-to-regexp` v8 wildcard syntax | **chosen** (`express@^5.3.0`) |
| `morgan` `1.12.1` vs `pino-http` `11.0.0` vs custom logger | Concise human-readable dev logs, minimal setup, easy to silence in tests | Plain text rather than structured JSON with correlation IDs | **chosen** (`morgan`) |
| Node native `--env-file-if-exists=.env` & `--watch` vs `dotenv` `18.0.10` / `nodemon` | Zero extra runtime/dev deps, safe shell-env precedence on Node 24 | Relies on npm scripts rather than bare `node src/server.js` | **chosen** (native Node flags) |
| Strict `SEC-5` middleware vs adding `helmet` `9.0.0` | Lean dependency set matching `docs/standards/security.md` exactly | Fewer extra security response headers by default | **chosen** (`SEC-5` only) |
| Built-in `node:test` + native `fetch` vs `supertest` | Zero extra test deps, standard across `AGENTS.md` and `TEST-1` | Slightly more boilerplate to bind/close ephemeral server | **chosen** (`node:test` + `fetch`) |

Sources:

- https://expressjs.com/en/guide/migrating-5.html
- https://nodejs.org/api/cli.html#--env-file-if-existsfile
- https://nodejs.org/api/test.html
- https://github.com/expressjs/morgan
- https://github.com/expressjs/cors
- https://eslint.org/docs/latest/use/configure/configuration-files

## Constraints and assumptions

- Runtime: Node.js `>= 22` (local environment: `v24.13.0`, npm `11.6.2`).
- Must adhere to `API-1`, `API-2`, `API-4`, `SEC-4`, `SEC-5`, `TEST-1`, `TEST-2`, `TEST-3`, `TEST-4`, and `GIT-1..4`.
- All code, comments, logs, and API error messages are in English; `api/.env` remains gitignored (`GIT-4`).
- `api/package-lock.json` will be committed so `npm --prefix api ci` works deterministically.

## Impact

- Code areas touched: new `api/` directory (`package.json`, `package-lock.json`, `.env.example`, `eslint.config.js`, `src/config/env.js`, `src/app.js`, `src/server.js`, `src/routes/health.js`, `src/middleware/notFound.js`, `src/middleware/errorHandler.js`, `test/`).
- Blast radius: low — additive scaffold in a new `api/` directory; no existing files modified.
- Increment budget: fits (~7 production source files, ~150 lines of production code; `express-api-setup` is exempted from the 1-runtime-dependency cap in `AGENTS.md`, using 3 runtime deps: `express`, `cors`, `morgan`).

## Split and placeholders

None — the full `express-api-setup` increment fits comfortably within the budget without placeholders.

## Follow-ups

- `firestore-connection`: initialize Firebase Admin SDK, add `firestore.rules`, and extend health/connectivity checks.

## Open questions

- None

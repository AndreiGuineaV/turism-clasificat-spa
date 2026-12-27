---
task: express-api-setup
artifact: dev-log
plan_version: 1
round: 1
status: done
---

# Development log: express-api-setup

One entry per increment, in commit order: a plan step, or a fix in a fix round. The code review reads the increments one by one, so each entry says what the reviewer needs to know about its commit.

## Increment 1: 1. Initialize `api/` package, dependencies, ESLint, and `.env.example`

- Commit: `4870e3a` chore(api): initialize package manifest, eslint config, and env example
- Changes:
  - `api/package.json`: configured ESM `"type": "module"`, Node `>=22.0.0`, `start`/`dev`/`test`/`lint` scripts using `--env-file-if-exists=.env` and `--watch`, and Express 5 / `cors` / `morgan` / ESLint v10 dependencies.
  - `api/package-lock.json`: generated lockfile via `npm --prefix api install` (0 vulnerabilities).
  - `api/eslint.config.js`: added ESLint v10 flat config with `js.configs.recommended`, `globals.node`, and `no-unused-vars` ignoring `^_` arguments.
  - `api/.env.example`: documented `PORT`, `CORS_ORIGIN`, and `GOOGLE_APPLICATION_CREDENTIALS`.
- Decisions: none.
- Tests: verified `npm --prefix api run lint` exits `0` with zero diagnostics.
- Review focus: check `api/package.json` scripts and `api/.env.example` for `SEC-4` compliance (no real credentials).
- Deviation from the plan: none.

## Increment 2: 2. Implement environment configuration (`api/src/config/env.js`)

- Commit: `843042e` feat(api): add environment configuration loader with PORT validation
- Changes:
  - `api/src/config/env.js`: exported `loadConfig(env)` returning validated `{ port, corsOrigin, nodeEnv }` with defaults (`3000`, `http://localhost:5173`, `development`) and strict integer `1..65535` validation for `PORT`.
- Decisions: coerced defined env values via `String(...).trim()` before checking so non-string inputs or whitespace-only values are handled safely.
- Tests: verified `npm --prefix api run lint` passes; unit tests (`T1`, `T2`) added in Step 5.
- Review focus: check `PORT` edge cases (`0`, `65536`, negative, decimal, non-numeric, blank).
- Deviation from the plan: none.

## Increment 3: 3. Implement health route, 404 handler, and centralized error handler

- Commit: `2b1c4f3` feat(api): add health route, 404 handler, and centralized error middleware
- Changes:
  - `api/src/routes/health.js`: added `healthRouter` serving `GET /` with `200` `{ status: 'ok', timestamp }`.
  - `api/src/middleware/notFound.js`: added `notFound` returning `404` `{ error: 'Not found' }`.
  - `api/src/middleware/errorHandler.js`: added `createErrorHandler({ logErrors })` and default `errorHandler` handling `entity.parse.failed` (`400`), `entity.too.large` (`413`), explicit `4xx` `{ error, details? }`, and `500` without leaking internals.
- Decisions: adopted critique suggestion to guard `if (res.headersSent) return next(err);` at the top of `errorHandler`.
- Tests: verified `npm --prefix api run lint` passes; integration tests (`T3`, `T5`, `T6`, `T7`) added in Step 5.
- Review focus: check `errorHandler` guarantees no stack traces or raw error messages leak for `>= 500` errors (`API-4`).
- Deviation from the plan: none.

## Increment 4: 4. Wire Express app factory (`api/src/app.js`) and server entrypoint (`api/src/server.js`)

- Commit: `e931dc6` feat(api): wire Express app factory and server entrypoint
- Changes:
  - `api/src/app.js`: exported `createApp({ corsOrigin, nodeEnv, enableLogging })` with `x-powered-by` disabled, restricted `cors()`, `morgan` logging, `express.json({ limit: '100kb' })`, `/api/health`, `notFound`, and `createErrorHandler({ logErrors: enableLogging })`.
  - `api/src/server.js`: loaded config via `loadConfig()`, initialized app via `createApp()`, and bound `app.listen(config.port)`.
- Decisions: adopted critique suggestion to register `morgan` before `express.json()` so malformed/oversized JSON requests are logged too when logging is enabled.
- Tests: verified `npm --prefix api run lint` passes; HTTP tests (`T3`–`T7`) added in Step 5.
- Review focus: middleware order (`cors` -> `morgan` -> `express.json` -> routes -> `notFound` -> `errorHandler`) and `SEC-5` headers/limits.
- Deviation from the plan: minor middleware reordering (`morgan` placed before `express.json()`) per critique suggestion; improves logging of `400`/`413` requests with zero interface change.

## Increment 5: 5. Write isolated `node:test` tests and verify all gates

- Commit: `0eedba5` test(api): add isolated env and app tests and restrict CORS header emission
- Changes:
  - `api/test/env.test.js`: added unit tests (`T1`, `T2`) for `loadConfig` defaults, valid overrides, and invalid `PORT` rejection.
  - `api/test/app.test.js`: added HTTP integration tests (`T3`–`T7`) for `/api/health`, `x-powered-by` omission, CORS allow/deny, `404` unknown route (with valid JSON body), `400` malformed JSON, `413` > `100kb` JSON, `500` unexpected async throw via `createErrorHandler({ logErrors: false })`, plus explicit `4xx` `{ error, details }` preservation.
  - `api/src/app.js`: wrapped `corsOrigin` as `cors({ origin: [corsOrigin] })` so `cors` validates the request `Origin` dynamically and omits `Access-Control-Allow-Origin` for disallowed origins (setting `Vary: Origin`).
- Decisions: adopted critique suggestion to verify explicit `4xx` `{ error, details }` preservation and valid JSON parsing alongside T1–T7.
- Tests: `T1`, `T2` (`api/test/env.test.js`, 3 tests) and `T3`–`T7` + `4xx details` (`api/test/app.test.js`, 7 tests) — 10 passed, 0 failed.
- Review focus: verify `cors({ origin: [corsOrigin] })` behavior for allowed vs. disallowed origins and confirm test servers close cleanly in `after()`.
- Deviation from the plan: passed `origin: [corsOrigin]` instead of bare string `origin: corsOrigin` to `cors()`, because `cors` with a single string emits a static `Access-Control-Allow-Origin` header even for disallowed origins; array form matches `T4` ("omitted for disallowed origins") with no interface change.

## Commands

| Command | Result |
| --- | --- |
| install: `npm --prefix api ci` | passed (150 packages, 0 vulnerabilities) |
| test: `npm --prefix api test` | 10 passed, 0 failed |
| lint: `npm --prefix api run lint` | no problems |

## Notes for testing

- Run `npm --prefix api ci` before testing on a clean checkout.
- No `api/.env` file or Firebase credentials are required to run tests or start the API in this increment.
- Start locally with `npm --prefix api run dev` (defaults to `http://localhost:3000`, CORS origin `http://localhost:5173`) and verify `GET http://localhost:3000/api/health`.

---
task: express-api-setup
artifact: pr
branch: express-api-setup
base: main
updated_commit: none
pr: https://github.com/AndreiGuineaV/turism-clasificat-spa/pull/1
---

# feat(api): scaffold Express 5 REST API with health endpoint and test suite

## Summary

Scaffolds the Express 5 REST API inside `api/` using ES Modules, layered source directories (`config/`, `middleware/`, `routes/`), restricted CORS, `100kb` JSON body limits, `morgan` request logging, environment configuration with validation, `GET /api/health`, centralized JSON error handling, ESLint v10 flat config, and isolated `node:test` suites.

## Changes

- `api/package.json`, `api/package-lock.json`, `api/eslint.config.js`, `api/.env.example`: configured `"type": "module"`, Node `>=22.0.0`, `express@^5.3.0`, `cors@^2.8.6`, `morgan@^1.12.1`, ESLint v10 flat config, native `--env-file-if-exists=.env` / `--watch` scripts, and environment template (`PORT`, `CORS_ORIGIN`, `GOOGLE_APPLICATION_CREDENTIALS`).
- `api/src/config/env.js`: added `loadConfig(env)` parsing and validating `PORT` (`1..65535`, default `3000`), `CORS_ORIGIN` (default `http://localhost:5173`), and `NODE_ENV` (default `development`).
- `api/src/routes/health.js`, `api/src/middleware/notFound.js`, `api/src/middleware/errorHandler.js`: added `GET /api/health` (`200` `{ status: "ok", timestamp }`), JSON `404` handler, and centralized `createErrorHandler` / `errorHandler` handling `400` malformed JSON, `413` oversized payload, explicit `4xx` `{ error, details? }`, and safe `500` responses without stack trace leaks.
- `api/src/app.js`, `api/src/server.js`: exported `createApp(options)` separately from `server.js`, disabled `x-powered-by`, restricted CORS to `[corsOrigin]`, enabled `morgan` logging outside tests, and capped JSON payloads at `100kb`.
- `api/test/env.test.js`, `api/test/app.test.js`: added 10 isolated `node:test` cases against `loadConfig` and `createApp` bound to ephemeral port `0` (requiring no `.env`, Firestore, or network).

## How to test

```bash
npm --prefix api ci
npm --prefix api run lint
npm --prefix api test
```

Manual checks (verified in `test-report.md`):
- Start the API without `api/.env` via `npm --prefix api start` (or `npm --prefix api run dev`) and verify `GET http://localhost:3000/api/health` returns `200` JSON with `{ status: "ok", timestamp }` and no `x-powered-by` header, CORS allows `http://localhost:5173` and omits the header for other origins, unknown routes return `404`, malformed JSON returns `400`, and JSON payloads over `100kb` return `413`.
- Optionally create a temporary `api/.env` with custom `PORT` and `CORS_ORIGIN` to confirm `--env-file-if-exists=.env` overrides apply, and verify invalid `PORT` values fail fast on startup.

## Quality gates

| Gate | Task file | Result |
| --- | --- | --- |
| Plan critique | `critique.md`, round 1 | approved |
| Code review | `review.md`, round 1 | approved |
| Tests | `test-report.md`, round 1 | pass |

## Tech debt

- None

## Follow-ups

- `firestore-connection`: initialize Firebase Admin SDK, add `firestore.rules`, and extend health/connectivity checks.

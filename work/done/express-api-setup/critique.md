---
task: express-api-setup
artifact: critique
round: 1
plan_version: 1
verdict: approved
---

# Plan critique: express-api-setup, round 1

## Checklist

| Check | Result | Notes |
| --- | --- | --- |
| Every requirement in `scope.md` is covered | pass | R1–R6 map cleanly to Steps 1–5 and Tests T1–T7 + CLI commands |
| One logical increment; existing behavior keeps working | pass | Strictly additive under `api/`; no existing files modified |
| Within the increment budget (files, lines, dependencies) | pass | ~115 production lines across 8 files; 3 runtime deps exempted for initial scaffold (`AGENTS.md`) |
| Testable: essential tests mapped to requirements, commands given | pass | T1–T7 cover success + security/error paths; `ci`, `lint`, `test` commands specified |
| Concise: under about 200 lines, snippets only for critical parts | pass | 180 lines; 3 short snippets (`loadConfig`, `createErrorHandler`, `createApp`), each <= 20 lines |
| Follows `docs/standards/` (rule IDs) | pass | Cites and adheres to `API-1`, `API-2`, `API-4`, `SEC-4`, `SEC-5`, `TEST-1..4` |
| Consistent with `docs/ARCHITECTURE.md` | pass | Matches `api/` Express ESM layout, `/api` prefix, port `3000`, CORS `http://localhost:5173` |
| No over-engineering | pass | Lean files, no unused folders or test-only hooks in `createApp()`; `createErrorHandler` factory avoids Windows `NODE_ENV=test` shell issues |
| Placeholders recorded, with what removes them | pass | No runtime placeholders required; `GOOGLE_APPLICATION_CREDENTIALS` documented in `.env.example` for `firestore-connection` |
| Snippets correct and secure | pass | Express 5 `entity.parse.failed` (400) and `entity.too.large` (413) verified; strict `PORT` regex + bounds; no stack traces exposed |
| Risks identified | pass | Covers Express 5 wildcard rules, cross-platform quiet test logs, and ephemeral server teardown |

## Required changes

| ID | Plan section | Problem | Required change |
| --- | --- | --- | --- |
| None | — | — | — |

## Suggestions

- Register `morgan` before `express.json()` in `api/src/app.js` so `400` malformed-JSON and `413` oversized-payload requests are logged too when logging is enabled.
- Add `if (res.headersSent) return next(err);` at the start of `errorHandler` as an Express safeguard.
- Consider asserting in `api/test/app.test.js` that explicit `4xx` errors preserve `{ error, details }` (`API-4`) and that valid JSON requests pass `express.json()` cleanly.

## Decision

`approved`: development can start. No required changes; all checklist items pass.

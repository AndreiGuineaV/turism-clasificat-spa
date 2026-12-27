---
task: express-api-setup
artifact: docs-update
pr: https://github.com/AndreiGuineaV/turism-clasificat-spa/pull/1
---

# Documentation update: express-api-setup

| Document | Change | Source |
| --- | --- | --- |
| `README.md` | Added `express-api-setup` feature row (`GET /api/health`, `api/`) and updated `api/.env` setup/configuration notes | `scope.md`, `plan.md`, `test-report.md` |
| `docs/ARCHITECTURE.md` | Updated Express REST API component layout and added decisions `D7` (Express 5 + `morgan` + `SEC-5` CORS array) and `D8` (Node native `--env-file-if-exists` & `--watch`) | `scope.md`, `dev-log.md` |
| `docs/ROADMAP.md` | Marked `express-api-setup` as `done` with PR `#1` (`firestore-connection` follow-up already scheduled as #3) | `pr.md`, `scope.md` |
| `docs/TECH_DEBT.md` | No changes (no open debt or accepted review debt) | `tech-debt.md`, `review.md` |
| `docs/KNOWN_ISSUES.md` | No changes (no known issues recorded) | `test-report.md` |

## Proposed standards changes

- `docs/standards/security.md` (`SEC-5`): consider updating the CORS example snippet from `cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:5173' })` to `cors({ origin: [corsOrigin] })` (array form) so `cors` omits `Access-Control-Allow-Origin` for disallowed origins rather than emitting a static header.

The task files move to `work/done/express-api-setup/` in the same commit.

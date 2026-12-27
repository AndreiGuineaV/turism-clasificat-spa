---
task: vue-app-setup
artifact: docs-update
pr: https://github.com/AndreiGuineaV/turism-clasificat-spa/pull/2
---

# Documentation update: vue-app-setup

| Document | Change | Source |
| --- | --- | --- |
| `README.md` | Added `vue-app-setup` feature row (`/`, `404`, `web/`) and updated `web/.env` setup/configuration notes | `scope.md`, `plan.md`, `test-report.md` |
| `docs/ARCHITECTURE.md` | Updated Vue 3 SPA component details and added decisions `D9` (Vuetify 3.13 + unified Vite/Vitest `jsdom` config) and `D10` (`apiClient.js` + no placeholder routes) | `scope.md`, `dev-log.md` |
| `docs/ROADMAP.md` | Marked `vue-app-setup` as `done` with PR `#2` (`read-ui-catalog` and `auth-ui-guards` follow-ups already scheduled as #5 and #8) | `pr.md`, `scope.md` |
| `docs/TECH_DEBT.md` | No changes (no open debt or accepted review debt) | `tech-debt.md`, `review.md` |
| `docs/KNOWN_ISSUES.md` | No changes (no known issues recorded) | `test-report.md` |

## Proposed standards changes

- None

The task files move to `work/done/vue-app-setup/` in the same commit.

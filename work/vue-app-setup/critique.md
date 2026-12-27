---
task: vue-app-setup
artifact: critique
round: 1
plan_version: 1
verdict: approved
---

# Plan critique: vue-app-setup, round 1

## Checklist

| Check | Result | Notes |
| --- | --- | --- |
| Every requirement in `scope.md` is covered | pass | R1–R6 map cleanly to Steps 1–4, Tests T1–T6, and CLI commands |
| One logical increment; existing behavior keeps working | pass | Strictly additive under `web/`; `api/` untouched and verified via regression commands |
| Within the increment budget (files, lines, dependencies) | pass | ~250–270 production lines across 9 files; runtime deps exempted for initial scaffold (`AGENTS.md`) |
| Testable: essential tests mapped to requirements, commands given | pass | T1–T6 cover success and error/404 paths; `ci`, `lint`, `test`, `build`, and `api/` commands specified |
| Concise: under about 200 lines, snippets only for critical parts | pass | 160 lines; 2 concise critical snippets (`vite.config.js`, `apiClient.js`) |
| Follows `docs/standards/` (rule IDs) | pass | Adheres to `VUE-1`, `VUE-2`, `VUE-5`, `SEC-4`, `SEC-6`, `TEST-1..5`, `GIT-1..4` |
| Consistent with `docs/ARCHITECTURE.md` | pass | Matches Vue 3 + Vue Router + Pinia + Vuetify 3 SPA, Vite `/api` proxy, and `apiClient.js` |
| No over-engineering | pass | Unified `vite.config.js` for Vite/Vitest, no dead placeholder routes, lean `apiClient.js` |
| Placeholders recorded, with what removes them | pass | No runtime placeholders required |
| Snippets correct and secure | pass | `test.server.deps.inline: ['vuetify']` matches Vitest 5; `.json().catch(() => null)` safely handles Vite proxy 502/empty responses |
| Risks identified | pass | Covers `jsdom` Vuetify CSS/layout stubs, Vite 8 + `vite-plugin-vuetify` build check, and empty responses |

## Required changes

| ID | Plan section | Problem | Required change |
| --- | --- | --- | --- |
| None | — | — | — |

## Suggestions

- In `web/test/HomeView.test.js`, mock `fetch` via `vi.stubGlobal('fetch', ...)` (and restore in `afterEach`) so `HomeView` exercises the real `apiClient.js` without needing extra test props.
- In `web/src/App.vue`, ensure `<v-navigation-drawer>` uses `temporary` and closes when navigating on mobile, and keep `HomeView.vue` concise so production code stays well below the ~300-line budget.

## Decision

`approved`: development can start. No required changes; all checklist items pass.

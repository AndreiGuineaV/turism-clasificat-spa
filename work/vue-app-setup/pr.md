---
task: vue-app-setup
artifact: pr
branch: vue-app-setup
base: main
updated_commit: none
pr: https://github.com/AndreiGuineaV/turism-clasificat-spa/pull/2
---

# feat(web): scaffold Vue 3 + Vuetify 3 SPA with Vite proxy and Vitest suite

## Summary

Scaffolds the responsive Romanian Vue 3 + Vuetify 3 single-page application in `web/`, wired with Vite 8, Pinia 4, Vue Router 5, custom `turismLight` theme and `@mdi/font` icons, Vite `/api` proxy to `http://localhost:3000`, `apiClient.js` health check, ESLint v10 flat config, and isolated Vitest (`jsdom`) tests.

## Changes

- `web/package.json`, `web/package-lock.json`, `web/vite.config.js`, `web/eslint.config.js`, `web/index.html`, `web/.env.example`: configured ESM Vue 3.5 / Vue Router 5 / Pinia 4 / Vuetify 3.13 / `@mdi/font` project, Vite `/api` proxy (`localhost:5173` -> `localhost:3000`), Vitest (`jsdom`, `server.deps.inline: ['vuetify']`), ESLint flat config (`eslint-plugin-vue`), Romanian HTML shell (`lang="ro"`), and environment template (`VITE_API_BASE_URL` and empty Firebase Auth placeholders).
- `web/src/plugins/vuetify.js`, `web/src/services/apiClient.js`: added `createAppVuetify()` with `@mdi/font` and custom `turismLight` theme (`primary: '#0F766E'`, semantic status colors), plus `ApiError`, `apiRequest()`, and `checkHealth()` with structured error handling for HTTP and network failures.
- `web/src/router/index.js`, `web/src/App.vue`, `web/src/views/HomeView.vue`, `web/src/views/NotFoundView.vue`, `web/src/main.js`: implemented `/` (`HomeView`) and catch-all 404 (`NotFoundView`) routes, responsive Vuetify shell (`v-app`, `v-app-bar`, mobile `v-navigation-drawer`, `v-main`, `v-footer`), and Romanian landing view displaying live API status (`API conectat` / `API indisponibil`).
- `web/test/setup.js`, `web/test/apiClient.test.js`, `web/test/HomeView.test.js`, `web/test/App.test.js`: added `ResizeObserver`/`matchMedia` stubs and 7 isolated Vitest unit and component tests covering `apiClient`, `HomeView`, and `App` shell/router behavior.

## How to test

```bash
npm --prefix web ci
npm --prefix web run lint
npm --prefix web test
npm --prefix web run build
```

Regression check for API:
```bash
npm --prefix api ci
npm --prefix api run lint
npm --prefix api test
```

Manual checks (verified in `test-report.md`):
- Start `npm --prefix api run dev` (port `3000`) and `npm --prefix web run dev` (port `5173`), confirm `GET http://127.0.0.1:5173/api/health` proxies to Express (`200`), and open `http://localhost:5173` on desktop (`1440px`) and mobile (`360px`) to confirm `API conectat`, `#0F766E` theme, mobile drawer icon, and zero horizontal overflow/console errors.
- Navigate to `/inexistent` to verify the Romanian 404 view and link back to `/`.
- Stop the Express API and reload `http://localhost:5173` to verify graceful `API indisponibil` fallback.

## Quality gates

| Gate | Task file | Result |
| --- | --- | --- |
| Plan critique | `critique.md`, round 1 | approved |
| Code review | `review.md`, round 1 | approved |
| Tests | `test-report.md`, round 1 | pass |

## Tech debt

- None

## Follow-ups

- `read-ui-catalog`: add catalog/checker views, reusable Vuetify cards/badges, and Pinia read stores on top of `apiClient.js`.
- `auth-ui-guards`: wire Firebase Authentication, Pinia auth store, login/register routes, and `router.beforeEach` guards.

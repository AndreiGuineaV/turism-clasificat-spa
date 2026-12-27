---
task: vue-app-setup
artifact: dev-log
plan_version: 1
round: 1
status: done
---

# Development log: vue-app-setup

One entry per increment, in commit order: a plan step, or a fix in a fix round. The code review reads the increments one by one, so each entry says what the reviewer needs to know about its commit.

## Increment 1: 1. Initialize `web/` package, Vite/Vitest config, ESLint, HTML, and `.env.example`

- Commit: `b93a192` chore(web): initialize Vue 3, Vite, Vuetify 3, ESLint, and Vitest scaffold
- Changes:
  - `web/package.json`: configured ESM `"type": "module"`, Node `>=22.0.0`, Vue 3.5 / Vue Router 5 / Pinia 4 / Vuetify 3.13 / `@mdi/font` runtime deps, Vite 8 / `vite-plugin-vuetify` / Vitest 5 / `@vue/test-utils` / `jsdom` / ESLint v10 + `eslint-plugin-vue` dev deps, and `dev`/`build`/`preview`/`test`/`lint` scripts.
  - `web/package-lock.json`: generated lockfile via `npm --prefix web install` (0 production vulnerabilities via `npm audit --omit=dev`).
  - `web/eslint.config.js`: added ESLint v10 flat config with `js.configs.recommended` and `pluginVue.configs['flat/recommended']`.
  - `web/.env.example`: documented `VITE_API_BASE_URL=/api` and empty Firebase Web Auth placeholders (`SEC-4`).
  - `web/index.html`: added Romanian HTML5 entrypoint (`lang="ro"`).
  - `web/vite.config.js`: configured `@vitejs/plugin-vue`, `vuetify({ autoImport: true })`, `@` alias, `/api` proxy to `http://localhost:3000`, and Vitest (`jsdom`, `setupFiles`, `server.deps.inline: ['vuetify']`).
- Decisions: pinned `jsdom@^29.1.1` (Node `>=24.0.0` engine support) instead of `31.3.0` which warned on Node `24.13.0`.
- Tests: verified `npm --prefix web run lint` exits `0` with zero diagnostics.
- Review focus: check `web/.env.example` (`SEC-4`), Vite `/api` proxy target (`http://localhost:3000`), and Vitest `server.deps.inline: ['vuetify']`.
- Deviation from the plan: used devDependency `jsdom@^29.1.1` instead of `^31.3.0` to match local Node `24.13.0` engine constraints; no behavioral impact.

## Increment 2: 2. Configure Vuetify 3 plugin (`vuetify.js`) and HTTP client (`apiClient.js`)

- Commit: `22780bc` feat(web): add Vuetify 3 tourism theme plugin and HTTP API client
- Changes:
  - `web/src/plugins/vuetify.js`: exported `turismLightTheme`, `createAppVuetify()`, and default Vuetify instance with `@mdi/font` icons and Romanian tourism trust palette.
  - `web/src/services/apiClient.js`: exported `ApiError`, `apiRequest(path, options)`, and `checkHealth()` targeting `VITE_API_BASE_URL` (default `/api`) with safe JSON parsing and structured error reporting.
- Decisions: exported `createAppVuetify()` factory so tests can mount components with fresh isolated Vuetify instances (`TEST-4`).
- Tests: verified `npm --prefix web run lint` passes; unit tests (`T1`, `T2`) added in Step 4.
- Review focus: verify `apiClient.js` handles non-JSON/empty error responses (such as Vite proxy 502 when API is offline) and network failures without throwing raw `SyntaxError`/`TypeError`.
- Deviation from the plan: none.

## Increment 3: 3. Implement Vue Router, responsive Romanian shell (`App.vue`), views, and `main.js`

- Commit: `50c3bd9` feat(web): implement router, responsive Romanian shell, and views
- Changes:
  - `web/src/router/index.js`: exported `routes`, `createAppRouter(history)`, and default router with `/` (`HomeView`) and catch-all `/:pathMatch(.*)*` (`NotFoundView`).
  - `web/src/App.vue`: built responsive Vuetify 3 shell (`v-app`, `v-app-bar` with mobile hamburger toggle, `v-navigation-drawer temporary` closing on click, `v-main`, `v-footer`) in Romanian.
  - `web/src/views/HomeView.vue`: built Romanian landing overview (vouchers + benefits vs. drawbacks) with live `checkHealth()` status chip (`Se verifică conexiunea cu API-ul...`, `API conectat`, `API indisponibil`).
  - `web/src/views/NotFoundView.vue`: built Romanian 404 card with `<v-btn :to="{ name: 'home' }">`.
  - `web/src/main.js`: registered Pinia, Vue Router, and Vuetify on the Vue 3 app instance.
- Decisions: adopted critique suggestion to close the temporary mobile drawer on navigation click and kept views concise to stay within the ~300-line budget (293 production lines total across 9 files).
- Tests: verified `npm --prefix web run lint` (0 issues) and `npm --prefix web run build` (503ms); component/router tests (`T3`–`T6`) added in Step 4.
- Review focus: verify responsive Vuetify grid classes (`cols="12" md="6"`, `d-md-none`, `d-none d-md-flex`), Romanian UI copy (`VUE-5`), and absence of `v-html` (`SEC-6`).
- Deviation from the plan: none.

## Increment 4: 4. Write isolated Vitest tests and verify all gates

- Commit: `ec9aa71` test(web): add isolated Vitest suites for apiClient, HomeView, and App shell
- Changes:
  - `web/test/setup.js`: added `ResizeObserver` and `window.matchMedia` stubs for `jsdom` + Vuetify 3.
  - `web/test/apiClient.test.js`: added unit tests (`T1`, `T2`) for `checkHealth()` `200 OK`, `apiRequest()` `400` structured `ApiError`, and network failure (`status: 0`).
  - `web/test/HomeView.test.js`: added component tests (`T3`, `T4`) verifying Romanian overview text, `API conectat`, and `API indisponibil` using `vi.spyOn(globalThis, 'fetch')`.
  - `web/test/App.test.js`: added shell/router tests (`T5`, `T6`) verifying brand/navigation, `/` -> `HomeView`, and `/inexistent` -> Romanian `NotFoundView` with link back to `/`.
- Decisions: used `vi.spyOn(globalThis, 'fetch')` + `vi.restoreAllMocks()` (instead of `vi.unstubAllGlobals()`) and assigned `globalThis.ResizeObserver` in `setup.js` so the `ResizeObserver` mock persists across all tests in a file.
- Tests: `T1`–`T6` across 3 files (7 passed, 0 failed) plus existing `api/` suite (10 passed, 0 failed).
- Review focus: check test isolation (fresh Pinia/Router/Vuetify instances per mount, restored `fetch` spies) and user-visible Romanian assertions (`TEST-3..5`).
- Deviation from the plan: none.

## Commands

| Command | Result |
| --- | --- |
| build: `npm --prefix web run build` | passed (470ms, `web/dist/` generated) |
| test: `npm --prefix web test` | 7 passed, 0 failed |
| lint: `npm --prefix web run lint` | no problems |
| regression: `npm --prefix api run lint` & `npm --prefix api test` | no problems; 10 passed, 0 failed |

## Notes for testing

- Run `npm --prefix web ci` before testing on a clean checkout.
- No `web/.env` file or live API is required to run `npm --prefix web test`, `lint`, or `build`.
- For live proxy verification, start both `npm --prefix api run dev` (port `3000`) and `npm --prefix web run dev` (port `5173`), then open `http://localhost:5173` (expect `API conectat`) and stop the API to confirm `API indisponibil`, plus visit `/inexistent` to verify the Romanian 404 screen and mobile/desktop responsiveness (`360px` / `1440px`).

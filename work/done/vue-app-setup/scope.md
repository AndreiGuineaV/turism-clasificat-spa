---
task: vue-app-setup
artifact: scope
version: 1
status: confirmed
branch: vue-app-setup
roadmap_item: vue-app-setup
---

# Scope: Vue 3 SPA scaffold (`vue-app-setup`)

## Goal

Developers can install, lint, test, build, and run the responsive Romanian Vue 3 + Vuetify 3 SPA shell in `web/`, wired with Pinia, Vue Router, Vite `/api` proxying, and a live `GET /api/health` check through `apiClient.js`.

## Requirements

| ID | Requirement | Acceptance criterion |
| --- | --- | --- |
| R1 | Configure `web/package.json` (`"type": "module"`) with Vue 3, Vue Router, Pinia, Vuetify 3 (`3.13.x`), `@mdi/font`, Vite (`vite-plugin-vuetify`), ESLint flat config (`eslint-plugin-vue`), Vitest (`jsdom`, `@vue/test-utils`), `/api` proxy to `http://localhost:3000`, and `dev`, `build`, `test` (`vitest run`), `lint` scripts. | Given installed dependencies (`npm --prefix web ci`), when `npm --prefix web run lint`, `npm --prefix web test`, and `npm --prefix web run build` run, then all three exit non-interactively with code `0` and zero lint diagnostics. |
| R2 | Provide `web/.env.example` (`VITE_API_BASE_URL`, Firebase Web Auth keys with empty placeholders) and `web/src/services/apiClient.js` exposing `apiRequest(path, options)` and `checkHealth()` targeting `VITE_API_BASE_URL` (default `/api`) (`VUE-2`, `SEC-4`). | Given mocked `fetch` responses for `200` JSON, non-2xx JSON errors, and network failures, when `apiRequest()` or `checkHealth()` runs, then valid JSON resolves and errors reject with structured status and message fields. |
| R3 | Configure Vuetify 3 in `web/src/plugins/vuetify.js` with `@mdi/font` icons and a custom Romanian tourism trust light theme (deep teal primary, warm amber accent, semantic status colors, light neutral background) registered in `web/src/main.js` with Pinia and Vue Router (`VUE-5`). | Given the initialized Vue application, when Vuetify renders themed components and MDI icons, then the custom theme palette and icon set apply without console warnings or missing-plugin errors. |
| R4 | Build a responsive Romanian shell in `web/src/App.vue` (`v-app`, `v-app-bar`, mobile `v-navigation-drawer`, `v-main`, `v-footer`) and configure `web/src/router/index.js` with `/` (`HomeView.vue`) and a catch-all 404 route (`NotFoundView.vue`) (`VUE-1`, `VUE-5`). | Given mobile (`360px`) and desktop (`1440px`) viewports, when visiting `/` or an unmatched path, then the layout renders without horizontal overflow and displays `HomeView` or the Romanian 404 screen with a link back to `/`. |
| R5 | Implement `web/src/views/HomeView.vue` in Romanian introducing **TurismClasificat** (vacation vouchers & official classification benefits vs. drawbacks overview) and checking `GET /api/health` via `apiClient.js` on mount with loading, connected, and offline states (`VUE-1`, `VUE-2`, `VUE-5`). | Given mocked API health success and failure responses, when `HomeView` mounts, then it displays the Romanian overview and renders an online indicator (`API conectat`) on `200` or an offline indicator (`API indisponibil`) on failure. |
| R6 | Add isolated Vitest tests in `web/test/` using `jsdom`, a global `ResizeObserver` stub (`web/test/setup.js`), and mocked `fetch` covering `apiClient`, `HomeView`, and router/shell behavior on user-visible Romanian text (`TEST-1..5`). | Given no running backend or `web/.env`, when `npm --prefix web test` executes, then all unit and component tests pass deterministically and exit without watch mode. |

## Out of scope

- Accommodations catalog, search/filter UI, detail screen, and Pinia read stores (`read-ui-catalog`).
- Firebase Web SDK initialization, login/register screens, Pinia auth store, and route navigation guards (`auth-ui-guards`).
- Placeholder routes/views for `/catalog` or `/login` (added in their respective tasks to avoid dead links).
- Authenticated CRUD forms/dialogs (`crud-ui-management`) and form validation rules (`frontend-validation-ux`).
- Vuetify 4 migration (project standards and architecture pin Vuetify 3).

## Options considered

| Option | Pros | Cons | Decision |
| --- | --- | --- | --- |
| Vuetify `3.13.8` (`vuetify@^3.13.8`) vs Vuetify `4.4.2` | Matches `AGENTS.md`, `ARCHITECTURE.md`, and `VUE-5`; full `vite-plugin-vuetify@^2.1.3` and Vue `3.5.x` compatibility | Not the newest major version | **chosen** (`vuetify@^3.13.8`) |
| `jsdom` `31.3.0` vs `happy-dom` `21.0.4` for Vitest | Highest DOM spec compliance with Vuetify 3 layout components | Slightly slower startup than `happy-dom` | **chosen** (`jsdom` + `ResizeObserver` stub) |
| Custom Romanian tourism trust theme vs default Vuetify theme | Immediate visual identity aligned with voucher eligibility statuses | Small extra config in `vuetify.js` | **chosen** (custom theme) |
| Include lightweight `apiClient.js` + `/api/health` check vs static-only shell | Proves Vite `/api` proxy and `VUE-2` client early without dead routes | One small service file added upfront | **chosen** (with `/api/health` check) |
| Only `/` + `404` routes vs placeholder `/catalog` & `/login` routes | Zero dead links, zero placeholder tech debt | Full nav appears incrementally in tasks #5 and #8 | **chosen** (`/` + `404` only) |

Sources:

- https://vuejs.org/guide/quick-start.html
- https://vuetifyjs.com/en/getting-started/installation/
- https://router.vuejs.org/installation.html
- https://pinia.vuejs.org/getting-started.html
- https://vitest.dev/guide/
- https://eslint.vuejs.org/user-guide/
- https://vite.dev/config/server-options.html#server-proxy

## Constraints and assumptions

- Runtime: Node.js `>= 22` (local: `v24.13.0`, npm `11.6.2`).
- Must adhere to `VUE-1`, `VUE-2`, `VUE-5`, `SEC-4`, `SEC-6`, `TEST-1..5`, and `GIT-1..4`.
- All visible UI text is in clear, natural Romanian; code, comments, and docs are in English.
- `web/package-lock.json` is committed so `npm --prefix web ci` works deterministically; `web/dist/` and `web/.env` remain gitignored.

## Impact

- Code areas touched: new `web/` directory (`package.json`, `package-lock.json`, `.env.example`, `index.html`, `vite.config.js`, `eslint.config.js`, `src/main.js`, `src/plugins/vuetify.js`, `src/router/index.js`, `src/services/apiClient.js`, `src/App.vue`, `src/views/HomeView.vue`, `src/views/NotFoundView.vue`, `test/`).
- Blast radius: low — additive scaffold in a new `web/` directory; no `api/` or existing files modified.
- Increment budget: fits (8 app source files + `vite.config.js`/`package.json`, ~260 lines of production code; `vue-app-setup` is exempted from the 1-runtime-dependency cap in `AGENTS.md`).

## Split and placeholders

None — the `vue-app-setup` scaffold fits cleanly within the increment budget with no placeholder routes or tech debt.

## Follow-ups

- `read-ui-catalog`: add catalog/checker views, reusable Vuetify cards/badges, and Pinia read stores on top of `apiClient.js`.
- `auth-ui-guards`: wire Firebase Authentication, Pinia auth store, login/register routes, and `router.beforeEach` guards.

## Open questions

- None

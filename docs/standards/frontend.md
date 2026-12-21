# Vue 3 frontend standards

Scope: Vue 3 SPA (`web/`), Vuetify 3 UI, Pinia stores, Vue Router, and API communication. Rule IDs (`VUE-<n>`) are cited in plans, critiques, and reviews.

## VUE-1. Vue 3 Composition API with `<script setup>`

Write all components using `<script setup>` and the Composition API. Keep components focused and reusable; place shared domain UI (e.g., eligibility badge, benefits/drawbacks comparison, accommodation card) in `web/src/components/` and route screens in `web/src/views/`.

```vue
<script setup>
defineProps({
  status: { type: String, required: true },
  vouchersAccepted: { type: Boolean, required: true },
});
</script>
```

Source: https://vuejs.org/guide/essentials/component-basics.html

## VUE-2. All data reads and writes go through the Express API

Components and Pinia stores communicate with the backend exclusively through a dedicated HTTP client (`web/src/services/apiClient.js`) targeting `/api/*`. Never import Firestore SDK write/read functions in `web/`; Firebase Web SDK in `web/` is used strictly for Firebase Authentication.

```javascript
// web/src/services/apiClient.js
const response = await fetch(`${API_BASE}/accommodations`, { headers });
```

Source: `docs/ARCHITECTURE.md` (D2)

## VUE-3. Centralized state in Pinia stores

Keep shared application state (accommodations list, classification types, filters/sort state, auth session, loading/error states) in Pinia setup stores under `web/src/stores/`. Views read reactive store state and trigger store actions instead of calling `fetch` directly inside templates.

```javascript
export const useAccommodationsStore = defineStore('accommodations', () => {
  const items = ref([]);
  const loading = ref(false);
  async function fetchAll(params) { /* ... */ }
  return { items, loading, fetchAll };
});
```

Source: https://pinia.vuejs.org/core-concepts/

## VUE-4. Route protection with Vue Router navigation guards

Mark routes that create, edit, or manage entities with `meta: { requiresAuth: true }` and enforce access in a global `router.beforeEach` guard that redirects unauthenticated users to `/login` while preserving the intended destination (`redirect` query param).

```javascript
router.beforeEach((to) => {
  const auth = useAuthStore();
  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    return { name: 'login', query: { redirect: to.fullPath } };
  }
});
```

Source: https://router.vuejs.org/guide/advanced/navigation-guards.html

## VUE-5. Responsive Vuetify 3 layout and Romanian user interface

Use Vuetify 3 grid (`v-container`, `v-row`, `v-col` with responsive breakpoints `cols`, `sm`, `md`, `lg`) and Material components so every screen adapts cleanly from mobile (`360px`) to desktop (`1440px`) without horizontal overflow. All visible labels, buttons, empty states, and validation/error messages are written in natural, clear Romanian.

```vue
<v-row>
  <v-col cols="12" md="6" lg="4" v-for="item in items" :key="item.id">
    <AccommodationCard :accommodation="item" />
  </v-col>
</v-row>
```

Source: https://vuetifyjs.com/en/components/grids/

## VUE-6. Client-side validation aligned with API errors

Every form validates inputs on the client with Vuetify `:rules` before submission and maps structured API errors (`400`, `401`, `403`, `409`, `500`) into clear Romanian field hints or alert banners so the user always knows what failed and how to fix it.

```javascript
const nameRules = [
  (v) => Boolean(v && v.trim().length >= 3) || 'Numele unității trebuie să aibă cel puțin 3 caractere.',
];
```

Source: Project UX & validation requirements

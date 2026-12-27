import { flushPromises, mount } from '@vue/test-utils';
import { createPinia } from 'pinia';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createMemoryHistory } from 'vue-router';

import App from '@/App.vue';
import { createAppVuetify } from '@/plugins/vuetify';
import { createAppRouter } from '@/router';

describe('App shell and router', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  async function mountAppAt(initialPath) {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ status: 'ok', timestamp: '2026-12-27T12:00:00.000Z' }),
    });

    const router = createAppRouter(createMemoryHistory());
    await router.push(initialPath);
    await router.isReady();

    const wrapper = mount(App, {
      global: {
        plugins: [createPinia(), router, createAppVuetify()],
      },
    });
    await flushPromises();
    return { wrapper, router };
  }

  it('renders Romanian brand and navigation and mounts HomeView at /', async () => {
    // Act
    const { wrapper } = await mountAppAt('/');

    // Assert
    const text = wrapper.text();
    expect(text).toContain('TurismClasificat');
    expect(text).toContain('Acasă');
    expect(text).toContain('API conectat');
  });

  it('renders Romanian NotFoundView with link back to / for unknown routes', async () => {
    // Act
    const { wrapper, router } = await mountAppAt('/inexistent');

    // Assert
    expect(router.currentRoute.value.name).toBe('not-found');
    expect(wrapper.text()).toContain('Pagina nu a fost găsită');
    expect(wrapper.text()).toContain('Înapoi la pagina principală');
    expect(wrapper.find('a[href="/"]').exists()).toBe(true);
  });
});

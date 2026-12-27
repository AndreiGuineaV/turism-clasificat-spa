import { flushPromises, mount } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { createAppVuetify } from '@/plugins/vuetify';
import HomeView from '@/views/HomeView.vue';

describe('HomeView', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders Romanian TurismClasificat overview and API conectat on health success', async () => {
    // Arrange
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ status: 'ok', timestamp: '2026-12-27T12:00:00.000Z' }),
    });

    // Act
    const wrapper = mount(HomeView, {
      global: { plugins: [createAppVuetify()] },
    });
    await flushPromises();

    // Assert
    const text = wrapper.text();
    expect(text).toContain('Verifică clasificarea oficială pentru vouchere de vacanță');
    expect(text).toContain('Beneficiile clasificării oficiale');
    expect(text).toContain('Limitări și condiții frecvente');
    expect(text).toContain('API conectat');
  });

  it('renders API indisponibil when health check fails', async () => {
    // Arrange
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Network error'));

    // Act
    const wrapper = mount(HomeView, {
      global: { plugins: [createAppVuetify()] },
    });
    await flushPromises();

    // Assert
    expect(wrapper.text()).toContain('API indisponibil');
  });
});

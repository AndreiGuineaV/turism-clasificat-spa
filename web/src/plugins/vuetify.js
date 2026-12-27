import '@mdi/font/css/materialdesignicons.css';
import 'vuetify/styles';

import { createVuetify } from 'vuetify';
import { aliases, mdi } from 'vuetify/iconsets/mdi';

export const turismLightTheme = {
  dark: false,
  colors: {
    primary: '#0F766E',
    secondary: '#1E293B',
    accent: '#D97706',
    background: '#F8FAFC',
    surface: '#FFFFFF',
    success: '#15803D',
    warning: '#B45309',
    error: '#B91C1C',
    info: '#0369A1',
  },
};

export function createAppVuetify() {
  return createVuetify({
    icons: {
      defaultSet: 'mdi',
      aliases,
      sets: { mdi },
    },
    theme: {
      defaultTheme: 'turismLight',
      themes: {
        turismLight: turismLightTheme,
      },
    },
  });
}

export default createAppVuetify();

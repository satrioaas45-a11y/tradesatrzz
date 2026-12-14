import { create } from 'zustand';
import { storageService } from '@/services/storageService';

const defaults = {
  theme: 'dark',
  currency: 'USD',
  timezone: 'auto',
  preferences: { defaultSymbol: 'XAUUSD', defaultFees: 0 },
  profile: { name: '', tradingStyle: 'Day Trading', primaryMarket: 'Forex', bio: '' },
};

function load() {
  const saved = storageService.get('settings') || {};
  return {
    theme: saved.theme === 'light' ? 'light' : 'dark',
    currency: saved.currency ?? defaults.currency,
    timezone: saved.timezone ?? defaults.timezone,
    preferences: { ...defaults.preferences, ...saved.preferences },
    profile: { ...defaults.profile, ...saved.profile },
  };
}

function persist(state) {
  const { theme, currency, timezone, preferences, profile } = state;
  storageService.set('settings', { theme, currency, timezone, preferences, profile });
}

export const useSettingsStore = create((set, get) => ({
  ...load(),
  setTheme: (theme) => {
    set({ theme });
    persist(get());
  },
  toggleTheme: () => {
    set({ theme: get().theme === 'dark' ? 'light' : 'dark' });
    persist(get());
  },
  setCurrency: (currency) => {
    set({ currency });
    persist(get());
  },
  setTimezone: (timezone) => {
    set({ timezone });
    persist(get());
  },
  updatePreferences: (values) => {
    set({ preferences: { ...get().preferences, ...values } });
    persist(get());
  },
  updateProfile: (values) => {
    set({ profile: { ...get().profile, ...values } });
    persist(get());
  },
}));
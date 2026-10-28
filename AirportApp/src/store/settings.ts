import { create } from 'zustand';
import type { Language } from '../i18n';

interface SettingsState {
  language: Language;
  setLanguage: (language: Language) => void;
}

export const useSettings = create<SettingsState>(set => ({
  language: 'ro',
  setLanguage: language => set({ language }),
}));

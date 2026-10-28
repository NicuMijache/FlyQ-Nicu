import { useSettings } from '../store/settings';
import { en } from './en';
import { ro, type TranslationKey } from './ro';

export type Language = 'ro' | 'en';

const dictionaries: Record<Language, Record<TranslationKey, string>> = { ro, en };

export function translate(language: Language, key: TranslationKey): string {
  return dictionaries[language][key];
}

export function useT() {
  const language = useSettings(state => state.language);
  return (key: TranslationKey) => translate(language, key);
}

export type { TranslationKey };

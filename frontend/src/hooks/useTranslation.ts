import { create } from 'zustand';
import { Language, getTranslation, formatTranslation } from '../i18n/translations';

const STORAGE_KEY = 'haramaya-language';
export const languageOptions: { value: Language; label: string }[] = [
  { value: 'en', label: 'English' },
  { value: 'am', label: 'አማርኛ' },
  { value: 'fr', label: 'Français' },
  { value: 'so', label: 'Soomaali' },
  { value: 'om', label: 'Afaan Oromoo' },
];

function getStoredLanguage(): Language {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return languageOptions.find(option => option.value === stored)?.value ?? 'en';
  } catch {
    return 'en';
  }
}

interface LanguageState {
  language: Language;
  setLanguage: (lang: Language) => void;
}

const useLanguageStore = create<LanguageState>((set) => ({
  language: getStoredLanguage(),
  setLanguage: (language) => {
    localStorage.setItem(STORAGE_KEY, language);
    set({ language });
  },
}));

export function useTranslation() {
  const { language, setLanguage } = useLanguageStore();

  // The page always renders English; Google Translate then translates the whole page
  // into the selected language, so text is never translated twice.
  const t = (key: string, params?: Record<string, string | number>): string => {
    const translation = getTranslation('en', key);
    if (params) {
      return formatTranslation(translation, params);
    }
    return translation;
  };

  return {
    t,
    language,
    setLanguage,
  };
}

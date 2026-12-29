import type { Language } from './translations';

declare global {
  interface Window {
    googleTranslateElementInit?: () => void;
    google?: {
      translate?: {
        TranslateElement: new (options: Record<string, unknown>, elementId: string) => unknown;
      };
    };
  }
}

const CONTAINER_ID = 'google_translate_element';
const SCRIPT_ID = 'google-translate-script';
const SCRIPT_SRC = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
const SUPPORTED_LANGUAGES = 'en,am,fr,so,om';

let scriptPromise: Promise<void> | null = null;

function ensureContainer() {
  if (document.getElementById(CONTAINER_ID)) return;
  const container = document.createElement('div');
  container.id = CONTAINER_ID;
  container.setAttribute('aria-hidden', 'true');
  document.body.appendChild(container);
}

function loadGoogleTranslate() {
  if (scriptPromise) return scriptPromise;
  scriptPromise = new Promise<void>((resolve, reject) => {
    ensureContainer();
    window.googleTranslateElementInit = () => {
      if (window.google?.translate) {
        new window.google.translate.TranslateElement(
          { pageLanguage: 'en', includedLanguages: SUPPORTED_LANGUAGES, autoDisplay: false },
          CONTAINER_ID,
        );
      }
      resolve();
    };
    const script = document.createElement('script');
    script.id = SCRIPT_ID;
    script.src = SCRIPT_SRC;
    script.async = true;
    script.onerror = () => {
      scriptPromise = null;
      reject(new Error('Google Translate could not be loaded'));
    };
    document.body.appendChild(script);
  });
  return scriptPromise;
}

function waitForLanguageSelect(timeoutMs = 10000) {
  return new Promise<HTMLSelectElement>((resolve, reject) => {
    const started = Date.now();
    const check = () => {
      const select = document.querySelector<HTMLSelectElement>('select.goog-te-combo');
      if (select && select.options.length > 0) return resolve(select);
      if (Date.now() - started > timeoutMs) return reject(new Error('Google Translate did not start'));
      window.setTimeout(check, 150);
    };
    check();
  });
}

function setTranslateCookie(language: Language) {
  const value = language === 'en' ? '' : `/en/${language}`;
  const expires = language === 'en' ? 'Thu, 01 Jan 1970 00:00:00 GMT' : '';
  const base = `googtrans=${value}; path=/${expires ? `; expires=${expires}` : ''}`;
  document.cookie = base;
  const host = window.location.hostname;
  if (host.includes('.')) document.cookie = `${base}; domain=.${host}`;
}

export async function applyPageLanguage(language: Language) {
  document.documentElement.lang = language;
  setTranslateCookie(language);

  if (language === 'en' && !scriptPromise) return;

  await loadGoogleTranslate();
  const select = await waitForLanguageSelect();
  if (select.value === language) return;
  select.value = language;
  select.dispatchEvent(new Event('change'));
}

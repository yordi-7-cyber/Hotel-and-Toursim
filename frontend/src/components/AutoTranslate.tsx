import { useEffect, useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { applyPageLanguage } from '../i18n/googleTranslate';
import { useTranslation } from '../hooks/useTranslation';
import type { Language } from '../i18n/translations';

const ERROR_LABELS: Record<Language, string> = {
  en: 'Translation is unavailable right now. Check your connection.',
  am: 'ትርጉም አሁን አይገኝም። ግንኙነትዎን ያረጋግጡ።',
  fr: 'La traduction est indisponible. Vérifiez votre connexion.',
  so: 'Turjumaaddu hadda lama heli karo. Hubi xiriirkaaga.',
  om: 'Hiikkaan amma hin argamu. Walqunnamtii kee mirkaneessi.',
};

export function AutoTranslate() {
  const { language } = useTranslation();
  const [failedLanguage, setFailedLanguage] = useState<Language | null>(null);

  useEffect(() => {
    let cancelled = false;
    setFailedLanguage(null);
    applyPageLanguage(language).catch(() => {
      if (!cancelled) setFailedLanguage(language);
    });
    return () => {
      cancelled = true;
    };
  }, [language]);

  useEffect(() => {
    if (!failedLanguage) return;
    const timer = window.setTimeout(() => setFailedLanguage(null), 6000);
    return () => window.clearTimeout(timer);
  }, [failedLanguage]);

  if (!failedLanguage) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      translate="no"
      className="notranslate fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-md border border-border bg-surface-elevated px-3 py-2 text-sm text-text-secondary shadow-lg no-print"
    >
      <AlertCircle className="h-4 w-4 text-primary-600" aria-hidden="true" />
      <span>{ERROR_LABELS[failedLanguage]}</span>
    </div>
  );
}

import { useEffect, useSyncExternalStore } from 'react';
import { AlertCircle, Loader2 } from 'lucide-react';
import { autoTranslator } from '../i18n/autoTranslate';
import { useTranslation } from '../hooks/useTranslation';
import type { Language } from '../i18n/translations';

const STATUS_LABELS: Record<Language, { translating: string; error: string }> = {
  en: { translating: 'Translating…', error: 'Some text could not be translated' },
  am: { translating: 'በመተርጎም ላይ…', error: 'አንዳንድ ጽሑፎች መተርጎም አልተቻለም' },
  fr: { translating: 'Traduction en cours…', error: 'Certains textes n’ont pas pu être traduits' },
  so: { translating: 'Waa la turjumayaa…', error: 'Qoraallada qaar lama turjumi karin' },
  om: { translating: 'Hiikamaa jira…', error: 'Barreeffamni tokko tokko hin hiikamne' },
};

export function AutoTranslate() {
  const { language } = useTranslation();
  const status = useSyncExternalStore(autoTranslator.subscribe, autoTranslator.getStatus, autoTranslator.getStatus);

  useEffect(() => {
    autoTranslator.start();
    return () => autoTranslator.stop();
  }, []);

  useEffect(() => {
    autoTranslator.setLanguage(language);
  }, [language]);

  if (status === 'idle') return null;

  const labels = STATUS_LABELS[language];

  return (
    <div
      role="status"
      aria-live="polite"
      data-no-translate
      className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-md border border-border bg-surface-elevated px-3 py-2 text-sm text-text-secondary shadow-lg no-print"
    >
      {status === 'translating' ? (
        <Loader2 className="h-4 w-4 animate-spin text-primary-600" aria-hidden="true" />
      ) : (
        <AlertCircle className="h-4 w-4 text-primary-600" aria-hidden="true" />
      )}
      <span>{status === 'translating' ? labels.translating : labels.error}</span>
    </div>
  );
}

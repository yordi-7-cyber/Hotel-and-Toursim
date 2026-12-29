import type { Language } from './translations';

type TargetLanguage = Exclude<Language, 'en'>;
export type AutoTranslateStatus = 'idle' | 'translating' | 'error';

interface TranslatedValue {
  original: string;
  applied: string | null;
}

const TRANSLATE_ENDPOINT = '/api/translate';
const SKIP_SELECTOR = 'script, style, noscript, code, pre, textarea, svg, [data-no-translate], [contenteditable="true"]';
const TRANSLATABLE_ATTRIBUTES = ['placeholder', 'title', 'aria-label', 'alt'] as const;
const CACHE_STORAGE_PREFIX = 'haramaya-auto-translations:';
const MAX_BATCH_ITEMS = 40;
const MAX_BATCH_CHARACTERS = 12000;
const MAX_TEXT_LENGTH = 2000;
const MAX_CONCURRENT_REQUESTS = 3;
const SCAN_DELAY_MS = 60;
const FLUSH_DELAY_MS = 120;
const HAS_LETTERS = /\p{L}/u;

function splitWhitespace(value: string) {
  const leading = value.match(/^\s*/)?.[0] ?? '';
  const trailing = value.slice(leading.length).match(/\s*$/)?.[0] ?? '';
  const core = value.slice(leading.length, value.length - trailing.length);
  return { leading, core, trailing };
}

function isTranslatable(core: string) {
  return core.length > 0 && core.length <= MAX_TEXT_LENGTH && HAS_LETTERS.test(core);
}

class AutoTranslator {
  private language: Language = 'en';
  private textValues = new Map<Text, TranslatedValue>();
  private attributeValues = new Map<Element, Map<string, TranslatedValue>>();
  private caches = new Map<TargetLanguage, Map<string, string>>();
  private failed = new Map<TargetLanguage, Set<string>>();
  private queued = new Set<string>();
  private inFlight = new Set<string>();
  private activeRequests = 0;
  private observer: MutationObserver | null = null;
  private scanTimer: number | null = null;
  private flushTimer: number | null = null;
  private status: AutoTranslateStatus = 'idle';
  private errorTimer: number | null = null;
  private listeners = new Set<() => void>();

  start() {
    if (this.observer || typeof document === 'undefined') return;
    this.observer = new MutationObserver(() => this.scheduleScan());
    this.observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: [...TRANSLATABLE_ATTRIBUTES],
    });
    this.scheduleScan();
  }

  stop() {
    this.observer?.disconnect();
    this.observer = null;
  }

  setLanguage(language: Language) {
    if (language === this.language) return;
    this.language = language;
    this.queued.clear();
    document.documentElement.lang = language;
    if (language !== 'en') this.loadCache(language);
    this.scan();
  }

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  getStatus = () => this.status;

  private setStatus(status: AutoTranslateStatus) {
    if (this.status === status) return;
    this.status = status;
    this.listeners.forEach(listener => listener());
  }

  private refreshStatus() {
    if (this.queued.size > 0 || this.inFlight.size > 0) {
      this.setStatus('translating');
    } else if (this.status === 'translating') {
      this.setStatus('idle');
    }
  }

  private showError() {
    this.setStatus('error');
    if (this.errorTimer) window.clearTimeout(this.errorTimer);
    this.errorTimer = window.setTimeout(() => this.refreshStatus(), 6000);
  }

  private scheduleScan() {
    if (this.scanTimer !== null) return;
    this.scanTimer = window.setTimeout(() => {
      this.scanTimer = null;
      this.scan();
    }, SCAN_DELAY_MS);
  }

  private loadCache(language: TargetLanguage) {
    if (this.caches.has(language)) return;
    const cache = new Map<string, string>();
    try {
      const stored = localStorage.getItem(CACHE_STORAGE_PREFIX + language);
      if (stored) {
        const entries = JSON.parse(stored) as Record<string, string>;
        Object.entries(entries).forEach(([source, translation]) => {
          if (typeof translation === 'string') cache.set(source, translation);
        });
      }
    } catch {
      // A corrupt or unavailable cache only means texts are fetched again.
    }
    this.caches.set(language, cache);
  }

  private persistCache(language: TargetLanguage) {
    const cache = this.caches.get(language);
    if (!cache) return;
    try {
      localStorage.setItem(CACHE_STORAGE_PREFIX + language, JSON.stringify(Object.fromEntries(cache)));
    } catch {
      // Storage may be full or disabled; translations still work for this session.
    }
  }

  private shouldSkip(element: Element | null) {
    return !element || element.closest(SKIP_SELECTOR) !== null;
  }

  private resolveValue(record: TranslatedValue | undefined, current: string): TranslatedValue {
    if (!record) return { original: current, applied: null };
    if (current !== record.applied && current !== record.original) {
      record.original = current;
      record.applied = null;
    }
    return record;
  }

  private desiredValue(record: TranslatedValue): string | null {
    if (this.language === 'en') return record.original;
    const { leading, core, trailing } = splitWhitespace(record.original);
    if (!isTranslatable(core)) return record.original;
    const translation = this.caches.get(this.language)?.get(core);
    if (translation !== undefined) return leading + translation + trailing;
    if (!this.failed.get(this.language)?.has(core) && !this.inFlight.has(core)) this.queued.add(core);
    return null;
  }

  private scan() {
    if (typeof document === 'undefined') return;

    this.textValues.forEach((_, node) => {
      if (!node.isConnected) this.textValues.delete(node);
    });
    this.attributeValues.forEach((_, element) => {
      if (!element.isConnected) this.attributeValues.delete(element);
    });

    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode() as Text | null; node; node = walker.nextNode() as Text | null) {
      if (this.shouldSkip(node.parentElement)) continue;
      const record = this.resolveValue(this.textValues.get(node), node.data);
      this.textValues.set(node, record);
      const desired = this.desiredValue(record);
      if (desired !== null && node.data !== desired) {
        node.data = desired;
        record.applied = desired === record.original ? null : desired;
      }
    }

    const selector = TRANSLATABLE_ATTRIBUTES.map(attribute => `[${attribute}]`).join(',');
    document.body.querySelectorAll(selector).forEach(element => {
      if (this.shouldSkip(element)) return;
      const records = this.attributeValues.get(element) ?? new Map<string, TranslatedValue>();
      TRANSLATABLE_ATTRIBUTES.forEach(attribute => {
        const current = element.getAttribute(attribute);
        if (current === null) return;
        const record = this.resolveValue(records.get(attribute), current);
        records.set(attribute, record);
        const desired = this.desiredValue(record);
        if (desired !== null && current !== desired) {
          element.setAttribute(attribute, desired);
          record.applied = desired === record.original ? null : desired;
        }
      });
      this.attributeValues.set(element, records);
    });

    this.refreshStatus();
    if (this.queued.size > 0) this.scheduleFlush();
  }

  private scheduleFlush() {
    if (this.flushTimer !== null) return;
    this.flushTimer = window.setTimeout(() => {
      this.flushTimer = null;
      this.flush();
    }, FLUSH_DELAY_MS);
  }

  private flush() {
    while (this.activeRequests < MAX_CONCURRENT_REQUESTS && this.queued.size > 0 && this.language !== 'en') {
      const batch: string[] = [];
      let characters = 0;
      for (const text of this.queued) {
        if (batch.length >= MAX_BATCH_ITEMS || characters + text.length > MAX_BATCH_CHARACTERS) break;
        batch.push(text);
        characters += text.length;
      }
      batch.forEach(text => {
        this.queued.delete(text);
        this.inFlight.add(text);
      });
      void this.requestBatch(this.language, batch);
    }
    this.refreshStatus();
  }

  private async requestBatch(language: TargetLanguage, texts: string[]) {
    this.activeRequests += 1;
    try {
      const response = await fetch(TRANSLATE_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ target: language, texts }),
      });
      if (!response.ok) throw new Error(`Translation failed with status ${response.status}`);
      const data = (await response.json()) as { translations?: unknown };
      if (!Array.isArray(data.translations) || data.translations.length !== texts.length) {
        throw new Error('Unexpected translation response');
      }
      this.loadCache(language);
      const cache = this.caches.get(language)!;
      texts.forEach((text, index) => {
        const translation = data.translations as unknown[];
        if (typeof translation[index] === 'string') cache.set(text, translation[index] as string);
      });
      this.persistCache(language);
    } catch {
      const failed = this.failed.get(language) ?? new Set<string>();
      texts.forEach(text => failed.add(text));
      this.failed.set(language, failed);
      this.showError();
    } finally {
      texts.forEach(text => this.inFlight.delete(text));
      this.activeRequests -= 1;
      if (language === this.language) this.scan();
      if (this.queued.size > 0) this.scheduleFlush();
      else this.refreshStatus();
    }
  }
}

export const autoTranslator = new AutoTranslator();

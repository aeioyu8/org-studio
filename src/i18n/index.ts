import zh from './zh.json';
import en from './en.json';
import ja from './ja.json';
import type { Locale, LocalizedText, TextOrLocalized } from '../types/org';

const MESSAGES: Record<Locale, Record<string, unknown>> = { zh, en, ja };

export function detectLocale(): Locale {
  try {
    const saved = localStorage.getItem('orgstudio-locale');
    if (saved === 'zh' || saved === 'en' || saved === 'ja') return saved;
  } catch {
    // ignore storage errors
  }
  const nav = (typeof navigator !== 'undefined' ? navigator.language : 'en').toLowerCase();
  if (nav.startsWith('zh')) return 'zh';
  if (nav.startsWith('ja')) return 'ja';
  return 'en';
}

export function t(locale: Locale, key: string, vars?: Record<string, string | number>): string {
  const parts = key.split('.');
  let cur: unknown = MESSAGES[locale] ?? MESSAGES.en;
  for (const part of parts) {
    if (cur && typeof cur === 'object' && part in (cur as Record<string, unknown>)) {
      cur = (cur as Record<string, unknown>)[part];
    } else {
      cur = undefined;
      break;
    }
  }
  if (typeof cur !== 'string') {
    // Fallback to English
    cur = MESSAGES.en;
    for (const part of parts) {
      if (cur && typeof cur === 'object' && part in (cur as Record<string, unknown>)) {
        cur = (cur as Record<string, unknown>)[part];
      } else {
        cur = key;
        break;
      }
    }
  }
  let result = typeof cur === 'string' ? cur : key;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      result = result.replaceAll(`{${k}}`, String(v));
    }
  }
  return result;
}

export function tl(locale: Locale, text: TextOrLocalized | undefined): string {
  if (!text) return '';
  if (typeof text === 'string') return text;
  const loc = text as LocalizedText;
  return loc[locale] || loc.en || loc.zh || loc.ja || '';
}

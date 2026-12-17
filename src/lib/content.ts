// Language registry. Phase 1 (DEX page + swap engine) publishes English
// only; the registry already knows every language the site will grow into
// so article routes can be added per language without rework (Phase 2).

export const LANGS = ['en', 'fa', 'ru', 'ar', 'es'] as const;
export type Lang = (typeof LANGS)[number];

/** Languages with published pages right now. */
export const PUBLISHED_LANGS: Lang[] = ['en', 'fa', 'ru'];

export const RTL_LANGS: Lang[] = ['fa', 'ar'];

export const LANG_NAMES: Record<Lang, string> = {
  en: 'English',
  fa: 'فارسی',
  ru: 'Русский',
  ar: 'العربية',
  es: 'Español',
};

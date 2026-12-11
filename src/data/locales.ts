/**
 * The docs site's ten languages, in the standard's order (`aoneahsan-cccs-translations`), each named in its own script.
 * Names, direction, date format and Open Graph locale are the web app's (`empora/apps/web/src/i18n/locales.ts`); `search`
 * is the set of lunr pipelines each locale's search index runs.
 *
 * 🔴 Reached from docusaurus.config.ts and the client bundle alike: no imports, no DOM.
 *
 * @module data/locales
 */

export type DocsLocale = {
  /** BCP 47 code: the URL prefix, `<html lang>` and hreflang. */
  readonly code: string;
  /** The language in its own script, as both switchers show it. */
  readonly name: string;
  readonly dir: 'ltr' | 'rtl';
  /** The `Intl` locale dates are written in. */
  readonly format: string;
  /** The `og:locale` value, as the web app names it. */
  readonly og: string;
  /** The lunr languages the locale's search index runs (`@easyops-cn/docusaurus-search-local` `language`). */
  readonly search: readonly string[];
  /**
   * True once every page is written in the language and its build passes. Until then the default build leaves it out:
   * a relative link between a translated page and an English fallback cannot resolve, so a half-written language
   * cannot build. `DOCS_LOCALES=es,ar yarn build` builds one on purpose while it is being written.
   */
  readonly ready: boolean;
};

export const LOCALES: readonly DocsLocale[] = [
  { code: 'en', name: 'English', dir: 'ltr', format: 'en-GB', og: 'en_US', search: ['en'], ready: true },
  { code: 'zh-Hans', name: '简体中文', dir: 'ltr', format: 'zh-Hans-CN', og: 'zh_CN', search: ['en', 'zh'], ready: false },
  { code: 'hi', name: 'हिन्दी', dir: 'ltr', format: 'hi-IN', og: 'hi_IN', search: ['en', 'hi'], ready: false },
  { code: 'es', name: 'Español', dir: 'ltr', format: 'es-419', og: 'es_LA', search: ['en', 'es'], ready: false },
  { code: 'ar', name: 'العربية', dir: 'rtl', format: 'ar', og: 'ar_AR', search: ['en', 'ar'], ready: false },
  { code: 'fr', name: 'Français', dir: 'ltr', format: 'fr-FR', og: 'fr_FR', search: ['en', 'fr'], ready: false },
  { code: 'pt-BR', name: 'Português (Brasil)', dir: 'ltr', format: 'pt-BR', og: 'pt_BR', search: ['en', 'pt'], ready: false },
  { code: 'ru', name: 'Русский', dir: 'ltr', format: 'ru-RU', og: 'ru_RU', search: ['en', 'ru'], ready: false },
  { code: 'ja', name: '日本語', dir: 'ltr', format: 'ja-JP', og: 'ja_JP', search: ['en', 'ja'], ready: false },
  // lunr has no Urdu pipeline. Urdu is written in the Perso-Arabic script and the Persian pipeline's word characters
  // take in every Urdu letter (ٹ ڈ ڑ ں ھ ہ ی ے); the Arabic one's stop at U+065B, so it would cut Urdu words apart.
  { code: 'ur', name: 'اردو', dir: 'rtl', format: 'ur-PK', og: 'ur_PK', search: ['en', 'fa'], ready: false },
];

/** What every page of one language build reads through `usePluginData('locale-data')` (plugins/locale-data.ts). */
export type LocaleData = {
  /** Each module's title in the build's language, keyed by its manifest key. */
  moduleTitles: Record<string, string>;
};

/** True for what the `locale-data` plugin hands every page: one title string per module key. */
export function isLocaleData(value: unknown): value is LocaleData {
  if (typeof value !== 'object' || value === null || !('moduleTitles' in value)) return false;
  const titles = value.moduleTitles;
  return (
    typeof titles === 'object' &&
    titles !== null &&
    Object.values(titles).every((title: unknown) => typeof title === 'string')
  );
}

/** The source language: every page is written in it first, and its addresses carry no prefix. */
export const DEFAULT_LOCALE = 'en';

/** The entry for a code. An unknown code is a configuration error, never a quiet fall back to English. */
export function localeOf(code: string): DocsLocale {
  const found = LOCALES.find((locale) => locale.code === code);
  if (!found) throw new Error(`locales: "${code}" is not one of the docs site's ten languages.`);
  return found;
}

/** A long date ("25 November 2026") in the locale's own words, with Western digits in every language. */
export function longDate(iso: string, code: string = DEFAULT_LOCALE): string {
  return new Intl.DateTimeFormat(`${localeOf(code).format}-u-nu-latn`, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${iso}T00:00:00Z`));
}

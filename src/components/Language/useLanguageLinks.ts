import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import { mergeSearchStrings, useHistorySelector } from '@docusaurus/theme-common';
import { useAlternatePageUtils } from '@docusaurus/theme-common/internal';

/** One language as both switchers list it. */
export type LanguageLink = {
  locale: string;
  /** The language in its own script. */
  name: string;
  /** Its `lang` / `hreflang` value. */
  lang: string;
  dir: 'ltr' | 'rtl';
  /** This same page in that language, keeping the query and the `#section` (headings keep their ids in every language). */
  href: string;
  current: boolean;
};

/**
 * The one list behind both language switchers, the header globe and the footer's named button: every language of
 * the site in its own script, each pointing at the page the reader is on. Choosing is following the link, because
 * each language is its own build; the address is the whole of the choice, so nothing is stored.
 */
export function useLanguageLinks(queryString?: string): LanguageLink[] {
  const {
    i18n: { currentLocale, locales, localeConfigs },
  } = useDocusaurusContext();
  const alternate = useAlternatePageUtils();
  const search = useHistorySelector((history) => history.location.search);
  const hash = useHistorySelector((history) => history.location.hash);
  const suffix = `${mergeSearchStrings([search, queryString], 'append')}${hash}`;

  return locales.map((locale) => {
    const config = localeConfigs[locale];
    return {
      locale,
      name: config?.label ?? locale,
      lang: config?.htmlLang ?? locale,
      dir: config?.direction === 'rtl' ? 'rtl' : 'ltr',
      href: `${alternate.createUrl({ locale, fullyQualified: false })}${suffix}`,
      current: locale === currentLocale,
    };
  });
}

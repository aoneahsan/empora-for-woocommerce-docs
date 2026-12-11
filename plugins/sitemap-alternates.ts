import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { LoadContext, Plugin } from '@docusaurus/types';

/**
 * Every language build writes its own sitemap (`/sitemap.xml`, `/es/sitemap.xml`, …). This adds to each `<url>` an
 * `xhtml:link` for the same page in all ten languages plus `x-default` (English), the alternates the pages' own
 * `<link rel="alternate" hreflang>` tags already name. Every route exists in every language (an untranslated page
 * is served in English under the language's prefix), so the alternates follow from the address alone.
 *
 * The source-language build also adds every other built language's sitemap to robots.txt.
 *
 * The sitemap plugin writes the file in its own postBuild, and Docusaurus runs every postBuild at once, so this
 * waits for the closing `</urlset>`. The build clears its folder first, so no older sitemap can answer the wait.
 */
export default function sitemapAlternatesPlugin(context: LoadContext): Plugin {
  return {
    name: 'sitemap-alternates',
    async postBuild({ outDir }) {
      const { locales, defaultLocale, localeConfigs } = context.i18n;
      const site = context.siteConfig.url;
      const here = `${site}${context.baseUrl}`;
      const file = path.join(outDir, 'sitemap.xml');

      const deadline = Date.now() + 300_000;
      let xml = '';
      while (!xml.includes('</urlset>')) {
        if (Date.now() > deadline) throw new Error(`sitemap-alternates: ${file} was not written within 5 minutes.`);
        try {
          xml = await readFile(file, 'utf8');
        } catch {
          // not written yet
        }
        if (!xml.includes('</urlset>')) await new Promise((resolve) => setTimeout(resolve, 100));
      }
      if (!xml.includes('xmlns:xhtml="http://www.w3.org/1999/xhtml"')) {
        throw new Error('sitemap-alternates: the sitemap no longer declares the xhtml namespace.');
      }
      if (xml.includes('<xhtml:link')) throw new Error('sitemap-alternates: the sitemap already carries alternates.');

      const addressIn = (locale: string, rest: string): string =>
        `${site}/${locale === defaultLocale ? '' : `${locale}/`}${rest}`;
      let count = 0;
      // The sitemap schema puts extension elements after loc, lastmod, changefreq and priority: the links close each url.
      const withAlternates = xml.replace(/<url>([\s\S]*?)<\/url>/g, (_whole, inner: string) => {
        const loc = /<loc>([^<]+)<\/loc>/.exec(inner)?.[1];
        if (loc === undefined) throw new Error('sitemap-alternates: a sitemap entry has no <loc>.');
        if (!loc.startsWith(here)) throw new Error(`sitemap-alternates: ${loc} is outside this language's base ${here}.`);
        const rest = loc.slice(here.length);
        const links = locales.map(
          (locale) =>
            `<xhtml:link rel="alternate" hreflang="${localeConfigs[locale]?.htmlLang ?? locale}" href="${addressIn(locale, rest)}"/>`,
        );
        links.push(`<xhtml:link rel="alternate" hreflang="x-default" href="${addressIn(defaultLocale, rest)}"/>`);
        count += 1;
        return `<url>${inner}${links.join('')}</url>`;
      });
      if (count === 0) throw new Error('sitemap-alternates: the sitemap lists no pages.');
      await writeFile(file, withAlternates, 'utf8');

      // robots.txt (copied from static/) names the root sitemap; the source-language build adds one line per other
      // language it builds, so the file never names a sitemap that is not there.
      if (context.i18n.currentLocale !== defaultLocale) return;
      const robotsFile = path.join(outDir, 'robots.txt');
      const robots = await readFile(robotsFile, 'utf8');
      const rootLine = `Sitemap: ${site}/sitemap.xml`;
      if (!robots.includes(rootLine)) throw new Error('sitemap-alternates: robots.txt no longer names the root sitemap.');
      const lines = locales.filter((locale) => locale !== defaultLocale).map((locale) => `Sitemap: ${site}/${locale}/sitemap.xml`);
      if (lines.length > 0) await writeFile(robotsFile, robots.replace(rootLine, [rootLine, ...lines].join('\n')), 'utf8');
    },
  };
}

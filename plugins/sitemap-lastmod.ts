import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import type { Options as SitemapOptions } from '@docusaurus/plugin-sitemap';
import { gitDate } from './site-pages';
import { HOME_UPDATED } from '../src/data/home-date';
import { APPS_LASTMOD } from '../src/data/platforms';
import { ECOSYSTEM_LASTMOD } from '../src/data/ecosystem';

type CreateSitemapItems = NonNullable<SitemapOptions['createSitemapItems']>;

function newest(dates: (string | null | undefined)[]): string | null {
  return dates.filter((date): date is string => Boolean(date)).toSorted().at(-1) ?? null;
}

/**
 * A sitemap URL without its trailing slash (`trailingSlash: true` adds one to every page). Every lookup below compares
 * the bare form, so the dates do not depend on that setting; the home page's bare form is the site URL itself.
 */
function bare(url: string): string {
  return url.replace(/\/$/, '');
}

/**
 * Gives every sitemap URL a truthful lastmod.
 *
 * Docs and posts already carry their git date (`lastmod: 'date'`). The rest
 * are filled from what each page lists:
 * - the changelog list pages, its archive and /feed take the newest post;
 * - the home page takes the day it prints (src/data/home-date.ts);
 * - /sitemap takes the newest date of every page.
 * Any URL still undated fails the build rather than shipping without a date.
 *
 * Each language build has its own sitemap under its own prefix (`/es/sitemap.xml`). There a page's words also
 * changed when its language file did, so the newer of the two dates stands: the locale's `code.json` for the
 * home, `/apps`, `/about-developer` and the product pages, and its `ecosystem-products.json` for the product pages.
 * The build must run from a full git checkout (the deploy uses fetch-depth: 0).
 */
export const createSitemapItems: CreateSitemapItems = async ({ defaultCreateSitemapItems, ...rest }) => {
  const items = await defaultCreateSitemapItems(rest);
  // The language build's base address carries its prefix (`/es/`); the source language's is `/`.
  const site = bare(`${rest.siteConfig.url}${rest.siteConfig.baseUrl}`);
  const siteDir = process.cwd();
  const locale = process.env.DOCUSAURUS_CURRENT_LOCALE ?? 'en';
  const localeDate = (file: string): string | null => (locale === 'en' ? null : gitDate(siteDir, [`i18n/${locale}/${file}`]));
  const codeDate = localeDate('code.json');

  // Each release post's address, from its own front matter slug.
  const changelogDir = path.join(siteDir, 'changelog');
  const postUrls = new Set<string>();
  for (const file of readdirSync(changelogDir).filter((f) => /\.mdx?$/.test(f))) {
    const fm = readFileSync(path.join(changelogDir, file), 'utf8').split(/^---$/m)[1] ?? '';
    const slug = /^slug:\s*(.+)$/m.exec(fm)?.[1]?.trim();
    if (slug) postUrls.add(`${site}/changelog/${slug}`);
  }

  const postItems = items.filter((i) => postUrls.has(bare(i.url)));
  const newestPost = newest(postItems.map((i) => i.lastmod));
  // The posts blog (only loaded once blog/ has a post): its posts carry their git dates, and its own page lists them.
  const newestBlogPost = newest(items.filter((i) => bare(i.url).startsWith(`${site}/blog/`)).map((i) => i.lastmod));

  for (const item of items) {
    const url = bare(item.url);
    if (url === site) {
      // The front page prints its date, so its own git date never stands in for it.
      item.lastmod = HOME_UPDATED;
      continue;
    }
    if (item.lastmod) continue;
    if (url === `${site}/feed`) {
      // /feed lists the releases and, once there are any, the posts.
      item.lastmod = newest([newestPost, newestBlogPost]);
    } else if (url === `${site}/changelog` || url.startsWith(`${site}/changelog/`)) {
      item.lastmod = newestPost;
    } else if (url === `${site}/blog` || url.startsWith(`${site}/blog/`)) {
      item.lastmod = newestBlogPost;
    } else if (url === `${site}/ecosystem` || url.startsWith(`${site}/ecosystem/`) || url === `${site}/about-developer`) {
      // "More from Zaions" and the developer page: their words were set on this day.
      // Their headings and buttons come from the language's code.json, the products' words from its products file.
      const productsDate = url === `${site}/about-developer` ? null : localeDate('ecosystem-products.json');
      item.lastmod = newest([ECOSYSTEM_LASTMOD, codeDate, productsDate]);
    } else if (url === `${site}/apps`) {
      // `/apps` lists the released surfaces; it changes when their proof date does.
      item.lastmod = newest([APPS_LASTMOD, codeDate]);
    }
  }

  const sitemapPage = items.find((i) => bare(i.url) === `${site}/sitemap`);
  if (sitemapPage) sitemapPage.lastmod = newest(items.map((i) => i.lastmod));

  const undated = items.filter((i) => !i.lastmod).map((i) => i.url);
  if (undated.length > 0) {
    throw new Error(`sitemap-lastmod: ${undated.length} URL(s) have no lastmod:\n  ${undated.join('\n  ')}`);
  }
  return items;
};

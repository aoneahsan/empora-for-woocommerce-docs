import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import type { Options as SitemapOptions } from '@docusaurus/plugin-sitemap';
import { gitDate } from './site-pages';
import { APPS_LASTMOD } from '../src/data/platforms';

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
 * - a changelog tag page takes the newest post carrying that tag;
 * - the changelog list, archive, authors, tags index and /feed take the newest post;
 * - the home page takes the last commit of its own source;
 * - /sitemap takes the newest date of every page.
 * Any URL still undated fails the build rather than shipping without a date.
 * The build must run from a full git checkout (the deploy uses fetch-depth: 0).
 */
export const createSitemapItems: CreateSitemapItems = async ({ defaultCreateSitemapItems, ...rest }) => {
  const items = await defaultCreateSitemapItems(rest);
  const site = rest.siteConfig.url;
  const siteDir = process.cwd();

  // post permalink -> tag slugs, from each post's own front matter.
  const changelogDir = path.join(siteDir, 'changelog');
  const postTags = new Map<string, string[]>();
  for (const file of readdirSync(changelogDir).filter((f) => /\.mdx?$/.test(f))) {
    const fm = readFileSync(path.join(changelogDir, file), 'utf8').split(/^---$/m)[1] ?? '';
    const slug = /^slug:\s*(.+)$/m.exec(fm)?.[1]?.trim();
    const tags = /^tags:\s*\[(.*)\]$/m.exec(fm)?.[1]?.split(',').map((t) => t.trim()) ?? [];
    if (slug) postTags.set(`${site}/changelog/${slug}`, tags);
  }

  const postItems = items.filter((i) => postTags.has(bare(i.url)));
  const newestPost = newest(postItems.map((i) => i.lastmod));
  // The posts blog (only loaded once blog/ has a post): its posts carry their git dates, and its own page lists them.
  const newestBlogPost = newest(items.filter((i) => bare(i.url).startsWith(`${site}/blog/`)).map((i) => i.lastmod));

  for (const item of items) {
    if (item.lastmod) continue;
    const url = bare(item.url);
    const tagMatch = new RegExp(`^${site}/changelog/tags/([^/]+)$`).exec(url);
    if (tagMatch) {
      item.lastmod = newest(postItems.filter((p) => postTags.get(bare(p.url))?.includes(tagMatch[1])).map((p) => p.lastmod));
    } else if (url === `${site}/feed`) {
      // /feed lists the releases and, once there are any, the posts.
      item.lastmod = newest([newestPost, newestBlogPost]);
    } else if (url === `${site}/changelog` || url.startsWith(`${site}/changelog/`)) {
      item.lastmod = newestPost;
    } else if (url === `${site}/blog` || url.startsWith(`${site}/blog/`)) {
      item.lastmod = newestBlogPost;
    } else if (url === `${site}/apps`) {
      // `/apps` lists the released surfaces; it changes when their proof date does.
      item.lastmod = APPS_LASTMOD;
    } else if (url === site) {
      item.lastmod = gitDate(siteDir, ['src/pages/index.tsx', 'src/pages/index.module.css']);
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

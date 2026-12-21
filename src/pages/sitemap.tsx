import React, { useMemo, useState } from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import Translate, { translate } from '@docusaurus/Translate';
import useBaseUrl from '@docusaurus/useBaseUrl';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import { usePluginData } from '@docusaurus/useGlobalData';
import type { FeedPost } from '@site/plugins/site-pages';
import { tagList, type Entry, type Group } from '@site/src/components/Sitemap/groups';
import { REFERENCE_GROUPS } from '@site/src/components/Sitemap/groups-reference';
import { START_GROUPS } from '@site/src/components/Sitemap/groups-start';
import { BLOG_DESCRIPTION, BLOG_PATH, BLOG_TITLE } from '@site/src/data/blog';
import { useEcosystem } from '@site/src/components/Ecosystem/useEcosystem';
import { productPath, type ProductCard } from '@site/src/data/ecosystem';
import styles from './sitemap.module.css';

/** The root files every language shares (llms.txt and robots.txt describe the whole site, in English). */
const SITE_URL = 'https://empora-docs.aoneahsan.com';

/**
 * The human-readable sitemap: every public page on this site, grouped, searchable,
 * and linking the machine-readable artefacts at the top. The groups and their words live in
 * src/components/Sitemap/, one literal translation per string.
 */

/**
 * The posts blog as one group, led by its own page: none until it has a post (site-pages plugin's global data).
 *
 * @param blogPosts - the posts blog's posts, newest first
 * @returns no group, or the Blog group
 */
function blogGroup(blogPosts: FeedPost[], english: boolean): Group[] {
  if (blogPosts.length === 0) return [];
  const title = translate({ id: 'sitemap.blog.title', message: 'Empora posts' });
  const description = translate({
    id: 'sitemap.blog.description',
    message: 'One part of the Empora toolkit per post, from product filters to subscriptions.',
  });
  // In English the blog's words are src/data/blog.ts's; a change to one without the other fails the English build.
  if (english && (title !== BLOG_TITLE || description !== BLOG_DESCRIPTION)) {
    throw new Error('sitemap: the blog group differs from src/data/blog.ts.');
  }
  const blogTag = translate({ id: 'sitemap.blog.tag', message: 'blog' });
  return [
    {
      name: translate({ id: 'sitemap.blog.name', message: 'Blog' }),
      blurb: description,
      entries: [
        {
          to: BLOG_PATH,
          title,
          description,
          tags: tagList(translate({ id: 'sitemap.blog.tags', message: 'blog, posts' })),
        },
        ...blogPosts.map((post) => ({ to: post.permalink, title: post.title, description: post.description, tags: [blogTag] })),
      ],
    },
  ];
}

/**
 * Every product page under /ecosystem, one entry each, in the roster's order: the band shows only the main products,
 * so this list is where the rest are reached from outside /ecosystem.
 *
 * @param cards - the products this build shows, from the ecosystem-pages plugin
 * @returns the Products group
 */
function productsGroup(cards: readonly ProductCard[]): Group[] {
  const tag = translate({ id: 'sitemap.products.tag', message: 'zaions' });
  return [
    {
      name: translate({ id: 'sitemap.products.name', message: 'Products from Zaions' }),
      blurb: translate({
        id: 'sitemap.products.blurb',
        message: 'One page per product, each written from the side of whoever runs a shop’s site.',
      }),
      entries: cards.map((card) => ({
        to: productPath(card.id),
        title: card.name,
        description: card.card,
        tags: [tag, ...card.platforms.map((platform) => platform.toLocaleLowerCase())],
      })),
    },
  ];
}

function matches(entry: Entry, q: string, locale: string): boolean {
  const haystack = `${entry.title} ${entry.description} ${entry.tags.join(' ')}`.toLocaleLowerCase(locale);
  return q
    .split(/\s+/)
    .filter(Boolean)
    .every((term) => haystack.includes(term));
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isFeedPost(value: unknown): value is FeedPost {
  return isRecord(value) &&
    typeof value.title === 'string' &&
    typeof value.description === 'string' &&
    typeof value.permalink === 'string' &&
    typeof value.date === 'string' &&
    Array.isArray(value.categories) &&
    value.categories.every((category: unknown) => typeof category === 'string');
}

function hasBlogPosts(value: unknown): value is { blogPosts: FeedPost[] } {
  return isRecord(value) && Array.isArray(value.blogPosts) && value.blogPosts.every(isFeedPost);
}

export default function SitemapPage(): React.JSX.Element {
  const {
    i18n: { currentLocale, defaultLocale },
  } = useDocusaurusContext();
  const english = currentLocale === defaultLocale;
  const [query, setQuery] = useState('');
  const q = query.trim().toLocaleLowerCase(currentLocale);
  const sitePages = usePluginData('site-pages');
  if (!hasBlogPosts(sitePages)) throw new Error('sitemap: invalid site-pages blog data');
  const { blogPosts } = sitePages;
  const { cards } = useEcosystem();
  const allGroups = useMemo(
    () => [...START_GROUPS, ...REFERENCE_GROUPS, ...productsGroup(cards), ...blogGroup(blogPosts, english)],
    [blogPosts, english, cards],
  );
  const ALL = allGroups.flatMap((g) => g.entries);
  // This language's own sitemap and feed; llms.txt and robots.txt describe the whole site once, at the root.
  const sitemapXml = useBaseUrl('/sitemap.xml', { absolute: true });
  const feedXml = useBaseUrl('/feed.xml', { absolute: true });
  const sitemapPath = useBaseUrl('/sitemap.xml');
  const feedPath = useBaseUrl('/feed.xml');

  const groups = useMemo(() => {
    if (!q) return allGroups;
    return allGroups
      .map((g) => ({ ...g, entries: g.entries.filter((e) => matches(e, q, currentLocale)) }))
      .filter((g) => g.entries.length > 0);
  }, [q, allGroups, currentLocale]);

  const shown = groups.reduce((n, g) => n + g.entries.length, 0);

  return (
    <Layout
      title={translate({ id: 'sitemap.pageTitle', message: 'Sitemap of the Empora docs' })}
      description={translate({
        id: 'sitemap.description',
        message:
          'Every page on the Empora for WooCommerce documentation site, grouped by section and searchable, with links to the machine-readable sitemap and the RSS feed.',
      })}
    >
      <main className="container margin-vert--lg">
        <h1>{translate({ id: 'sitemap.title', message: 'Sitemap' })}</h1>
        <p className={styles.lede}>
          {translate(
            {
              id: 'sitemap.lede',
              message: 'Every page on this documentation site, grouped by what you are trying to do. {count} pages in total.',
              description: '{count} is the number of pages listed',
            },
            { count: ALL.length },
          )}
        </p>

        <div className={styles.machine}>
          <h2 className={styles.machineHeading}>
            {translate({ id: 'sitemap.machine.heading', message: 'Machine-readable versions' })}
          </h2>
          <ul>
            <li>
              <a href={sitemapXml}>
                <code>{sitemapPath}</code>
              </a>{' '}
              —{' '}
              {translate({
                id: 'sitemap.machine.sitemap',
                message: 'the XML sitemap search engines read to discover every URL on this site. Regenerated on every build.',
              })}
            </li>
            <li>
              <a href={feedXml}>
                <code>{feedPath}</code>
              </a>{' '}
              —{' '}
              <Translate
                id="sitemap.machine.feed"
                description="{page} is a link to the feed as a page"
                values={{
                  page: <Link to="/feed">{translate({ id: 'sitemap.machine.feedPage', message: 'Read it as a page' })}</Link>,
                }}
              >
                {'the RSS feed of release notes. Subscribe in any feed reader to get new versions without checking back. {page}.'}
              </Translate>
            </li>
            <li>
              <a href={`${SITE_URL}/llms.txt`}>
                <code>/llms.txt</code>
              </a>{' '}
              —{' '}
              {translate({
                id: 'sitemap.machine.llms',
                message: 'a plain-text map of this site written for AI assistants and coding agents.',
              })}
            </li>
            <li>
              <a href={`${SITE_URL}/robots.txt`}>
                <code>/robots.txt</code>
              </a>{' '}
              —{' '}
              {translate({
                id: 'sitemap.machine.robots',
                message: 'the crawl policy, including which AI crawlers are permitted.',
              })}
            </li>
          </ul>
        </div>

        <input
          type="search"
          className={styles.search}
          placeholder={translate({ id: 'sitemap.search.placeholder', message: 'Search these pages…' })}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label={translate({ id: 'sitemap.search.label', message: 'Search the sitemap' })}
        />
        {q && (
          <p className={styles.count}>
            {translate(
              {
                id: 'sitemap.search.count',
                message: '{shown} of {total} pages match.',
                description: '{shown} pages match the search, out of {total}',
              },
              { shown, total: ALL.length },
            )}
          </p>
        )}

        {groups.length === 0 && <p>{translate({ id: 'sitemap.search.none', message: 'No pages match that search.' })}</p>}

        {groups.map((group) => (
          <section key={group.name} className={styles.group}>
            <h2>{group.name}</h2>
            <p className={styles.blurb}>{group.blurb}</p>
            <div className={styles.cards}>
              {group.entries.map((entry) => (
                <Link key={entry.to} to={entry.to} className={styles.card}>
                  <h3 className={styles.cardTitle}>{entry.title}</h3>
                  <p className={styles.cardDesc}>{entry.description}</p>
                  <p className={styles.tags}>
                    {entry.tags.map((t) => (
                      <span key={t} className={styles.tag}>
                        {t}
                      </span>
                    ))}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </main>
    </Layout>
  );
}

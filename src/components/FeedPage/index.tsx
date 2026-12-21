import React from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import { translate } from '@docusaurus/Translate';
import useBaseUrl from '@docusaurus/useBaseUrl';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import type { FeedPost } from '@site/plugins/site-pages';
import { longDate } from '@site/src/data/locales';
import styles from './styles.module.css';

/** One feed file this language build serves (`/feed.xml`, or `/es/feed.xml` in Spanish). */
type FeedFile = { path: string; hint: string };

/**
 * A YYYY-MM-DD date for display, in UTC so the day never shifts. English keeps the page's month-first style; every
 * other language writes the date its own way.
 */
function formatDate(iso: string, locale: string, english: boolean): string {
  if (!english) return longDate(iso, locale);
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

/** A feed file's absolute address and the label that shows it; static files live in build/, outside the routes. */
function FeedLink({ file }: { file: FeedFile }): React.JSX.Element {
  const absolute = useBaseUrl(file.path, { absolute: true });
  const label = useBaseUrl(file.path);
  return (
    <li>
      <a href={absolute}>
        <code>{label}</code>
      </a>{' '}
      — {file.hint}
    </li>
  );
}

/**
 * The readable feed: every changelog post, newest first, with the feed files at the top. Once the posts blog has
 * posts, they are listed first, with that blog's own RSS feed among the files; /feed.xml stays the releases.
 * Its data comes from the site-pages plugin, so it is prerendered and needs no script.
 */
export default function FeedPage({
  posts,
  blogPosts = [],
}: {
  posts: FeedPost[];
  blogPosts?: FeedPost[];
}): React.JSX.Element {
  const {
    i18n: { currentLocale, defaultLocale },
  } = useDocusaurusContext();
  const english = currentLocale === defaultLocale;
  const files: FeedFile[] = [
    {
      path: '/feed.xml',
      hint: translate({ id: 'feed.files.rss', message: 'RSS 2.0 — paste this address into any feed reader.' }),
    },
    {
      path: '/changelog/atom.xml',
      hint: translate({ id: 'feed.files.atom', message: 'the same releases as an Atom feed.' }),
    },
    {
      path: '/changelog/feed.json',
      hint: translate({ id: 'feed.files.json', message: 'the same releases as JSON Feed.' }),
    },
    ...(blogPosts.length > 0
      ? [{ path: '/blog/rss.xml', hint: translate({ id: 'feed.files.posts', message: 'the posts, as RSS.' }) }]
      : []),
  ];
  return (
    <Layout
      title={translate({ id: 'feed.pageTitle', message: 'Empora release notes feed' })}
      description={translate({
        id: 'feed.description',
        message:
          'Every Empora for WooCommerce release note, newest first, with what changed in each one, and the RSS, Atom and JSON feeds you can subscribe to in a reader.',
      })}
    >
      <main className="container margin-vert--lg">
        <h1>{translate({ id: 'feed.title', message: 'Feed' })}</h1>
        <p className={styles.lede}>
          {translate({
            id: 'feed.lede',
            message:
              'Every release note for Empora for WooCommerce, newest first. Subscribe to a feed below to hear about new versions without checking back.',
          })}
        </p>

        <div className={styles.machine}>
          <h2 className={styles.machineHeading}>{translate({ id: 'feed.subscribe', message: 'Subscribe' })}</h2>
          <ul>
            {files.map((file) => (
              <FeedLink key={file.path} file={file} />
            ))}
          </ul>
        </div>

        {blogPosts.length > 0 ? (
          <>
            <h2>
              <Link to="/blog">{translate({ id: 'feed.posts', message: 'Posts' })}</Link> ({blogPosts.length})
            </h2>
            <ul className={styles.posts}>
              {blogPosts.map((post) => (
                <li key={post.permalink} className={styles.post}>
                  <p className={styles.date}>
                    <time dateTime={post.date}>{formatDate(post.date, currentLocale, english)}</time>
                  </p>
                  <h3 className={styles.postTitle}>
                    <Link to={post.permalink}>{post.title}</Link>
                  </h3>
                  <p className={styles.postDesc}>{post.description}</p>
                </li>
              ))}
            </ul>
          </>
        ) : null}

        <h2>
          {translate(
            { id: 'feed.releases', message: 'Releases ({count})', description: '{count} is the number of release notes' },
            { count: posts.length },
          )}
        </h2>
        <ul className={styles.posts}>
          {posts.map((post) => (
            <li key={post.permalink} className={styles.post}>
              <p className={styles.date}>
                <time dateTime={post.date}>{formatDate(post.date, currentLocale, english)}</time>
              </p>
              <h3 className={styles.postTitle}>
                <Link to={post.permalink}>{post.title}</Link>
              </h3>
              <p className={styles.postDesc}>{post.description}</p>
              <p className={styles.tags}>
                {post.categories.map((category) => (
                  <span key={category} className={styles.tag}>
                    {categoryLabel(category)}
                  </span>
                ))}
              </p>
            </li>
          ))}
        </ul>
      </main>
    </Layout>
  );
}

/**
 * A release note's category as the page shows it. The feeds keep the category words themselves (`release`,
 * `documentation`, `modules`); the page shows them in the reader's language. An unknown one shows as written.
 */
function categoryLabel(category: string): string {
  if (category === 'release') return translate({ id: 'feed.category.release', message: 'release' });
  if (category === 'documentation') {
    return translate({ id: 'feed.category.documentation', message: 'documentation' });
  }
  if (category === 'modules') return translate({ id: 'feed.category.modules', message: 'modules' });
  return category;
}

/**
 * The changelog's list pages (and the posts blog's): the theme's component with three additions. A visible h1 in the
 * blog's own words, which the theme leaves out (SA-EMPORA-019); a title and description of its own on every page
 * after the first, where the theme repeats page 1's (SA-EMPORA-014); and post titles one step below that h1
 * (styles.module.css). Recheck it against the theme's `BlogListPage` on every Docusaurus upgrade.
 */
import type { ReactNode } from 'react';
import clsx from 'clsx';
import { HtmlClassNameProvider, PageMetadata, ThemeClassNames } from '@docusaurus/theme-common';
import { translate } from '@docusaurus/Translate';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import BlogLayout from '@theme/BlogLayout';
import BlogListPageStructuredData from '@theme/BlogListPage/StructuredData';
import BlogListPaginator from '@theme/BlogListPaginator';
import BlogPostItems from '@theme/BlogPostItems';
import Heading from '@theme/Heading';
import SearchMetadata from '@theme/SearchMetadata';
import type { Props } from '@theme/BlogListPage';
import { longDate } from '@site/src/data/locales';
import styles from './styles.module.css';

/** The date style the /feed page uses, in UTC so the build and the browser agree: month first in English. */
const DATE = new Intl.DateTimeFormat('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });

/** A post date as the page writes it in the build's language. */
function dateIn(time: number, locale: string, english: boolean): string {
  return english ? DATE.format(time) : longDate(new Date(time).toISOString().slice(0, 10), locale);
}

/** "August 29, 2026", or "from August 29, 2026 to October 26, 2026", for the posts a page lists. */
function dateSpan(items: Props['items'], locale: string, english: boolean): string {
  const dates = items.map((item) => new Date(item.content.metadata.date).getTime()).toSorted((a, b) => a - b);
  const first = dates.at(0);
  const last = dates.at(-1);
  if (first === undefined || last === undefined) return '';
  if (first === last) return dateIn(first, locale, english);
  return translate(
    { id: 'blogList.dateRange', message: 'from {first} to {last}', description: 'The first and last post dates a list page covers' },
    { first: dateIn(first, locale, english), last: dateIn(last, locale, english) },
  );
}

/** Page 1 keeps the blog's own title and description; a later page names its number and the dates it covers. */
function pageWords({ metadata, items }: Props, locale: string, english: boolean): { title: string; description: string } {
  const { blogTitle, blogDescription, page, totalPages } = metadata;
  if (page <= 1) return { title: blogTitle, description: blogDescription };
  const span = dateSpan(items, locale, english);
  return {
    title: translate(
      { id: 'blogList.pageTitle', message: '{blog}, page {page} of {total}', description: 'A later list page’s title; {blog} is the blog’s title' },
      { blog: blogTitle, page, total: totalPages },
    ),
    description: span
      ? translate(
          {
            id: 'blogList.pageDescription.dated',
            message: '{description} Page {page} of {total}, {dates}.',
            description: '{description} is the blog’s description; {dates} is one date or a range',
          },
          { description: blogDescription, page, total: totalPages, dates: span },
        )
      : translate(
          { id: 'blogList.pageDescription', message: '{description} Page {page} of {total}.' },
          { description: blogDescription, page, total: totalPages },
        ),
  };
}

export default function BlogListPage(props: Props): ReactNode {
  const { metadata, items, sidebar } = props;
  const {
    i18n: { currentLocale, defaultLocale },
  } = useDocusaurusContext();
  const words = pageWords(props, currentLocale, currentLocale === defaultLocale);
  return (
    <HtmlClassNameProvider className={clsx(ThemeClassNames.wrapper.blogPages, ThemeClassNames.page.blogListPage)}>
      <PageMetadata title={words.title} description={words.description} />
      <SearchMetadata tag="blog_posts_list" />
      <BlogListPageStructuredData {...props} />
      <BlogLayout sidebar={sidebar}>
        <header className={clsx('margin-bottom--xl', styles.header)}>
          <Heading as="h1">{words.title}</Heading>
          <p>{words.description}</p>
        </header>
        <div className={styles.posts}>
          <BlogPostItems items={items} />
        </div>
        <BlogListPaginator metadata={metadata} />
      </BlogLayout>
    </HtmlClassNameProvider>
  );
}

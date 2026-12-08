/**
 * The changelog's list pages (and the posts blog's): the theme's component with three additions. A visible h1 in the
 * blog's own words, which the theme leaves out (SA-EMPORA-019); a title and description of its own on every page
 * after the first, where the theme repeats page 1's (SA-EMPORA-014); and post titles one step below that h1
 * (styles.module.css). Recheck it against the theme's `BlogListPage` on every Docusaurus upgrade.
 */
import type { ReactNode } from 'react';
import clsx from 'clsx';
import { HtmlClassNameProvider, PageMetadata, ThemeClassNames } from '@docusaurus/theme-common';
import BlogLayout from '@theme/BlogLayout';
import BlogListPageStructuredData from '@theme/BlogListPage/StructuredData';
import BlogListPaginator from '@theme/BlogListPaginator';
import BlogPostItems from '@theme/BlogPostItems';
import Heading from '@theme/Heading';
import SearchMetadata from '@theme/SearchMetadata';
import type { Props } from '@theme/BlogListPage';
import styles from './styles.module.css';

/** The date style the /feed page uses, in UTC so the build and the browser agree. */
const DATE = new Intl.DateTimeFormat('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });

/** ", August 29, 2026", or ", from August 29, 2026 to October 26, 2026", for the posts a page lists. */
function dateSpan(items: Props['items']): string {
  const dates = items.map((item) => new Date(item.content.metadata.date).getTime()).toSorted((a, b) => a - b);
  const first = dates.at(0);
  const last = dates.at(-1);
  if (first === undefined || last === undefined) return '';
  return first === last ? `, ${DATE.format(first)}` : `, from ${DATE.format(first)} to ${DATE.format(last)}`;
}

/** Page 1 keeps the blog's own title and description; a later page names its number and the dates it covers. */
function pageWords({ metadata, items }: Props): { title: string; description: string } {
  const { blogTitle, blogDescription, page, totalPages } = metadata;
  if (page <= 1) return { title: blogTitle, description: blogDescription };
  return {
    title: `${blogTitle}, page ${page} of ${totalPages}`,
    description: `${blogDescription} Page ${page} of ${totalPages}${dateSpan(items)}.`,
  };
}

export default function BlogListPage(props: Props): ReactNode {
  const { metadata, items, sidebar } = props;
  const words = pageWords(props);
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

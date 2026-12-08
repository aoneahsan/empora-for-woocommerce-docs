/**
 * The theme's BlogPosting JSON-LD for a changelog or blog post, with its `@id`, `url`, `mainEntityOfPage` and
 * `isPartOf` at the slashed address the post's canonical names (`src/lib/structured-data-urls.ts`). Recheck on
 * every Docusaurus upgrade: the theme's own component is these lines without `withPageSlashes`.
 */
import type { ReactNode } from 'react';
import Head from '@docusaurus/Head';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import { useBlogPostStructuredData } from '@docusaurus/plugin-content-blog/client';
import { withPageSlashes } from '@site/src/lib/structured-data-urls';

export default function BlogPostStructuredData(): ReactNode {
  const { siteConfig } = useDocusaurusContext();
  const structuredData = withPageSlashes(useBlogPostStructuredData(), siteConfig.url, siteConfig.trailingSlash);
  return (
    <Head>
      <script type="application/ld+json">{JSON.stringify(structuredData)}</script>
    </Head>
  );
}

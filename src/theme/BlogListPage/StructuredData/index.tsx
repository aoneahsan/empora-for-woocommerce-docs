/**
 * The theme's Blog JSON-LD for a changelog or blog list page, with the list's and each post's address at the
 * slashed form the canonicals name (`src/lib/structured-data-urls.ts`). Recheck on every Docusaurus upgrade:
 * the theme's own component is these lines without `withPageSlashes`.
 */
import type { ReactNode } from 'react';
import Head from '@docusaurus/Head';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import { useBlogListPageStructuredData } from '@docusaurus/plugin-content-blog/client';
import type { Props } from '@theme/BlogListPage/StructuredData';
import { withPageSlashes } from '@site/src/lib/structured-data-urls';

export default function BlogListPageStructuredData(props: Props): ReactNode {
  const { siteConfig } = useDocusaurusContext();
  const structuredData = withPageSlashes(useBlogListPageStructuredData(props), siteConfig.url, siteConfig.trailingSlash);
  return (
    <Head>
      <script type="application/ld+json">{JSON.stringify(structuredData)}</script>
    </Head>
  );
}

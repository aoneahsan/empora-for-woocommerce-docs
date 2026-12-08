/**
 * The theme's BreadcrumbList JSON-LD for a docs page, with each crumb's `item` at the slashed address that
 * page's canonical names (`src/lib/structured-data-urls.ts`). Recheck on every Docusaurus upgrade: the theme's
 * own component is these lines without `withPageSlashes`.
 */
import type { ReactNode } from 'react';
import Head from '@docusaurus/Head';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import { useBreadcrumbsStructuredData } from '@docusaurus/plugin-content-docs/client';
import type { Props } from '@theme/DocBreadcrumbs/StructuredData';
import { withPageSlashes } from '@site/src/lib/structured-data-urls';

export default function DocBreadcrumbsStructuredData({ breadcrumbs }: Props): ReactNode {
  const { siteConfig } = useDocusaurusContext();
  const structuredData = withPageSlashes(
    useBreadcrumbsStructuredData({ breadcrumbs }),
    siteConfig.url,
    siteConfig.trailingSlash,
  );
  return (
    <Head>
      <script type="application/ld+json">{JSON.stringify(structuredData)}</script>
    </Head>
  );
}

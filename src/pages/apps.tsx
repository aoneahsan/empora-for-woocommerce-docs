import type {ReactNode} from 'react';
import Head from '@docusaurus/Head';
import Link from '@docusaurus/Link';
import {translate} from '@docusaurus/Translate';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Layout from '@theme/Layout';
import Heading from '@theme/Heading';
import {platformCopy, type PlatformCopy} from '@site/src/components/Platforms/copy';
import {CURRENT_SURFACE, PLATFORMS, type Platform} from '@site/src/data/platforms';
import styles from './apps.module.css';

const TITLE = translate({id: 'apps.title', message: 'Get Empora'});
const PAGE_TITLE = translate({id: 'apps.pageTitle', message: 'Get Empora: the dashboard and docs'});
const DESCRIPTION = translate({
  id: 'apps.description',
  message:
    'Every place Empora for WooCommerce is released: the dashboard where you manage licences, plans and connected stores, and these docs for setting up the plugin.',
});
const LEAD = translate({
  id: 'apps.lead',
  message: 'Run your Empora plan from the dashboard, and keep these docs a tab away while you set up your store.',
});

/**
 * One `WebApplication` per released surface, in the order the page lists them, the same shape the product site's
 * /apps carries (SA-EMPORA-016). No `offers`: neither surface costs anything to open. Entity names stay as the
 * product site names them; the descriptions are in the build's language.
 */
function appsLd(surfaces: readonly {platform: Platform; copy: PlatformCopy}[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: TITLE,
    itemListElement: surfaces.map(({platform, copy}, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'WebApplication',
        name: platform.entity,
        description: copy.text,
        url: platform.href,
        applicationCategory: platform.category,
        operatingSystem: 'All',
        ...(platform.id === 'web' ? {browserRequirements: 'Requires JavaScript.'} : {}),
        publisher: {'@type': 'Organization', name: 'The Empora team', url: 'https://empora.aoneahsan.com'},
      },
    })),
  };
}

/** `/apps` — "Get {Product}": every released surface, from `src/data/platforms.ts`. */
export default function Apps(): ReactNode {
  const {
    i18n: {currentLocale, defaultLocale},
  } = useDocusaurusContext();
  const surfaces = PLATFORMS.map((platform) => ({platform, copy: platformCopy(platform, currentLocale === defaultLocale)}));
  return (
    <Layout title={PAGE_TITLE} description={DESCRIPTION}>
      <Head>
        <script type="application/ld+json">{JSON.stringify(appsLd(surfaces))}</script>
      </Head>
      <main className="container margin-vert--xl">
        <Heading as="h1">{TITLE}</Heading>
        <p className={styles.lead}>{LEAD}</p>
        <div className={styles.grid}>
          {surfaces.map(({platform, copy}) => {
            const current = platform.id === CURRENT_SURFACE;
            return (
              <article key={platform.id} className={styles.card}>
                <span className={styles.kicker}>{copy.name}</span>
                <Heading as="h2" className={styles.title}>{copy.title}</Heading>
                <p>{copy.text}</p>
                {current
                  ? <span className={styles.here}>{translate({id: 'apps.current', message: 'You are here'})}</span>
                  : <Link className={platform.primary ? 'button button--primary' : 'button button--secondary'} href={platform.href}>{copy.cta}</Link>}
              </article>
            );
          })}
        </div>
      </main>
    </Layout>
  );
}

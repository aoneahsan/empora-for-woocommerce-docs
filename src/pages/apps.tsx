import type {ReactNode} from 'react';
import Head from '@docusaurus/Head';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import Heading from '@theme/Heading';
import {APPS_PAGE, CURRENT_SURFACE, PLATFORMS} from '@site/src/data/platforms';
import styles from './apps.module.css';

/**
 * One `WebApplication` per released surface, in the order the page lists them, the same shape the product site's
 * /apps carries (SA-EMPORA-016). No `offers`: neither surface costs anything to open.
 */
const APPS_LD = {
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  name: APPS_PAGE.title,
  itemListElement: PLATFORMS.map((platform, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    item: {
      '@type': 'WebApplication',
      name: platform.entity,
      description: platform.text,
      url: platform.href,
      applicationCategory: platform.category,
      operatingSystem: 'All',
      ...(platform.id === 'web' ? {browserRequirements: 'Requires JavaScript.'} : {}),
      publisher: {'@type': 'Organization', name: 'The Empora team', url: 'https://empora.aoneahsan.com'},
    },
  })),
};

/** `/apps` — "Get {Product}": every released surface, from `src/data/platforms.ts`. */
export default function Apps(): ReactNode {
  return (
    <Layout title={APPS_PAGE.title} description={APPS_PAGE.description}>
      <Head>
        <script type="application/ld+json">{JSON.stringify(APPS_LD)}</script>
      </Head>
      <main className="container margin-vert--xl">
        <Heading as="h1">{APPS_PAGE.title}</Heading>
        <p className={styles.lead}>{APPS_PAGE.lead}</p>
        <div className={styles.grid}>
          {PLATFORMS.map((platform) => {
            const current = platform.id === CURRENT_SURFACE;
            return (
              <article key={platform.id} className={styles.card}>
                <span className={styles.kicker}>{platform.name}</span>
                <Heading as="h2" className={styles.title}>{platform.title}</Heading>
                <p>{platform.text}</p>
                {current
                  ? <span className={styles.here}>You're reading it</span>
                  : <Link className={platform.primary ? 'button button--primary' : 'button button--secondary'} href={platform.href}>{platform.cta}</Link>}
              </article>
            );
          })}
        </div>
      </main>
    </Layout>
  );
}

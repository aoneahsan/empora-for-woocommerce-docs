import type { ReactNode } from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import Translate, { translate } from '@docusaurus/Translate';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Layout from '@theme/Layout';

import moduleData from '@site/src/data/modules.json';
import { platformCopy } from '@site/src/components/Platforms/copy';
import { OTHER_PLATFORMS } from '@site/src/data/platforms';
import styles from './index.module.css';

type Feature = {
  id: string;
  title: string;
  body: string;
};

const FREE_COUNT = moduleData.modules.filter((module) => module.tier === 'free').length;

const FEATURES: Feature[] = [
  {
    id: 'free-core',
    title: translate({ id: 'home.features.freeCore.title', message: 'Free core, no licence needed' }),
    body: translate(
      {
        id: 'home.features.freeCore.body',
        message:
          '{count} core modules work indefinitely without a licence. They run on your WordPress install and do not expire.',
        description: '{count} is the number of free core modules',
      },
      { count: FREE_COUNT },
    ),
  },
  {
    id: 'premium',
    title: translate({ id: 'home.features.premium.title', message: 'Premium modules on demand' }),
    body: translate({
      id: 'home.features.premium.body',
      message:
        'A paid license unlocks advanced shipping, payment gateways, advanced taxes, bulk edit, every field in import and export, and extended reports — enable only what your store needs.',
    }),
  },
  {
    id: 'storefront',
    title: translate({ id: 'home.features.storefront.title', message: 'Conversion-focused storefront' }),
    body: translate({
      id: 'home.features.storefront.body',
      message:
        'Gift cards, rewards points, subscriptions, bookings, multi-currency, waitlists, recently-viewed, recommendations, smart coupons, and more — built to lift revenue.',
    }),
  },
  {
    id: 'back-office',
    title: translate({ id: 'home.features.backOffice.title', message: 'Back-office automation' }),
    body: translate({
      id: 'home.features.backOffice.body',
      message:
        'Email automation, shipment tracking, invoicing, abandoned-cart recovery, scheduled reports, and bulk product/order tooling reduce manual work.',
    }),
  },
  {
    id: 'hpos',
    title: translate({ id: 'home.features.hpos.title', message: 'HPOS-compatible' }),
    body: translate({
      id: 'home.features.hpos.body',
      message:
        'Empora declares full compatibility with WooCommerce High-Performance Order Storage, so it stays fast on the current WooCommerce data model.',
    }),
  },
  {
    id: 'admin',
    title: translate({ id: 'home.features.admin.title', message: 'One unified admin' }),
    body: translate({
      id: 'home.features.admin.body',
      message:
        'A React-powered admin panel collects every module behind a clean Modules grid and a single Settings store, with a Dashboard that shows license + module status at a glance.',
    }),
  },
];

function HomepageHeader(): ReactNode {
  const {
    siteConfig,
    i18n: { currentLocale, defaultLocale },
  } = useDocusaurusContext();
  const english = currentLocale === defaultLocale;
  const tagline = translate({
    id: 'home.tagline',
    message:
      'The complete WooCommerce toolkit — product filters, reviews, wishlist, shipping, payments, gift cards, subscriptions, and more.',
  });
  // The English tagline is the config's; a change to one without the other fails the English build.
  if (english && tagline !== siteConfig.tagline) throw new Error('home: the tagline differs from docusaurus.config.ts.');
  return (
    <header className={clsx('hero', styles.heroBanner)}>
      <div className="container">
        <h1 className={styles.heroTitle}>{siteConfig.title}</h1>
        <p className={styles.heroTagline}>{tagline}</p>
        <div className={styles.buttons}>
          <Link className="button button--primary button--lg" to="/getting-started/quick-start">
            {translate({ id: 'home.cta.quickStart', message: 'Quick Start — 5 min' })}
          </Link>
          <Link className="button button--secondary button--lg" to="/getting-started/installation">
            {translate({ id: 'home.cta.installation', message: 'Installation' })}
          </Link>
          <Link className="button button--outline button--lg" to="/modules/reference">
            {translate(
              {
                id: 'home.cta.allModules',
                message: 'All {count} modules',
                description: '{count} is the number of modules in the catalogue',
              },
              { count: moduleData.moduleCount },
            )}
          </Link>
        </div>
        <p className={styles.also}>
          <span>{translate({ id: 'home.getEmpora', message: 'Get Empora' })}</span>
          {OTHER_PLATFORMS.map((platform) => (
            <Link key={platform.id} href={platform.href}>
              {platformCopy(platform, english).name}
            </Link>
          ))}
          <Link to="/apps">
            {translate({
              id: 'home.allApps',
              message: 'All places →',
              description: 'The arrow points the way the text reads: right-to-left languages turn it round (←)',
            })}
          </Link>
        </p>
      </div>
    </header>
  );
}

function HomepageFeatures(): ReactNode {
  return (
    <section className={styles.featuresWrap}>
      <div className="container">
        <div className="row">
          {FEATURES.map((f) => (
            <div key={f.id} className="col col--4" style={{ marginBottom: '1.5rem' }}>
              <div className={styles.featureCard}>
                <h3 className={styles.featureTitle}>{f.title}</h3>
                <p className={styles.featureBody}>{f.body}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function AuthorStrip(): ReactNode {
  return (
    <section className={styles.authorStrip}>
      <div className="container">
        <p>
          <Translate
            id="home.madeBy"
            description="{team} links to the team page; {site} is the product's address, never translated"
            values={{
              team: (
                <Link to="/about-the-team">
                  {translate({ id: 'home.madeBy.team', message: 'the Empora team' })}
                </Link>
              ),
              site: <Link href="https://empora.aoneahsan.com">empora.aoneahsan.com</Link>,
            }}
          >
            {'Made by {team} — {site}'}
          </Translate>
        </p>
      </div>
    </section>
  );
}

export default function Home(): ReactNode {
  const { siteConfig } = useDocusaurusContext();
  return (
    <Layout
      title={translate(
        { id: 'home.title', message: '{site} — the complete WooCommerce toolkit', description: '{site} is the site name' },
        { site: siteConfig.title },
      )}
      description={translate(
        {
          id: 'home.description',
          message:
            'Documentation for Empora for WooCommerce: install the free plugin, activate a premium license, and configure {count} modules covering filters, reviews, wishlist, shipping, payments, gift cards, subscriptions, and more.',
          description: '{count} is the number of modules in the catalogue',
        },
        { count: moduleData.moduleCount },
      )}
    >
      <HomepageHeader />
      <main>
        <HomepageFeatures />
        <AuthorStrip />
      </main>
    </Layout>
  );
}

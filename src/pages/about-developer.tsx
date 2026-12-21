import type { ReactNode } from 'react';
import Head from '@docusaurus/Head';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Layout from '@theme/Layout';
import Translate, { translate } from '@docusaurus/Translate';
import { NewTab } from '@site/src/components/Ecosystem/Card';
import { longDate } from '@site/src/data/locales';
import {
  DEV_LINKS,
  DEV_TIMELINE,
  LADDER_WORDS,
  OWNER,
  ZAIONS,
  shortAddress,
} from '@site/src/data/about-developer';
import styles from './about-developer.module.css';

const TITLE = translate({ id: 'nav.aboutDeveloper', message: 'About the developer' });
const HEADING = translate({ id: 'aboutDeveloper.heading', message: 'Built by Ahsan Mahmood' });
const LEAD = translate({
  id: 'aboutDeveloper.lead',
  message:
    'Ahsan built Empora so a WooCommerce shop could run on one plugin instead of dozens, each with its own licence and its own updates.',
});
const DESCRIPTION = translate({
  id: 'aboutDeveloper.description',
  message:
    'Ahsan Mahmood built Empora so a WooCommerce shop could run on one plugin instead of dozens, each with its own licence and updates. Here is how it came about.',
});

const TIMELINE_WORDS: Record<(typeof DEV_TIMELINE)[number]['key'], string> = {
  firstCommit: translate({
    id: 'aboutDeveloper.timeline.firstCommit',
    message: 'The first commit: the plugin, the web app and the mobile app, in one repository.',
  }),
  licenceService: translate({
    id: 'aboutDeveloper.timeline.licenceService',
    message: 'The licence service starts, as its own Laravel app.',
  }),
  wordpressOrg: translate({
    id: 'aboutDeveloper.timeline.wordpressOrg',
    message: 'The plugin is prepared for the WordPress.org directory. It is not listed there yet.',
  }),
  docsSite: translate({ id: 'aboutDeveloper.timeline.docsSite', message: 'The documentation site starts.' }),
  live: translate({
    id: 'aboutDeveloper.timeline.live',
    message: 'The web app, the documentation and our email go live.',
  }),
  modules: translate({ id: 'aboutDeveloper.timeline.modules', message: 'The module list is fixed at 82.' }),
  googleOnly: translate({ id: 'aboutDeveloper.timeline.googleOnly', message: 'Sign-in becomes Google only.' }),
  pages: translate({ id: 'aboutDeveloper.timeline.pages', message: 'The web app moves to Cloudflare Pages.' }),
  ztools: translate({
    id: 'aboutDeveloper.timeline.ztools',
    message: 'Empora’s tools page starts sending people to ZTools.',
  }),
  whiteLabel: translate({
    id: 'aboutDeveloper.timeline.whiteLabel',
    message: 'White-label licences and a source buyout go on offer.',
  }),
};

const BUILT = [
  {
    title: translate({ id: 'aboutDeveloper.built.pluginTitle', message: 'The plugin' }),
    body: translate({
      id: 'aboutDeveloper.built.plugin',
      message:
        'PHP with a React admin, under the GPL, version 2 or later. Your orders and customers are kept in your own WordPress database.',
    }),
  },
  {
    title: translate({ id: 'aboutDeveloper.built.serverTitle', message: 'Our server' }),
    body: translate({
      id: 'aboutDeveloper.built.server',
      message:
        'It runs the licence check, the update channel and your account. When you connect a store, it keeps that store’s connection key, encrypted, and reads a summary of the store’s figures for your dashboard.',
    }),
  },
  {
    title: translate({ id: 'aboutDeveloper.built.dashboardTitle', message: 'The dashboard' }),
    body: translate({
      id: 'aboutDeveloper.built.dashboard',
      message:
        'A React app whose public pages are prerendered, so they read without JavaScript. Sign-in is Google only.',
    }),
  },
  {
    title: translate({ id: 'aboutDeveloper.built.emailTitle', message: 'Email' }),
    body: translate({
      id: 'aboutDeveloper.built.email',
      message:
        'Mail from the plugin leaves through your own WordPress site. Mail from your Empora account, such as your licence key, comes from our server.',
    }),
  },
  {
    title: translate({ id: 'aboutDeveloper.built.promotionsTitle', message: 'Promotions' }),
    body: translate({
      id: 'aboutDeveloper.built.promotions',
      message: 'Empora promotes only other Zaions products. There is no third-party ad network.',
    }),
  },
  {
    title: translate({ id: 'aboutDeveloper.built.hostingTitle', message: 'Hosting' }),
    body: translate({
      id: 'aboutDeveloper.built.hosting',
      message:
        'The web app runs on Cloudflare Pages, the documentation on GitHub Pages and the licence service on its own host.',
    }),
  },
];

/** The page's JSON-LD; `home` is this language's home address (`https://…/es/`), so every URL stays in the language. */
function structuredData(home: string) {
  const page = `${home}about-developer/`;
  const person = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': `${OWNER.url}/#person`,
    name: OWNER.name,
    alternateName: OWNER.alternateName,
    url: OWNER.url,
    jobTitle: OWNER.jobTitle,
    sameAs: OWNER.sameAs,
    worksFor: { '@type': 'Organization', name: ZAIONS.name, url: ZAIONS.url, logo: ZAIONS.logo },
    mainEntityOfPage: page,
  };
  const aboutPage = {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    name: TITLE,
    description: LEAD,
    url: page,
    about: { '@id': `${OWNER.url}/#person` },
  };
  const crumbs = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: translate({ id: 'ecosystem.breadcrumb.home', message: 'Home' }),
        item: home,
      },
      { '@type': 'ListItem', position: 2, name: TITLE, item: page },
    ],
  };
  return [person, aboutPage, crumbs];
}

/** `/about-developer`: who builds Empora, the idea, the dated steps and how it is built. */
export default function AboutDeveloper(): ReactNode {
  const home = useBaseUrl('/', { absolute: true });
  const {
    i18n: { currentLocale },
  } = useDocusaurusContext();
  return (
    <Layout title={TITLE} description={DESCRIPTION}>
      <Head>
        {structuredData(home).map((node) => (
          <script key={node['@type']} type="application/ld+json">
            {JSON.stringify(node)}
          </script>
        ))}
      </Head>
      <main className="container margin-vert--xl">
        <header className={styles.hero}>
          <p className={styles.handle}>{OWNER.handle}</p>
          <h1>{HEADING}</h1>
          <p className={styles.lead}>{LEAD}</p>
          <p className={styles.muted}>
            {translate({
              id: 'aboutDeveloper.role',
              message:
                'He is the founder and developer of Zaions, which makes Empora and the other products listed on this site.',
            })}
          </p>
          <div className={styles.heroActions}>
            <Link href={OWNER.url} className="button button--primary button--lg">
              {translate({ id: 'aboutDeveloper.portfolio', message: 'Visit Ahsan’s portfolio' })}
              <NewTab />
            </Link>
            <Link href={ZAIONS.url} className="button button--outline button--primary button--lg">
              {ZAIONS.name}
              <NewTab />
            </Link>
          </div>
        </header>

        <section className={styles.section} aria-labelledby="dev-idea">
          <h2 id="dev-idea">
            {translate({ id: 'aboutDeveloper.idea.heading', message: 'The idea behind Empora' })}
          </h2>
          <p>
            {translate({
              id: 'aboutDeveloper.idea.body',
              message:
                'One WooCommerce plugin in place of dozens: one plugin to install, one licence key to keep and one price for everything a shop needs.',
            })}
          </p>
          <div className={styles.boundary}>
            <div>
              <h3>{translate({ id: 'aboutDeveloper.idea.holdsTitle', message: 'What holds today' })}</h3>
              <p>
                {translate({
                  id: 'aboutDeveloper.idea.holds',
                  message: 'Empora is one plugin, and one licence key covers it on your store.',
                })}
              </p>
            </div>
            <div>
              <h3>{translate({ id: 'aboutDeveloper.idea.notYetTitle', message: 'What does not, yet' })}</h3>
              <p>
                {translate(
                  {
                    id: 'aboutDeveloper.idea.notYet',
                    message:
                      'The single price. There are {plans} plans, and only Enterprise includes all {modules} modules.',
                  },
                  LADDER_WORDS
                )}
              </p>
            </div>
          </div>
        </section>

        <section className={styles.section} aria-labelledby="dev-log">
          <div className={styles.sectionHead}>
            <h2 id="dev-log">
              {translate({ id: 'aboutDeveloper.timeline.heading', message: 'How Empora got here' })}
            </h2>
            <span>
              {translate({
                id: 'aboutDeveloper.timeline.source',
                message: 'From the code history and our release records',
              })}
            </span>
          </div>
          <ol className={styles.log}>
            {DEV_TIMELINE.map((step) => (
              <li key={step.key}>
                <time dateTime={step.date}>{longDate(step.date, currentLocale)}</time>
                <p>{TIMELINE_WORDS[step.key]}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className={styles.section} aria-labelledby="dev-built">
          <h2 id="dev-built">{translate({ id: 'aboutDeveloper.built.heading', message: 'How it is built' })}</h2>
          <div className={styles.built}>
            {BUILT.map((card) => (
              <article key={card.title} className={styles.builtCard}>
                <h3>{card.title}</h3>
                <p>{card.body}</p>
              </article>
            ))}
          </div>
        </section>

        <section className={styles.section} aria-labelledby="dev-more">
          <h2 id="dev-more">
            {translate({ id: 'aboutDeveloper.more.heading', message: 'More from Ahsan and Zaions' })}
          </h2>
          <ul className={styles.links}>
            <li>
              <Link to="/ecosystem" className={styles.link}>
                <span>
                  {translate({ id: 'ecosystem.pageTitle', message: 'Products from Zaions' })}
                  <small>
                    {translate({
                      id: 'aboutDeveloper.more.ecosystemNote',
                      message: 'Everything else the team makes',
                    })}
                  </small>
                </span>
              </Link>
            </li>
            {DEV_LINKS.map((link) => (
              <li key={link.id}>
                <Link href={link.url} className={styles.link}>
                  <span>
                    {'brand' in link
                      ? link.brand
                      : translate({ id: 'aboutDeveloper.more.projects', message: 'Ahsan’s projects' })}
                    <small>{shortAddress(link.url)}</small>
                  </span>
                  <NewTab />
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className={styles.section} aria-labelledby="dev-contact">
          <h2 id="dev-contact">{translate({ id: 'aboutDeveloper.contact.heading', message: 'Contact' })}</h2>
          <p>
            <Translate
              id="aboutDeveloper.contact.body"
              values={{
                support: (
                  <Link to="/support">
                    {translate({ id: 'aboutDeveloper.contact.support', message: 'support page' })}
                  </Link>
                ),
                contact: (
                  <Link href="https://empora.aoneahsan.com/contact">
                    {translate({ id: 'aboutDeveloper.contact.contact', message: 'contact page' })}
                    <NewTab />
                  </Link>
                ),
              }}
            >
              {'Questions about Empora reach the team through the {support}. For anything else, use the {contact}.'}
            </Translate>
          </p>
        </section>
      </main>
    </Layout>
  );
}

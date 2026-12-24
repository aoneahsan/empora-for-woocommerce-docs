import type { ReactNode } from 'react';
import clsx from 'clsx';
import Head from '@docusaurus/Head';
import Link from '@docusaurus/Link';
import Translate, { translate } from '@docusaurus/Translate';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Layout from '@theme/Layout';

import { platformCopy } from '@site/src/components/Platforms/copy';
import { POPULAR_GUIDES, QUESTIONS, START_HERE } from '@site/src/data/home';
import { GUIDE_BEFORE } from '@site/src/data/home-guide';
import { GUIDE_AFTER, SECTION_LINKS } from '@site/src/data/home-reference';
import { HomeGuideSection } from '@site/src/components/HomeGuide';
import { HOME_UPDATED } from '@site/src/data/home-date';
import { longDate } from '@site/src/data/locales';
import moduleData from '@site/src/data/modules.json';
import { OTHER_PLATFORMS } from '@site/src/data/platforms';
import styles from './index.module.css';

const MODULE_COUNT = moduleData.moduleCount;
const FREE_COUNT = moduleData.modules.filter((module) => module.tier === 'free').length;
const PRODUCT_URL = 'https://empora.aoneahsan.com';

/** The questions on the page, word for word, as FAQPage data. */
const FAQ_DATA = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: QUESTIONS.map(({ question, answer }) => ({
    '@type': 'Question',
    name: question,
    acceptedAnswer: { '@type': 'Answer', text: answer },
  })),
};

function HomepageHeader(): ReactNode {
  const {
    i18n: { currentLocale, defaultLocale },
  } = useDocusaurusContext();
  const english = currentLocale === defaultLocale;
  // Chinese and Japanese put no space between sentences.
  const definition = translate(
    {
      id: 'home.definition',
      message:
        'Empora for WooCommerce is a WordPress plugin that puts {count} store modules in one place, {free} of them free, so a WooCommerce shop switches on the modules it needs instead of installing twenty plugins.',
      description: 'The product in one sentence, the same words as its JSON-LD and llms.txt; {count} and {free} are numbers of modules',
    },
    { count: MODULE_COUNT, free: FREE_COUNT },
  );
  return (
    <header className={clsx('hero', styles.heroBanner)}>
      <div className="container">
        <h1 className={styles.heroTitle}>
          {translate({ id: 'home.heading', message: 'Empora for WooCommerce Docs' })}
        </h1>
        <p className={styles.heroTagline}>
          {definition}
          {/[。！？]$/.test(definition) ? '' : ' '}
          {translate({
            id: 'home.lead',
            message: 'These pages show how to install it, choose your modules and get each one working on your shop.',
          })}
        </p>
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
              { count: MODULE_COUNT },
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

/** What the plugin is, who these pages are for and what to know before installing. */
function Introduction(): ReactNode {
  return (
    <section aria-labelledby="what-this-is">
      <h2 id="what-this-is">{translate({ id: 'home.intro.title', message: 'What you’re setting up' })}</h2>
      <p>
        <Translate
          id="home.intro.plugin"
          description="{product} is the product's name, linked; {count}, {free} and {paid} are numbers of modules"
          values={{
            product: <Link href={PRODUCT_URL}>Empora for WooCommerce</Link>,
            count: MODULE_COUNT,
            free: FREE_COUNT,
            paid: MODULE_COUNT - FREE_COUNT,
          }}
        >
          {
            '{product} is one WordPress plugin holding {count} modules for a shop, from product filters and wishlists to shipping rules, subscriptions and invoices. You switch on the ones you want, and the rest load nothing. There are {free} free modules, which work without a licence for as long as you like. The other {paid} come with a paid plan.'
          }
        </Translate>
      </p>
      <p>
        <Translate
          id="home.intro.reader"
          description="{reference} links to the module reference"
          values={{
            reference: (
              <Link to="/modules/reference">
                {translate({ id: 'home.intro.reader.link', message: 'a page of its own' })}
              </Link>
            ),
          }}
        >
          {
            'These pages are for whoever does the setting up: the shop’s owner, a developer or an agency. Every module has {reference}, with its settings and their defaults, the routes it adds to WordPress and the tables it creates. Where a module stores a setting it doesn’t use yet, its page says so, and that is worth reading before you promise a client the feature.'
          }
        </Translate>
      </p>
      <p>
        <Translate
          id="home.intro.before"
          description="{plans} links to the product's price page, {apps} to the list of places to get Empora, {compare} to the comparison pages"
          values={{
            plans: (
              <Link href={`${PRODUCT_URL}/pricing`}>
                {translate({ id: 'home.intro.before.plans', message: 'plans and prices' })}
              </Link>
            ),
            apps: <Link to="/apps">{translate({ id: 'home.intro.before.apps', message: 'every place to get it' })}</Link>,
            compare: (
              <Link to="/compare">{translate({ id: 'home.intro.before.compare', message: 'the comparison pages' })}</Link>
            ),
          }}
        >
          {
            'Two things to know first. WooCommerce has to be active before Empora is. And your orders and customers stay in your own WordPress database, unless you switch on a module whose job is to send them to another service. The product site has the {plans}, one page here lists {apps}, and if you’re leaving another plugin, start with {compare}.'
          }
        </Translate>
      </p>
    </section>
  );
}

function StartHere(): ReactNode {
  return (
    <section aria-labelledby="start-here">
      <h2 id="start-here">{translate({ id: 'home.start.title', message: 'Start here' })}</h2>
      <ol className={styles.steps}>
        {START_HERE.map((step) => (
          <li key={step.to}>
            <Link to={step.to}>{step.label}</Link>
            <span>{step.text}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Reading(): ReactNode {
  return (
    <>
      <section aria-labelledby="popular-guides">
        <h2 id="popular-guides">{translate({ id: 'home.guides.title', message: 'Popular guides' })}</h2>
        <ul className={styles.guides}>
          {POPULAR_GUIDES.map((guide) => (
            <li key={guide.to}>
              <Link to={guide.to}>{guide.label}</Link>
              <span>{guide.text}</span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="questions">
        <h2 id="questions">{translate({ id: 'home.faq.title', message: 'Before you install' })}</h2>
        <div className={styles.questions}>
          {QUESTIONS.map(({ question, answer, more }, index) => (
            <div key={question}>
              <h3 id={`question-${index + 1}`}>{question}</h3>
              <p>{answer}</p>
              <p>
                <Link to={more.to}>{more.label}</Link>
              </p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

/** Who keeps the page, and the day its words last changed. */
function Updated(): ReactNode {
  const {
    i18n: { currentLocale },
  } = useDocusaurusContext();
  return (
    <p className={styles.updated}>
      <Translate
        id="home.updated"
        description="{date} is a date; {team} links to the team page"
        values={{
          date: <time dateTime={HOME_UPDATED}>{longDate(HOME_UPDATED, currentLocale)}</time>,
          team: (
            <Link to="/about-the-team">{translate({ id: 'home.madeBy.team', message: 'the Empora team' })}</Link>
          ),
        }}
      >
        {'Last updated on {date} by {team}.'}
      </Translate>
    </p>
  );
}

export default function Home(): ReactNode {
  return (
    <Layout
      title={translate({ id: 'home.title', message: 'Install and set up Empora for WooCommerce' })}
      description={translate(
        {
          id: 'home.description',
          message:
            'Set up Empora for WooCommerce: install the plugin, switch on a module, add a licence key, and look up the settings of all {count} modules, free and paid, one by one.',
          description: '{count} is the number of modules in the catalogue',
        },
        { count: MODULE_COUNT },
      )}
    >
      <Head>
        <script type="application/ld+json">{JSON.stringify(FAQ_DATA)}</script>
      </Head>
      <HomepageHeader />
      <main className={clsx('container', styles.page)}>
        <Introduction />
        <StartHere />
        {GUIDE_BEFORE.map((section) => (
          <HomeGuideSection key={section.id} section={section} />
        ))}
        <Reading />
        {GUIDE_AFTER.map((section) => (
          <HomeGuideSection key={section.id} section={section} links={SECTION_LINKS[section.id]} />
        ))}
        <Updated />
      </main>
    </Layout>
  );
}

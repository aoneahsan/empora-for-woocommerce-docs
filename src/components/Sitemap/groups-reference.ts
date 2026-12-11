import { translate } from '@docusaurus/Translate';
import { tagList, type Group } from './groups';

/** The sitemap groups for day-to-day help: guides, plans and help, developers and the reference. */
export const REFERENCE_GROUPS: readonly Group[] = [
  {
    name: translate({ id: 'sitemap.group.guides.name', message: 'Guides' }),
    blurb: translate({
      id: 'sitemap.group.guides.blurb',
      message: 'Task-shaped walkthroughs for the modules people set up first.',
    }),
    entries: [
      {
        to: '/guides/product-filters',
        title: translate({ id: 'sitemap.page.guides.product-filters.title', message: 'Product filters' }),
        description: translate({
          id: 'sitemap.page.guides.product-filters.description',
          message: 'Set up AJAX filtering on shop and category pages.',
        }),
        tags: tagList(
          translate({
            id: 'sitemap.page.guides.product-filters.tags',
            message: 'filters, ajax, shop page, facets',
            description: 'Search words for this page, comma-separated',
          }),
        ),
      },
      {
        to: '/guides/reviews-wishlist-compare',
        title: translate({
          id: 'sitemap.page.guides.reviews-wishlist-compare.title',
          message: 'Reviews, wishlist & compare',
        }),
        description: translate({
          id: 'sitemap.page.guides.reviews-wishlist-compare.description',
          message: 'The three storefront modules that need no license and the least setup.',
        }),
        tags: tagList(
          translate({
            id: 'sitemap.page.guides.reviews-wishlist-compare.tags',
            message: 'reviews, wishlist, compare',
            description: 'Search words for this page, comma-separated',
          }),
        ),
      },
      {
        to: '/guides/dynamic-pricing',
        title: translate({ id: 'sitemap.page.guides.dynamic-pricing.title', message: 'Dynamic pricing' }),
        description: translate({
          id: 'sitemap.page.guides.dynamic-pricing.description',
          message: 'Quantity discounts, percentage rules, and how rules resolve together.',
        }),
        tags: tagList(
          translate({
            id: 'sitemap.page.guides.dynamic-pricing.tags',
            message: 'pricing, discounts, bulk, rules',
            description: 'Search words for this page, comma-separated',
          }),
        ),
      },
      {
        to: '/guides/gift-cards-and-rewards',
        title: translate({ id: 'sitemap.page.guides.gift-cards-and-rewards.title', message: 'Gift cards & rewards' }),
        description: translate({
          id: 'sitemap.page.guides.gift-cards-and-rewards.description',
          message: 'Issuing gift cards and running a points programme.',
        }),
        tags: tagList(
          translate({
            id: 'sitemap.page.guides.gift-cards-and-rewards.tags',
            message: 'gift cards, vouchers, rewards, loyalty, points',
            description: 'Search words for this page, comma-separated',
          }),
        ),
      },
    ],
  },
  {
    name: translate({ id: 'sitemap.group.plans-help.name', message: 'Plans & help' }),
    blurb: translate({
      id: 'sitemap.group.plans-help.blurb',
      message: 'What things cost, what to do when something breaks, and how to reach a human.',
    }),
    entries: [
      {
        to: '/pricing',
        title: translate({ id: 'sitemap.page.pricing.title', message: 'Plans & pricing' }),
        description: translate({
          id: 'sitemap.page.pricing.description',
          message: 'The five tiers, their module counts, site counts and limits.',
        }),
        tags: tagList(
          translate({
            id: 'sitemap.page.pricing.tags',
            message: 'pricing, plans, cost, license, free tier',
            description: 'Search words for this page, comma-separated',
          }),
        ),
      },
      {
        to: '/troubleshooting',
        title: translate({ id: 'sitemap.page.troubleshooting.title', message: 'Troubleshooting' }),
        description: translate({
          id: 'sitemap.page.troubleshooting.description',
          message: 'Fixes for the failures that come up most, in diagnosis order.',
        }),
        tags: tagList(
          translate({
            id: 'sitemap.page.troubleshooting.tags',
            message: 'problems, errors, fix, debug, conflict',
            description: 'Search words for this page, comma-separated',
          }),
        ),
      },
      {
        to: '/faq',
        title: translate({ id: 'sitemap.page.faq.title', message: 'FAQ' }),
        description: translate({
          id: 'sitemap.page.faq.description',
          message: 'Short answers to the questions asked most often.',
        }),
        tags: tagList(
          translate({
            id: 'sitemap.page.faq.tags',
            message: 'faq, questions, answers',
            description: 'Search words for this page, comma-separated',
          }),
        ),
      },
      {
        to: '/support',
        title: translate({ id: 'sitemap.page.support.title', message: 'Support & contact' }),
        description: translate({
          id: 'sitemap.page.support.description',
          message: 'Where to write, what to include, and how to arrange a paid plan.',
        }),
        tags: tagList(
          translate({
            id: 'sitemap.page.support.tags',
            message: 'support, contact, help, bug report',
            description: 'Search words for this page, comma-separated',
          }),
        ),
      },
      {
        to: '/changelog',
        title: translate({ id: 'sitemap.page.changelog.title', message: 'Changelog' }),
        description: translate({
          id: 'sitemap.page.changelog.description',
          message: 'Release notes for every version, newest first.',
        }),
        tags: tagList(
          translate({
            id: 'sitemap.page.changelog.tags',
            message: 'changelog, releases, versions, updates',
            description: 'Search words for this page, comma-separated',
          }),
        ),
      },
    ],
  },
  {
    name: translate({ id: 'sitemap.group.for-developers.name', message: 'For developers' }),
    blurb: translate({
      id: 'sitemap.group.for-developers.blurb',
      message: 'Your own Empora account from a script, an assistant or a server of yours, and two-factor sign-in.',
    }),
    entries: [
      {
        to: '/developers',
        title: translate({ id: 'sitemap.page.developers.title', message: 'Empora for developers' }),
        description: translate({
          id: 'sitemap.page.developers.description',
          message: 'The three ways in, what each reaches and never reaches, and the limits on each plan.',
        }),
        tags: tagList(
          translate({
            id: 'sitemap.page.developers.tags',
            message: 'developers, api, mcp, webhooks',
            description: 'Search words for this page, comma-separated',
          }),
        ),
      },
      {
        to: '/developers/access-keys',
        title: translate({ id: 'sitemap.page.developers.access-keys.title', message: 'Access keys' }),
        description: translate({
          id: 'sitemap.page.developers.access-keys.description',
          message: 'Make a key that reads only what you tick, replace it, and move from older keys.',
        }),
        tags: tagList(
          translate({
            id: 'sitemap.page.developers.access-keys.tags',
            message: 'access key, em_pat, scopes',
            description: 'Search words for this page, comma-separated',
          }),
        ),
      },
      {
        to: '/developers/api',
        title: translate({ id: 'sitemap.page.developers.api.title', message: 'The Empora API' }),
        description: translate({
          id: 'sitemap.page.developers.api.description',
          message: 'Every route with curl examples: licences, sites, plan and store connections.',
        }),
        tags: tagList(
          translate({
            id: 'sitemap.page.developers.api.tags',
            message: 'api, rest, openapi, curl',
            description: 'Search words for this page, comma-separated',
          }),
        ),
      },
      {
        to: '/developers/assistants',
        title: translate({ id: 'sitemap.page.developers.assistants.title', message: 'Assistants' }),
        description: translate({
          id: 'sitemap.page.developers.assistants.description',
          message: 'Connect Claude, ChatGPT, Claude Code or Cursor, and choose what each may do.',
        }),
        tags: tagList(
          translate({
            id: 'sitemap.page.developers.assistants.tags',
            message: 'mcp, claude, chatgpt, cursor',
            description: 'Search words for this page, comma-separated',
          }),
        ),
      },
      {
        to: '/developers/webhooks',
        title: translate({ id: 'sitemap.page.developers.webhooks.title', message: 'Webhooks' }),
        description: translate({
          id: 'sitemap.page.developers.webhooks.description',
          message: 'Every event, sample deliveries, and checking the signature in Node or PHP.',
        }),
        tags: tagList(
          translate({
            id: 'sitemap.page.developers.webhooks.tags',
            message: 'webhooks, signature, php, node',
            description: 'Search words for this page, comma-separated',
          }),
        ),
      },
      {
        to: '/developers/two-factor',
        title: translate({ id: 'sitemap.page.developers.two-factor.title', message: 'Two-factor sign-in' }),
        description: translate({
          id: 'sitemap.page.developers.two-factor.description',
          message: 'Codes from your phone, recovery codes, a remembered browser and a lost phone.',
        }),
        tags: tagList(
          translate({
            id: 'sitemap.page.developers.two-factor.tags',
            message: 'two-factor, 2fa, security, recovery codes',
            description: 'Search words for this page, comma-separated',
          }),
        ),
      },
      {
        to: '/developers/changelog',
        title: translate({ id: 'sitemap.page.developers.changelog.title', message: 'Developers changelog' }),
        description: translate({
          id: 'sitemap.page.developers.changelog.description',
          message: 'What changed in the API, assistants, webhooks and two-factor, and when.',
        }),
        tags: tagList(
          translate({
            id: 'sitemap.page.developers.changelog.tags',
            message: 'changelog, api changes',
            description: 'Search words for this page, comma-separated',
          }),
        ),
      },
    ],
  },
  {
    name: translate({ id: 'sitemap.group.reference.name', message: 'Reference' }),
    blurb: translate({
      id: 'sitemap.group.reference.blurb',
      message: 'The technical detail: versions, architecture, APIs and data handling.',
    }),
    entries: [
      {
        to: '/reference/requirements',
        title: translate({ id: 'sitemap.page.reference.requirements.title', message: 'Requirements & compatibility' }),
        description: translate({
          id: 'sitemap.page.reference.requirements.description',
          message: 'Version floors, HPOS, hosting, multisite and browser support.',
        }),
        tags: tagList(
          translate({
            id: 'sitemap.page.reference.requirements.tags',
            message: 'requirements, php, wordpress, woocommerce, hpos',
            description: 'Search words for this page, comma-separated',
          }),
        ),
      },
      {
        to: '/reference/architecture',
        title: translate({ id: 'sitemap.page.reference.architecture.title', message: 'Architecture' }),
        description: translate({
          id: 'sitemap.page.reference.architecture.description',
          message: 'How the plugin is put together and why modules load the way they do.',
        }),
        tags: tagList(
          translate({
            id: 'sitemap.page.reference.architecture.tags',
            message: 'architecture, internals, design, performance',
            description: 'Search words for this page, comma-separated',
          }),
        ),
      },
      {
        to: '/reference/rest-api',
        title: translate({ id: 'sitemap.page.reference.rest-api.title', message: 'REST API' }),
        description: translate({
          id: 'sitemap.page.reference.rest-api.description',
          message: 'The plugin REST namespace, authentication and response shape.',
        }),
        tags: tagList(
          translate({
            id: 'sitemap.page.reference.rest-api.tags',
            message: 'rest, api, endpoints, developers',
            description: 'Search words for this page, comma-separated',
          }),
        ),
      },
      {
        to: '/reference/license-api',
        title: translate({ id: 'sitemap.page.reference.license-api.title', message: 'License API' }),
        description: translate({
          id: 'sitemap.page.reference.license-api.description',
          message: 'Activation, validation and deactivation against the license service.',
        }),
        tags: tagList(
          translate({
            id: 'sitemap.page.reference.license-api.tags',
            message: 'license api, activation, entitlements',
            description: 'Search words for this page, comma-separated',
          }),
        ),
      },
      {
        to: '/reference/privacy-and-data',
        title: translate({ id: 'sitemap.page.reference.privacy-and-data.title', message: 'Privacy & data handling' }),
        description: translate({
          id: 'sitemap.page.reference.privacy-and-data.description',
          message: 'What data the plugin stores, what leaves the site, and what is removed.',
        }),
        tags: tagList(
          translate({
            id: 'sitemap.page.reference.privacy-and-data.tags',
            message: 'privacy, gdpr, data, external services',
            description: 'Search words for this page, comma-separated',
          }),
        ),
      },
      {
        to: '/about-the-team',
        title: translate({ id: 'sitemap.page.about-the-team.title', message: 'About the Empora team' }),
        description: translate({
          id: 'sitemap.page.about-the-team.description',
          message: 'Who makes Empora and how to reach the team.',
        }),
        tags: tagList(
          translate({
            id: 'sitemap.page.about-the-team.tags',
            message: 'team, about, contact',
            description: 'Search words for this page, comma-separated',
          }),
        ),
      },
      {
        to: '/about-developer',
        title: translate({ id: 'sitemap.page.about-developer.title', message: 'About the developer' }),
        description: translate({
          id: 'sitemap.page.about-developer.description',
          message: 'Ahsan built Empora so a WooCommerce shop could run on one plugin instead of dozens.',
        }),
        tags: tagList(
          translate({
            id: 'sitemap.page.about-developer.tags',
            message: 'developer, ahsan mahmood, aoneahsan, zaions, about',
            description: 'Search words for this page, comma-separated',
          }),
        ),
      },
      {
        to: '/ecosystem',
        title: translate({ id: 'sitemap.page.ecosystem.title', message: 'Products from Zaions' }),
        description: translate({
          id: 'sitemap.page.ecosystem.description',
          message: 'The other products Ahsan Mahmood builds at Zaions, each written up from a shop’s side.',
        }),
        tags: tagList(
          translate({
            id: 'sitemap.page.ecosystem.tags',
            message: 'zaions, products, ecosystem, more from zaions',
            description: 'Search words for this page, comma-separated',
          }),
        ),
      },
    ],
  },
];

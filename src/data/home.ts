import { translate } from '@docusaurus/Translate';

/** The lists on the front page. When a word here changes, change `HOME_UPDATED` (src/data/home-date.ts) too. */

/** One linked line: the link's words, then what the page is for. */
export type HomeLink = { to: string; label: string; text: string };

/** A question and the answer under it, with the page that says more. The same words go into the FAQPage data. */
export type HomeQuestion = { question: string; answer: string; more: { to: string; label: string } };

/** The order to read in when the plugin is new to you. */
export const START_HERE: readonly HomeLink[] = [
  {
    to: '/reference/requirements',
    label: translate({ id: 'home.start.versions.label', message: 'Check your versions' }),
    text: translate({
      id: 'home.start.versions.text',
      message: 'WordPress, WooCommerce and PHP each have a minimum, and WordPress refuses the plugin below its own.',
    }),
  },
  {
    to: '/getting-started/installation',
    label: translate({ id: 'home.start.install.label', message: 'Upload and activate the plugin' }),
    text: translate({
      id: 'home.start.install.text',
      message: 'It takes about two minutes on a site that already runs WooCommerce.',
    }),
  },
  {
    to: '/getting-started/quick-start',
    label: translate({ id: 'home.start.first.label', message: 'Switch on your first module' }),
    text: translate({
      id: 'home.start.first.text',
      message: 'The quick start uses Product Filters, which is free, and ends on your own shop page.',
    }),
  },
  {
    to: '/getting-started/activating-your-license',
    label: translate({ id: 'home.start.licence.label', message: 'Add your licence key' }),
    text: translate({
      id: 'home.start.licence.text',
      message: 'Only if you bought a plan. The key goes in under Empora → Plan.',
    }),
  },
  {
    to: '/modules/configuring-modules',
    label: translate({ id: 'home.start.settings.label', message: 'Finish each module’s settings' }),
    text: translate({
      id: 'home.start.settings.text',
      message: 'Anything still marked “todo” links to the screen where you complete it.',
    }),
  },
];

/** The pages most people need next. */
export const POPULAR_GUIDES: readonly HomeLink[] = [
  {
    to: '/modules/reference',
    label: translate({ id: 'home.guides.reference.label', message: 'Every module and its lowest plan' }),
    text: translate({
      id: 'home.guides.reference.text',
      message: 'A searchable table, with a page behind each name.',
    }),
  },
  {
    to: '/guides/product-filters',
    label: translate({ id: 'home.guides.filters.label', message: 'Set up product filters' }),
    text: translate({
      id: 'home.guides.filters.text',
      message: 'Let shoppers narrow a category by price, attribute or rating without a page reload.',
    }),
  },
  {
    to: '/guides/dynamic-pricing',
    label: translate({ id: 'home.guides.pricing.label', message: 'Give a discount for buying more' }),
    text: translate({
      id: 'home.guides.pricing.text',
      message: 'Quantity tiers on the free plan, and role or scheduled prices on a paid one, with a worked example.',
    }),
  },
  {
    to: '/guides/reviews-wishlist-compare',
    label: translate({ id: 'home.guides.reviews.label', message: 'Reviews, wishlists and comparison' }),
    text: translate({ id: 'home.guides.reviews.text', message: 'Three free modules that work on the same product pages.' }),
  },
  {
    to: '/guides/gift-cards-and-rewards',
    label: translate({ id: 'home.guides.giftCards.label', message: 'Gift cards and reward points' }),
    text: translate({
      id: 'home.guides.giftCards.text',
      message: 'Sell a balance, hand out points and let a customer spend either at checkout.',
    }),
  },
  {
    to: '/modules/reference/import-export',
    label: translate({ id: 'home.guides.importExport.label', message: 'Move products between stores' }),
    text: translate({
      id: 'home.guides.importExport.text',
      message: 'Which columns a CSV or XML file carries on each plan, and how to write the harder ones.',
    }),
  },
  {
    to: '/getting-started/your-empora-account',
    label: translate({ id: 'home.guides.account.label', message: 'Find your way around your account' }),
    text: translate({
      id: 'home.guides.account.text',
      message: 'Licence keys, downloads, connected stores and billing, page by page.',
    }),
  },
  {
    to: '/reference/privacy-and-data',
    label: translate({ id: 'home.guides.privacy.label', message: 'What leaves your site' }),
    text: translate({
      id: 'home.guides.privacy.text',
      message: 'Each address the plugin can call, when it calls it and what it sends.',
    }),
  },
  {
    to: '/developers/api',
    label: translate({ id: 'home.guides.api.label', message: 'Read your account from a script' }),
    text: translate({
      id: 'home.guides.api.text',
      message: 'Licences, activated sites and store connections over the Empora API.',
    }),
  },
  {
    to: '/troubleshooting',
    label: translate({ id: 'home.guides.trouble.label', message: 'Fix a module that won’t show' }),
    text: translate({
      id: 'home.guides.trouble.text',
      message: 'A missing menu, a refused licence, a stale cache and the other usual causes.',
    }),
  },
];

/** What people ask before they install. The longer list is `/faq`. */
export const QUESTIONS: readonly HomeQuestion[] = [
  {
    question: translate({ id: 'home.faq.file.question', message: 'Where do I get the plugin file?' }),
    answer: translate({
      id: 'home.faq.file.answer',
      message:
        'From Downloads in your Empora account, which is free to open with Google. Searching from inside WordPress won’t find it, because it isn’t in the WordPress.org directory yet. You upload the ZIP instead.',
    }),
    more: {
      to: '/getting-started/installation',
      label: translate({ id: 'home.faq.file.more', message: 'Installation, step by step' }),
    },
  },
  {
    question: translate({ id: 'home.faq.activate.question', message: 'Will my shop look different once it’s active?' }),
    answer: translate({
      id: 'home.faq.activate.answer',
      message:
        'No. Activating it adds an Empora menu to your admin. Shoppers see something new only after you switch a module on, and switching it off again keeps its data.',
    }),
    more: {
      to: '/modules/configuring-modules',
      label: translate({ id: 'home.faq.activate.more', message: 'How switching a module on works' }),
    },
  },
  {
    question: translate({ id: 'home.faq.staging.question', message: 'Can I try it on a staging site first?' }),
    answer: translate({
      id: 'home.faq.staging.answer',
      message:
        'Yes, and it’s a good idea. The free modules need no licence there. A paid key works on staging too, but it uses one of the sites your plan allows until you deactivate it.',
    }),
    more: {
      to: '/getting-started/activating-your-license',
      label: translate({ id: 'home.faq.staging.more', message: 'Site limits and moving a licence' }),
    },
  },
  {
    question: translate({ id: 'home.faq.plan.question', message: 'How do I tell which plan a module needs?' }),
    answer: translate({
      id: 'home.faq.plan.answer',
      message:
        'Look it up in the module reference and read the “Lowest plan” column. Every plan above that one includes the module too.',
    }),
    more: {
      to: '/modules/reference',
      label: translate({ id: 'home.faq.plan.more', message: 'Open the module reference' }),
    },
  },
  {
    question: translate({ id: 'home.faq.wrong.question', message: 'Something is broken. What should I send you?' }),
    answer: translate({
      id: 'home.faq.wrong.answer',
      message:
        'The steps you took, what happened, the module’s key, your WordPress, WooCommerce, PHP and Empora versions, and any error text copied in full. Say whether it still happens with your other plugins off.',
    }),
    more: { to: '/support', label: translate({ id: 'home.faq.wrong.more', message: 'Where to write, and what to include' }) },
  },
];

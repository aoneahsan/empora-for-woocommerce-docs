import { translate } from '@docusaurus/Translate';
import moduleData from '@site/src/data/modules.json';
import { tagList, type Group } from './groups';

/** The sitemap groups for getting going: setup, moving over, white-label and the modules. */
export const START_GROUPS: readonly Group[] = [
  {
    name: translate({ id: 'sitemap.group.getting-started.name', message: 'Getting started' }),
    blurb: translate({
      id: 'sitemap.group.getting-started.blurb',
      message: 'Install the plugin, switch on your first module, and unlock the premium ones.',
    }),
    entries: [
      {
        to: '/intro',
        title: translate({ id: 'sitemap.page.intro.title', message: 'Introduction' }),
        description: translate({
          id: 'sitemap.page.intro.description',
          message: 'What Empora is, who it is for, and how the plugin, site and API fit together.',
        }),
        tags: tagList(
          translate({
            id: 'sitemap.page.intro.tags',
            message: 'overview, about, start here',
            description: 'Search words for this page, comma-separated',
          }),
        ),
      },
      {
        to: '/getting-started/installation',
        title: translate({ id: 'sitemap.page.getting-started.installation.title', message: 'Installation' }),
        description: translate({
          id: 'sitemap.page.getting-started.installation.description',
          message: 'Requirements and the ZIP upload install, plus what happens on activation.',
        }),
        tags: tagList(
          translate({
            id: 'sitemap.page.getting-started.installation.tags',
            message: 'install, setup, zip, requirements',
            description: 'Search words for this page, comma-separated',
          }),
        ),
      },
      {
        to: '/getting-started/quick-start',
        title: translate({ id: 'sitemap.page.getting-started.quick-start.title', message: 'Quick start' }),
        description: translate({
          id: 'sitemap.page.getting-started.quick-start.description',
          message: 'Enable and configure your first module in about five minutes.',
        }),
        tags: tagList(
          translate({
            id: 'sitemap.page.getting-started.quick-start.tags',
            message: 'quick start, first steps, tutorial',
            description: 'Search words for this page, comma-separated',
          }),
        ),
      },
      {
        to: '/getting-started/activating-your-license',
        title: translate({
          id: 'sitemap.page.getting-started.activating-your-license.title',
          message: 'Activating your licence',
        }),
        description: translate({
          id: 'sitemap.page.getting-started.activating-your-license.description',
          message: 'Enter a key, unlock premium modules, and manage which sites use a seat.',
        }),
        tags: tagList(
          translate({
            id: 'sitemap.page.getting-started.activating-your-license.tags',
            message: 'license, activation, key, sites',
            description: 'Search words for this page, comma-separated',
          }),
        ),
      },
    ],
  },
  {
    name: translate({ id: 'sitemap.group.moving-to-empora.name', message: 'Moving to Empora' }),
    blurb: translate({
      id: 'sitemap.group.moving-to-empora.blurb',
      message: 'Coming from another plugin: what it costs there, where each job goes here, and the steps.',
    }),
    entries: [
      {
        to: '/compare',
        title: translate({ id: 'sitemap.page.compare.title', message: 'Moving to Empora from another plugin' }),
        description: translate({
          id: 'sitemap.page.compare.description',
          message: 'Fourteen other plugins and bundles, with dated prices read from their own pages.',
        }),
        tags: tagList(
          translate({
            id: 'sitemap.page.compare.tags',
            message: 'compare, alternatives, migrate, switch',
            description: 'Search words for this page, comma-separated',
          }),
        ),
      },
    ],
  },
  {
    name: translate({ id: 'sitemap.group.white-label-licensing.name', message: 'White-label & licensing' }),
    blurb: translate({
      id: 'sitemap.group.white-label-licensing.blurb',
      message: 'Running Empora under your own brand, or buying its private source outright.',
    }),
    entries: [
      {
        to: '/white-label',
        title: translate({ id: 'sitemap.page.white-label.title', message: 'White-label & licensing' }),
        description: translate({
          id: 'sitemap.page.white-label.description',
          message: 'What a licence covers, what stays GPL, and the buyout. Prices live on the website.',
        }),
        tags: tagList(
          translate({
            id: 'sitemap.page.white-label.tags',
            message: 'white label, licence, buyout, resell',
            description: 'Search words for this page, comma-separated',
          }),
        ),
      },
      {
        to: '/white-label/what-you-get',
        title: translate({ id: 'sitemap.page.white-label.what-you-get.title', message: 'What you get, part by part' }),
        description: translate({
          id: 'sitemap.page.white-label.what-you-get.description',
          message: 'The WordPress plugin and the dashboard web app, and what each covers.',
        }),
        tags: tagList(
          translate({
            id: 'sitemap.page.white-label.what-you-get.tags',
            message: 'plugin, dashboard, parts',
            description: 'Search words for this page, comma-separated',
          }),
        ),
      },
      {
        to: '/white-label/setup',
        title: translate({ id: 'sitemap.page.white-label.setup.title', message: 'Setting up your deployment' }),
        description: translate({
          id: 'sitemap.page.white-label.setup.description',
          message: 'Domain, brand, build and the licence file a deployment serves.',
        }),
        tags: tagList(
          translate({
            id: 'sitemap.page.white-label.setup.tags',
            message: 'setup, domain, brand',
            description: 'Search words for this page, comma-separated',
          }),
        ),
      },
      {
        to: '/white-label/updates-and-renewals',
        title: translate({
          id: 'sitemap.page.white-label.updates-and-renewals.title',
          message: 'Updates and renewals',
        }),
        description: translate({
          id: 'sitemap.page.white-label.updates-and-renewals.description',
          message: 'What an update is, when the included months end, and how renewals count.',
        }),
        tags: tagList(
          translate({
            id: 'sitemap.page.white-label.updates-and-renewals.tags',
            message: 'updates, renewal',
            description: 'Search words for this page, comma-separated',
          }),
        ),
      },
      {
        to: '/white-label/verify-a-licence',
        title: translate({ id: 'sitemap.page.white-label.verify-a-licence.title', message: 'Verifying a licence' }),
        description: translate({
          id: 'sitemap.page.white-label.verify-a-licence.description',
          message: 'Check a licence by key or by domain, and what each answer means.',
        }),
        tags: tagList(
          translate({
            id: 'sitemap.page.white-label.verify-a-licence.tags',
            message: 'verify, key, domain',
            description: 'Search words for this page, comma-separated',
          }),
        ),
      },
      {
        to: '/white-label/faq',
        title: translate({ id: 'sitemap.page.white-label.faq.title', message: 'White-label questions' }),
        description: translate({
          id: 'sitemap.page.white-label.faq.description',
          message: 'The questions agencies, hosts and platforms ask before licensing Empora.',
        }),
        tags: tagList(
          translate({
            id: 'sitemap.page.white-label.faq.tags',
            message: 'faq, questions',
            description: 'Search words for this page, comma-separated',
          }),
        ),
      },
    ],
  },
  {
    name: translate({ id: 'sitemap.group.modules.name', message: 'Modules' }),
    blurb: translate(
      {
        id: 'sitemap.group.modules.blurb',
        message: 'The {count} modules: what exists, what each plan unlocks, and how to switch them on.',
      },
      { count: moduleData.moduleCount },
    ),
    entries: [
      {
        to: '/modules/overview',
        title: translate({ id: 'sitemap.page.modules.overview.title', message: 'Modules overview' }),
        description: translate({
          id: 'sitemap.page.modules.overview.description',
          message: 'How modules work and a tour of the catalogue by area.',
        }),
        tags: tagList(
          translate({
            id: 'sitemap.page.modules.overview.tags',
            message: 'modules, features, catalogue',
            description: 'Search words for this page, comma-separated',
          }),
        ),
      },
      {
        to: '/modules/reference',
        title: translate({ id: 'sitemap.page.modules.reference.title', message: 'Module reference' }),
        description: translate(
          {
            id: 'sitemap.page.modules.reference.description',
            message: 'All {count} modules with search and filters, and the plan each one belongs to.',
          },
          { count: moduleData.moduleCount },
        ),
        tags: tagList(
          translate({
            id: 'sitemap.page.modules.reference.tags',
            message: 'module list, reference, search, plans',
            description: 'Search words for this page, comma-separated',
          }),
        ),
      },
      {
        to: '/modules/free-core',
        title: translate({ id: 'sitemap.page.modules.free-core.title', message: 'Free core modules' }),
        description: translate({
          id: 'sitemap.page.modules.free-core.description',
          message: 'The eight modules that work forever without a licence.',
        }),
        tags: tagList(
          translate({
            id: 'sitemap.page.modules.free-core.tags',
            message: 'free, core, no license',
            description: 'Search words for this page, comma-separated',
          }),
        ),
      },
      {
        to: '/modules/premium',
        title: translate({ id: 'sitemap.page.modules.premium.title', message: 'Premium modules' }),
        description: translate({
          id: 'sitemap.page.modules.premium.description',
          message: 'The headline modules a paid plan unlocks, and what each is for.',
        }),
        tags: tagList(
          translate({
            id: 'sitemap.page.modules.premium.tags',
            message: 'premium, paid, license',
            description: 'Search words for this page, comma-separated',
          }),
        ),
      },
      {
        to: '/modules/configuring-modules',
        title: translate({ id: 'sitemap.page.modules.configuring-modules.title', message: 'Configuring modules' }),
        description: translate({
          id: 'sitemap.page.modules.configuring-modules.description',
          message: 'The Modules grid, the unified Settings page, and enabling safely.',
        }),
        tags: tagList(
          translate({
            id: 'sitemap.page.modules.configuring-modules.tags',
            message: 'settings, configuration, enable, disable',
            description: 'Search words for this page, comma-separated',
          }),
        ),
      },
    ],
  },
];

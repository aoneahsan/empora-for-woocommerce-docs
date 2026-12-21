import { translate } from '@docusaurus/Translate';

import compatibility from '@site/src/data/compatibility.json';
import moduleData from '@site/src/data/modules.json';
import type { GuideLink, GuideSection } from '@site/src/data/home-guide';

/**
 * The reference half of the front page, after the questions: the troubleshooting map, the glossary and the
 * developer layer. When a word here changes, change `HOME_UPDATED` (src/data/home-date.ts) too.
 */

const FREE = moduleData.modules.filter((module) => module.tier === 'free').length;

const TROUBLESHOOTING: GuideSection = {
  id: 'troubleshooting-map',
  heading: translate({ id: 'home.map.heading', message: 'When something looks wrong' }),
  intro: [
    translate({
      id: 'home.map.intro',
      message: 'Find the symptom, make the first check, and follow the link if that check does not settle it.',
    }),
  ],
  items: [
    {
      id: 'map-no-menu',
      title: translate({ id: 'home.map.menu.title', message: 'There is no Empora menu' }),
      body: translate({
        id: 'home.map.menu.body',
        message:
          'Check that WooCommerce is installed and active, then check PHP and WordPress against the minimums. If both are fine, look in the server’s error log for a fatal error from another plugin.',
      }),
      more: {
        to: '/troubleshooting#the-empora-menu-doesnt-appear',
        label: translate({ id: 'home.map.menu.more', message: 'No Empora menu' }),
      },
    },
    {
      id: 'map-woocommerce',
      title: translate({ id: 'home.map.woo.title', message: 'Empora shows a notice about WooCommerce' }),
      body: translate(
        {
          id: 'home.map.woo.body',
          message:
            'WooCommerce is missing, switched off or older than {wc}, so Empora has stayed dormant on purpose. Install or update WooCommerce and the notice goes on the next admin page load.',
          description: '{wc} is a version number',
        },
        { wc: compatibility.woocommerceMinimum },
      ),
      more: {
        to: '/getting-started/installation#if-something-goes-wrong',
        label: translate({ id: 'home.map.woo.more', message: 'If installation goes wrong' }),
      },
    },
    {
      id: 'map-greyed-out',
      title: translate({ id: 'home.map.greyed.title', message: 'A premium module is greyed out' }),
      body: translate({
        id: 'home.map.greyed.body',
        message:
          'Open Empora → Plan and read the entitlement list. Only the modules on it can be switched on. If you changed plan a moment ago, reload the Plan screen so the list is fetched again.',
      }),
      more: {
        to: '/troubleshooting#a-premium-module-is-greyed-out--missing',
        label: translate({ id: 'home.map.greyed.more', message: 'Greyed-out modules' }),
      },
    },
    {
      id: 'map-licence',
      title: translate({ id: 'home.map.licence.title', message: 'The licence key will not connect' }),
      body: translate({
        id: 'home.map.licence.body',
        message:
          'The message says which of three things it is. Invalid licence key: a typo, or a key from another account, so copy it again from your account. Licence limit reached: every site on the plan is in use, so release one or move up a plan. Request failed or a timeout: your server cannot reach empora-api.aoneahsan.com over HTTPS, which your host can allow.',
      }),
      more: {
        to: '/troubleshooting#license-wont-activate',
        label: translate({ id: 'home.map.licence.more', message: 'Licence messages and their fixes' }),
      },
    },
    {
      id: 'map-todo',
      title: translate({ id: 'home.map.todo.title', message: 'A todo will not clear' }),
      body: translate({
        id: 'home.map.todo.body',
        message:
          'Open the card. It links to the exact screen: an onboarding step, a security constant or an integration key. The item turns to ok once the step it checks for is done.',
      }),
      more: {
        to: '/troubleshooting#a-todo-keeps-showing-on-the-dashboard',
        label: translate({ id: 'home.map.todo.more', message: 'Dashboard Cards' }),
      },
    },
    {
      id: 'map-storefront',
      title: translate({ id: 'home.map.storefront.title', message: 'A feature does not appear on the shop' }),
      body: translate({
        id: 'home.map.storefront.body',
        message:
          'Check that the module is on in the Modules grid and that its tab in Settings has been saved. Then rule out a full-page cache serving old markup, and a theme that overrides the WooCommerce templates.',
      }),
      more: {
        to: '/troubleshooting#storefront-feature-doesnt-render',
        label: translate({ id: 'home.map.storefront.more', message: 'Storefront features' }),
      },
    },
    {
      id: 'map-stale',
      title: translate({ id: 'home.map.stale.title', message: 'A saved setting has no effect' }),
      body: translate({
        id: 'home.map.stale.body',
        message: 'Clear the page cache and the object cache, then hard-refresh the admin and open Settings again.',
      }),
    },
    {
      id: 'map-integration',
      title: translate({ id: 'home.map.integration.title', message: 'An integration does not sync' }),
      body: translate({
        id: 'home.map.integration.body',
        message:
          'Check the keys on that module’s Settings tab, and that your server can reach the provider over HTTPS. The privacy page lists every provider’s address.',
      }),
      more: {
        to: '/reference/privacy-and-data',
        label: translate({ id: 'home.map.integration.more', message: 'Privacy and data handling' }),
      },
    },
  ],
  outro: [
    translate({
      id: 'home.map.outro',
      message:
        'If none of these fits, the Troubleshooting page has the full list, and the support page says where to write and what to put in the message, so that the first reply can be the useful one.',
    }),
  ],
};

const UPKEEP: GuideSection = {
  id: 'updates-and-removal',
  heading: translate({ id: 'home.upkeep.heading', message: 'Updates, tests and removal' }),
  intro: [
    translate({
      id: 'home.upkeep.intro',
      message: 'Everything here keeps your data unless a step says otherwise, and only one switch says otherwise.',
    }),
  ],
  items: [
    {
      id: 'upkeep-premium',
      title: translate({ id: 'home.upkeep.premium.title', message: 'Updating the premium build' }),
      body: translate({
        id: 'home.upkeep.premium.body',
        message:
          'The updater asks the licence server for new versions and offers them under Dashboard → Updates, beside every other plugin update. It needs a connected licence to see them. Each release is written up in the changelog, which has an RSS feed.',
      }),
      more: { to: '/changelog', label: translate({ id: 'home.upkeep.premium.more', message: 'The changelog' }) },
    },
    {
      id: 'upkeep-free',
      title: translate({ id: 'home.upkeep.free.title', message: 'Updating the free build' }),
      body: translate({
        id: 'home.upkeep.free.body',
        message:
          'Download the newer ZIP and upload it through Plugins → Add New → Upload Plugin. WordPress asks whether to replace the installed version; replacing it swaps the plugin files and keeps every setting and record.',
      }),
    },
    {
      id: 'upkeep-deactivate',
      title: translate({ id: 'home.upkeep.deactivate.title', message: 'Switching it off for a test' }),
      body: translate({
        id: 'home.upkeep.deactivate.body',
        message:
          'Deactivating the plugin switches its modules off and leaves the data alone, which makes it a safe way to rule Empora in or out when two plugins clash. Activate it again and the data is where you left it.',
      }),
    },
    {
      id: 'upkeep-delete',
      title: translate({ id: 'home.upkeep.delete.title', message: 'Removing it for good' }),
      body: translate({
        id: 'home.upkeep.delete.body',
        message:
          'Deleting the plugin keeps its settings and module data, unless Delete all Empora data on uninstall is on under Empora → Dashboard Cards. With that switch on, the uninstall routine removes the data for good, so export what you want to keep before you use it.',
      }),
      more: {
        to: '/getting-started/installation#uninstalling',
        label: translate({ id: 'home.upkeep.delete.more', message: 'Uninstalling' }),
      },
    },
    {
      id: 'upkeep-leaving',
      title: translate({ id: 'home.upkeep.leaving.title', message: 'Closing or moving a site' }),
      body: translate({
        id: 'home.upkeep.leaving.body',
        message:
          'Release its licence slot first with Disconnect License, so the key is free for the next site. If the site has already gone, deactivate it from the list of connected sites in your account instead.',
      }),
    },
  ],
  outro: [],
};

const GLOSSARY: GuideSection = {
  id: 'glossary',
  heading: translate({ id: 'home.glossary.heading', message: 'Words these pages use' }),
  intro: [
    translate({
      id: 'home.glossary.intro',
      message: 'These words mean one thing each across the docs, and the plugin’s screens use the same ones.',
    }),
  ],
  items: [
    {
      id: 'term-free-core',
      title: translate({ id: 'home.glossary.freeCore.term', message: 'Free core' }),
      body: translate(
        {
          id: 'home.glossary.freeCore.body',
          message: 'The {free} modules that work with no licence key, on any site, with no end date.',
          description: '{free} is a number of modules',
        },
        { free: FREE },
      ),
    },
    {
      id: 'term-premium-build',
      title: translate({ id: 'home.glossary.premium.term', message: 'Premium build' }),
      body: translate({
        id: 'home.glossary.premium.body',
        message: 'The ZIP for paid plans. It carries every module and the updater, and the licence decides which modules switch on.',
      }),
    },
    {
      id: 'term-licence-key',
      title: translate({ id: 'home.glossary.key.term', message: 'Licence key' }),
      body: translate({
        id: 'home.glossary.key.body',
        message: 'The key from your account that ties a site to a paid plan. It goes into API Key under Empora → Plan.',
      }),
    },
    {
      id: 'term-entitlements',
      title: translate({ id: 'home.glossary.entitlements.term', message: 'Entitlement list' }),
      body: translate({
        id: 'home.glossary.entitlements.body',
        message: 'The premium modules a key allows, as the licence server reports them, shown on the Plan screen.',
      }),
    },
    {
      id: 'term-site-slot',
      title: translate({ id: 'home.glossary.slot.term', message: 'Site slot' }),
      body: translate({
        id: 'home.glossary.slot.body',
        message: 'One place on a licence. Connecting a site takes a slot, and Disconnect License gives it back.',
      }),
    },
    {
      id: 'term-modules-grid',
      title: translate({ id: 'home.glossary.grid.term', message: 'Modules grid' }),
      body: translate({
        id: 'home.glossary.grid.body',
        message: 'The Empora → Modules screen, where each module has its own on and off switch, grouped by category.',
      }),
    },
    {
      id: 'term-dashboard-cards',
      title: translate({ id: 'home.glossary.cards.term', message: 'Dashboard Cards' }),
      body: translate({
        id: 'home.glossary.cards.body',
        message: 'The plugin’s setup checks, also shown on the WordPress Dashboard. Each item is ok or todo, and a todo links to the screen that finishes it.',
      }),
    },
    {
      id: 'term-dormant',
      title: translate({ id: 'home.glossary.dormant.term', message: 'Dormant' }),
      body: translate({
        id: 'home.glossary.dormant.body',
        message: 'What Empora does when WooCommerce is missing or too old: it loads no module and shows one admin notice, so the shop keeps working.',
      }),
    },
    {
      id: 'term-hpos',
      title: translate({ id: 'home.glossary.hpos.term', message: 'HPOS' }),
      body: translate({
        id: 'home.glossary.hpos.body',
        message: 'WooCommerce’s High-Performance Order Storage. Empora declares itself compatible, and WooCommerce → Status says so.',
      }),
    },
    {
      id: 'term-module-key',
      title: translate({ id: 'home.glossary.moduleKey.term', message: 'Module key' }),
      body: translate({
        id: 'home.glossary.moduleKey.body',
        message: 'A module’s short name in code and in the reference table, such as product_filters or wishlist.',
      }),
    },
  ],
  outro: [],
};

const DEVELOPERS: GuideSection = {
  id: 'building-on-empora',
  heading: translate({ id: 'home.dev.heading', message: 'If you build on Empora' }),
  intro: [
    translate({
      id: 'home.dev.intro',
      message:
        'There are two layers to work with. Inside WordPress, each module registers its own REST routes under aiowc/v1, and its page in the reference lists them beside the settings they read. Outside WordPress, your Empora account can be reached by an access key and the API, by an assistant such as Claude or ChatGPT, or by a webhook to your own server, on every plan, Free included.',
    }),
    translate({
      id: 'home.dev.scope',
      message:
        'Those account tools reach only the parts you tick: licences, sites, plan and billing, and store connections. None of them reaches your store, its shoppers or its orders.',
    }),
  ],
  items: [],
  outro: [],
};

/** The sections after the questions, in reading order. */
export const GUIDE_AFTER: readonly GuideSection[] = [TROUBLESHOOTING, UPKEEP, GLOSSARY, DEVELOPERS];

/** The pages a section points to after its last paragraph, by section id. */
export const SECTION_LINKS: Readonly<Record<string, readonly GuideLink[]>> = {
  'troubleshooting-map': [
    { to: '/troubleshooting', label: translate({ id: 'home.map.link.all', message: 'Troubleshooting, in full' }) },
    { to: '/support', label: translate({ id: 'home.map.link.support', message: 'Support and contact' }) },
  ],
  'building-on-empora': [
    { to: '/developers', label: translate({ id: 'home.dev.link.index', message: 'Empora for developers' }) },
    { to: '/reference/rest-api', label: translate({ id: 'home.dev.link.rest', message: 'The plugin’s REST API' }) },
    { to: '/reference/license-api', label: translate({ id: 'home.dev.link.licence', message: 'The Licence API' }) },
    { to: '/developers/webhooks', label: translate({ id: 'home.dev.link.webhooks', message: 'Webhooks' }) },
  ],
};

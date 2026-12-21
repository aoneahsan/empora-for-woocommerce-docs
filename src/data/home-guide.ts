import { translate } from '@docusaurus/Translate';

import compatibility from '@site/src/data/compatibility.json';
import moduleData from '@site/src/data/modules.json';

/**
 * The long half of the front page: the first hour, how the parts fit, the two builds and the licence, and choosing
 * modules. Its sentences are written for whoever is doing the setting up, and each item links the page that says
 * more. When a word here changes, change `HOME_UPDATED` (src/data/home-date.ts) too.
 */

/** A page these words lean on, linked under the item. */
export type GuideLink = { to: string; label: string };

/** One titled part of a section, shown as an `<h3>` with its own anchor. */
export type GuideItem = { id: string; title: string; body: string; more?: GuideLink };

/** One `<h2>` section of the front page. */
export type GuideSection = {
  id: string;
  heading: string;
  intro: readonly string[];
  items: readonly GuideItem[];
  outro: readonly string[];
};

const COUNT = moduleData.moduleCount;
const FREE = moduleData.modules.filter((module) => module.tier === 'free').length;
const VERSIONS = {
  wp: compatibility.wordpressMinimum,
  php: compatibility.phpMinimum,
  wc: compatibility.woocommerceMinimum,
};

const FIRST_HOUR: GuideSection = {
  id: 'first-hour',
  heading: translate({ id: 'home.hour.heading', message: 'Your first hour, in order' }),
  intro: [
    translate({
      id: 'home.hour.intro',
      message:
        'The list above names the pages. This is the same route told as one sitting, with what you should see at each point, so you can tell early on whether something has gone wrong.',
    }),
  ],
  items: [
    {
      id: 'hour-versions',
      title: translate({ id: 'home.hour.versions.title', message: 'Before you upload anything' }),
      body: translate(
        {
          id: 'home.hour.versions.body',
          message:
            'Open Tools → Site Health → Info in WordPress and note three versions. Empora needs WordPress {wp}, PHP {php} and WooCommerce {wc} or newer. WordPress itself refuses a plugin whose WordPress or PHP floor is not met, and says why, so a failed activation is nearly always a version.',
          description: '{wp}, {php} and {wc} are version numbers',
        },
        VERSIONS,
      ),
      more: {
        to: '/reference/requirements',
        label: translate({ id: 'home.hour.versions.more', message: 'Requirements and compatibility' }),
      },
    },
    {
      id: 'hour-upload',
      title: translate({ id: 'home.hour.upload.title', message: 'Upload the ZIP' }),
      body: translate({
        id: 'home.hour.upload.body',
        message:
          'Sign in to your Empora account with Google and download the ZIP from Downloads. In WordPress, go to Plugins → Add New → Upload Plugin, choose the file, click Install Now, then Activate. An Empora menu appears with Home, Modules, Settings, Reports and Plan. Your shop looks exactly as it did, because activating the plugin switches no module on.',
      }),
      more: {
        to: '/getting-started/installation',
        label: translate({ id: 'home.hour.upload.more', message: 'Installation' }),
      },
    },
    {
      id: 'hour-home',
      title: translate({ id: 'home.hour.home.title', message: 'Read the Home screen' }),
      body: translate({
        id: 'home.hour.home.body',
        message:
          'Home shows your licence state (Free, or the name of your plan), the modules that are on, and the Dashboard Cards. A card marked todo is a required step not yet done. It links to the screen that finishes it and turns to ok once that step is complete. On a fresh install, read the cards before you switch anything on.',
      }),
    },
    {
      id: 'hour-module',
      title: translate({ id: 'home.hour.module.title', message: 'Switch on one free module' }),
      body: translate({
        id: 'home.hour.module.body',
        message:
          'Go to Empora → Modules and switch on Product Filters, which is in the free core. Its hooks and REST routes register at once. Then open Empora → Settings, choose the Product Filters tab, pick the filter types you want (price, attribute, category or rating) and save.',
      }),
      more: {
        to: '/getting-started/quick-start',
        label: translate({ id: 'home.hour.module.more', message: 'The five-minute quick start' }),
      },
    },
    {
      id: 'hour-shop',
      title: translate({ id: 'home.hour.shop.title', message: 'Check it on the shop' }),
      body: translate({
        id: 'home.hour.shop.body',
        message:
          'Open a shop or category page in a private window. The filters should appear and narrow the products without a full page reload. If they do not, the two usual causes are a full-page cache serving old markup and a theme that overrides the WooCommerce templates. The map further down says where to look for each.',
      }),
    },
    {
      id: 'hour-next',
      title: translate({ id: 'home.hour.next.title', message: 'Then add the next one' }),
      body: translate({
        id: 'home.hour.next.body',
        message:
          'With one module working, you know the plugin is healthy on your host. Add the next module the same way, one at a time, so that if anything changes on the shop you know which switch did it. If you bought a plan, connect the licence key now, as the section on the two builds below describes.',
      }),
      more: {
        to: '/modules/configuring-modules',
        label: translate({ id: 'home.hour.next.more', message: 'Configuring modules' }),
      },
    },
  ],
  outro: [],
};

const HOW_IT_FITS: GuideSection = {
  id: 'how-it-fits',
  heading: translate({ id: 'home.fits.heading', message: 'How the pieces fit together' }),
  intro: [
    translate({
      id: 'home.fits.intro',
      message: 'Three things carry the Empora name, and only one of them runs on your server.',
    }),
  ],
  items: [
    {
      id: 'fits-plugin',
      title: translate({ id: 'home.fits.plugin.title', message: 'The plugin, on your site' }),
      body: translate({
        id: 'home.fits.plugin.body',
        message:
          'The plugin is the part you install. Each feature is a module held in one module registry, so switching a module on or off is the registry adding or removing that module’s hooks, routes and storefront output. Every module’s settings are kept together in one WordPress option, and the admin screens are a React application that talks to the plugin’s own REST routes under aiowc/v1.',
      }),
    },
    {
      id: 'fits-account',
      title: translate({ id: 'home.fits.account.title', message: 'Your account, in the browser' }),
      body: translate({
        id: 'home.fits.account.body',
        message:
          'Your account at empora.aoneahsan.com is where you sign in, download the ZIP, choose or change a plan, copy licence keys, release a site and connect stores to the Overview. It is the same account on a laptop and on a phone.',
      }),
      more: {
        to: '/getting-started/your-empora-account',
        label: translate({ id: 'home.fits.account.more', message: 'Your Empora account' }),
      },
    },
    {
      id: 'fits-server',
      title: translate({ id: 'home.fits.server.title', message: 'The licence server' }),
      body: translate({
        id: 'home.fits.server.body',
        message:
          'The licence server issues and checks keys and answers the premium build’s update checks. It decides which modules a key allows: the plugin asks, it does not decide. Your orders, customers and products are never sent to it.',
      }),
      more: {
        to: '/reference/architecture',
        label: translate({ id: 'home.fits.server.more', message: 'The architecture, as a diagram' }),
      },
    },
  ],
  outro: [
    translate({
      id: 'home.fits.outro',
      message:
        'The plugin sends no usage statistics and no error reports. The only calls it makes on its own are the licence check and the update check, and only once a key has been entered; every other call comes from a feature or an integration you switched on yourself.',
    }),
  ],
};

const TWO_BUILDS: GuideSection = {
  id: 'two-builds',
  heading: translate({ id: 'home.builds.heading', message: 'Two builds and one licence key' }),
  intro: [
    translate({
      id: 'home.builds.intro',
      message: 'There are two ZIP files and one licence key, and mixing them up causes most first-week confusion.',
    }),
  ],
  items: [
    {
      id: 'builds-free',
      title: translate({ id: 'home.builds.free.title', message: 'The free build' }),
      body: translate(
        {
          id: 'home.builds.free.body',
          message:
            'It holds the {free} free modules and nothing else. It needs no key and makes no licence call. Until Empora is listed on WordPress.org, you update it by uploading the newer ZIP over the installed copy; WordPress replaces the plugin files and keeps your settings and data.',
          description: '{free} is a number of modules',
        },
        { free: FREE },
      ),
    },
    {
      id: 'builds-premium',
      title: translate({ id: 'home.builds.premium.title', message: 'The premium build' }),
      body: translate(
        {
          id: 'home.builds.premium.body',
          message:
            'It holds all {count} modules and the updater, which offers new versions under Dashboard → Updates like any other plugin. Uploading it switches nothing on by itself. Which premium modules you may switch on is decided by your licence key, as the licence server reports it, and not by the file.',
          description: '{count} is the number of modules',
        },
        { count: COUNT },
      ),
    },
    {
      id: 'builds-connect',
      title: translate({ id: 'home.builds.connect.title', message: 'Connecting the key' }),
      body: translate({
        id: 'home.builds.connect.body',
        message:
          'Go to Empora → Plan, paste the key into API Key and click Connect License. The License card then shows the plan’s name, the most sites it allows and the entitlement list: the exact set of premium modules this key allows. A premium module missing from that list stays greyed out on the Modules grid.',
      }),
      more: {
        to: '/getting-started/activating-your-license',
        label: translate({ id: 'home.builds.connect.more', message: 'Activating your licence' }),
      },
    },
    {
      id: 'builds-checks',
      title: translate({ id: 'home.builds.checks.title', message: 'What happens between checks' }),
      body: translate({
        id: 'home.builds.checks.body',
        message:
          'The plugin rechecks the key about every 12 hours. If the licence server cannot be reached, the site keeps its premium modules for at most 72 hours from the last good check, then switches them off until the server answers again. If the server answers and says no, for a released key or a plan that has ended, they switch off at that check. Free modules are never part of this and keep working.',
      }),
    },
    {
      id: 'builds-sites',
      title: translate({ id: 'home.builds.sites.title', message: 'Moving a key to another site' }),
      body: translate({
        id: 'home.builds.sites.body',
        message:
          'A key counts every site it is connected to, staging copies included. To move it, release the old site first: Empora → Plan → Disconnect License on that site, or deactivate it from the list of connected sites in your account. Then connect the key on the new one.',
      }),
    },
  ],
  outro: [],
};

const CHOOSING: GuideSection = {
  id: 'choosing-modules',
  heading: translate({ id: 'home.choosing.heading', message: 'Choosing what to switch on' }),
  intro: [
    translate(
      {
        id: 'home.choosing.intro',
        message:
          'The Modules grid groups the {count} modules by the part of the shop they change. Reading the groups is a quicker way in than reading the whole list from the top.',
        description: '{count} is the number of modules',
      },
      { count: COUNT },
    ),
  ],
  items: [
    {
      id: 'choosing-storefront',
      title: translate({ id: 'home.choosing.storefront.title', message: 'Storefront and discovery' }),
      body: translate({
        id: 'home.choosing.storefront.body',
        message:
          'Filters, search, badges, comparison, wishlists, reviews, recommendations and SEO markup. Five of the free modules live here, so a new shop can do a lot in this group without a key.',
      }),
    },
    {
      id: 'choosing-products',
      title: translate({ id: 'home.choosing.products.title', message: 'Products and what they are made of' }),
      body: translate({
        id: 'home.choosing.products.body',
        message:
          'Bookings and rentals, bundles, add-ons and options, custom fields, variations, subscriptions and memberships. These change how a product is set up and bought, so each one is worth trying on a test product first.',
      }),
    },
    {
      id: 'choosing-pricing',
      title: translate({ id: 'home.choosing.pricing.title', message: 'Prices and promotions' }),
      body: translate({
        id: 'home.choosing.pricing.body',
        message:
          'Dynamic pricing, quantity rules, wholesale prices, more than one currency, quote requests and auctions. Dynamic Pricing’s quantity tiers are free; role and scheduled prices need a paid plan.',
      }),
      more: {
        to: '/guides/dynamic-pricing',
        label: translate({ id: 'home.choosing.pricing.more', message: 'Dynamic pricing, with a worked example' }),
      },
    },
    {
      id: 'choosing-checkout',
      title: translate({ id: 'home.choosing.checkout.title', message: 'Cart, checkout and orders' }),
      body: translate({
        id: 'home.choosing.checkout.body',
        message:
          'Abandoned-cart recovery, extra checkout fields, delivery dates and time slots, a multi-step checkout, PDF invoices and packing slips, pre-orders and returns.',
      }),
    },
    {
      id: 'choosing-shipping',
      title: translate({ id: 'home.choosing.shipping.title', message: 'Shipping and fulfilment' }),
      body: translate({
        id: 'home.choosing.shipping.body',
        message: 'Shipping rules by condition or by rate table, shipment tracking and dropshipping.',
      }),
    },
    {
      id: 'choosing-marketing',
      title: translate({ id: 'home.choosing.marketing.title', message: 'Marketing and loyalty' }),
      body: translate({
        id: 'home.choosing.marketing.body',
        message:
          'Email automations, gift cards, store credit, reward points, referrals, affiliates, coupons, popups, countdown timers, SMS and WhatsApp messages, and social login.',
      }),
      more: {
        to: '/guides/gift-cards-and-rewards',
        label: translate({ id: 'home.choosing.marketing.more', message: 'Gift cards and reward points' }),
      },
    },
    {
      id: 'choosing-operations',
      title: translate({ id: 'home.choosing.operations.title', message: 'Stock and the back office' }),
      body: translate({
        id: 'home.choosing.operations.body',
        message:
          'Inventory, reports, tax, back-in-stock alerts and waitlists, barcodes and SKUs, bulk editing, product import and export, a store locator and vendor management.',
      }),
    },
    {
      id: 'choosing-integrations',
      title: translate({ id: 'home.choosing.integrations.title', message: 'Other services' }),
      body: translate({
        id: 'home.choosing.integrations.body',
        message:
          'Google listings and shopping feeds, Instagram, Klaviyo, Square, live chat, Amazon affiliate links and the Payments Hub. Each stays off until you switch it on and add your own keys for that service.',
      }),
    },
  ],
  outro: [
    translate({
      id: 'home.choosing.outro',
      message:
        'Start with the smallest set that covers one real job on your shop, finish its settings, check it on the storefront, then add the next. Each module’s page lists its settings and their defaults, the REST routes it registers and the tables it creates, so you can see what a module adds to WordPress before it is on.',
    }),
  ],
};

const GOING_LIVE: GuideSection = {
  id: 'before-going-live',
  heading: translate({ id: 'home.live.heading', message: 'Before the shop goes live' }),
  intro: [
    translate({
      id: 'home.live.intro',
      message: 'A short pass before customers arrive saves the first support email. Each check takes a minute or two.',
    }),
  ],
  items: [
    {
      id: 'live-todo',
      title: translate({ id: 'home.live.todo.title', message: 'No todo left' }),
      body: translate({
        id: 'home.live.todo.body',
        message:
          'Every item in Dashboard Cards reads ok. A todo is a required step for a module that is on, and that module may not behave until it is done.',
      }),
    },
    {
      id: 'live-shopper',
      title: translate({ id: 'home.live.shopper.title', message: 'Seen as a shopper' }),
      body: translate({
        id: 'home.live.shopper.body',
        message:
          'Open each page a switched-on module changes, in a private window, and go as far as the order confirmation with a test order. The admin view hides what a signed-out shopper sees.',
      }),
    },
    {
      id: 'live-cache',
      title: translate({ id: 'home.live.cache.title', message: 'The cache told what to skip' }),
      body: translate({
        id: 'home.live.cache.body',
        message:
          'If the site has a full-page cache, exclude the AJAX requests modules use, such as the product-filter request, so shoppers never get yesterday’s markup.',
      }),
    },
    {
      id: 'live-licence',
      title: translate({ id: 'home.live.licence.title', message: 'The right licence on the right site' }),
      body: translate({
        id: 'home.live.licence.body',
        message:
          'On a paid plan, the License card on Empora → Plan shows the plan and the entitlement list you expect, and the key is not still connected to a staging copy you no longer need.',
      }),
    },
  ],
  outro: [],
};

/** The sections that follow "Start here", in reading order. */
export const GUIDE_BEFORE: readonly GuideSection[] = [FIRST_HOUR, HOW_IT_FITS, TWO_BUILDS, CHOOSING, GOING_LIVE];

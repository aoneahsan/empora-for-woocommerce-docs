import { existsSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { themes as prismThemes } from 'prism-react-renderer';
import type { Config, PluginConfig } from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';
import type { Options as BlogPluginOptions } from '@docusaurus/plugin-content-blog';
import ecosystemPagesPlugin from './plugins/ecosystem-pages';
import hindiSearchSplitterPlugin from './plugins/hindi-search-splitter';
import prismWithCodeBlocksPlugin from './plugins/prism-with-code-blocks';
import { createFeedItems } from './plugins/feed-categories';
import feedSelfLinkPlugin from './plugins/feed-self-link';
import llmsFullPlugin from './plugins/llms-full';
import localeDataPlugin from './plugins/locale-data';
import moduleReferenceParityPlugin from './plugins/module-reference-parity';
import rehypeFaqData from './plugins/rehype-faq-data';
import rehypeLinkRel from './plugins/rehype-link-rel';
import sitePagesPlugin from './plugins/site-pages';
import { siteText } from './plugins/site-text';
import sitemapAlternatesPlugin from './plugins/sitemap-alternates';
import { createSitemapItems } from './plugins/sitemap-lastmod';
import { OWNER, OWNER_KEYWORDS, ZAIONS } from './src/data/about-developer';
import { BLOG_DESCRIPTION, BLOG_PATH, BLOG_TITLE } from './src/data/blog';
import { OTHER_PLATFORMS } from './src/data/platforms';
import modulesData from './src/data/modules.json';
import compatibility from './src/data/compatibility.json';
import plansData from './src/data/plans.json';
import { DEFAULT_LOCALE, LOCALES, localeOf } from './src/data/locales';

// ---------------------------------------------------------------------------
// Empora for WooCommerce — Documentation site config
// Author: Ahsan Mahmood (https://aoneahsan.com)
// Product: https://empora.aoneahsan.com  ·  Docs: https://empora-docs.aoneahsan.com
// ---------------------------------------------------------------------------

const SITE_URL = 'https://empora-docs.aoneahsan.com';
const FREE_MODULE_COUNT = modulesData.modules.filter((module) => module.tier === 'free').length;

/**
 * The language this build writes. Docusaurus sets it for each language while building or starting the site; other
 * commands (write-translations, typecheck) read the source language. Ten languages, one build each: `/` is English
 * and every other language lives under its own prefix (`/es/`, `/ur/`).
 */
const LOCALE = process.env.DOCUSAURUS_CURRENT_LOCALE ?? DEFAULT_LOCALE;
/**
 * The languages this site builds: every ready one (src/data/locales.ts), plus any named in DOCS_LOCALES
 * (`DOCS_LOCALES=es,ar yarn build`) to build a language on purpose while its pages are still being written.
 */
const ASKED = new Set((process.env.DOCS_LOCALES ?? '').split(',').map((code) => code.trim()).filter(Boolean));
for (const code of ASKED) localeOf(code);
const BUILT_LOCALES = LOCALES.filter((locale) => locale.ready || ASKED.has(locale.code));
const CURRENT_LOCALE = localeOf(LOCALE);
/** This language build's own address. */
const LOCALE_URL = LOCALE === DEFAULT_LOCALE ? SITE_URL : `${SITE_URL}/${LOCALE}`;
/** The config's own words in this build's language (`i18n/<locale>/site.json`; a missing key stops the build). */
const TEXT = siteText(LOCALE, {
  moduleCount: modulesData.moduleCount,
  freeCount: FREE_MODULE_COUNT,
  wp: compatibility.wordpressMinimum,
  wc: compatibility.woocommerceMinimum,
  php: compatibility.phpMinimum,
  year: new Date().getFullYear(),
});
// The posts feed's English title and description are the blog's own; the two files must not drift apart.
if (LOCALE === DEFAULT_LOCALE && (TEXT.postsFeedTitle !== BLOG_TITLE || TEXT.postsFeedDescription !== BLOG_DESCRIPTION)) {
  throw new Error('i18n/en/site.json: postsFeedTitle and postsFeedDescription must equal src/data/blog.ts.');
}

/**
 * Whether blog/ holds a post yet. The changelog is the preset's blog instance; posts are a second instance (`posts`),
 * loaded only once blog/ has one, so an empty blog page never sits in sitemap.xml and no Blog link points at nothing.
 * The first post turns on that instance, its RSS and Atom feeds, its search index, its dated sitemap entries, its
 * place on /feed and /sitemap, and the Blog links.
 */
const BLOG_DIR = fileURLToPath(new URL('./blog', import.meta.url));
const HAS_POSTS = existsSync(BLOG_DIR) && readdirSync(BLOG_DIR).some((name) => name.endsWith('.md') || name.endsWith('.mdx'));

/** The posts blog instance (`id: 'posts'`); the changelog keeps the preset's default instance. */
const POSTS_BLOG: PluginConfig = [
  '@docusaurus/plugin-content-blog',
  {
    id: 'posts',
    path: 'blog',
    routeBasePath: BLOG_PATH.slice(1),
    blogTitle: BLOG_TITLE,
    blogDescription: BLOG_DESCRIPTION,
    blogSidebarTitle: 'Recent posts',
    blogSidebarCount: 10,
    postsPerPage: 10,
    showReadingTime: false,
    // A post's git date is shown under it and becomes its sitemap lastmod, as the changelog's does.
    showLastUpdateTime: true,
    showLastUpdateAuthor: false,
    // The team is written inline in each post, and posts carry no tags: an authors.yml always builds an authors page
    // and a tag builds tag pages, both boilerplate (SA-P32). Feed categories come from front matter `categories`.
    onInlineAuthors: 'ignore',
    onInlineTags: 'throw',
    onUntruncatedBlogPosts: 'throw',
    rehypePlugins: [rehypeLinkRel],
    feedOptions: {
      type: ['rss', 'atom'],
      xslt: true,
      title: TEXT.postsFeedTitle,
      description: TEXT.postsFeedDescription,
      copyright: TEXT.postsFeedCopyright,
      language: LOCALE,
      createFeedItems,
    },
  } satisfies BlogPluginOptions,
];

/** The owner and Zaions, as every Zaions site states them (owner-profile.json); the same @ids /about-developer uses. */
const PERSON_ID = `${OWNER.url}/#person`;
const ZAIONS_ID = `${ZAIONS.url}/#organization`;
const ENTITY_GRAPH = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Person',
      '@id': PERSON_ID,
      name: OWNER.name,
      alternateName: OWNER.alternateName,
      url: OWNER.url,
      jobTitle: OWNER.jobTitle,
      sameAs: OWNER.sameAs,
      worksFor: { '@id': ZAIONS_ID },
    },
    {
      '@type': 'Organization',
      '@id': ZAIONS_ID,
      name: ZAIONS.name,
      alternateName: ZAIONS.alternateName,
      url: ZAIONS.url,
      logo: ZAIONS.logo,
      founder: { '@id': PERSON_ID },
      sameAs: ZAIONS.sameAs,
    },
  ],
};

// The founder page became the team page (team voice, D-144); the changelog's tag and author pages were retired
// (SA-EMPORA-014). Every old URL keeps working, and site-pages waits for these pages before it writes the policy.
const REDIRECTS: { from: string | string[]; to: string }[] = [
  { from: '/about-the-author', to: '/about-the-team' },
  {
    from: [
      '/changelog/tags',
      '/changelog/tags/release',
      '/changelog/tags/documentation',
      '/changelog/tags/modules',
      '/changelog/authors',
      // The archive and the second list page repeated posts the changelog already lists in full (2026-12-21).
      '/changelog/archive',
      '/changelog/page/2',
    ],
    to: '/changelog',
  },
];

/** The product, under the `@id` its own site gives it. */
const PRODUCT_ID = 'https://empora.aoneahsan.com/#app';
/** One offer for each plan on sale, from the plan catalogue. Every paid plan is a monthly price. */
const PLAN_OFFERS = plansData.plans.map((plan) => {
  const price = String(plan.priceCents / 100);
  return {
    '@type': 'Offer',
    name: plan.name,
    price,
    priceCurrency: plan.currency,
    availability: 'https://schema.org/InStock',
    url: 'https://empora.aoneahsan.com/pricing',
    ...(plan.priceCents === 0
      ? { description: TEXT.offerDescription }
      : {
          priceSpecification: { '@type': 'UnitPriceSpecification', price, priceCurrency: plan.currency, unitText: 'MONTH' },
        }),
  };
});

const config: Config = {
  // Also the end of every page's tab title, so it stays short: a search result cuts a title near 60 characters.
  title: 'Empora Docs',
  tagline:
    'The complete WooCommerce toolkit — product filters, reviews, wishlist, shipping, payments, gift cards, subscriptions, and more.',
  favicon: 'img/favicon.svg',

  url: SITE_URL,
  baseUrl: '/',

  organizationName: 'aoneahsan',
  projectName: 'empora-for-woocommerce-docs',

  onBrokenLinks: 'throw',
  onBrokenAnchors: 'throw',
  // The banner's hidden markup carried a followed link to docusaurus.io on every page (SA-EMPORA-013); baseUrl is '/'.
  baseUrlIssueBanner: false,

  // SEO + AI-citability head tags injected into <head> of every page.
  // Never a canonical here: the theme emits one per route, and a global one
  // would give every page a second canonical pointing at the home page.
  headTags: [
    {
      tagName: 'meta',
      attributes: { name: 'yandex-verification', content: 'bfb02722189028cf' },
    },
    {
      tagName: 'meta',
      attributes: { name: 'application-name', content: 'Empora for WooCommerce Docs' },
    },
    {
      tagName: 'meta',
      attributes: { name: 'apple-mobile-web-app-title', content: 'Empora Docs' },
    },
    {
      tagName: 'meta',
      attributes: { name: 'theme-color', content: '#00574a' },
    },
    {
      // Feed autodiscovery — how readers and aggregators find the changelog.
      tagName: 'link',
      attributes: {
        rel: 'alternate',
        type: 'application/rss+xml',
        title: TEXT.changelogFeedTitle,
        href: `${LOCALE_URL}/feed.xml`,
      },
    },
    {
      tagName: 'script',
      attributes: { type: 'application/ld+json' },
      innerHTML: JSON.stringify(ENTITY_GRAPH),
    },
    {
      tagName: 'script',
      attributes: { type: 'application/ld+json' },
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: 'Empora for WooCommerce Documentation',
        url: SITE_URL,
        description: TEXT.websiteDescription,
        inLanguage: LOCALE,
        author: { '@id': PERSON_ID },
        publisher: { '@id': ZAIONS_ID },
      }),
    },
    {
      tagName: 'script',
      attributes: { type: 'application/ld+json' },
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        '@id': PRODUCT_ID,
        name: 'Empora for WooCommerce',
        alternateName: 'All-In-One WooCommerce',
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'WordPress, WooCommerce',
        offers: PLAN_OFFERS,
        url: 'https://empora.aoneahsan.com',
        sameAs: ['https://empora.aoneahsan.com'],
        author: { '@id': PERSON_ID },
        creator: { '@id': PERSON_ID },
        publisher: { '@id': ZAIONS_ID },
        isPartOf: { '@type': 'ItemList', name: 'Zaions products', url: `${LOCALE_URL}/ecosystem/` },
        description: TEXT.softwareDescription,
        softwareVersion: '1.0.0',
      }),
    },
    {
      tagName: 'script',
      attributes: { type: 'application/ld+json' },
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: 'The Empora team',
        url: 'https://empora.aoneahsan.com',
        email: 'hi@aoneahsan.com',
        sameAs: ['https://empora.aoneahsan.com', 'https://github.com/aoneahsan/empora-for-woocommerce-docs'],
      }),
    },
  ],

  // The ten languages of the standard, each a full build under its own prefix, joining once all its pages are written.
  i18n: {
    defaultLocale: DEFAULT_LOCALE,
    locales: BUILT_LOCALES.map((locale) => locale.code),
    // Each language is built in its own process (package.json `build`). A one-locale build drops the language from
    // the inferred address, so every language names its own: the files land in build/<code>/, not over English.
    localeConfigs: Object.fromEntries(
      BUILT_LOCALES.map((locale) => [
        locale.code,
        {
          label: locale.name,
          direction: locale.dir,
          htmlLang: locale.code,
          baseUrl: locale.code === DEFAULT_LOCALE ? '/' : `/${locale.code}/`,
        },
      ]),
    ),
  },

  // Every page is written as `x/index.html`, so GitHub Pages serves `/x/` and 301s `/x` to it. With `false`, the
  // pages were `x.html`: `/x` answered 200, but every slashed address a crawler or a reader typed answered 404.
  trailingSlash: true,

  markdown: {
    mermaid: true,
    hooks: {
      onBrokenMarkdownLinks: 'throw',
    },
  },
  themes: [
    '@docusaurus/theme-mermaid',
    [
      // Local, build-time search index. No API key, no third-party service, so
      // the build never depends on a secret.
      '@easyops-cn/docusaurus-search-local',
      {
        hashed: true,
        // Each language build indexes its own pages with its own pipelines (src/data/locales.ts).
        language: [...CURRENT_LOCALE.search],
        indexDocs: true,
        indexBlog: true,
        indexPages: true,
        docsRouteBasePath: '/',
        // Both are needed: the plugin resolves the on-disk dir separately from
        // the route, and defaults blogDir to 'blog', which does not exist here.
        // The posts blog joins once it is loaded (HAS_POSTS).
        blogDir: HAS_POSTS ? ['changelog', 'blog'] : 'changelog',
        blogRouteBasePath: HAS_POSTS ? ['/changelog', BLOG_PATH] : '/changelog',
        highlightSearchTermsOnTargetPage: true,
        explicitSearchResultPath: true,
        searchBarShortcutHint: false,
      },
    ],
  ],

  plugins: [
    // The readable /feed page and the /feed.xml copy of the changelog RSS.
    [sitePagesPlugin, { redirectFrom: REDIRECTS.flatMap(({ from }) => from) }],
    // One page per product listed on /ecosystem ("More from Zaions").
    ecosystemPagesPlugin,
    // The posts blog, a second blog instance beside the changelog: loaded only once blog/ has a post.
    ...(HAS_POSTS ? [POSTS_BLOG] : []),
    // The old addresses (REDIRECTS above) keep working.
    [
      '@docusaurus/plugin-client-redirects',
      {
        redirects: REDIRECTS,
      },
    ],
    // Fails the build when the module manifest and content/modules/reference/ disagree.
    moduleReferenceParityPlugin,
    // The changelog RSS gains its rel="self" link.
    feedSelfLinkPlugin,
    // build/llms-full.txt: the text of every page and release note.
    llmsFullPlugin,
    // The module titles in the build's language, for the module table.
    localeDataPlugin,
    // Each language's sitemap names every page's other nine languages and x-default.
    sitemapAlternatesPlugin,
    // Code colouring loads with the code blocks, not on every page.
    prismWithCodeBlocksPlugin,
    // Hindi search splits words with a file webpack cannot read for imports.
    hindiSearchSplitterPlugin,
  ],

  presets: [
    [
      'classic',
      {
        docs: {
          sidebarPath: './sidebars.ts',
          // Published pages live in `content/`, NOT in `docs/`. This repo is
          // public and `docs/` holds the internal fixed-path file
          // docs/MANUAL-TASKS.md, which the global rule pins there. Keeping the
          // two directories separate means the internal file is not in the
          // published tree at all, so no `exclude` entry has to hold the line —
          // and a future config change cannot accidentally publish it.
          path: 'content',
          routeBasePath: '/',
          editUrl: 'https://github.com/aoneahsan/empora-for-woocommerce-docs/edit/main/',
          showLastUpdateTime: true,
          breadcrumbs: true,
          rehypePlugins: [rehypeLinkRel, rehypeFaqData],
        },
        blog: {
          // The changelog is a blog in Docusaurus terms; that is what generates
          // /changelog/rss.xml and /changelog/atom.xml.
          path: 'changelog',
          routeBasePath: 'changelog',
          blogTitle: 'Empora changelog',
          blogDescription:
            'Release notes for Empora for WooCommerce, newest first: each dated change, what it altered in the plugin or your account, and which modules it touches.',
          blogSidebarTitle: 'Releases',
          blogSidebarCount: 'ALL',
          // Every release note on one page: an archive and numbered list pages only repeat it.
          postsPerPage: 'ALL',
          archiveBasePath: null,
          showReadingTime: false,
          // Gives each post its git date, which becomes its sitemap lastmod.
          showLastUpdateTime: true,
          onUntruncatedBlogPosts: 'ignore',
          // The team is written inline in each post, and posts carry no tags: changelog/authors.yml built an authors
          // page and the tags built four tag pages, all boilerplate (SA-P32). Categories come from front matter.
          onInlineAuthors: 'ignore',
          onInlineTags: 'throw',
          rehypePlugins: [rehypeLinkRel],
          feedOptions: {
            type: 'all',
            title: TEXT.changelogFeedTitle,
            description: TEXT.changelogFeedDescription,
            copyright: TEXT.changelogFeedCopyright,
            language: LOCALE,
            createFeedItems,
          },
        },
        theme: {
          customCss: ['./src/css/custom.css', './src/css/scripts.css'],
        },
        sitemap: {
          // Google ignores changefreq and priority; a truthful lastmod is what counts.
          changefreq: null,
          priority: null,
          lastmod: 'date',
          // The posts blog's tag, author, archive and later list pages only repeat its posts; each post is listed once.
          ignorePatterns: ['/search', '/blog/tags/**', '/blog/authors/**', '/blog/archive', '/blog/page/**'],
          createSitemapItems,
        },
      } satisfies Preset.Options,
    ],
  ],

  themeConfig: {
    image: 'img/social-card.png',
    metadata: [
      {
        name: 'description',
        content: TEXT.description,
      },
      {
        name: 'keywords',
        // The product's own terms, then the owner's list once (owner-profile.json); search engines read the entity
        // JSON-LD, not this tag, which is kept because the owner asked for the words in every project.
        content: `empora, woocommerce plugin, woocommerce toolkit, product filters, dynamic pricing, woocommerce subscriptions, ${OWNER_KEYWORDS}`,
      },
      { name: 'author', content: `${OWNER.name} (${OWNER.handle})` },
      { name: 'robots', content: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1' },
      { name: 'twitter:card', content: 'summary_large_image' },
      { property: 'og:type', content: 'website' },
      { property: 'og:site_name', content: 'Empora for WooCommerce Docs' },
      // The theme writes og:locale from the language code alone (`es`); this tag wins and names the web app's value.
      { property: 'og:locale', content: CURRENT_LOCALE.og },
      { property: 'og:image:width', content: '1200' },
      { property: 'og:image:height', content: '630' },
      { property: 'article:author', content: 'The Empora team' },
    ],
    colorMode: {
      defaultMode: 'light',
      disableSwitch: false,
      respectPrefersColorScheme: true,
    },
    docs: {
      sidebar: {
        hideable: true,
        autoCollapseCategories: true,
      },
    },
    navbar: {
      title: 'Empora Docs',
      logo: {
        alt: 'Empora for WooCommerce logo',
        src: 'img/logo.svg',
        srcDark: 'img/logo-dark.svg',
        width: 32,
        height: 32,
      },
      items: [
        {
          type: 'docSidebar',
          sidebarId: 'mainSidebar',
          position: 'left',
          label: 'Docs',
        },
        {
          to: '/getting-started/quick-start',
          label: 'Quick Start',
          position: 'left',
        },
        {
          to: '/modules/overview',
          label: 'Modules',
          position: 'left',
        },
        {
          to: '/pricing',
          label: 'Plans',
          position: 'left',
        },
        {
          to: '/changelog',
          label: 'Changelog',
          position: 'left',
          // Between 997 and 1279 px the bar is too narrow for every item: this one waits in the footer (custom.css).
          className: 'navbar-item-wide',
        },
        ...(HAS_POSTS ? [{ to: BLOG_PATH, label: 'Blog', position: 'left' as const }] : []),
        {
          type: 'dropdown',
          label: 'Get Empora',
          position: 'right',
          items: [
            ...OTHER_PLATFORMS.map((platform) => ({ label: platform.name, href: platform.href })),
            { label: 'All places', to: '/apps' },
          ],
        },
        // The language globe (src/theme/NavbarItem/LocaleDropdownNavbarItem): the same list as the footer's button.
        { type: 'localeDropdown', position: 'right' },
        {
          href: 'https://github.com/aoneahsan/empora-for-woocommerce-docs',
          label: 'GitHub',
          position: 'right',
          className: 'navbar-item-wide',
        },
      ],
    },
    footer: {
      style: 'dark',
      links: [
        {
          title: 'Get Empora',
          items: [
            ...OTHER_PLATFORMS.map((platform) => ({ label: platform.name, href: platform.href })),
            { label: 'All places', to: '/apps' },
          ],
        },
        {
          title: 'Documentation',
          items: [
            { label: 'Introduction', to: '/intro' },
            { label: 'Installation', to: '/getting-started/installation' },
            { label: 'Quick Start', to: '/getting-started/quick-start' },
            { label: 'Module reference', to: '/modules/reference' },
            { label: 'Plans', to: '/pricing' },
            { label: 'For developers', to: '/developers' },
          ],
        },
        {
          title: 'Product',
          items: [
            { label: 'Changelog', to: '/changelog' },
            ...(HAS_POSTS ? [{ label: 'Blog', to: BLOG_PATH }] : []),
            { label: 'Support & contact', to: '/support' },
            { label: 'FAQ', to: '/faq' },
          ],
        },
        {
          title: 'Discover',
          items: [
            { label: 'Sitemap', to: '/sitemap' },
            // Absolute: these are static files in build/, not Docusaurus routes,
            // so a root-relative href trips the broken-link checker.
            { label: 'sitemap.xml', href: `${SITE_URL}/sitemap.xml` },
            { label: 'Feed', to: '/feed' },
            { label: 'feed.xml', href: `${SITE_URL}/feed.xml` },
            { label: 'llms.txt', href: `${SITE_URL}/llms.txt` },
          ],
        },
        {
          title: 'The Empora team',
          items: [
            { label: 'About the team', to: '/about-the-team' },
            { label: 'Products from Zaions', to: '/ecosystem' },
            { label: 'About the developer', to: '/about-developer' },
            { label: 'The Empora project page', href: OWNER.emporaProjectUrl },
            { label: 'Email the team', href: 'mailto:hi@aoneahsan.com' },
            { label: 'empora.aoneahsan.com', href: 'https://empora.aoneahsan.com' },
            { label: 'GitHub', href: 'https://github.com/aoneahsan/empora-for-woocommerce-docs' },
          ],
        },
      ],
      // The copyright is the product's; the credit names the team, linked and followed (about-developer standard).
      copyright: `© ${new Date().getFullYear()} Empora for WooCommerce. Empora — developed with love by <a href="https://zaions.com" target="_blank" rel="noopener">the Zaions team<span class="sr-only"> (opens in a new tab)</span></a>. The free core is GPLv2; premium modules require a licence.`,
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.dracula,
      additionalLanguages: ['bash', 'json', 'php', 'sql', 'yaml', 'diff'],
    },
  } satisfies Preset.ThemeConfig,
};

export default config;

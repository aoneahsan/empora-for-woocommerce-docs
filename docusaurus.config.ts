import { existsSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { themes as prismThemes } from 'prism-react-renderer';
import type { Config, PluginConfig } from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';
import type { Options as BlogPluginOptions } from '@docusaurus/plugin-content-blog';
import sitePagesPlugin from './plugins/site-pages';
import { createSitemapItems } from './plugins/sitemap-lastmod';
import { BLOG_DESCRIPTION, BLOG_PATH, BLOG_TITLE } from './src/data/blog';
import { OTHER_PLATFORMS } from './src/data/platforms';
import modulesData from './src/data/modules.json';
import compatibility from './src/data/compatibility.json';

// ---------------------------------------------------------------------------
// Empora for WooCommerce — Documentation site config
// Author: Ahsan Mahmood (https://aoneahsan.com)
// Product: https://empora.aoneahsan.com  ·  Docs: https://empora-docs.aoneahsan.com
// ---------------------------------------------------------------------------

const SITE_URL = 'https://empora-docs.aoneahsan.com';
const FREE_MODULE_COUNT = modulesData.modules.filter((module) => module.tier === 'free').length;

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
    // Every author and tag is defined once, in blog/authors.yml (and blog/tags.yml when a post uses one).
    onInlineAuthors: 'throw',
    onInlineTags: 'throw',
    onUntruncatedBlogPosts: 'throw',
    feedOptions: {
      type: ['rss', 'atom'],
      xslt: true,
      title: BLOG_TITLE,
      description: BLOG_DESCRIPTION,
      copyright: 'Made by the Empora team.',
      language: 'en-GB',
    },
  } satisfies BlogPluginOptions,
];

const config: Config = {
  title: 'Empora for WooCommerce Docs',
  tagline:
    'The complete WooCommerce toolkit — product filters, reviews, wishlist, shipping, payments, gift cards, subscriptions, and more.',
  favicon: 'img/favicon.svg',

  url: SITE_URL,
  baseUrl: '/',

  organizationName: 'aoneahsan',
  projectName: 'empora-for-woocommerce-docs',

  onBrokenLinks: 'throw',
  onBrokenAnchors: 'throw',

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
      attributes: { name: 'theme-color', content: '#4F46E5' },
    },
    {
      // Feed autodiscovery — how readers and aggregators find the changelog.
      tagName: 'link',
      attributes: {
        rel: 'alternate',
        type: 'application/rss+xml',
        title: 'Empora for WooCommerce — releases',
        href: `${SITE_URL}/feed.xml`,
      },
    },
    {
      tagName: 'script',
      attributes: { type: 'application/ld+json' },
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: 'Empora for WooCommerce Documentation',
        url: SITE_URL,
        description: `Documentation for Empora for WooCommerce: installation, module reference for all ${modulesData.moduleCount} modules, plans, guides, troubleshooting and API reference. Free core of ${FREE_MODULE_COUNT} modules plus premium modules unlocked by a license.`,
        inLanguage: 'en',
        publisher: {
          '@type': 'Organization',
          name: 'The Empora team',
          url: 'https://empora.aoneahsan.com',
          email: 'hi@aoneahsan.com',
        },
      }),
    },
    {
      tagName: 'script',
      attributes: { type: 'application/ld+json' },
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        name: 'Empora for WooCommerce',
        alternateName: 'All-In-One WooCommerce',
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'WordPress, WooCommerce',
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
          availability: 'https://schema.org/InStock',
          description: `The free core (${FREE_MODULE_COUNT} modules) requires no license. Paid plans unlock more modules and can be bought on the Empora website through Polar's hosted checkout.`,
        },
        url: 'https://empora.aoneahsan.com',
        sameAs: ['https://empora.aoneahsan.com'],
        author: {
          '@type': 'Organization',
          name: 'The Empora team',
          url: 'https://empora.aoneahsan.com',
        },
        description: `A WooCommerce plugin providing ${modulesData.moduleCount} modules, including ${FREE_MODULE_COUNT} free core modules. Premium modules require a paid license. HPOS-compatible. Requires WordPress ${compatibility.wordpressMinimum}+, WooCommerce ${compatibility.woocommerceMinimum}+, PHP ${compatibility.phpMinimum}+.`,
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

  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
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
    sitePagesPlugin,
    // The posts blog, a second blog instance beside the changelog: loaded only once blog/ has a post.
    ...(HAS_POSTS ? [POSTS_BLOG] : []),
    // The founder page became the team page (team voice, D-144); the old URL keeps working.
    [
      '@docusaurus/plugin-client-redirects',
      { redirects: [{ from: '/about-the-author', to: '/about-the-team' }] },
    ],
    /**
     * Module-reference parity.
     *
     * Every module in the manifest must have a reference page, and every
     * reference page must correspond to a module in the manifest. The two
     * drift silently otherwise: a module added to the plugin gets no page,
     * and a page whose module was renamed becomes unreachable from the
     * generated table while still being built and indexed.
     *
     * This runs in `loadContent`, so `yarn build` fails before anything is
     * rendered. It needs no test runner: the docs site has no test
     * infrastructure, and adding one for a single filesystem assertion would
     * cost more than it returns.
     *
     * The slug rule is the one already used by the 82 pages: the manifest key
     * with underscores replaced by hyphens.
     */
    function moduleReferenceParityPlugin() {
      return {
        name: 'module-reference-parity',
        async loadContent() {
          const fs = await import('node:fs/promises');
          const path = await import('node:path');

          const manifestPath = path.resolve('./src/data/modules.json');
          const referenceDir = path.resolve('./content/modules/reference');

          const manifest: unknown = JSON.parse(await fs.readFile(manifestPath, 'utf8'));
          if (
            typeof manifest !== 'object' || manifest === null || !('modules' in manifest) ||
            !Array.isArray(manifest.modules) ||
            !manifest.modules.every((module: unknown) =>
              typeof module === 'object' && module !== null && 'key' in module && typeof module.key === 'string'
            )
          ) {
            throw new Error('module-reference-parity: invalid generated module manifest');
          }

          const expected = new Map<string, string>(); // slug -> module key
          for (const mod of manifest.modules) {
            expected.set(mod.key.replace(/_/g, '-'), mod.key);
          }

          const present = new Set(
            (await fs.readdir(referenceDir))
              .filter((f) => f.endsWith('.md'))
              .map((f) => f.replace(/\.md$/, '')),
          );

          const missingPages: string[] = [];
          for (const [slug, key] of expected) {
            if (!present.has(slug)) {
              missingPages.push(`${key} -> content/modules/reference/${slug}.md`);
            }
          }

          const orphanPages: string[] = [];
          for (const slug of present) {
            if (!expected.has(slug)) {
              orphanPages.push(`content/modules/reference/${slug}.md`);
            }
          }

          if (missingPages.length > 0 || orphanPages.length > 0) {
            const lines = [
              'module-reference-parity: the module manifest and the reference pages disagree.',
              `  manifest modules: ${expected.size}`,
              `  reference pages:  ${present.size}`,
            ];
            if (missingPages.length > 0) {
              lines.push(
                `  ${missingPages.length} module(s) with no reference page:`,
                ...missingPages.map((m) => `    - ${m}`),
              );
            }
            if (orphanPages.length > 0) {
              lines.push(
                `  ${orphanPages.length} reference page(s) with no module in the manifest:`,
                ...orphanPages.map((m) => `    - ${m}`),
              );
            }
            throw new Error(lines.join('\n'));
          }
        },
      };
    },

    /**
     * Docusaurus's feed generator omits `<atom:link rel="self">`, which RSS
     * validators require and which is the element most feeds are missing. It is
     * a channel-level element with no config hook, so it is injected into the
     * built file here. `<guid>` also gains an explicit `isPermaLink` — the RSS
     * default, stated rather than implied.
     */
    function feedSelfLinkPlugin() {
      return {
        name: 'feed-self-link',
        async postBuild({ outDir, siteConfig }: { outDir: string; siteConfig: { url: string } }) {
          const fs = await import('node:fs/promises');
          const path = await import('node:path');
          const feedPath = path.join(outDir, 'changelog', 'rss.xml');

          // Docusaurus runs every plugin's postBuild concurrently (Promise.all),
          // so this races the blog plugin that writes the feed. Wait for it
          // rather than assuming an order that does not exist.
          const deadline = Date.now() + 300_000;
          let xml: string | null = null;
          while (Date.now() < deadline) {
            try {
              xml = await fs.readFile(feedPath, 'utf8');
              break;
            } catch {
              await new Promise((r) => setTimeout(r, 100));
            }
          }
          if (xml === null) {
            throw new Error(
              `feed-self-link: no feed appeared at ${feedPath} within 5 minutes. The changelog blog must be enabled with feedOptions.`,
            );
          }

          if (xml.includes('rel="self"')) return;

          const patched = xml
            .replace(
              '<rss version="2.0"',
              '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"',
            )
            .replace(
              '<channel>',
              `<channel>
        <atom:link href="${siteConfig.url}/changelog/rss.xml" rel="self" type="application/rss+xml"/>`,
            )
            .replace(/<guid>/g, '<guid isPermaLink="true">');

          if (!patched.includes('rel="self"')) {
            throw new Error('feed-self-link: failed to inject the self link — the feed markup changed.');
          }
          await fs.writeFile(feedPath, patched, 'utf8');
        },
      };
    },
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
        },
        blog: {
          // The changelog is a blog in Docusaurus terms; that is what generates
          // /changelog/rss.xml and /changelog/atom.xml.
          path: 'changelog',
          routeBasePath: 'changelog',
          blogTitle: 'Empora changelog',
          blogDescription:
            'Release notes for Empora for WooCommerce — every version, what changed, and what it affects.',
          blogSidebarTitle: 'Releases',
          blogSidebarCount: 'ALL',
          showReadingTime: false,
          // Gives each post its git date, which becomes its sitemap lastmod.
          showLastUpdateTime: true,
          onUntruncatedBlogPosts: 'ignore',
          feedOptions: {
            type: 'all',
            title: 'Empora for WooCommerce — releases',
            description:
              'Release notes for Empora for WooCommerce, the all-in-one WooCommerce plugin.',
            copyright: `Copyright © ${new Date().getFullYear()} Ahsan Mahmood.`,
            language: 'en',
            createFeedItems: async (params) => {
              const { blogPosts, defaultCreateFeedItems, ...rest } = params;
              return defaultCreateFeedItems({ blogPosts, ...rest });
            },
          },
        },
        theme: {
          customCss: './src/css/custom.css',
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
        content:
          'Documentation for Empora for WooCommerce — a comprehensive WooCommerce toolkit. Free core (filters, reviews, wishlist, compare, social, SEO, dynamic pricing) plus premium modules. Made by the Empora team.',
      },
      {
        name: 'keywords',
        content:
          'woocommerce plugin, woocommerce toolkit, product filters, woocommerce wishlist, woocommerce reviews, dynamic pricing, advanced shipping, woocommerce payments, gift cards, woocommerce subscriptions, woocommerce gdpr, hpos compatible, woocommerce import export, woocommerce reports, empora',
      },
      { name: 'author', content: 'The Empora team' },
      { name: 'robots', content: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1' },
      { name: 'twitter:card', content: 'summary_large_image' },
      { property: 'og:type', content: 'website' },
      { property: 'og:site_name', content: 'Empora for WooCommerce Docs' },
      { property: 'og:locale', content: 'en_US' },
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
        srcDark: 'img/logo.svg',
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
        },
        ...(HAS_POSTS ? [{ to: BLOG_PATH, label: 'Blog', position: 'left' as const }] : []),
        {
          type: 'dropdown',
          label: 'Get Empora',
          position: 'right',
          items: [
            ...OTHER_PLATFORMS.map((platform) => ({ label: platform.name, href: platform.href })),
            { label: 'All apps', to: '/apps' },
          ],
        },
        {
          href: 'https://github.com/aoneahsan/empora-for-woocommerce-docs',
          label: 'GitHub',
          position: 'right',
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
            { label: 'All apps', to: '/apps' },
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
            { label: 'Email the team', href: 'mailto:hi@aoneahsan.com' },
            { label: 'empora.aoneahsan.com', href: 'https://empora.aoneahsan.com' },
          ],
        },
      ],
      copyright: `Copyright © ${new Date().getFullYear()} Ahsan Mahmood. Built with Docusaurus. Empora for WooCommerce — free core is GPLv2; premium modules require a license.`,
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.dracula,
      additionalLanguages: ['bash', 'json', 'php', 'sql', 'yaml', 'diff'],
    },
  } satisfies Preset.ThemeConfig,
};

export default config;

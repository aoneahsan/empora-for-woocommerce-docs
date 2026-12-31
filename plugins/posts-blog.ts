// The posts blog, a second blog instance beside the changelog, for docusaurus.config.ts.
import { existsSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { PluginConfig } from '@docusaurus/types';
import type { Options as BlogPluginOptions } from '@docusaurus/plugin-content-blog';
import { BLOG_DESCRIPTION, BLOG_PATH, BLOG_TITLE } from '../src/data/blog';
import { createFeedItems } from './feed-categories';
import rehypeLinkRel from './rehype-link-rel';
import type { siteText } from './site-text';

/**
 * Whether blog/ holds a post yet. The changelog is the preset's blog instance; posts are a second instance (`posts`),
 * loaded only once blog/ has one, so an empty blog page never sits in sitemap.xml and no Blog link points at nothing.
 * The first post turns on that instance, its RSS and Atom feeds, its search index, its dated sitemap entries, its
 * place on /feed and /sitemap, and the Blog links.
 */
const BLOG_DIR = fileURLToPath(new URL('../blog', import.meta.url));
export const HAS_POSTS = existsSync(BLOG_DIR) && readdirSync(BLOG_DIR).some((name) => name.endsWith('.md') || name.endsWith('.mdx'));

/** The posts blog instance (`id: 'posts'`); the changelog keeps the preset's default instance. */
export const postsBlog = (text: ReturnType<typeof siteText>, locale: string): PluginConfig => [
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
      title: text.postsFeedTitle,
      description: text.postsFeedDescription,
      copyright: text.postsFeedCopyright,
      language: locale,
      createFeedItems,
    },
  } satisfies BlogPluginOptions,
];

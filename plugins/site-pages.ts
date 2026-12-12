import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import type { LoadContext, Plugin } from '@docusaurus/types';
import { postCategories } from './feed-categories';
import { applyContentSecurityPolicy } from './content-security-policy';
import { notFoundHead } from './not-found-head';

/**
 * Docusaurus writes every route module's path into the client bundle, so the absolute path createData returns
 * would publish this machine's folders and give each machine different chunk names. addRoute gets the alias.
 */
function generatedModule(generatedFilesDir: string, file: string): string {
  return `@generated/${relative(generatedFilesDir, file).split(sep).join('/')}`;
}

/** Fails the build when any client bundle still carries this site's absolute path. */
function assertNoLocalPaths(outDir: string, siteDir: string): void {
  const jsDir = join(outDir, 'assets', 'js');
  const forms = [siteDir.split(sep).join('/'), siteDir.split(sep).join('\\\\')];
  for (const file of readdirSync(jsDir).filter((name) => name.endsWith('.js'))) {
    const text = readFileSync(join(jsDir, file), 'utf8');
    const found = forms.find((form) => text.includes(form));
    if (found) throw new Error(`${file} carries the local path ${found}: pass createData paths to addRoute through generatedModule()`);
  }
}

/**
 * The readable /feed page and the /feed.xml copy of the changelog RSS.
 *
 * `/feed` is added as an exact route with the changelog posts as its data
 * module, so it is prerendered and lands in sitemap.xml like any other page.
 * `/feed.xml` is written in `postBuild` from `changelog/rss.xml` after the
 * self-link plugin has patched it.
 */

/** One post as the /feed page renders it. */
export type FeedPost = {
  title: string;
  description: string;
  permalink: string;
  date: string;
  /** The post's front matter `categories` (`plugins/feed-categories.ts`); posts carry no tags. */
  categories: string[];
};

type BlogContent = {
  blogPosts: {
    metadata: {
      title: string;
      description: string;
      permalink: string;
      date: string | Date;
      frontMatter: Record<string, unknown>;
      unlisted?: boolean;
    };
  }[];
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isBlogContent(value: unknown): value is BlogContent {
  return isRecord(value) && Array.isArray(value.blogPosts) && value.blogPosts.every((post: unknown) => {
    if (!isRecord(post) || !isRecord(post.metadata)) return false;
    const metadata = post.metadata;
    return typeof metadata.title === 'string' &&
      typeof metadata.description === 'string' &&
      typeof metadata.permalink === 'string' &&
      (typeof metadata.date === 'string' || metadata.date instanceof Date) &&
      (metadata.unlisted === undefined || typeof metadata.unlisted === 'boolean') &&
      isRecord(metadata.frontMatter);
  });
}

/** Reads a file, polling, because every plugin's postBuild runs at once. */
async function waitForFile(file: string, mustInclude: string): Promise<string> {
  const fs = await import('node:fs/promises');
  const deadline = Date.now() + 300_000;
  while (Date.now() < deadline) {
    try {
      const text = await fs.readFile(file, 'utf8');
      if (text.includes(mustInclude)) return text;
    } catch {
      // not written yet
    }
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error(`site-pages: ${file} did not appear (with "${mustInclude}") within 5 minutes.`);
}

/** The old addresses the client-redirects plugin writes a page for, so the policy waits for them. */
export interface SitePagesOptions {
  redirectFrom: readonly string[];
}

function isSitePagesOptions(value: unknown): value is SitePagesOptions {
  return (
    typeof value === 'object' &&
    value !== null &&
    'redirectFrom' in value &&
    Array.isArray(value.redirectFrom) &&
    value.redirectFrom.every((from: unknown) => typeof from === 'string')
  );
}

export default function sitePagesPlugin(context: LoadContext, options: unknown): Plugin {
  if (!isSitePagesOptions(options)) throw new Error('site-pages: options.redirectFrom must list the redirect pages.');
  const { redirectFrom } = options;
  return {
    name: 'site-pages',
    async allContentLoaded({ allContent, actions }) {
      const blogContent = allContent['docusaurus-plugin-content-blog']?.default;
      if (!isBlogContent(blogContent)) throw new Error('site-pages: the changelog blog plugin is missing or invalid.');
      const blog = blogContent;

      const posts: FeedPost[] = blog.blogPosts.map(({ metadata }) => ({
        title: metadata.title,
        description: metadata.description,
        permalink: metadata.permalink,
        date: new Date(metadata.date).toISOString().slice(0, 10),
        categories: postCategories(metadata.frontMatter),
      }));

      const uncategorised = posts.filter((p) => p.categories.length === 0);
      if (uncategorised.length > 0) {
        throw new Error(
          `site-pages: every changelog post needs front matter categories so its feed item carries a <category>. Missing: ${uncategorised
            .map((p) => p.permalink)
            .join(', ')}`,
        );
      }

      // The posts blog (instance id 'posts', loaded only once blog/ has a post): listed on /feed beside the releases,
      // and on /sitemap through this plugin's global data. Its own RSS is /blog/rss.xml; /feed.xml stays the releases.
      const postsContent = allContent['docusaurus-plugin-content-blog']?.posts;
      if (postsContent !== undefined && !isBlogContent(postsContent)) {
        throw new Error('site-pages: the posts blog plugin returned invalid content.');
      }
      const blogPosts: FeedPost[] = (postsContent?.blogPosts ?? [])
        .filter(({ metadata }) => !metadata.unlisted)
        .map(({ metadata }) => ({
          title: metadata.title,
          description: metadata.description,
          permalink: metadata.permalink,
          date: new Date(metadata.date).toISOString().slice(0, 10),
          categories: postCategories(metadata.frontMatter),
        }))
        .toSorted((a, b) => b.date.localeCompare(a.date));
      actions.setGlobalData({ blogPosts });

      const postsPath = generatedModule(context.generatedFilesDir, await actions.createData('feed-posts.json', JSON.stringify(posts)));
      const blogPostsPath = generatedModule(
        context.generatedFilesDir,
        await actions.createData('feed-blog-posts.json', JSON.stringify(blogPosts)),
      );
      actions.addRoute({
        // The build's base address carries the language (`/es/`).
        path: `${context.baseUrl}feed`,
        component: '@site/src/components/FeedPage/index.tsx',
        exact: true,
        modules: { posts: postsPath, blogPosts: blogPostsPath },
      });
    },
    async postBuild({ outDir }) {
      assertNoLocalPaths(outDir, context.siteDir);
      const fs = await import('node:fs/promises');
      const path = await import('node:path');

      // GitHub Pages also serves this file at /404.html with a 200: noindex, and no canonical, og:url or hreflang.
      // This plugin is the one writer of 404.html, because every plugin's postBuild runs at once.
      const notFoundPath = path.join(outDir, '404.html');
      await fs.writeFile(notFoundPath, notFoundHead(await fs.readFile(notFoundPath, 'utf8')));

      const rss = await waitForFile(path.join(outDir, 'changelog', 'rss.xml'), 'rel="self"');
      const base = `${context.siteConfig.url}${context.baseUrl}`;
      const feedXml = rss.replace(`${base}changelog/rss.xml" rel="self"`, `${base}feed.xml" rel="self"`);
      if (!feedXml.includes('/feed.xml" rel="self"')) {
        throw new Error('site-pages: could not point the feed.xml self link at /feed.xml.');
      }
      if (!feedXml.includes('<category>')) {
        throw new Error('site-pages: feed.xml has no <category> on its items.');
      }
      await fs.writeFile(path.join(outDir, 'feed.xml'), feedXml, 'utf8');

      // The Content-Security-Policy goes into every page last: after 404.html above, and once the client-redirects
      // plugin has written each of its pages, whose one-line script needs its own hash.
      for (const from of redirectFrom) {
        await waitForFile(path.join(outDir, from, 'index.html'), '</html>');
      }
      await applyContentSecurityPolicy(outDir);
    },
  };
}

/** The last commit date (YYYY-MM-DD) of the given paths, or null when none is committed. */
export function gitDate(siteDir: string, paths: string[]): string | null {
  const out = execFileSync('git', ['log', '-1', '--format=%cs', '--', ...paths], {
    cwd: siteDir,
    encoding: 'utf8',
  }).trim();
  return out || null;
}

import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import type { LoadContext, Plugin } from '@docusaurus/types';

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
  tags: { label: string; permalink: string }[];
};

type BlogContent = {
  blogPosts: {
    metadata: {
      title: string;
      description: string;
      permalink: string;
      date: string | Date;
      tags: { label: string; permalink: string }[];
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
      Array.isArray(metadata.tags) &&
      metadata.tags.every((tag: unknown) =>
        isRecord(tag) && typeof tag.label === 'string' && typeof tag.permalink === 'string'
      );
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

export default function sitePagesPlugin(context: LoadContext): Plugin {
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
        tags: metadata.tags.map((t) => ({ label: t.label, permalink: t.permalink })),
      }));

      const untagged = posts.filter((p) => p.tags.length === 0);
      if (untagged.length > 0) {
        throw new Error(
          `site-pages: every changelog post needs a tag so its feed item carries a <category>. Untagged: ${untagged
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
          tags: metadata.tags.map((t) => ({ label: t.label, permalink: t.permalink })),
        }))
        .toSorted((a, b) => b.date.localeCompare(a.date));
      actions.setGlobalData({ blogPosts });

      const postsPath = generatedModule(context.generatedFilesDir, await actions.createData('feed-posts.json', JSON.stringify(posts)));
      const blogPostsPath = generatedModule(
        context.generatedFilesDir,
        await actions.createData('feed-blog-posts.json', JSON.stringify(blogPosts)),
      );
      actions.addRoute({
        path: '/feed',
        component: '@site/src/components/FeedPage/index.tsx',
        exact: true,
        modules: { posts: postsPath, blogPosts: blogPostsPath },
      });
    },
    async postBuild({ outDir }) {
      assertNoLocalPaths(outDir, context.siteDir);
      const fs = await import('node:fs/promises');
      const path = await import('node:path');

      // GitHub Pages also serves this file at /404.html with a 200, so it must say noindex itself.
      const notFoundPath = path.join(outDir, '404.html');
      const notFound = await fs.readFile(notFoundPath, 'utf8');
      const noindexed = notFound.replace(
        /(<meta[^>]*name="robots"[^>]*content=")[^"]*(")/,
        '$1noindex, follow$2',
      );
      if (noindexed === notFound) throw new Error('site-pages: 404.html has no robots meta to change.');
      await fs.writeFile(notFoundPath, noindexed);

      const rss = await waitForFile(path.join(outDir, 'changelog', 'rss.xml'), 'rel="self"');
      const feedXml = rss.replace(
        `${context.siteConfig.url}/changelog/rss.xml" rel="self"`,
        `${context.siteConfig.url}/feed.xml" rel="self"`,
      );
      if (!feedXml.includes('/feed.xml" rel="self"')) {
        throw new Error('site-pages: could not point the feed.xml self link at /feed.xml.');
      }
      if (!feedXml.includes('<category>')) {
        throw new Error('site-pages: feed.xml has no <category> on its items.');
      }
      await fs.writeFile(path.join(outDir, 'feed.xml'), feedXml, 'utf8');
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

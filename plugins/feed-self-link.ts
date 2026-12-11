import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { LoadContext, Plugin } from '@docusaurus/types';

/**
 * Docusaurus's feed generator omits `<atom:link rel="self">`, which RSS validators require and which is the element
 * most feeds are missing. It is a channel-level element with no config hook, so it is injected into the built file
 * here. `<guid>` also gains an explicit `isPermaLink` — the RSS default, stated rather than implied.
 */
export default function feedSelfLinkPlugin(context: LoadContext): Plugin {
  return {
    name: 'feed-self-link',
    async postBuild({ outDir }) {
      const feedPath = path.join(outDir, 'changelog', 'rss.xml');

      // Docusaurus runs every plugin's postBuild concurrently (Promise.all), so this races the blog plugin that
      // writes the feed. Wait for it rather than assuming an order that does not exist.
      const deadline = Date.now() + 300_000;
      let xml: string | null = null;
      while (Date.now() < deadline) {
        try {
          xml = await readFile(feedPath, 'utf8');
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
        .replace('<rss version="2.0"', '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"')
        .replace(
          '<channel>',
          `<channel>
        <atom:link href="${context.siteConfig.url}${context.baseUrl}changelog/rss.xml" rel="self" type="application/rss+xml"/>`,
        )
        .replace(/<guid>/g, '<guid isPermaLink="true">');

      if (!patched.includes('rel="self"')) {
        throw new Error('feed-self-link: failed to inject the self link — the feed markup changed.');
      }
      await writeFile(feedPath, patched, 'utf8');
    },
  };
}

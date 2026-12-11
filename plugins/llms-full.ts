import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { LoadContext, Plugin } from '@docusaurus/types';
import modulesData from '../src/data/modules.json';
import plansData from '../src/data/plans.json';

/**
 * `llms-full.txt` (llmstxt.org, SA-EMPORA-012): the text of every documentation page in the sidebar's order, then
 * every release note, newest first, for an agent that wants the docs in one read. It opens with `static/llms.txt`'s
 * own heading and summary, so the two files state the product the same way.
 *
 * Built from the Markdown sources, so it carries what the pages say and none of the site's navigation:
 * - front matter and MDX imports go; the page title becomes a `##` heading and the page's own headings drop a level;
 * - `{data.key}` reads the JSON file it was imported from, as the page does;
 * - the two generated tables become their figures, from the same JSON their components render;
 * - every link becomes an absolute address.
 * An expression, a component, markup or a relative link this file cannot read fails the build rather than shipping raw
 * MDX.
 */

type Page = { title: string; description: string; permalink: string; source: string };
type Entry = Page & { date?: string };

const PLAN_NAME = new Map<string, string>(plansData.plans.map((plan) => [plan.id, plan.name]));

const COMPONENTS: Record<string, () => string> = {
  PlanTable: () =>
    plansData.plans
      .map((plan) => {
        const price = plan.priceCents === 0 ? '$0' : `$${plan.priceCents / 100}`;
        const sites = plan.maxSites < 0 ? 'unlimited sites' : `${plan.maxSites} site${plan.maxSites === 1 ? '' : 's'}`;
        return `- ${plan.name}: ${price} a month, ${plan.moduleCount} modules, ${sites}.`;
      })
      .join('\n'),
  ModuleTable: () =>
    modulesData.modules.map((module) => `- ${module.title}: lowest plan ${PLAN_NAME.get(module.plan) ?? module.plan}.`).join('\n'),
};

const FENCE = /^\s*(`{3,}|~{3,})/;
const JSON_IMPORT = /^import\s+([A-Za-z_$][\w$]*)\s+from\s+['"]@site\/([^'"]+\.json)['"];?\s*$/;
const ESM = /^(?:import|export)\s.*\bfrom\s+['"][^'"]+['"];?\s*$|^import\s+['"][^'"]+['"];?\s*$/;
const COMPONENT = /^\s*<([A-Z][A-Za-z0-9]*)\b[^>]*\/>\s*$/;
const EXPRESSION = /(?<!\\)\{([A-Za-z_$][\w$]*)((?:\.[A-Za-z_$][\w$]*)+)\}/g;
const RAW_LINK = /<a\s[^>]*?href="([^"]+)"[^>]*>(.*?)<\/a>/g;
/** An HTML or JSX tag left after the links are converted, such as `<Tabs>` or `<details>`. Autolinks do not match. */
const MARKUP = /<\/?[A-Za-z][\w.-]*(?:\s[^>]*)?\/?>/;
const MD_LINK = /\]\(([^)\s]+)\)/g;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** A doc's or a post's metadata, with the four fields this file reads; the rest stays `unknown`. */
function isPage(value: unknown): value is Page & Record<string, unknown> {
  return isRecord(value) && typeof value.title === 'string' && typeof value.description === 'string' &&
    typeof value.permalink === 'string' && typeof value.source === 'string';
}

function entryOf({ title, description, permalink, source }: Page, date?: string): Entry {
  return { title, description, permalink, source, ...(date === undefined ? {} : { date }) };
}

/** Doc ids in the order the sidebars list them, a category's own page before its items. */
function sidebarOrder(items: unknown, out: string[] = []): string[] {
  if (!Array.isArray(items)) return out;
  for (const item of items) {
    if (!isRecord(item)) continue;
    if ((item.type === 'doc' || item.type === 'ref') && typeof item.id === 'string') out.push(item.id);
    if (item.type === 'category') {
      if (isRecord(item.link) && item.link.type === 'doc' && typeof item.link.id === 'string') out.push(item.link.id);
      sidebarOrder(item.items, out);
    }
  }
  return out;
}

export default function llmsFullPlugin(context: LoadContext): Plugin {
  const site = context.siteConfig.url;
  const permalinkOf = new Map<string, string>(); // absolute source file -> permalink
  let entries: Entry[] = [];

  const fileOf = (source: string): string => path.resolve(context.siteDir, source.replace(/^@site\//, ''));

  /** `/x` becomes `https://site/x/`, the address the trailing-slash setting serves; a file keeps its name. */
  const siteUrl = (route: string): string => {
    const [pathname = '', hash] = route.split('#');
    const slashed = pathname.endsWith('/') || /\.[a-z0-9]+$/i.test(pathname) ? pathname : `${pathname}/`;
    return `${site}${slashed}${hash === undefined ? '' : `#${hash}`}`;
  };

  function link(target: string, from: string, pageUrl: string): string {
    if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(target)) return target;
    if (target.startsWith('#')) return `${pageUrl}${target}`;
    if (target.startsWith('/')) return siteUrl(target);
    const [file = '', hash] = target.split('#');
    const permalink = permalinkOf.get(path.resolve(path.dirname(from), file));
    if (!permalink) throw new Error(`llms-full: ${path.relative(context.siteDir, from)} links to ${target}, which is no page.`);
    return siteUrl(hash === undefined ? permalink : `${permalink}#${hash}`);
  }

  /** One line outside a code fence; inline code spans are left as written. */
  function inline(line: string, data: Map<string, unknown>, from: string, pageUrl: string): string {
    return line
      .split(/(`[^`]*`)/)
      .map((segment, index) => {
        if (index % 2 === 1) return segment;
        const evaluated = segment.replace(EXPRESSION, (expression: string, root: string, members: string) => {
          let value: unknown = data.get(root);
          for (const key of members.slice(1).split('.')) value = isRecord(value) ? value[key] : undefined;
          if (typeof value !== 'string' && typeof value !== 'number') {
            throw new Error(`llms-full: ${expression} in ${path.relative(context.siteDir, from)} reads no value.`);
          }
          return String(value);
        });
        if (/(?<!\\)[{}]/.test(evaluated)) {
          throw new Error(`llms-full: ${path.relative(context.siteDir, from)} has MDX this file cannot read: ${evaluated.trim()}`);
        }
        const linked = evaluated
          .replace(/\\([{}])/g, '$1')
          .replace(RAW_LINK, (_match: string, href: string, text: string) => `[${text}](${href})`);
        if (MARKUP.test(linked)) {
          throw new Error(`llms-full: ${path.relative(context.siteDir, from)} has markup this file cannot read: ${linked.trim()}`);
        }
        return linked.replace(MD_LINK, (_match: string, target: string) => `](${link(target, from, pageUrl)})`);
      })
      .join('');
  }

  async function section(entry: Entry): Promise<string> {
    const from = fileOf(entry.source);
    const pageUrl = siteUrl(entry.permalink);
    const text = await readFile(from, 'utf8');
    const lines = (text.startsWith('---') ? text.slice(text.indexOf('\n---', 3) + 4) : text).split(/\r?\n/);
    const data = new Map<string, unknown>();
    const out: string[] = [];
    let fence: string | null = null;
    let titleDropped = false;

    for (const line of lines) {
      const marker = FENCE.exec(line)?.[1];
      if (fence !== null) {
        out.push(line);
        if (marker && marker[0] === fence[0] && marker.length >= fence.length && line.trim() === marker) fence = null;
        continue;
      }
      if (marker) {
        fence = marker;
        out.push(line);
        continue;
      }
      const jsonImport = JSON_IMPORT.exec(line);
      if (jsonImport) {
        data.set(jsonImport[1], JSON.parse(await readFile(path.join(context.siteDir, jsonImport[2]), 'utf8')));
        continue;
      }
      if (ESM.test(line) || line.trim() === '<!-- truncate -->') continue;
      const component = COMPONENT.exec(line)?.[1];
      if (component) {
        const render = COMPONENTS[component];
        if (!render) throw new Error(`llms-full: ${path.relative(context.siteDir, from)} uses <${component} />, which this file cannot render.`);
        out.push(render());
        continue;
      }
      if (!titleDropped && /^#\s/.test(line)) {
        titleDropped = true;
        continue;
      }
      // A page heading drops a level under the page's own `##`, and loses its `{#anchor-id}`.
      const heading = /^#{1,5}\s/.test(line) ? `#${line.replace(/\s*\{#[\w-]+\}\s*$/, '')}` : null;
      out.push(inline(heading ?? line, data, from, pageUrl));
    }

    const head = [`## ${entry.title}`, '', `Address: ${pageUrl}`, ...(entry.date ? [`Published: ${entry.date}`] : []), '', entry.description];
    return [...head, '', out.join('\n').replace(/\n{3,}/g, '\n\n').trim()].join('\n');
  }

  // llms.txt and llms-full.txt describe the site once, in its source language, at the root: a language build
  // (`/es/`, `/ur/`…) writes no second copy.
  if (context.i18n.currentLocale !== context.i18n.defaultLocale) return { name: 'llms-full' };

  return {
    name: 'llms-full',
    async allContentLoaded({ allContent }) {
      const docsContent = allContent['docusaurus-plugin-content-docs']?.default;
      const version = isRecord(docsContent) && Array.isArray(docsContent.loadedVersions) ? docsContent.loadedVersions[0] : undefined;
      if (!isRecord(version) || !Array.isArray(version.docs) || !isRecord(version.sidebars)) {
        throw new Error('llms-full: the docs plugin returned no loaded version.');
      }
      const docs = version.docs.filter(isPage);
      if (docs.length !== version.docs.length) throw new Error('llms-full: a doc has no title, description, permalink or source.');
      const order = new Map<string, number>();
      Object.values(version.sidebars).flatMap((items) => sidebarOrder(items)).forEach((id, index) => {
        if (!order.has(id)) order.set(id, index);
      });
      const rank = (doc: Record<string, unknown>): number => (typeof doc.id === 'string' ? order.get(doc.id) : undefined) ?? Infinity;

      const blogContent = allContent['docusaurus-plugin-content-blog']?.default;
      const posts: Entry[] = [];
      for (const post of isRecord(blogContent) && Array.isArray(blogContent.blogPosts) ? blogContent.blogPosts : []) {
        const metadata: unknown = isRecord(post) ? post.metadata : undefined;
        if (!isPage(metadata)) throw new Error('llms-full: a release note has no title, description, permalink or source.');
        const date = metadata.date;
        if (!(date instanceof Date) && typeof date !== 'string') throw new Error(`llms-full: ${metadata.permalink} has no date.`);
        if (metadata.unlisted !== true) posts.push(entryOf(metadata, new Date(date).toISOString().slice(0, 10)));
      }
      posts.sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''));

      for (const entry of [...docs, ...posts]) permalinkOf.set(fileOf(entry.source), entry.permalink);
      entries = [
        ...docs
          .filter((doc) => doc.unlisted !== true)
          .toSorted((a, b) => rank(a) - rank(b) || a.permalink.localeCompare(b.permalink))
          .map((doc) => entryOf(doc)),
        ...posts,
      ];
    },
    async postBuild({ outDir }) {
      const index = await readFile(path.join(context.siteDir, 'static', 'llms.txt'), 'utf8');
      const opening = index.slice(0, index.indexOf('\n## ')).trim();
      const sections: string[] = [];
      for (const entry of entries) sections.push(await section(entry));
      const text = `${opening}

This file holds the text of every documentation page, in the sidebar's order, then every release note, newest
first. The index with links is ${site}/llms.txt.

${sections.join('\n\n')}
`;
      await writeFile(path.join(outDir, 'llms-full.txt'), text, 'utf8');
    },
  };
}

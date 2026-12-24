import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { HOME_UPDATED } from '../src/data/home-date.ts';
import { DEFAULT_LOCALE, LOCALES } from '../src/data/locales.ts';
import { OWNER } from '../src/data/owner.ts';

/**
 * The SEO contract over the built site, the last step of `yarn build` (alone: `yarn seo:contract`). It reads the files
 * GitHub Pages will serve, so a page that breaks a rule here is never published. It is a step of its own because
 * Docusaurus runs every plugin's `postBuild` at once, and a redirect page may not be written yet inside one.
 *
 * Every rule was watched failing on a planted defect on 2026-12-20 (docs/search-consoles/fix-log.md).
 */

const ROOT = path.resolve(import.meta.dirname, '..');
const BUILD = path.join(ROOT, 'build');
const SITE = 'https://docs.emporacommerce.com';
const APP = 'https://emporacommerce.com';
const TITLE_MAX = 70;
const HOME_MIN_WORDS = 500;
/** Other pages whose own text must link to a page, beside the menus. */
const MIN_INBOUND = 2;

/** Pages a search engine had found and not indexed (2026-11-27): each must stay linked from other pages' text. */
const MUST_BE_LINKED: readonly string[] = [
  '/changelog/update-screen-and-corrected-policies-2026-11-06/',
  '/modules/configuring-modules/',
  '/modules/reference/affiliates-advanced/',
  '/modules/reference/barcode/',
  '/modules/reference/compare/',
  '/modules/reference/digital-downloads/',
  '/modules/reference/email-automation/',
  '/modules/reference/reporting/',
  '/modules/reference/shipment-tracking/',
  '/modules/reference/upsells/',
  '/modules/reference/whatsapp-advanced/',
  '/modules/reference/wholesale/',
  '/sitemap/',
  '/support/',
  '/troubleshooting/',
];
/** The results of a reader's own search: a task page, the one page that is noindex and in no sitemap. */
const SEARCH_RESULTS = '/search/';
/** Pages that show questions, and how many. */
const QUESTION_PAGES: ReadonlyMap<string, number> = new Map([
  ['/', 5],
  ['/faq/', 11],
  ['/white-label/faq/', 8],
]);
/** Retired addresses and the page each leads to (docusaurus.config.ts REDIRECTS). */
const MOVED: readonly (readonly [from: string, to: string])[] = [
  ['/about-the-author/', '/about-the-team/'],
  ['/changelog/tags/', '/changelog/'],
  ['/changelog/tags/release/', '/changelog/'],
  ['/changelog/tags/documentation/', '/changelog/'],
  ['/changelog/tags/modules/', '/changelog/'],
  ['/changelog/authors/', '/changelog/'],
  ['/changelog/archive/', '/changelog/'],
  ['/changelog/page/2/', '/changelog/'],
];

type Json = Record<string, unknown>;
/** `words` is the page's own markup: no menus, no band, no footer. */
type Page = { route: string; html: string; words: string; graph: Json[] };

const problems: string[] = [];
function fail(where: string, what: string): void {
  problems.push(`${where}: ${what}`);
}

function isRecord(value: unknown): value is Json {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
function recordsIn(value: unknown): Json[] {
  return Array.isArray(value) ? value.filter(isRecord) : isRecord(value) ? [value] : [];
}
/** The objects under `key` in one of the site's own JSON files. */
function listFrom(file: string, key: string): Json[] {
  const data: unknown = JSON.parse(readFileSync(path.join(ROOT, 'src', 'data', file), 'utf8'));
  return recordsIn(isRecord(data) ? data[key] : undefined);
}

const PRODUCTS = listFrom('ecosystem-products.json', 'products').map((row) => ({
  url: String(row.url),
  main: row.main === true,
}));
const PLAN_PRICES = listFrom('plans.json', 'plans')
  .map((plan) => String(Number(plan.priceCents) / 100))
  .join();

const ENTITIES: Record<string, string> = { '#x27': "'", '#39': "'", quot: '"', lt: '<', gt: '>', nbsp: ' ', amp: '&' };
function decode(text: string): string {
  return text.replace(/&(#x27|#39|quot|lt|gt|nbsp|amp);/g, (_, name: string) => ENTITIES[name] ?? '');
}
/** What a reader sees: no scripts, styles or drawings. */
function textOf(html: string): string {
  return decode(html.replace(/<(script|style|noscript|svg)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
}
/** Text with no spaces at all, so a link or bold word inside a sentence does not change the comparison. */
function squeeze(text: string): string {
  return text.replace(/\s+/g, '');
}
/** The minifier drops the quotes an attribute does not need, so both forms are read. */
function attr(tag: string, name: string): string | undefined {
  const match = new RegExp(`\\s${name}=(?:"([^"]*)"|([^\\s">]+))`, 'i').exec(tag);
  const value = match?.[1] ?? match?.[2];
  return value === undefined ? undefined : decode(value);
}
function anchors(html: string): string[] {
  return html.match(/<a\b[^>]*>/gi) ?? [];
}
function isFollowed(tag: string): boolean {
  return !/nofollow|ugc|sponsored/.test(attr(tag, 'rel') ?? '');
}
const PRODUCT_URLS: ReadonlySet<string> = new Set(PRODUCTS.map((product) => product.url));
/** An address of ours is followed; everybody else's carries `nofollow`. */
function isOurs(href: string): boolean {
  if (PRODUCT_URLS.has(href) || OWNER.sameAs.some((own) => own === href)) return true;
  const url = new URL(href);
  if (/(^|\.)(aoneahsan|zaions|trizlink|lifewellapp|nativeupdate|emporacommerce|playrentparty)\.com$/.test(url.hostname)) return true;
  return url.hostname === 'github.com' && /^\/aoneahsan(\/|$)/.test(url.pathname);
}

function graphOf(html: string, where: string): Json[] {
  return [...html.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/g)].flatMap(([, json]) => {
    try {
      const data: unknown = JSON.parse(json);
      return recordsIn(isRecord(data) && '@graph' in data ? data['@graph'] : data);
    } catch {
      fail(where, 'a JSON-LD block does not parse');
      return [];
    }
  });
}

function filesUnder(dir: string, skip: readonly string[] = []): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (skip.includes(entry.name)) return [];
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? filesUnder(full) : [full];
  });
}

function checkHead({ route, html }: Page): void {
  const titles = [...html.matchAll(/<title[^>]*>([^<]*)<\/title>/g)].map((match) => decode(match[1]));
  if (titles.length !== 1) fail(route, `${titles.length} titles`);
  if ((titles[0] ?? '').length > TITLE_MAX) fail(route, `a title of ${titles[0].length} characters: ${titles[0]}`);
  const descriptions = html.match(/<meta[^>]+name="?description"?[\s>][^>]*>/g) ?? [];
  if (descriptions.length !== 1) fail(route, `${descriptions.length} descriptions`);
  const canonicals = html.match(/<link[^>]+rel="?canonical"?[\s>][^>]*>/g) ?? [];
  if (canonicals.length !== 1 || attr(canonicals[0], 'href') !== `${SITE}${route}`) {
    fail(route, 'its canonical is not its own slashed address');
  }
  if (/<meta[^>]+name="?robots"?[^>]+noindex/i.test(html)) fail(route, 'noindex on a public page');
  if (html.includes('SearchAction')) fail(route, 'names a search page that does not exist');
}

/** Who makes it, the product with its plans, and the questions the page shows. */
function checkData({ route, html, graph }: Page): void {
  const node = (id: string): Json | undefined => graph.find((entry) => entry['@id'] === id);
  if (JSON.stringify(node(`${OWNER.url}/#person`)?.sameAs) !== JSON.stringify(OWNER.sameAs)) {
    fail(route, 'the Person does not carry his profiles');
  }
  if (node('https://zaions.com/#organization') === undefined) fail(route, 'no Zaions Organization');
  const prices = recordsIn(node(`${APP}/#app`)?.offers).map((offer) => String(offer.price));
  if (prices.join() !== PLAN_PRICES) fail(route, `its offers (${prices.join()}) are not the plans (${PLAN_PRICES})`);

  const shown = squeeze(textOf(html));
  const questions = graph.filter((entry) => entry['@type'] === 'FAQPage').flatMap((entry) => recordsIn(entry.mainEntity));
  for (const question of questions) {
    const answer = recordsIn(question.acceptedAnswer)[0]?.text;
    if (![question.name, answer].every((text) => typeof text === 'string' && text !== '' && shown.includes(squeeze(text)))) {
      fail(route, `"${String(question.name)}" is in the data and not on the page`);
    }
  }
}

function checkLinks({ route, html }: Page, prefix: string): void {
  const bare = html.replace(/<script\b[\s\S]*?<\/script>/gi, '');
  const footerAt = bare.lastIndexOf('<footer');
  const band = /<section\b[^>]*aria-roledescription="?carousel[\s\S]*?<\/section>/.exec(bare);
  const listed = anchors(band?.[0] ?? '').filter((tag) => PRODUCT_URLS.has(attr(tag, 'href') ?? ''));
  const wanted = PRODUCTS.filter((product) => product.main).map((product) => product.url);
  if (wanted.length !== 19 || listed.map((tag) => attr(tag, 'href')).join() !== wanted.join()) {
    fail(route, 'the band does not list the main products in order');
  }
  if (band !== null && band.index > footerAt) fail(route, 'the band is not before the footer');
  if (!anchors(bare.slice(footerAt)).some((tag) => attr(tag, 'href') === OWNER.emporaProjectUrl)) {
    fail(route, 'its footer does not link the project page');
  }
  for (const tag of anchors(bare)) {
    const href = attr(tag, 'href') ?? '';
    if (/^https?:/.test(href) && isOurs(href) !== isFollowed(tag)) {
      fail(route, `${href} is ${isOurs(href) ? 'ours and not followed' : "somebody else's and followed"}`);
    }
  }
  if (route === `${prefix}/ecosystem/`) {
    const main = /<main\b[\s\S]*<\/main>/.exec(bare)?.[0] ?? '';
    const all = anchors(main).map((tag) => attr(tag, 'href') ?? '').filter((href) => PRODUCT_URLS.has(href));
    if (all.length !== 24 || all.join() !== PRODUCTS.map((product) => product.url).join()) {
      fail(route, 'it does not list the 24 products in order');
    }
  }
}

/** The front page: enough to read, the parts a newcomer needs, and a date that is also the sitemap's. */
function checkHome({ words }: Page, sitemap: string): void {
  const text = textOf(words);
  const count = text.split(' ').length;
  if (count < HOME_MIN_WORDS) fail('/', `${count} words`);
  for (const heading of ['Start here', 'Popular guides']) if (!text.includes(heading)) fail('/', `no "${heading}"`);
  if (!new RegExp(`<time datetime="?${HOME_UPDATED}`, 'i').test(words)) fail('/', 'no visible last-updated date');
  if (!sitemap.includes(`<loc>${SITE}/</loc><lastmod>${HOME_UPDATED}`)) fail('/', 'the sitemap gives another date');
  for (const href of [APP, `${APP}/pricing`, '/apps/']) {
    if (!anchors(words).some((tag) => attr(tag, 'href') === href)) fail('/', `does not link ${href}`);
  }
}

function checkInbound(pages: readonly Page[]): void {
  for (const target of MUST_BE_LINKED) {
    const from = pages.filter(
      (page) => page.route !== target && anchors(page.words).some((tag) => (attr(tag, 'href') ?? '').split('#')[0] === target),
    );
    // The two lists of every page are not a recommendation, so they do not count.
    const count = from.filter((page) => page.route !== '/sitemap/' && page.route !== '/modules/reference/').length;
    if (count < MIN_INBOUND) fail(target, `linked from the text of ${count} other pages`);
  }
}

function pagesOf(locale: string): Page[] {
  const others = locale === DEFAULT_LOCALE ? LOCALES.map((entry) => entry.code) : [];
  const files = filesUnder(path.join(BUILD, locale === DEFAULT_LOCALE ? '' : locale), others);
  return files
    .filter((file) => path.basename(file) === 'index.html')
    .flatMap((file) => {
      const html = readFileSync(file, 'utf8');
      if (/http-equiv="?refresh/i.test(html)) return [];
      const folder = path.relative(BUILD, path.dirname(file)).split(path.sep).join('/');
      const route = folder === '' ? '/' : `/${folder}/`;
      if (route === `${locale === DEFAULT_LOCALE ? '' : `/${locale}`}${SEARCH_RESULTS}`) return [];
      // A doc's or a post's own text is its <article>; every other page's is its <main>.
      const main = /<main\b[\s\S]*<\/main>/.exec(html)?.[0] ?? '';
      const words = /<article\b[\s\S]*<\/article>/.exec(main)?.[0] ?? main;
      return [{ route, html, words, graph: graphOf(html, route) }];
    });
}

function checkLocale(locale: string): number {
  const prefix = locale === DEFAULT_LOCALE ? '' : `/${locale}`;
  const pages = pagesOf(locale);
  for (const page of pages) {
    checkHead(page);
    checkData(page);
    checkLinks(page, prefix);
  }
  for (const kind of [/<title[^>]*>([^<]*)/, /<meta[^>]+name="?description"?[^>]*content="([^"]*)"/]) {
    const seen = new Map<string, string>();
    for (const { route, html } of pages) {
      const line = kind.exec(html)?.[1] ?? '';
      const first = seen.get(line);
      if (first !== undefined) fail(route, `the same title or description as ${first}: ${line}`);
      seen.set(line, route);
    }
  }

  const sitemap = readFileSync(path.join(BUILD, prefix, 'sitemap.xml'), 'utf8');
  const listed = new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1].slice(SITE.length)));
  const served = new Set(pages.map((page) => page.route));
  for (const route of listed) if (!served.has(route)) fail(route, 'is in the sitemap and is not a page');
  for (const route of served) if (!listed.has(route)) fail(route, 'is a page and is not in the sitemap');
  if ((sitemap.match(/<lastmod>/g) ?? []).length !== listed.size) fail(`${prefix}/sitemap.xml`, 'an address has no date');

  for (const [route, count] of QUESTION_PAGES) {
    const graph = pages.find((page) => page.route === `${prefix}${route}`)?.graph ?? [];
    const asked = graph.filter((entry) => entry['@type'] === 'FAQPage').flatMap((entry) => recordsIn(entry.mainEntity));
    if (asked.length !== count) fail(`${prefix}${route}`, `${asked.length} questions in its data, and it shows ${count}`);
  }
  for (const [from, to] of MOVED) {
    const file = path.join(BUILD, prefix, from, 'index.html');
    if (!existsSync(file) || !readFileSync(file, 'utf8').includes(`${prefix}${to}`)) fail(`${prefix}${from}`, `does not lead to ${to}`);
  }
  if (locale === DEFAULT_LOCALE) {
    const home = pages.find((page) => page.route === '/');
    if (home === undefined) fail('/', 'no page');
    else checkHome(home, sitemap);
    checkInbound(pages);
  }
  return pages.length;
}

function run(): void {
  const built = LOCALES.filter(({ code }) => code === DEFAULT_LOCALE || existsSync(path.join(BUILD, code, 'index.html')));
  const total = built.reduce((sum, { code }) => sum + checkLocale(code), 0);
  for (const file of filesUnder(BUILD).filter((name) => /\.(js|html|json|txt|xml)$/.test(name))) {
    if (/\/(?:home|Users)\/[a-z][\w-]*\/|\bbrandKit\b|\bwhatIs\b/.test(readFileSync(file, 'utf8'))) {
      fail(path.relative(BUILD, file), 'carries a path from a private machine');
    }
  }
  if (problems.length > 0) {
    process.stderr.write(`SEO contract: ${problems.length} problem(s)\n${problems.slice(0, 80).join('\n')}\n`);
    process.exitCode = 1;
    return;
  }
  process.stdout.write(`SEO contract: ${total} pages in ${built.length} language(s) pass.\n`);
}

run();

/**
 * Last step of the build: adds every other language's addresses to `/sitemap.xml`, the one file the search engines are
 * given, so a page in any language is found from it. Each language keeps its own file too; `seo-contract.ts` has
 * already checked those one by one. Running it twice changes nothing.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { LOCALES } from '../src/data/locales.ts';

const BUILD = 'build';
const root = path.join(BUILD, 'sitemap.xml');
const entriesOf = (xml: string): string[] => xml.match(/<url>[\s\S]*?<\/url>/g) ?? [];
const addressOf = (entry: string): string => /<loc>([^<]+)<\/loc>/.exec(entry)?.[1] ?? '';

const xml = readFileSync(root, 'utf8');
const listed = new Set(entriesOf(xml).map(addressOf));
const added: string[] = [];
for (const { code } of LOCALES) {
  const file = path.join(BUILD, code, 'sitemap.xml');
  if (existsSync(file)) added.push(...entriesOf(readFileSync(file, 'utf8')).filter((entry) => !listed.has(addressOf(entry))));
}
const total = listed.size + added.length;
if (total > 50_000) throw new Error(`sitemap-merge: ${total} addresses are more than one sitemap may hold.`);
writeFileSync(root, xml.replace('</urlset>', `${added.join('')}</urlset>`), 'utf8');
process.stdout.write(`Sitemap: ${total} addresses, ${added.length} added from the other languages.\n`);

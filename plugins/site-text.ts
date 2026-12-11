import { readFileSync } from 'node:fs';
import path from 'node:path';

/**
 * The few words that live in docusaurus.config.ts rather than in a page or a theme file: the fallback meta description,
 * the JSON-LD descriptions and the feeds' titles. `i18n/en/site.json` is the source. Every other language carries the
 * same keys with the same `{placeholders}` in `i18n/<locale>/site.json`, or the build stops here, naming what is wrong.
 */
const KEYS = [
  'description',
  'websiteDescription',
  'offerDescription',
  'softwareDescription',
  'changelogFeedTitle',
  'changelogFeedDescription',
  'changelogFeedCopyright',
  'postsFeedTitle',
  'postsFeedDescription',
  'postsFeedCopyright',
] as const;

export type SiteText = Record<(typeof KEYS)[number], string>;

/** The `{name}` placeholders a line carries, sorted, so two lines compare as sets. */
function placeholders(text: string): string {
  return [...text.matchAll(/\{(\w+)\}/g)]
    .map((match) => match[1])
    .toSorted()
    .join(',');
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function read(locale: string): Record<string, unknown> {
  const file = path.join(process.cwd(), 'i18n', locale, 'site.json');
  const parsed: unknown = JSON.parse(readFileSync(file, 'utf8'));
  if (!isRecord(parsed)) throw new Error(`site-text: ${file} is not a JSON object.`);
  return parsed;
}

/**
 * The config's words in `locale`, with every `{placeholder}` filled from `values`. Throws on a missing, empty or extra
 * key, a placeholder the English line does not have (or lacks one it has), or a placeholder with no value.
 */
export function siteText(locale: string, values: Readonly<Record<string, string | number>>): SiteText {
  const source = read('en');
  const target = locale === 'en' ? source : read(locale);
  const problems: string[] = [];

  for (const key of Object.keys(source)) {
    if (!(KEYS as readonly string[]).includes(key)) problems.push(`the English file has an unknown key ${key}`);
  }
  for (const key of KEYS) {
    const english = source[key];
    const line = target[key];
    if (typeof english !== 'string' || english.trim() === '') problems.push(`the English file has no ${key}`);
    else if (typeof line !== 'string' || line.trim() === '') problems.push(`${key} is missing`);
    else if (placeholders(line) !== placeholders(english)) {
      problems.push(`${key} carries {${placeholders(line)}} where English carries {${placeholders(english)}}`);
    }
  }
  for (const key of Object.keys(target)) {
    if (!(KEYS as readonly string[]).includes(key)) problems.push(`${key} is not a key the config reads`);
  }
  if (problems.length > 0) throw new Error(`site-text: i18n/${locale}/site.json: ${problems.join('; ')}.`);

  const line = (key: (typeof KEYS)[number]): string =>
    String(target[key]).replace(/\{(\w+)\}/g, (_match, name: string) => {
      const value = values[name];
      if (value === undefined) throw new Error(`site-text: ${key} needs a value for {${name}}.`);
      return String(value);
    });
  return {
    description: line('description'),
    websiteDescription: line('websiteDescription'),
    offerDescription: line('offerDescription'),
    softwareDescription: line('softwareDescription'),
    changelogFeedTitle: line('changelogFeedTitle'),
    changelogFeedDescription: line('changelogFeedDescription'),
    changelogFeedCopyright: line('changelogFeedCopyright'),
    postsFeedTitle: line('postsFeedTitle'),
    postsFeedDescription: line('postsFeedDescription'),
    postsFeedCopyright: line('postsFeedCopyright'),
  };
}

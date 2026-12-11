/**
 * The human sitemap's groups: every public page on this site, in the build's language. One literal `translate()`
 * call per string, so the translation files can find each one; ids follow the page's address.
 */

export type Entry = {
  to: string;
  title: string;
  description: string;
  tags: string[];
};

export type Group = {
  name: string;
  blurb: string;
  entries: Entry[];
};

/** A page's search words: one translated line, split at commas (a language may use its own comma). */
export function tagList(line: string): string[] {
  return line
    .split(/[,،，、]/)
    .map((tag) => tag.trim())
    .filter(Boolean);
}

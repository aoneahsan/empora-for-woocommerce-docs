import type { CreateFeedItemsFn } from '@docusaurus/plugin-content-blog';

/**
 * Feed categories without tag pages.
 *
 * A tag on a post makes Docusaurus build a page per tag and a tags index, and those pages carried the site's default
 * description and listed nothing a reader needed (SA-P32, SA-EMPORA-014). So the changelog and the posts blog carry
 * no tags (`onInlineTags: 'throw'` with no tags.yml fails the build on one), and a post names its feed categories in
 * front matter instead:
 *
 *     categories: [release]
 *
 * Every RSS and Atom item gets them as `<category>`, the same as a tag would have given it, and /feed shows them.
 */

/** A post's `categories` front matter: a list of non-empty strings, or none. */
export function postCategories(frontMatter: Readonly<Record<string, unknown>>): string[] {
  const value = frontMatter.categories;
  if (!Array.isArray(value)) return [];
  return value.filter((category): category is string => typeof category === 'string' && category.trim() !== '');
}

/**
 * The site's address until 2026-12-24. Feed readers know the posts of that time by an id on it, so those ids stay: under a
 * new id every one of them would arrive again as new.
 */
const FIRST_DOCS_ROOT = 'https://empora-docs.aoneahsan.com';
const LAST_DAY_ON_FIRST_ROOT = '2026-12-24';

/** The theme's own feed items, each with its post's categories. */
export const createFeedItems: CreateFeedItemsFn = async ({ blogPosts, defaultCreateFeedItems, ...rest }) => {
  const items = await defaultCreateFeedItems({ blogPosts, ...rest });
  // The theme builds one item per post, in order (Promise.all over blogPosts); anything else breaks the pairing.
  if (items.length !== blogPosts.length) {
    throw new Error(`feed-categories: ${items.length} feed items for ${blogPosts.length} posts.`);
  }
  return items.map((item, index) => ({
    ...item,
    ...(item.date.toISOString().slice(0, 10) <= LAST_DAY_ON_FIRST_ROOT && item.link
      ? { id: item.link.replace(/^https:\/\/[^/]+/, FIRST_DOCS_ROOT) }
      : {}),
    // Atom needs `term`; RSS reads `name`.
    category: postCategories(blogPosts[index].metadata.frontMatter).map((name) => ({ name, term: name })),
  }));
};

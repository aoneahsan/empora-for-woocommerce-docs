/**
 * The head of `build/404.html`.
 *
 * GitHub Pages answers every unknown address with this file and a 404, and also serves it at `/404.html` with a 200.
 * The theme gives it the head of an ordinary page: a canonical and an `og:url` naming `/404.html/`, an address that
 * does not exist, and `en` and `x-default` alternates pointing at it (SA-EMPORA-011). Those three go, and the robots
 * meta says `noindex, follow`. The check after the strip looks for the words, not the exact tags removed, so a theme
 * upgrade that writes them differently fails the build instead of shipping them.
 *
 * Only the head is cleaned and checked: the body's language links (the footer's list) rightly carry `hreflang`.
 */

const STRIPPED: readonly RegExp[] = [
  /<link\b[^>]*\brel="canonical"[^>]*>/g,
  /<meta\b[^>]*\bproperty="og:url"[^>]*>/g,
  /<link\b[^>]*\bhreflang="[^"]*"[^>]*>/g,
];

const MUST_NOT_REMAIN: readonly RegExp[] = [/rel=["']?canonical/i, /og:url/i, /hreflang/i];

const ROBOTS = /(<meta\b[^>]*\bname="robots"[^>]*\bcontent=")[^"]*(")/;

/** The 404 page's HTML with no canonical, no `og:url`, no hreflang alternates in its head, and `noindex, follow`. */
export function notFoundHead(html: string): string {
  const end = html.indexOf('</head>');
  if (end === -1) throw new Error('not-found-head: 404.html has no </head>.');
  const head = html.slice(0, end);
  if (!ROBOTS.test(head)) throw new Error('not-found-head: 404.html has no robots meta to change.');
  const cleaned = STRIPPED.reduce((out, tag) => out.replace(tag, ''), head.replace(ROBOTS, '$1noindex, follow$2'));
  const left = MUST_NOT_REMAIN.filter((word) => word.test(cleaned)).map(String);
  if (left.length > 0) {
    throw new Error(`not-found-head: 404.html still carries ${left.join(', ')} after the strip; the theme's head changed.`);
  }
  return `${cleaned}${html.slice(end)}`;
}

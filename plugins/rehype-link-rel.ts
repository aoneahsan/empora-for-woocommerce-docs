/**
 * The link law on the docs' own pages (SA-P23, SA-EMPORA-013): a link to one of our hosts stays followed; every other
 * absolute link opens in a new tab with `rel="nofollow noopener noreferrer"`. It runs on every Markdown link and on
 * every raw `<a>` in MDX, so no page author has to type `rel`, and none can forget it. The theme's Link spreads these
 * props after its own defaults, so they reach the HTML as written.
 *
 * Ours: aoneahsan.com, zaions.com and each product's own domain, with every subdomain (the product roster), and the
 * owner's GitHub and LinkedIn profiles.
 */

const OWN_DOMAINS: readonly string[] = [
  'aoneahsan.com',
  'zaions.com',
  'trizlink.com',
  'lifewellapp.com',
  'nativeupdate.com',
  'emporacommerce.com',
  'playrentparty.com',
];

const OWN_PROFILES: readonly { host: string; path: string }[] = [
  { host: 'github.com', path: '/aoneahsan' },
  { host: 'linkedin.com', path: '/in/aoneahsan' },
];

const THIRD_PARTY_REL: readonly string[] = ['nofollow', 'noopener', 'noreferrer'];

/** True for an absolute http(s) address on a host that is not ours. Relative, anchor and mailto links are not. */
export function isThirdParty(href: string): boolean {
  let url: URL;
  try {
    url = new URL(href.startsWith('//') ? `https:${href}` : href);
  } catch {
    return false;
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return false;
  const host = url.hostname.toLowerCase().replace(/^www\./, '');
  if (OWN_DOMAINS.some((domain) => host === domain || host.endsWith(`.${domain}`))) return false;
  return !OWN_PROFILES.some(
    (profile) => host === profile.host && (url.pathname === profile.path || url.pathname.startsWith(`${profile.path}/`)),
  );
}

type Tree = {
  type?: unknown;
  tagName?: unknown;
  name?: unknown;
  properties?: unknown;
  attributes?: unknown;
  children?: unknown;
};

type JsxAttribute = { type: 'mdxJsxAttribute'; name: string; value: unknown };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function withThirdPartyRel(rel: readonly string[]): string[] {
  return [...new Set([...rel, ...THIRD_PARTY_REL])];
}

/** A Markdown link, as a hast `a` element. */
function markElement(node: Tree): void {
  const properties = isRecord(node.properties) ? node.properties : {};
  if (typeof properties.href !== 'string' || !isThirdParty(properties.href)) return;
  const rel = Array.isArray(properties.rel)
    ? properties.rel.filter((token): token is string => typeof token === 'string')
    : typeof properties.rel === 'string' ? properties.rel.split(/\s+/).filter(Boolean) : [];
  node.properties = { ...properties, rel: withThirdPartyRel(rel), target: '_blank' };
}

/** A raw `<a>` written in MDX, which reaches rehype as a JSX node with an attribute list. */
function markJsx(node: Tree): void {
  if (!Array.isArray(node.attributes)) return;
  const attributes: unknown[] = node.attributes;
  const attribute = (name: string): JsxAttribute | undefined =>
    attributes.find((item): item is JsxAttribute => isRecord(item) && item.type === 'mdxJsxAttribute' && item.name === name);
  const href = attribute('href')?.value;
  if (typeof href !== 'string' || !isThirdParty(href)) return;

  const relAttribute = attribute('rel');
  const rel = withThirdPartyRel(typeof relAttribute?.value === 'string' ? relAttribute.value.split(/\s+/).filter(Boolean) : []);
  if (relAttribute) relAttribute.value = rel.join(' ');
  else attributes.push({ type: 'mdxJsxAttribute', name: 'rel', value: rel.join(' ') });

  const targetAttribute = attribute('target');
  if (targetAttribute) targetAttribute.value = '_blank';
  else attributes.push({ type: 'mdxJsxAttribute', name: 'target', value: '_blank' });
}

function visit(node: unknown): void {
  if (!isRecord(node)) return;
  const tree: Tree = node;
  if (tree.type === 'element' && tree.tagName === 'a') markElement(tree);
  else if ((tree.type === 'mdxJsxTextElement' || tree.type === 'mdxJsxFlowElement') && tree.name === 'a') markJsx(tree);
  if (Array.isArray(tree.children)) tree.children.forEach(visit);
}

/** The rehype plugin: `rehypePlugins: [rehypeLinkRel]` on every content instance. */
export default function rehypeLinkRel(): (tree: unknown) => void {
  return (tree) => visit(tree);
}

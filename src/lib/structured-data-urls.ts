/**
 * Gives every page address on this site inside a JSON-LD object the trailing slash the page is served at.
 *
 * The theme builds its BlogPosting, Blog and BreadcrumbList URLs from route permalinks, which never carry the
 * slash `trailingSlash: true` gives every page. Left alone, each of those URLs is a 301 to the address the
 * page's canonical names. Files (`/feed.xml`, images), anchors and query strings are left as they are, and so
 * is every address on another host.
 */
export function withPageSlashes(data: unknown, siteUrl: string, trailingSlash: boolean | undefined): unknown {
  if (trailingSlash !== true) return data;

  const fix = (value: unknown): unknown => {
    if (typeof value === 'string') {
      if (value !== siteUrl && !value.startsWith(`${siteUrl}/`)) return value;
      const pagePath = value.slice(siteUrl.length);
      if (pagePath.endsWith('/') || /[#?]/.test(pagePath) || /\.[A-Za-z0-9]+$/.test(pagePath)) return value;
      return `${value}/`;
    }
    if (Array.isArray(value)) return value.map(fix);
    if (typeof value === 'object' && value !== null) {
      return Object.fromEntries(Object.entries(value).map(([key, inner]) => [key, fix(inner)]));
    }
    return value;
  };

  return fix(data);
}

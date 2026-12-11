/**
 * Every place Empora is released — the ONLY place a store or surface URL lives in this docs site
 * (standard aoneahsan-cccs-platform-links). Each surface passed its release proof on `verified`:
 * the dashboard and this site answered 200. The WordPress.org listing is not live yet (2026-11-20), so it is not listed.
 *
 * The words each surface is shown with live in `src/components/Platforms/copy.ts`, in every language; `name` stays here
 * because the navbar and footer (docusaurus.config.ts) list it, and the English copy must match it.
 */
export type PlatformId = 'web' | 'docs';

export interface Platform {
  id: PlatformId;
  /** Store or surface name (a proper name, not copy). */
  name: string;
  href: string;
  primary?: boolean;
  verified: string;
  /** The surface's name in /apps JSON-LD: the same name the product site's /apps gives it. */
  entity: string;
  /** schema.org `applicationCategory`, from Google's list for app structured data. */
  category: 'BusinessApplication' | 'ReferenceApplication';
}

export const PLATFORMS: readonly Platform[] = [
  {id: 'web', name: 'Empora dashboard', href: 'https://empora.aoneahsan.com', primary: true, verified: '2026-11-20', entity: 'Empora dashboard', category: 'BusinessApplication'},
  {id: 'docs', name: 'Documentation', href: 'https://empora-docs.aoneahsan.com', verified: '2026-11-20', entity: 'Empora documentation', category: 'ReferenceApplication'},
];

/** This site is the docs surface. */
export const CURRENT_SURFACE: PlatformId = 'docs';
export const OTHER_PLATFORMS: readonly Platform[] = PLATFORMS.filter((platform) => platform.id !== CURRENT_SURFACE);
export const PRIMARY_PLATFORM: Platform = PLATFORMS.find((platform) => platform.primary) ?? PLATFORMS[0];
export function platformHref(id: PlatformId): string {
  const found = PLATFORMS.find((platform) => platform.id === id);
  if (!found) throw new Error(`Unknown platform: ${id}`);
  return found.href;
}
/** `/apps` changes only when this list does: its sitemap date is the newest proof date. */
export const APPS_LASTMOD: string = PLATFORMS.map((platform) => platform.verified).toSorted().at(-1) ?? '2026-11-20';

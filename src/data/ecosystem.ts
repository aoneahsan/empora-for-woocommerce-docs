import data from './ecosystem-products.json';

/**
 * "More from Zaions" on the docs site: the same 22 products, words and logos as the product site's
 * `/ecosystem`. Names and links come from the Zaions roster; every line is Empora's own write-up of the product,
 * and every claim is one the product's own site still made on the day in `ECOSYSTEM_CHECKED`.
 */

/** One question a write-up answers. */
export type EcosystemSection = { heading: string; body: string };

/** One roster fact a write-up relies on. */
export type EcosystemFact = { id: string; text: string };

/** One product as the band, `/ecosystem` and its own page read it. */
export type EcosystemProduct = {
  id: string;
  name: string;
  url: string;
  docs?: string;
  platforms: string[];
  card: string;
  title: string;
  /** A shorter title for the browser tab, where the heading is too long for one. */
  tabTitle?: string;
  description: string;
  intro: string;
  sections: EcosystemSection[];
  facts: EcosystemFact[];
};

/** This product's roster id: never shown in its own list. */
export const SELF_ID = 'empora';

/** The day the roster was checked against each product's live site, and the day these pages' words were set. */
export const ECOSYSTEM_CHECKED: string = data.checked;
export const ECOSYSTEM_LASTMOD = '2026-12-10';

const PRODUCTS: readonly EcosystemProduct[] = data.products;

/** Every product the docs site shows, in alphabetical order, never Empora itself (the render-time layer). */
export function shownProducts(
  currentId: string = SELF_ID,
  products: readonly EcosystemProduct[] = PRODUCTS
): EcosystemProduct[] {
  return products.filter((product) => product.id !== currentId);
}

/** The docs site's own page for one product. */
export function productPath(id: string): string {
  return `/ecosystem/${id}`;
}

/** The product's logo, served from `static/ecosystem/`. */
export function productLogo(id: string): string {
  return `/ecosystem/${id}.svg`;
}

/** The host a fact was checked against, as the page names it. */
export function hostOf(url: string): string {
  return new URL(url).host.replace(/^www\./, '');
}

/** A date as the pages print it: "10 December 2026". */
export function longDate(iso: string): string {
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${iso}T00:00:00Z`));
}

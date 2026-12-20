/**
 * "More from Zaions" on the docs site. Names, links and order come from the Zaions roster. Each card line is written
 * for the person who sets up or looks after a shop's site, so it is not the product site's line. Every claim is one the
 * product's own site made on the day it was `checked`. The band shows the main products; `/ecosystem` lists them all.
 *
 * The words are not imported here. The `ecosystem-pages` plugin reads the build's language (English from
 * `ecosystem-products.json`, every other language from `i18n/<locale>/ecosystem-products.json`) and hands each page
 * only what it draws, so a page never carries every write-up or another language's copy.
 */

/** One question a write-up answers. */
export type EcosystemSection = { heading: string; body: string };

/** One roster fact a write-up relies on. */
export type EcosystemFact = { id: string; text: string };

/** One product as the band, `/ecosystem` and its own page read it. */
export type EcosystemProduct = {
  id: string;
  name: string;
  /** What its Visit button says where the name alone would mislead: a person's site is visited by its address. */
  visitName?: string;
  /** A main product: the band shows these only. */
  main?: boolean;
  url: string;
  docs?: string;
  /** The day its facts were checked, when later than the rest of the file. */
  checked?: string;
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

/** One product as the band and `/ecosystem` list it: only the fields a card draws. */
export type ProductCard = Pick<EcosystemProduct, 'id' | 'name' | 'visitName' | 'main' | 'url' | 'docs' | 'platforms' | 'card'>;

/** What the `ecosystem-pages` plugin gives every page of one language build (`usePluginData('ecosystem-pages')`). */
export type EcosystemData = {
  /** The day the roster was checked against each product's live site. */
  checked: string;
  /** Every product the site shows, in the roster's order, never Empora itself. */
  cards: ProductCard[];
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isStringList(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item: unknown) => typeof item === 'string');
}

/** The card fields of one product, on a value already known to be an object (`docs` is optional). */
function hasCardFields(value: Record<string, unknown>): boolean {
  return (
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    typeof value.url === 'string' &&
    (value.docs === undefined || typeof value.docs === 'string') &&
    (value.visitName === undefined || typeof value.visitName === 'string') &&
    (value.main === undefined || typeof value.main === 'boolean') &&
    isStringList(value.platforms) &&
    typeof value.card === 'string'
  );
}

/** True for one product's card fields. */
export function isProductCard(value: unknown): value is ProductCard {
  return isRecord(value) && hasCardFields(value);
}

/** True for a complete write-up: the card fields plus every text field the product page draws. */
export function isEcosystemProduct(value: unknown): value is EcosystemProduct {
  return (
    isRecord(value) &&
    hasCardFields(value) &&
    typeof value.title === 'string' &&
    (value.tabTitle === undefined || typeof value.tabTitle === 'string') &&
    (value.checked === undefined || typeof value.checked === 'string') &&
    typeof value.description === 'string' &&
    typeof value.intro === 'string' &&
    Array.isArray(value.sections) &&
    value.sections.every(
      (section: unknown) => isRecord(section) && typeof section.heading === 'string' && typeof section.body === 'string',
    ) &&
    Array.isArray(value.facts) &&
    value.facts.every((fact: unknown) => isRecord(fact) && typeof fact.id === 'string' && typeof fact.text === 'string')
  );
}

/** True for what the `ecosystem-pages` plugin hands every page: the checked date and the cards. */
export function isEcosystemData(value: unknown): value is EcosystemData {
  return isRecord(value) && typeof value.checked === 'string' && Array.isArray(value.cards) && value.cards.every(isProductCard);
}

/** This product's roster id: never shown in its own list. */
export const SELF_ID = 'empora';

/** The day these pages' words were set (their sitemap lastmod). */
export const ECOSYSTEM_LASTMOD = '2026-12-20';

/** The roster id of the owner's own site: a person's website, not an application. */
export const OWNER_SITE_ID = 'aoneahsan-portfolio';

/** Every product the docs site shows, in the roster's order, never Empora itself (the render-time layer). */
export function shownProducts<T extends { id: string }>(products: readonly T[], currentId: string = SELF_ID): T[] {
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


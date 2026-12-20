/**
 * The developer, the company and his search words, as every Zaions site states them. No imports, so the site, its
 * plugins and the SEO contract (plain Node) all read this one file.
 */

/** The developer. */
export const OWNER = {
  name: 'Ahsan Mahmood',
  handle: 'aoneahsan',
  alternateName: ['Ahsan', 'aoneahsan', 'a1ahsan', 'A1 Ahsan', 'AOne Ahsan'],
  url: 'https://aoneahsan.com',
  projectsUrl: 'https://aoneahsan.com/projects',
  /** Empora's own page among his projects; every footer links to it. */
  emporaProjectUrl: 'https://aoneahsan.com/projects/com.aoneahsan.empora',
  jobTitle: 'Founder and developer, Zaions',
  sameAs: [
    'https://aoneahsan.com',
    'https://zaions.com',
    'https://github.com/aoneahsan',
    'https://www.linkedin.com/in/aoneahsan',
    'https://www.npmjs.com/~aoneahsan',
    'https://www.upwork.com/freelancers/aoneahsan',
    'https://orcid.org/0009-0006-2311-8687',
  ],
} as const;

/** The company that makes Empora and the products on `/ecosystem`. */
export const ZAIONS = {
  name: 'Zaions',
  alternateName: ['Zaions products', 'Zaions projects'],
  url: 'https://zaions.com',
  logo: 'https://zaions.com/assets/logos/zaions-mark.png',
  sameAs: ['https://zaions.com', 'https://github.com/aoneahsan'],
} as const;

/** The owner's own search words (owner-profile.json `keywords`), written once in the site's keywords meta. */
export const OWNER_KEYWORDS =
  'ahsan, ahsan mahmood, a1, aone, aoneahsan, a1ahsan, zaions, aoneahsan.com, zaions.com, ahsan projects, zaions projects, zaions products, ahsan products';

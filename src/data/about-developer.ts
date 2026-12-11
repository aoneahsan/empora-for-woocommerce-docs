import plans from './plans.json';
import modules from './modules.json';

/**
 * The facts behind `/about-developer`, the same as the product site's page: who built Empora, where to find
 * him, and the dated steps that brought the product here. Every date is a real event.
 */

/** The developer. */
export const OWNER = {
  name: 'Ahsan Mahmood',
  handle: 'aoneahsan',
  alternateName: ['Ahsan', 'aoneahsan', 'a1ahsan', 'A1 Ahsan', 'AOne Ahsan'],
  url: 'https://aoneahsan.com',
  projectsUrl: 'https://aoneahsan.com/projects',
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

/** Oldest first, as the page reads them; the words are on the page itself. */
export const DEV_TIMELINE = [
  { key: 'firstCommit', date: '2026-01-24' },
  { key: 'licenceService', date: '2026-03-28' },
  { key: 'wordpressOrg', date: '2026-05-06' },
  { key: 'docsSite', date: '2026-06-24' },
  { key: 'live', date: '2026-07-15' },
  { key: 'modules', date: '2026-09-14' },
  { key: 'googleOnly', date: '2026-10-07' },
  { key: 'pages', date: '2026-11-05' },
  { key: 'ztools', date: '2026-11-06' },
  { key: 'whiteLabel', date: '2026-11-13' },
] as const;

/** The outside links under "More from Ahsan and Zaions", after the link to `/ecosystem`. */
export const DEV_LINKS = [
  { id: 'projects', url: OWNER.projectsUrl },
  { id: 'zaions', brand: ZAIONS.name, url: ZAIONS.url },
  { id: 'github', brand: 'GitHub', url: 'https://github.com/aoneahsan' },
  { id: 'linkedin', brand: 'LinkedIn', url: 'https://www.linkedin.com/in/aoneahsan' },
] as const;

const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];

/**
 * The ladder's size and the module total as the "What does not, yet" line says them ("five plans", "all 82
 * modules"), read from the plan catalogue and the module manifest so the sentence follows them.
 */
export const LADDER_WORDS = {
  plans: WORDS[plans.plans.length] ?? String(plans.plans.length),
  modules: String(modules.modules.length),
};

/** The address under each link, as the page prints it: "aoneahsan.com/projects". */
export function shortAddress(url: string): string {
  return url.replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/$/, '');
}

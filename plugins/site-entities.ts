// Who made the product, what it is and what it costs, as structured data for docusaurus.config.ts.
import { OWNER, ZAIONS } from '../src/data/about-developer';
import plansData from '../src/data/plans.json';

/** The owner and Zaions, as every Zaions site states them (owner-profile.json); the same @ids /about-developer uses. */
export const PERSON_ID = `${OWNER.url}/#person`;
export const ZAIONS_ID = `${ZAIONS.url}/#organization`;
export const ENTITY_GRAPH = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Person',
      '@id': PERSON_ID,
      name: OWNER.name,
      alternateName: OWNER.alternateName,
      url: OWNER.url,
      jobTitle: OWNER.jobTitle,
      sameAs: OWNER.sameAs,
      worksFor: { '@id': ZAIONS_ID },
    },
    {
      '@type': 'Organization',
      '@id': ZAIONS_ID,
      name: ZAIONS.name,
      alternateName: ZAIONS.alternateName,
      url: ZAIONS.url,
      logo: ZAIONS.logo,
      founder: { '@id': PERSON_ID },
      sameAs: ZAIONS.sameAs,
    },
  ],
};

/** The product, under the `@id` its own site gives it. */
export const PRODUCT_ID = 'https://emporacommerce.com/#app';
/** One offer for each plan on sale, from the plan catalogue. Every paid plan is a monthly price. */
export const planOffers = (freeText: string) => plansData.plans.map((plan) => {
  const price = String(plan.priceCents / 100);
  return {
    '@type': 'Offer',
    name: plan.name,
    price,
    priceCurrency: plan.currency,
    availability: 'https://schema.org/InStock',
    url: 'https://emporacommerce.com/pricing',
    ...(plan.priceCents === 0
      ? { description: freeText }
      : {
          priceSpecification: { '@type': 'UnitPriceSpecification', price, priceCurrency: plan.currency, unitText: 'MONTH' },
        }),
  };
});

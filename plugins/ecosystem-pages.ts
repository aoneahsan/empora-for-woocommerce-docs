import { readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import type { LoadContext, Plugin } from '@docusaurus/types';
import {
  isEcosystemProduct,
  productPath,
  shownProducts,
  type EcosystemData,
  type EcosystemProduct,
} from '../src/data/ecosystem';

/**
 * One page per product on `/ecosystem` (`/ecosystem/<id>`), each a prerendered route whose data module is
 * that product's write-up. `/ecosystem` and `/about-developer` themselves are ordinary pages in src/pages.
 *
 * Each language build reads its own words: English from `src/data/ecosystem-products.json`, every other language
 * from `i18n/<locale>/ecosystem-products.json` (the product site's approved copy). The
 * band and `/ecosystem` get only the card fields, through this plugin's global data; each product page gets its
 * own write-up as its route module.
 *
 * Route modules go to `addRoute` as `@generated/…` aliases, never absolute paths, so no folder of this
 * machine reaches the client bundle (the same rule as plugins/site-pages.ts, whose postBuild checks it).
 */

type ProductFile = { checked: string; products: EcosystemProduct[] };

function generatedModule(generatedFilesDir: string, file: string): string {
  return `@generated/${relative(generatedFilesDir, file).split(sep).join('/')}`;
}

function readProducts(file: string): ProductFile {
  const parsed: unknown = JSON.parse(readFileSync(file, 'utf8'));
  const products: unknown[] =
    typeof parsed === 'object' && parsed !== null && 'products' in parsed && Array.isArray(parsed.products) ? parsed.products : [];
  const checked = typeof parsed === 'object' && parsed !== null && 'checked' in parsed ? parsed.checked : undefined;
  const complete = products.filter(isEcosystemProduct);
  if (typeof checked !== 'string' || complete.length === 0 || complete.length !== products.length) {
    throw new Error(`ecosystem-pages: ${file} needs a checked date and a list of complete product write-ups.`);
  }
  return { checked, products: complete };
}

/** What may never differ between languages: which products, in which order, under which name and addresses. */
function fixedFields(product: EcosystemProduct): string {
  return JSON.stringify([product.id, product.name, product.visitName ?? null, product.main ?? false, product.url, product.docs ?? null, product.platforms.length]);
}

/**
 * The products in this build's language. A language file must list the English file's products, in its order, with
 * the same names, addresses and platform count, and the same section and fact count for each, or the build stops.
 */
function productsFor(context: LoadContext): ProductFile {
  const english = readProducts(join(context.siteDir, 'src', 'data', 'ecosystem-products.json'));
  const { currentLocale, defaultLocale } = context.i18n;
  if (currentLocale === defaultLocale) return english;

  const file = join(context.siteDir, 'i18n', currentLocale, 'ecosystem-products.json');
  const local = readProducts(file);
  const problems: string[] = [];
  if (local.products.map(fixedFields).join('\n') !== english.products.map(fixedFields).join('\n')) {
    problems.push('its products, names, addresses or platform counts differ from the English file');
  }
  english.products.forEach((source, index) => {
    const product = local.products[index];
    if (product === undefined) return;
    if (product.sections.length !== source.sections.length) problems.push(`${product.id} has a different section count`);
    if (product.facts.map((fact) => fact.id).join() !== source.facts.map((fact) => fact.id).join()) {
      problems.push(`${product.id} has different facts`);
    }
    if ((source.tabTitle === undefined) !== (product.tabTitle === undefined)) {
      problems.push(`${product.id} has a tab title where English has none, or none where English has one`);
    }
  });
  if (problems.length > 0) throw new Error(`ecosystem-pages: ${file}: ${problems.join('; ')}. Regenerate it.`);
  return local;
}

export default function ecosystemPagesPlugin(context: LoadContext): Plugin {
  return {
    name: 'ecosystem-pages',
    async contentLoaded({ actions }) {
      const { checked, products } = productsFor(context);
      const shown = shownProducts(products);
      const data: EcosystemData = {
        checked,
        cards: shown.map(({ id, name, visitName, main, url, docs, platforms, card }) => ({ id, name, visitName, main, url, docs, platforms, card })),
      };
      actions.setGlobalData(data);

      for (const product of shown) {
        const module = await actions.createData(`ecosystem-${product.id}.json`, JSON.stringify(product));
        actions.addRoute({
          // The build's base address carries the language (`/es/`), and productPath() starts with a slash.
          path: `${context.baseUrl}${productPath(product.id).slice(1)}`,
          component: '@site/src/components/Ecosystem/ProductPage.tsx',
          exact: true,
          modules: { product: generatedModule(context.generatedFilesDir, module) },
        });
      }
    },
  };
}

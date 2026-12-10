import { relative, sep } from 'node:path';
import type { LoadContext, Plugin } from '@docusaurus/types';
import { productPath, shownProducts } from '../src/data/ecosystem';

/**
 * One page per product on `/ecosystem` (`/ecosystem/<id>`), each a prerendered route whose data module is
 * that product's write-up. `/ecosystem` and `/about-developer` themselves are ordinary pages in src/pages.
 *
 * Route modules go to `addRoute` as `@generated/…` aliases, never absolute paths, so no folder of this
 * machine reaches the client bundle (the same rule as plugins/site-pages.ts, whose postBuild checks it).
 */
function generatedModule(generatedFilesDir: string, file: string): string {
  return `@generated/${relative(generatedFilesDir, file).split(sep).join('/')}`;
}

export default function ecosystemPagesPlugin(context: LoadContext): Plugin {
  return {
    name: 'ecosystem-pages',
    async contentLoaded({ actions }) {
      for (const product of shownProducts()) {
        const data = await actions.createData(`ecosystem-${product.id}.json`, JSON.stringify(product));
        actions.addRoute({
          path: productPath(product.id),
          component: '@site/src/components/Ecosystem/ProductPage.tsx',
          exact: true,
          modules: { product: generatedModule(context.generatedFilesDir, data) },
        });
      }
    },
  };
}

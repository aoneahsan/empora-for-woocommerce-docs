/**
 * Lets the Hindi build bundle the word splitter its search needs.
 *
 * `lunr-languages/lunr.hi` splits text with `wordcut.js`, a file already bundled by Browserify. Browserify's own
 * two-argument `require` inside it makes webpack stop with "Cannot statically analyse 'require(…, …)'". The file
 * carries everything it needs, so webpack takes it as it is (`noParse`) instead of reading it for imports.
 */
import type { Plugin } from '@docusaurus/types';

export default function hindiSearchSplitterPlugin(): Plugin {
  return {
    name: 'hindi-search-splitter',
    configureWebpack: () => ({ module: { noParse: /[\\/]lunr-languages[\\/]wordcut\.js$/ } }),
  };
}

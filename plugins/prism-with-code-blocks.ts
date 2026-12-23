/**
 * Keeps the code colouring out of the file every page starts with.
 *
 * The classic theme registers `prism-include-languages` as a client module, so Prism and its languages (about 85 KB)
 * were read and run on every page, the home page included, which shows no code. This leaves that client module out;
 * `src/theme/CodeBlock/Content` adds the languages instead, so only pages with a code block load them.
 */
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { Plugin } from '@docusaurus/types';

const CLIENT_MODULE = fileURLToPath(
  new URL('../node_modules/@docusaurus/theme-classic/lib/prism-include-languages.js', import.meta.url),
);

export default function prismWithCodeBlocksPlugin(): Plugin {
  if (!existsSync(CLIENT_MODULE)) {
    throw new Error('prism-with-code-blocks: the classic theme no longer has lib/prism-include-languages.js.');
  }
  return {
    name: 'prism-with-code-blocks',
    configureWebpack: () => ({ resolve: { alias: { [CLIENT_MODULE]: false } } }),
  };
}

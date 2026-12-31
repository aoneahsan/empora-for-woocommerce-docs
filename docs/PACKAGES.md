# Packages — empora-for-woocommerce-docs

**Last Updated:** 2026-12-31. Direct packages match the latest stable registry versions. Node is pinned to
26.14.0 and Yarn to 4.19.0. Internal record: published pages live in `content/`, so `docs/` never ships.

| Package | Range | Kind |
|---|---|---|
| `@docusaurus/core` | ^3.10.2 | dependencies |
| `@docusaurus/plugin-client-redirects` | ^3.10.2 | dependencies |
| `@docusaurus/plugin-content-docs` | ^3.10.2 | dependencies |
| `@docusaurus/preset-classic` | ^3.10.2 | dependencies |
| `@docusaurus/theme-common` | ^3.10.2 | dependencies |
| `@docusaurus/theme-mermaid` | ^3.10.2 | dependencies |
| `@easyops-cn/docusaurus-search-local` | ^0.55.3 | dependencies |
| `@mdx-js/react` | ^3.1.1 | dependencies |
| `clsx` | ^2.1.1 | dependencies |
| `prism-react-renderer` | ^2.4.1 | dependencies |
| `react` | ^19.3.1 | dependencies |
| `react-dom` | ^19.3.1 | dependencies |
| `@docusaurus/module-type-aliases` | ^3.10.2 | devDependencies |
| `@docusaurus/plugin-sitemap` | ^3.10.2 | devDependencies |
| `@docusaurus/types` | ^3.10.2 | devDependencies |
| `@types/react` | ^19.3.4 | devDependencies |
| `@types/react-dom` | ^19.3.0 | devDependencies |
| `oxlint` | 1.99.0 | devDependencies |
| `oxlint-tsgolint` | 7.1.2000 | devDependencies |
| `typescript` | ~7.1.2 | devDependencies |

TypeScript is on `~7.1.2`: this site uses no typescript-eslint or Capacitor CLI, the two tools the fleet TypeScript 7 pin
protects. `yarn typecheck:clean` and type-aware `yarn lint` pass with strict TypeScript settings. The lint gate
denies warnings, unsafe `any`, deprecated APIs, console calls, and suspicious patterns. Compatible transitive
dependencies were refreshed on 2026-12-23 with `yarn up -R '*'`.

`yarn install --immutable` succeeds with `YN0086` warnings from Docusaurus and Algolia transitive peer declarations
(including missing peer propagation inside those packages). The site's direct peer requirements are satisfied;
the warnings have not been suppressed or treated as proof of a runtime failure.

## 2026-12-31: every package at its latest

- Node 26.15.1; indirect packages refreshed inside their ranges.
- `rtlcss` stays at 4.5: 4.6 silently drops the right-to-left layout in Docusaurus 3.10.
- This section replaces older notes below that say otherwise.

## Remaining upstream advisories

`yarn npm audit -R --severity moderate --json` reported 28 advisory entries on 2026-12-02 (3 critical, 21 high,
4 moderate), down from 120 before the compatible transitive refresh. These are build-tool dependencies; the deployed
Docusaurus output is static. The package graph below records the nearest parent and the current release boundary.

| Affected package | Locked version | Parent constraint | Latest registry release | Resolution trigger |
|---|---:|---|---:|---|
| `tinypool` | 1.1.1 | `@docusaurus/core@3.10.2` requires `^1.0.2` | 2.2.0 | Docusaurus adopts 2.x |
| `websocket-driver` | 0.7.5 | `sockjs@0.3.24` requires `^0.7.4` | 0.8.3 | `sockjs` adopts 0.8.x or Docusaurus replaces its dev-server chain |
| `tar` | 7.5.24 | `node-gyp@13.1.0` requires `^7.5.7` | 8.0.5 | `node-gyp` adopts 8.x |
| `serialize-javascript` | 6.0.2 | `copy-webpack-plugin@11.0.0` and `css-minimizer-webpack-plugin@5.0.1` require 6.x | 7.1.4 | Docusaurus adopts newer webpack plugins |
| `uuid` | 8.3.2 | `sockjs@0.3.24` requires 8.x | 14.0.3 | `sockjs` adopts a safe major |
| `whatwg-encoding` | 3.1.1 | `encoding-sniffer@0.2.1` requires 3.x | 3.1.1 | Parent adopts `encoding-sniffer@1.x` |

Recheck on the next Docusaurus, Node toolchain, or parent package release. Do not force transitive major versions
past their parents' declared ranges. The audit is advisory; a clean build does not establish that the advisories
are fixed.

## Workaround — `NODE_OPTIONS=--no-experimental-webstorage` in `build`

- **Why:** on Node 26, Docusaurus 3.10's SSG renderer loads through the `eval` package, which copies every global; reading
  Node's experimental `localStorage` getter prints an `ExperimentalWarning`. The build must print zero warnings. The flag
  removes that global; the docs never use it at build time.
- **Re-check when:** Docusaurus is upgraded, or Node's web storage leaves experimental status.
- **Remove:** drop the prefix from `build`, run `yarn build`, and confirm no `ExperimentalWarning` line.

## Workaround — Hindi search (`lunr-languages` 1.24.0), 2026-12-24

- **Why:** 1.24.0 began running each language's own word splitter. Hindi's (`lunr.hi.tokenizer`) calls a Thai splitter and
  returns plain strings, so building the Hindi index stopped with `token.update is not a function`. Its bundled
  `wordcut.js` also stopped webpack with "Cannot statically analyse 'require(…, …)'".
- **What:** `.yarn/patches/` removes that splitter, so Hindi uses the normal one that splits on spaces, and
  `plugins/hindi-search-splitter.ts` lets webpack take `wordcut.js` unread. 1.24.0 was the newest release that day.
- **Recheck:** each `lunr-languages` or `@easyops-cn/docusaurus-search-local` release. Remove both when
  `DOCS_LOCALES=hi yarn build` passes without them and searching `वॉलेट` on `/hi/search/` finds the wallet page.

# December 2026 dependency currency: Empora docs

## Scope and release order

This repository is the public Docusaurus docs site. Its `package.json` is the sole JavaScript manifest. Update it and `yarn.lock`; keep `docs/` unpublished and leave the product, backend, and Pages deployment to the main session. Direct dependencies already match the latest stable registry releases as of 2026-12-02. TypeScript 7 is usable here because this repository has no TypeScript compiler-API consumer or Capacitor config loader. The package pass strengthens its missing lint gate.

1. Set `.nvmrc` to Node 26.14.0, `package.json` engine to the same floor, and `packageManager` to the current stable Yarn 4 release. Keep `.yarnrc.yml` at `npmMinimalAgeGate: 0` and `nodeLinker: node-modules`.
2. Add stable `oxlint` and `oxlint-tsgolint` as development dependencies. `tsrs` is currently beta, so use the stable Go backend with `--type-aware`. Add strict `lint`, `typecheck:clean`, `gates`, `deps:outdated`, and `deps:update` scripts. Preserve the existing Docusaurus build warning fix until a clean unprefixed build proves it removable.
3. Set `strict: true` in `tsconfig.json` without disabling existing compiler checks. Fix resulting diagnostics in the exact affected files under `src/`, `plugins/`, `docusaurus.config.ts`, or `sidebars.ts`; do not use `any`, casts without proof, warning suppression, or skipped files.
4. Refresh compatible transitive resolutions through Yarn, beginning with audit findings. Do not override a parent's unsupported major range. Record any remaining advisory with its full dependency path, exposure, and recheck condition in `docs/PACKAGES.md`.
5. Run `yarn install --immutable`, `yarn typecheck:clean`, `yarn lint`, `yarn build`, `yarn npm audit -R --severity moderate`, and `npx -y npm-check-updates`. Inspect zero warnings, generated sitemap/HTML and lack of source maps. The main session will serve the committed build, inspect desktop/mobile in the controlled browser, publish `gh-pages`, and verify the live domain and bundle identity.

## Edge cases and security

The site is public. Keep secrets and local skill copies out of Git; do not change `static/CNAME`, hosting, published content, module counts, or pricing as a side effect. The `docs/` folder is internal and not the Docusaurus content root. An audit finding confined to build tooling is recorded, never hidden with a forced incompatible override. No database or schema change is involved.

## Success and rollback

Success is latest stable direct packages, compatible refreshed lockfile, strict typecheck/lint/build with zero warnings, and a parent-verified local/live render. If a release causes a regression, the main session can revert its source commit and redeploy the prior `gh-pages` artifact. Any advisory with no compatible parent release remains linked to an upstream recheck rather than a false completion claim.

# CLAUDE.md — Empora for WooCommerce Docs

**Last Updated:** 2026-12-12

Last updated: 2026-12-12

Public Docusaurus 3 documentation site for **Empora for WooCommerce**. This repo is the SEPARATE, **PUBLIC** docs repo; the product itself lives in a separate private repository, which is never named here.

## What this is

- Docusaurus 3 + React 19 + TypeScript. **`content/` holds the published markdown** (routeBasePath `/`);
  `src/pages/index.tsx` is the home page; `changelog/` holds release posts (the blog plugin, which is what
  generates the RSS feed).
- 🔴 **`docs/` is NOT published.** It holds only the internal fixed-path `docs/MANUAL-TASKS.md`. The
  published content dir is `content/`, so nothing in `docs/` can reach the public site — this repo is
  public and that separation is the safeguard. Never point `docs.path` back at `docs/`.
- `src/data/*.json` is generated from the product repo's module manifest, plan catalog and plugin header; the module
  reference and pricing tables render from it. Never hand-edit those files or type a module or price into
  a page — regenerate instead, or the docs and the software drift.
- Live domain: `empora-docs.aoneahsan.com`. Product: `empora.aoneahsan.com`. The plugin is not published on
  WordPress.org yet — do not link a listing that does not exist.
- 🔴 **Hosting is GitHub Pages, and only GitHub Pages.** A locally verified build is published by hand; there are no Actions (owner, 2026-10-31). `static/CNAME` = `empora-docs.aoneahsan.com` pins the domain. There is no
  Firebase project, no `firebase.json` and no `.firebaserc` — a docs site never gets one. Do not add a second
  host.

## Rules

- 🔴 **FilesHub IS named on the privacy page here, deliberately** (owner decision, 2026-08-30;
  recorded as D-035 in the product repo). The global rule bans naming it in a CLIENT project,
  where it is private tooling the client never agreed to. On this product it is a genuine
  **subprocessor** — uploaded files and transactional email flow through it — and the product's own
  legal pages have always listed `FilesHub (fileshub.zaions.com)` in their subprocessor table.
  Removing it from this site made the two disagree about the same service while keeping nothing
  private. Do not strip it again.
  ⚠️ It is named only as a service in the data flow — never as tooling, never a token, never a
  Management API or vault reference.

- **PUBLIC repo — NO secrets.** Never commit `.env`, keys, tokens, or service accounts. `.gitignore` ignores env files; keep it that way.
- Local installs use **yarn** only (never npm/pnpm). `yarn.lock` is the only lock file.
- **Never run dev/preview servers** as a task side effect; verify with one-shot `yarn build` + `yarn typecheck`.
- Content must be **accurate to the real plugin** — 82 modules, all of which register and can be enabled;
  free core (8 modules) vs premium (74, license-gated); HPOS-compatible; WP 6.6+, WooCommerce 8.0+, PHP 8.1+.
  No fabricated features, stats, or claims. Never state or imply that a module in the manifest cannot be
  enabled.
- SEO floor must stay intact: robots.txt AI-bot allowlist, sitemap.xml, llms.txt, per-page meta/OG, JSON-LD. Keep `lastmod` fresh.
- **Pushing `main` here is pre-authorised** — this is an ordinary public docs site for an own product, so it
  is committed and pushed without asking. Publishing is a separate by-hand step from the verified build. DNS and the Pages custom-domain setting remain owner-only and belong in `docs/MANUAL-TASKS.md`.

<!-- fleet:node-26-13-1 v1 --> Node 26.13.1 LTS (.nvmrc), packages latest — 2026-11-16

## Blog

The changelog is the preset's blog instance (`/changelog`, the release feed). Posts are a second instance, `id: 'posts'`, in
`blog/`: one `.md` each (front matter: `slug`, `title`, `description`, `image`, `date`, `categories` and the team as an
inline author, `name: The Empora team` with `url: https://empora.aoneahsan.com`; `<!-- truncate -->` after the opening
line), each image in `static/img/social/`. Empty, that instance is not loaded; the first post turns on
`/blog`, its RSS and Atom feeds (`/blog/rss.xml`), its search index, its dated sitemap entries (`/blog` and `/feed` by the
newest post), Posts on `/feed`, a Blog group on `/sitemap` and the Blog links. The words live in `src/data/blog.ts` (2026-11-22).

Both instances (2026-12-08): no `tags` (one fails the build; tag pages were boilerplate) and no `authors.yml` (it always
builds an authors page). Front matter `categories` become each feed item's `<category>`, and every changelog post needs
one. The old tag and author URLs redirect to `/changelog`.

## Languages

Ten languages (en, zh-Hans, hi, es, ar, fr, pt-BR, ru, ja, ur), one build each: `/` is English and every other
language lives under its prefix (`/es/`, `/ur/`). The table is `src/data/locales.ts`. A language joins the default
build only at `ready: true`, once every page is written in it: a relative link between a translated page and an
English fallback cannot resolve, so a half-written language cannot build. `DOCS_LOCALES=es,ar yarn build` builds
one on purpose while it is being written.

- Pages: `i18n/<locale>/docusaurus-plugin-content-docs/current/` and `i18n/<locale>/docusaurus-plugin-content-blog/`,
  at the same paths as `content/` and `changelog/`. Headings carry explicit ids (`{#id}`), the same in every language.
- Interface words: `translate()` ids in `i18n/<locale>/code.json` (`yarn write-translations --locale <x>`, with the
  locale in `DOCS_LOCALES`); navbar, footer, sidebar and blog labels in the theme's JSON files beside it.
- Config words (fallback description, JSON-LD, feed titles): `i18n/<locale>/site.json`; a missing key stops the build.
- Generated from the product's web app, never hand-edited: `i18n/<locale>/ecosystem-products.json` and
  `i18n/<locale>/module-titles.json`.
- Every translation is written by hand (no translation service, no machine translation).

The build runs one Docusaurus process per language. Its loop imports `src/data/locales.ts` from a package with no
module type, so it disables Node's `MODULE_TYPELESS_PACKAGE_JSON` warning for itself: declaring `"type": "module"`
breaks the build (webpack then rejects Docusaurus's `require.resolveWeak`, measured 2026-12-12). Recheck when
Docusaurus builds as an ES module package.

## Verify

```bash
yarn install
yarn build       # must exit 0; emits ./build with sitemap.xml, then runs the SEO contract over it
yarn seo:contract # the same checks alone, on the ./build that is there
yarn typecheck   # tsc --noEmit
```

- `plugins/seo-contract.ts` holds the search rules. A new rule goes there, and is watched failing on a planted defect.
- What was fixed for search, and what is still open: `docs/search-consoles/fix-log.md`.
- Changing the front page's words (`src/data/home.ts`, `src/pages/index.tsx`) means changing `src/data/home-date.ts`.
- `faq: true` in a page's front matter turns its `###` questions into FAQPage data.

## Content enrichment

Long-tail SEO batches tracked in `tracking/empora-for-woocommerce-docs-content-tracker.json` (per the global SEO playbook `~/.claude/rules/seo-aeo-ranking.md`).

## Fleet law and the guide pair

Global rules auto-load from `~/.claude/rules/` — never copied here, and never restated on this public
surface. The three sections that used to repeat them (sync rule, sub-agents, model workflow) were removed on
2026-09-17; their verbatim text lives in the private product repo's `docs/PROJECT-RULES.md`. This file and
`AGENTS.md` are one pair, identical apart from the first line; edit both in the same change.

| Context budget | Value |
| --- | --- |
| Last optimized | 2026-12-08 |
| Next routine optimization eligible | 2027-01-07 |
| Guide bytes | 7747 B |
| Covered subtree | this repo's root pair (it has no nested guides) |
| Method | Three fleet-law restatements replaced by one pointer; nothing project-specific removed |
| Fleet record | `../../../docs/tracking/project-context-budget-tracker.json` |

## Stop-work Git gate

<!-- RULE:stop-work-git-gate v2026-10-20 -->

Before stopping, commit every legitimate change and work-progress checkpoint in this repository and each independent nested repository, fetch and merge the designated upstream, push the documented working branch, then verify an empty worktree and `0 0` ahead/behind. Never stash, discard, reset, rebase, or force-push. If synchronization is blocked, report the exact repository, branch, blocker, and next action instead of calling the work complete. The full workflow remains authoritative in `~/.claude/rules/git-workflow.md`.

## Owner-typed exceptions

| Date | His words (verbatim) | Thing | Exception |
| --- | --- | --- | --- |
| 2026-12-21 | "DEPLOY EACH AS YOU FINISH IT AS BEST AS POSSIBLE, I APPROVE" | The long home pages (site and docs home, 3,000+ words) written in the SEO + AEO programme on 21 December 2026 (projects-finalization-record#4, `seo-aeo-fix/home-content-brief.md`) | GATE 4 (owner sign-off before publishing new reader-facing words) is waived for these home pages: each deploys as it is finished. Approved words elsewhere stay as they are. |

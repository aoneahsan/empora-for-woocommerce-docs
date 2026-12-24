# Search fix log

What was wrong in search, what changed, and how each change is checked. Newest first.

The checks run on the built files: `yarn build` ends with `yarn seo:contract` (`plugins/seo-contract.ts`). Each rule was
watched failing on a planted defect on 2026-12-20, 30 plants in all.

## empora-for-woocommerce-docs#2: pages not indexed, audit of 2026-11-27 · 2026-12-20

Status: live-verified 2026-12-20. Commit `13ed92d`, gh-pages `2cd117f1`. Five live pages are byte-identical to the build.
Typecheck, lint and the 179-page contract passed. Rendered at 1440 and 390, light and dark, with no errors. IndexNow
accepted 179 URLs (200).

| Box | What was wrong | Root fix | Contract check | Live proof |
|---|---|---|---|---|
| 1: feeds crawled and not indexed | Expected. A feed is for readers and crawlers to follow, not a result | None | None needed | None needed |
| 2: fifteen pages found and not indexed | Most were linked only from the menu and the two lists of every page | Links in the text of related pages, each saying why to go there. For example `content/modules/reference/quotes.md`, `content/modules/premium.md`, `content/intro.md` | Each of the fifteen is linked from the text of two or more other pages | the fifteen answer 200, indexable and in the sitemap; the shortest has 1,081 words |
| 2: a true date on each page | The front page had no date of its own | `src/data/home-date.ts` is the date it prints and the date in the sitemap: `plugins/sitemap-lastmod.ts` | The two dates match, and every address has one | `/` is byte-identical to the build and shows 20 December 2026 |
| 3: questions with no FAQPage data | `/faq/` and `/white-label/faq/` showed questions and said nothing about them in data | `plugins/rehype-faq-data.ts` builds the data from the questions on the page, so the two cannot differ | Each question and answer in the data is on the page, word for word, and the count is right | FAQPage in the HTML of `/`, `/faq/` and `/white-label/faq/` |

Also fixed while the pages were open:

- The front page was a menu. It now has an introduction, five steps, ten guides, five questions and its date:
  `src/pages/index.tsx`, `src/data/home.ts`.
- Every page states the product with its five plan prices: `docusaurus.config.ts`.
- "More from Zaions" shows the 19 main products in order, and `/ecosystem/` all 24: `src/data/ecosystem.ts`.
- Every footer links Empora's page on the developer's site: `docusaurus.config.ts`.
- Footer links were brand violet and indigo on slate, 3:1 and 1.9:1. They are pale violet now, 6.4:1:
  `src/css/custom.css`.
- Five release notes and one comparison page had titles too long for a result.
- `content/modules/reference/email-automation.md` said the module came with Professional. Its lowest plan is Business.

### Pending

| Box | Why not done | Who | Next action |
|---|---|---|---|
| 2: whether the fifteen pages get indexed | Only a search engine can answer it | The site's owner | Inspect them in Search Console after the deploy |
| Comparison pages | Prices were last checked on 8 December 2026 and are used as they stand | The site's owner | Refresh prices and features, then the dates |
| The front page in nine languages | Only English is published. The new words are not translated yet | The translators | Translate them with the language release |

### Retest

```
curl -s https://empora-docs.aoneahsan.com/ | grep -oi '<time datetime="\?2026-12-20'
curl -s https://empora-docs.aoneahsan.com/faq/ | grep -c FAQPage
curl -s https://empora-docs.aoneahsan.com/white-label/faq/ | grep -c FAQPage
curl -s https://empora-docs.aoneahsan.com/modules/reference/quotes/ | grep -o '/modules/reference/wholesale/' | head -1
curl -s https://empora-docs.aoneahsan.com/sitemap.xml | grep -o '<loc>https://empora-docs.aoneahsan.com/</loc><lastmod>[^<]*'
```

### 2026-12-21 · seo-submit · docs

- IndexNow: 177 addresses, 200
- Google sitemap: sc-domain:aoneahsan.com, 204
- Bing API: not sent, no key (IndexNow covers Bing)
- Yandex API: not sent, no token (IndexNow covers Yandex)

### 2026-12-21 · seo-submit · docs

- IndexNow: 177 addresses, 200
- Google sitemap: sc-domain:aoneahsan.com, 204
- Bing API: not sent, no key (IndexNow covers Bing)
- Yandex API: not sent, no token (IndexNow covers Yandex)

### 2026-12-23 · seo-submit · docs

- IndexNow: 177 new or changed addresses in groups of 100, 200
- Google sitemap: not sent, no service account
- Bing API: not sent, no key (IndexNow covers Bing)
- Yandex API: not sent, no token (IndexNow covers Yandex)

### 2026-12-23 · seo-submit · docs

- IndexNow: 177 new or changed addresses in groups of 100, 200
- Google sitemap: not sent, no service account
- Bing API: not sent, no key (IndexNow covers Bing)
- Yandex API: not sent, no token (IndexNow covers Yandex)

### 2026-12-24 · seo-submit · docs

- IndexNow: 1478 new or changed addresses in groups of 100, 200
- Google sitemap: not sent, no service account
- Bing API: not sent, no key (IndexNow covers Bing)
- Yandex API: not sent, no token (IndexNow covers Yandex)

### 2026-12-24 · seo-submit · docs

- IndexNow: 177 new or changed addresses in groups of 100, 200
- Google sitemap: not sent, no service account
- Bing API: not sent, no key (IndexNow covers Bing)
- Yandex API: not sent, no token (IndexNow covers Yandex)

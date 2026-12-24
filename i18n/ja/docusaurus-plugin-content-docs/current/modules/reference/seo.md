---
id: seo
title: "SEO とスキーママークアップ"
description: "ページごとのメタタイトルと説明、商品の構造化データ、Open Graph タグ、XML サイトマップ、404 の記録付きリダイレクト。無料コアの機能です。"
keywords:
  - woocommerce seo
  - product schema
  - open graph
  - xml sitemap
format: md
---
## 目的 {#goal}

別の SEO プラグインを使わずに、WooCommerce のストアに SEO の基本を備えます。オブジェクトごとのメタタイトルとメタディスクリプション、商品の構造化データ、Open Graph タグ、XML サイトマップ、404 の記録付きのリダイレクト、そして何が足りないかを示すページごとのスコアを用意しています。

## 区分と利用権 {#tier-and-entitlement}

| 項目 | 値 |
| --- | --- |
| 区分 | **無料コア** |
| 利用権キー | `seo` |
| 管理画面のタブ | `seo` |
| モジュールキー | `seo` |
| 設定の接頭辞 | `aiowc_seo_` |

このグループの中で、無料プランに含まれる5つのモジュールの1つです。フックが登録されるのは、無料であっても `aiowc_module_enabled_seo` が true の場合だけです。

## コードの動作 {#what-the-code-does}

### メタタグとタイトル {#meta-tags-and-titles}

`Frontend/MetaTagHandler.php` は、優先度1の `wp_head` でメタタグを出力し、優先度20の `pre_get_document_title` と `document_title_parts` の両方を通じて、ドキュメントのタイトルを上書きします。メタ情報はオブジェクトの種類と ID を組み合わせて保存されるので、商品、投稿、固定ページ、タームのそれぞれに個別の内容を設定できます。

### 構造化データ {#structured-data}

`Frontend/SchemaHandler.php` は、優先度5の `wp_head` で JSON-LD を出力します。出力するのは、`Product`（`Offer`、`Brand`、`AggregateRating` を内包）、`Organization`、`WebSite`、`BreadcrumbList` です。

ページに競合する2つのグラフが含まれないように、**WooCommerce 自体の同等の出力は無効になります**。

```php
add_filter('woocommerce_structured_data_product', '__return_empty_array');
add_filter('woocommerce_structured_data_breadcrumblist', '__return_empty_array');
```

商品のスキーマを出力するほかの SEO プラグインとこのモジュールを併用する場合は、有効にする前に知っておくべき点です。

### サイトマップ {#sitemap}

`init` で追加される2つのリライトルールがあり、`template_redirect` で配信されます。

| URL | 配信する内容 |
| --- | --- |
| `/aiowc-sitemap.xml` | サイトマップのインデックス |
| `/aiowc-sitemap-{type}-{page}.xml` | オブジェクトの種類ごとに、ページ分割されたサイトマップ |

どの投稿タイプを含めるかは、`sitemap_post_types` の設定で決まります。キャッシュされたサイトマップは、いずれも優先度20の `save_post`、`delete_post`、`edited_term`、`delete_term` で無効になります。

ファイル名にご注意ください。これは `aiowc-sitemap.xml` にあるプラグイン独自のサイトマップで、WordPress 本体の `wp-sitemap.xml` ではありません。

### リダイレクトと 404 {#redirects-and-404s}

`Frontend/RedirectHandler.php` は、優先度1の `template_redirect` でリダイレクトを処理し、優先度99で 404 を記録します。`post_updated` を監視しているので、パーマリンクの変更からリダイレクトを作成できます。また、`allowed_redirect_hosts` フィルターを追加し、設定されている場合はサイト外への移動も許可します。リダイレクトの行にはそれぞれ `redirect_type` があるので、ステータスコードは全体共通ではなく、リダイレクトごとに決まります。

### スコア {#score}

`Service/ScoreService.php` は、オブジェクトを100点満点で評価し、文字の評価を返します。確認するのは、メタタイトルの長さ（30～60文字）、メタディスクリプションの長さ（120～160文字）、フォーカスキーワードの有無、キーワードがタイトル、説明、本文に含まれるか、本文の長さ、SNS で共有するためのアイキャッチ画像、Open Graph タグ、内部リンクの有無です。

## 設定 {#settings}

`ModuleSettings` を通じて、`aiowc_seo_` の接頭辞で読み取られます。既定値は `SeoModule::defaults()` から取得します。このうち2つは JSON として保存されます。

| 設定 | 既定値 | 意味 |
| --- | --- | --- |
| `enable_schema` | `true` | JSON-LD の構造化データを出力します |
| `enable_og` | `true` | Open Graph タグを出力します |
| `enable_sitemap` | `true` | XML サイトマップを配信します |
| `enable_redirects` | `true` | リダイレクトを処理し、404 を記録します |
| `default_og_image` | 空 | オブジェクトに画像がない場合に使う画像 |
| `schema_organization` | JSON：サイト名、ホームの URL、空のロゴ | グラフの `Organization` ノード |
| `sitemap_post_types` | JSON：`["product","post","page"]` | サイトマップの対象にする種類 |
| `auto_redirect_404` | `false` | 記録した 404 を自動的にリダイレクトにするかどうか |
| `replace_woo_schema` | `true` | WooCommerce 自体の商品とパンくずリストの構造化データを取り除き、このモジュールのスキーマだけにします |

## 管理画面 {#admin-screen}

管理画面のタブは `seo` です。オブジェクトごとのメタ情報とスコアの一覧表示、リダイレクトの管理、商品のスキーマのプレビュー、サイトマップの再生成を行え、設定フォームも備えています。

## データベーススキーマ {#database-schema}

`Schema/DatabaseSchema.php` がスキーマバージョン `1.0.0` で作成します。

| テーブル | 保存する内容 |
| --- | --- |
| `{prefix}aiowc_seo_meta` | オブジェクトごとのメタタイトル、説明、フォーカスキーワード、スコア |
| `{prefix}aiowc_seo_redirects` | 元の URL、移動先の URL、リダイレクトの種類 |

## REST エンドポイント {#rest-endpoints}

名前空間は `aiowc/v1` です。応答はすべて共通の形式で、どのルートにも管理の権限が必要です。

### メタ情報とスコア {#meta-and-score}

| メソッド | パス | 用途 | 必須の引数 |
| --- | --- | --- | --- |
| GET | `/seo/meta` | メタ情報の行の一覧を取得します。`object_type` で絞り込め、ページ分割されます | — |
| GET | `/seo/meta/{object_type}/{object_id}` | 1つのオブジェクトのメタ情報を取得します | — |
| POST | `/seo/meta/{object_type}/{object_id}` | 1つのオブジェクトのメタ情報を保存します | — |
| DELETE | `/seo/meta/{object_type}/{object_id}` | 1つのオブジェクトのメタ情報を削除します | — |
| GET | `/seo/score/{object_type}/{object_id}` | 1つのオブジェクトのスコアと、確認項目ごとの詳細 | — |
| GET | `/seo/overview` | 管理画面の概要に表示する集計値 | — |

### リダイレクト {#redirects}

| メソッド | パス | 用途 | 必須の引数 |
| --- | --- | --- | --- |
| GET | `/seo/redirects` | リダイレクトの一覧を取得します。ページ分割されます | — |
| POST | `/seo/redirects` | リダイレクトを作成します。`redirect_type` は任意です | `source_url`、`target_url` |
| PUT / PATCH / POST | `/seo/redirects/{id}` | リダイレクトを更新します | — |
| DELETE | `/seo/redirects/{id}` | リダイレクトを削除します | — |

### スキーマ、サイトマップ、設定 {#schema-sitemap-and-settings}

| メソッド | パス | 用途 | 必須の引数 |
| --- | --- | --- | --- |
| GET | `/seo/schema/preview/{product_id}` | 商品について出力される JSON-LD | — |
| POST | `/seo/sitemap/regenerate` | サイトマップをすぐに作り直します | — |
| GET | `/seo/settings` | 設定を取得します | — |
| PUT / PATCH / POST | `/seo/settings` | 設定を更新します | — |

## WordPress・WooCommerce との連携 {#wordpress-and-woocommerce-integration}

| フック | 優先度 | 効果 |
| --- | --- | --- |
| `wp_head` | 1 | メタタグと Open Graph |
| `wp_head` | 5 | JSON-LD の構造化データ |
| `pre_get_document_title` | 20 | ドキュメントのタイトルを置き換えます |
| `document_title_parts` | 20 | タイトルの各部分を調整します |
| `woocommerce_structured_data_product` | — | 空にして、WooCommerce が商品のスキーマを重ねて出力しないようにします |
| `woocommerce_structured_data_breadcrumblist` | — | 同様に、パンくずリストについても空にします |
| `template_redirect` | 1 | 一致するリダイレクトを適用します |
| `template_redirect` | 99 | 404 を記録します |
| `post_updated` | 10 | パーマリンクの変更を検出します |
| `init` | — | 2つのサイトマップのリライトルールを追加します |
| `query_vars` | — | `aiowc_sitemap` と `aiowc_sitemap_page` を登録します |
| `save_post` / `delete_post` / `edited_term` / `delete_term` | 20 | キャッシュされたサイトマップを無効にします |

ショートコードもブロックも登録されません。

## バックグラウンドジョブ {#background-jobs}

どちらも Action Scheduler の `aiowc-seo` グループで動きます。

| フック | スケジュール | 用途 |
| --- | --- | --- |
| `aiowc_seo_sitemap_regenerate` | 毎日、午前0時から | サイトマップを作り直します |
| `aiowc_seo_score_recalculate` | 毎週、日曜日の午前0時から | すべてのオブジェクトのスコアを計算し直します |

## 利用権による制限 {#entitlement-limits}

`seo` は無料プランの利用権なので、プレミアムライセンスがなくても使えます。メタ情報の行、リダイレクト、サイトマップの項目の数に上限はありません。サイトマップの大きさには、ページ分割で対応します。

## 関連ドキュメント {#related-documentation}

- [モジュールのアーキテクチャ](/reference/architecture)

---
id: product-filters
title: "商品フィルター：無料の絞り込みパネル"
sidebar_label: "商品フィルター"
description: "無料コアの絞り込みパネルです。価格、カテゴリー、属性、タグ、評価、在庫で絞り込め、選択肢ごとの件数も表示します。状態は URL に残り、結果のページはインデックスされません。"
keywords:
  - woocommerce product filters
  - ajax filters
  - filter by attribute
  - faceted search
format: md
---
## 概要 {#overview}

商品フィルターを使うと、お客様は価格、カテゴリー、属性、タグ、評価、在庫でショップの商品を絞り込めます。無料コアに含まれる8つのモジュールの1つです。

単純な絞り込みウィジェットとの違いは2つあります。1つは、選択肢ごとの **結果の件数** が計算され、キャッシュされることです。お客様は、クリックする前に、それぞれの選択でいくつの商品が残るかを確認できます。もう1つは、絞り込みの状態が、設定可能なパラメーターの接頭辞を付けて **URL** に保持されることです。絞り込んだ表示を共有したり、ブックマークしたり、後で開き直したりできます。

検索エンジンについても、明確な方針を取っています。絞り込み結果のページは **既定ではインデックスされません**。ほぼ同じ内容の大量の URL が、正規のカテゴリーページと競合するのを避けるための、適切な既定値です。

無料コアの絞り込みエンジンで、すべてのプランで利用できます。

プレミアムの [高度な商品フィルター](/modules/reference/filters-advanced) モジュールは、別の用途のツールです。名前を付けた絞り込みセットを好きな場所に配置でき、お客様が何で絞り込んだかを分析できます。

## 利用条件 {#availability}

| 項目 | 値 |
| --- | --- |
| モジュールキー | `product_filters` |
| 区分 | **無料**（無料コアの一部） |
| 利用権キー | `product_filters` |
| 管理画面のタブ | `product-filters` |
| 有効化のオプション | `aiowc_module_enabled_product_filters`（オンにするまではオフ） |
| REST 名前空間 | `aiowc/v1` |

モジュールを有効にすると、後述の2つのテーブルが作成され、キャッシュを事前に作成するジョブがスケジュールされます。

`registerHooks()` 自体はライセンスを確認しません。無料プランのモジュールなので、利用権はすべてのプランで付与されます。

## 設定 {#settings}

1つにまとめたオプション行 `aiowc_pf_settings` に保存されます。

| 保存キー | 既定値 | 意味 |
| --- | --- | --- |
| `enable_on_shop` | `true` | メインのショップページに絞り込みを表示するかどうか。 |
| `enable_on_archives` | `true` | カテゴリーとタグのアーカイブに表示するかどうか。 |
| `enable_ajax` | `true` | ページを読み込み直さずに、絞り込みの結果を商品グリッドに反映するかどうか。 |
| `seo_index_filtered` | `false` | 絞り込み結果のページのインデックスを許可するかどうか。**既定ではオフです。** |
| `cache_ttl` | `3600` | 計算した件数をキャッシュする時間（秒）。 |
| `url_param_prefix` | `pf_` | URL の絞り込みパラメーターすべてに付く接頭辞。 |
| `debounce_delay` | `300` | 変更を適用するまでの待ち時間（ミリ秒）。スライダーを動かすたびにリクエストが送られるのを防ぎます。 |
| `show_result_count` | `true` | 選択肢の横に件数を表示するかどうか。 |
| `show_active_filters` | `true` | 適用中の絞り込みを結果の上に一覧表示するかどうか。 |
| `scroll_to_results` | `true` | 絞り込みの後に、商品グリッドまでスクロールするかどうか。 |

## 絞り込みセット {#filter-presets}

絞り込みセット（プリセット）は、保存した絞り込みの構成です。

| 項目 | 意味 |
| --- | --- |
| `name`、`slug`、`description` | セットの名前と説明。 |
| `context_type`、`context_value` | 適用する場所。既定値は `global` で、特定のコンテキストも指定できます。 |
| `filters_config` | 用意する絞り込み。JSON 形式です。 |
| `display_config` | 絞り込みの見せ方。JSON 形式です。 |
| `status` | 既定値は `draft`。**新しいセットは、公開するまで表示されません。** |
| `priority` | 複数のセットが当てはまるときに、どれを優先するか。 |

## キャッシュと無効化 {#caching-and-invalidation}

件数の計算は負荷が高いため、コンテキストのハッシュと有効期限を付けてキャッシュされ、バックグラウンドジョブが事前に作成します。

キャッシュは時間だけでなく、**イベントによっても無効になります**。モジュールは `woocommerce_new_product`、`woocommerce_update_product`、`woocommerce_delete_product` に加えて、`created_term`、`edited_term`、`delete_term` にフックします。そのため、商品を追加したりカテゴリー名を変えたりすると、有効期限まで古い件数が残るのではなく、該当するキャッシュが破棄されます。

## SEO への対応 {#seo-handling}

`seo_index_filtered` がオフ（既定）の場合、モジュールは絞り込み結果のページがインデックスされないように指定し、正規 URL は絞り込み前のページを指したままにします。Yoast がある場合は、`wpseo_canonical`、`wpseo_opengraph_url`、`wpseo_robots` を通じて連携するので、絞り込み後の URL の扱いが両者で食い違うことはありません。

## 管理画面 {#admin-screen}

**商品フィルター** タブでは、絞り込みセットの管理（作成、編集、複製、削除）、概要の表示、絞り込みに使える商品属性の一覧表示、キャッシュの統計の確認と消去、10個の設定の編集を行えます。

さらに、絞り込みの組み合わせが生成するクエリを返す、**クエリの説明** エンドポイントもあります。これは本格的な診断機能で、絞り込みがなぜその結果を返したのかを、推測に頼らずに確認できます。

## REST API エンドポイント {#rest-api-endpoints}

すべてのルートは `aiowc/v1` にあり、`{ success, data, message }` 形式で応答します。

| メソッド | パス | 用途 | 権限 | 必須の引数 |
| --- | --- | --- | --- | --- |
| GET | `/product-filters/filter` | 絞り込みの組み合わせに一致する商品。 | 公開、レート制限あり | – |
| GET | `/product-filters/counts` | 絞り込みセットの選択肢ごとの件数。 | 公開、レート制限あり | `preset_id` |
| GET | `/product-filters/price-range` | 現在のコンテキストでの価格の範囲。 | 公開、レート制限あり | – |
| GET / POST | `/product-filters/presets` | 絞り込みセットの一覧を取得し、作成します。 | `manage_woocommerce` | 作成時は `name` |
| GET / PATCH / PUT / POST / DELETE | `/product-filters/presets/{id}` | 1つの絞り込みセットを管理します。 | `manage_woocommerce` | `id` |
| POST | `/product-filters/presets/{id}/duplicate` | 絞り込みセットを複製します。 | `manage_woocommerce` | `id` |
| GET | `/product-filters/attributes` | 絞り込みに使える属性。 | `manage_woocommerce` | – |
| GET | `/product-filters/overview` | 設定の概要。 | `manage_woocommerce` | – |
| GET | `/product-filters/cache/stats` | キャッシュのサイズとヒットの情報。 | `manage_woocommerce` | – |
| POST | `/product-filters/cache/clear` | キャッシュを空にします。 | `manage_woocommerce` | – |
| GET | `/product-filters/debug/explain` | 絞り込みの組み合わせが生成するクエリ。 | `manage_woocommerce` | – |
| GET / PATCH / PUT / POST | `/product-filters/settings` | 設定を読み書きします。 | `manage_woocommerce` | – |

## WooCommerce との連携 {#woocommerce-integration}

| フック | モジュールの動作 |
| --- | --- |
| `pre_get_posts` | 商品のクエリに絞り込みを適用します。 |
| `posts_request` | クエリの説明の診断で、組み立てられたクエリを取得するために使います。 |
| `woocommerce_before_shop_loop` / `_after_shop_loop` | 絞り込みパネルと、適用中のフィルターの一覧を表示します。 |
| `woocommerce_new_product`、`_update_product`、`_delete_product` | 該当するキャッシュを無効にします。 |
| `created_term`、`edited_term`、`delete_term` | タクソノミーが変わったときに、キャッシュを無効にします。 |
| `wp_head`、`wpseo_canonical`、`wpseo_opengraph_url`、`wpseo_robots` | 絞り込み結果のページがインデックスされないようにします。 |
| `wp_enqueue_scripts` | 絞り込みのアセットを読み込みます。 |

**ショートコード** `[aiowc_product_filters]` は絞り込みパネルを、`[aiowc_filtered_products]` は結果のグリッドを、`[aiowc_active_filters]` は適用中の絞り込みの一覧を表示します。独自のレイアウトで、3つの部分を別々に配置できます。

## データベーススキーマ {#database-schema}

| テーブル | 保存する内容 |
| --- | --- |
| `{prefix}aiowc_filter_presets` | 絞り込みセット：名前、スラッグ、説明、コンテキスト、JSON 形式の絞り込みと表示の構成、状態、優先度、作成者。 |
| `{prefix}aiowc_filter_cache` | キャッシュされた件数と結果：キャッシュのキーと種類、値、コンテキストのハッシュ、有効期限。 |

## バックグラウンドジョブ {#background-jobs}

| フック | 処理内容 |
| --- | --- |
| `aiowc_product_filters_cache_warmup` | 最初のお客様を待たせないように、件数をあらかじめ計算します。 |

このジョブは Action Scheduler で動きます。

## 開発者向けのアクションフック {#action-hooks-for-integrators}

| フック | 実行されるタイミング |
| --- | --- |
| `aiowc_track_event` | モジュールが有効または無効になったとき。 |
| `aiowc_capture_error` | 絞り込み中にエラーが検出されたとき。 |

独自の種類の絞り込みを追加するためのフィルターは用意されていません。

## 利用権による制限 {#entitlement-limits}

`product_filters` は無料プランを含むすべてのプランで付与され、絞り込みセットやキャッシュの行の数に上限はありません。

## 既知の制限 {#known-gaps}

- **新しい絞り込みセットは下書きとして作成され**、公開するまで表示されません。作成したばかりのセットがショップに表示されないとき、見落としやすい点です。
- **3つのモジュールが `pre_get_posts` にフックして、商品のクエリを変更します**。このモジュール、[高度な商品フィルター](/modules/reference/filters-advanced)、[スマート商品検索](/modules/reference/smart-search) です。複数を有効にすると、複数のモジュールが同じクエリを書き換え、結果はフックの順序に左右されます。絞り込みのモジュールと検索のモジュールを、それぞれ1つずつ選んでください。
- 絞り込みの種類を追加するフィルターはないため、価格、カテゴリー、属性、タグ、評価、在庫以外で絞り込むには、モジュールに手を加える必要があります。
- クエリの説明の診断は REST でのみ利用でき、表示する画面はありません。

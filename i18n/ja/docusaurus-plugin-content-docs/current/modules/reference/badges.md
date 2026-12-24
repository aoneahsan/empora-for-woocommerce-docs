---
id: badges
title: "商品バッジとラベル"
description: "WooCommerce の商品画像の上に、セール、新着、在庫切れなどのラベルを表示します。手動で付けるほか、バックグラウンドジョブがカタログと定期的に照合するルールでも付けられます。"
keywords:
  - woocommerce product badges
  - sale labels
  - product ribbons
  - badge rules
format: md
---
## 概要 {#overview}

バッジモジュールは、商品画像の上に小さなラベルを表示します。「セール」「新着」「在庫切れ」のほか、ストアが定義した任意の文言を使えます。バッジは商品に手動で付けることも、ルールで自動的に付けることもできます。ルールは、バックグラウンドジョブがカタログに照らして再評価します。

テーマのテンプレートを編集せずに、ショップの商品一覧と商品ページで商品に目印を付けたいストアに向いています。

## 利用条件 {#availability}

| 項目 | 値 |
| --- | --- |
| モジュールキー | `badges` |
| 区分 | プレミアム |
| 利用権キー | `badges` |
| 管理画面のタブ | `badges`（**価格とプロモーション** の下） |
| 有効化のオプション | `aiowc_module_enabled_badges`（オンにするまではオフ） |
| REST 名前空間 | `aiowc/v1` |

モジュールを有効にすると、後述の3つのテーブルが作成され、既定値が登録され、ルール評価のジョブがスケジュールされます。無効にするとジョブのスケジュールは解除されます。

## 設定 {#settings}

1つにまとめたオプション行 `aiowc_bdg_settings` に保存されます。以前のキーごとのオプション `aiowc_bdg_<key>` は、最初の読み込み時に移行されます。

| API 名 | 保存キー | 既定値 | 意味 |
| --- | --- | --- | --- |
| `enableOnShop` | `enable_on_shop` | `true` | ショップとカテゴリーの商品一覧にバッジを表示します。 |
| `enableOnSingle` | `enable_on_single` | `true` | 個別の商品ページにバッジを表示します。 |
| `maxBadgesPerProduct` | `max_badges_per_product` | `3` | 1つの商品に表示するバッジの上限数。 |
| `defaultPosition` | `default_position` | `top_left` | 個別の位置が設定されていないバッジを表示する角。 |
| `newProductDays` | `new_product_days` | `30` | `new` のルール条件で、商品を新着とみなす日数。 |

2つの表示設定は、フックの登録時に1回だけ読み込まれます。`enableOnShop` または `enableOnSingle` をオフにすると、対応するハンドラーはそのリクエストで生成されません。

## 管理画面 {#admin-screen}

**バッジ** タブには、このストアのすべてのバッジが、割り当てるルールとともに並びます。バッジを作成してからルールを追加すると、目的の商品に表示されます。

## バッジのレコード {#badge-records}

バッジの行には、タイトル、種類（既定値は `text`）、表示するテキスト、背景色と文字色、文字サイズ、角の丸み、位置、任意の画像 URL、任意のインライン SVG、任意の CSS クラスが含まれます。色の既定値は、赤い背景に白い文字です。

## ルール {#rules}

ルールは、条件に一致するすべての商品にバッジを付けます。ルールエンジンが認識する条件の種類は8つで、それ以外は一致しないものとして扱われます。

| 条件の種類 | 一致の基準 |
| --- | --- |
| `on_sale` | 商品がセール中であること。 |
| `new` | 公開日が `newProductDays` 以内であること。 |
| `featured` | WooCommerce の注目商品のフラグ。 |
| `stock_status` | 在庫状態。 |
| `price_range` | ルールの値と比較した価格。 |
| `category` | 商品カテゴリー。 |
| `tag` | 商品タグ。 |
| `custom_field` | 指定した名前の商品メタの値。 |

ルールには、条件の種類と値のほかに、演算子と優先度があります。

## REST API エンドポイント {#rest-api-endpoints}

すべてのルートは `aiowc/v1` にあり、`manage_woocommerce` が必要です。Cookie で認証されたリクエストでは REST nonce も必要です。例外は商品ごとの読み取りで、これは公開されており、1分あたり120リクエストに制限されます。

| メソッド | パス | 用途 | 必須の引数 |
| --- | --- | --- | --- |
| GET | `/badges` | バッジの一覧を取得します。 | – |
| POST | `/badges` | バッジを作成します。`title`、`type`、`text`、`position` を指定できます。 | `title` |
| GET | `/badges/{id}` | 1つのバッジを取得します。 | `id` |
| PUT / PATCH / POST | `/badges/{id}` | バッジを更新します。 | `id` |
| DELETE | `/badges/{id}` | バッジを削除します。 | `id` |
| GET | `/badges/overview` | 管理画面の概要に表示する件数。 | – |
| GET | `/badges/settings` | 上記の設定を取得します。 | – |
| PUT / PATCH / POST | `/badges/settings` | 上記の設定を更新します。 | – |
| POST | `/badges/{badge_id}/assign` | 商品にバッジを付けます。 | `badge_id`、`product_id` |
| POST | `/badges/{badge_id}/unassign` | 商品からバッジを外します。 | `badge_id`、`product_id` |
| GET | `/badges/{badge_id}/rules` | バッジのルールの一覧を取得します。 | `badge_id` |
| POST | `/badges/{badge_id}/rules` | ルールを作成します。`condition_value`、`operator`、`priority` を指定できます。 | `badge_id`、`condition_type` |
| PUT / PATCH / POST | `/badges/rules/{rule_id}` | ルールを更新します。 | `rule_id` |
| DELETE | `/badges/rules/{rule_id}` | ルールを削除します。 | `rule_id` |
| GET | `/badges/product/{product_id}` | 1つの商品に現在適用されているバッジ。公開の読み取りで、レート制限があります。 | `product_id` |

## WooCommerce との連携 {#woocommerce-integration}

| フック | 優先度 | モジュールの動作 |
| --- | --- | --- |
| `woocommerce_before_shop_loop_item_title` | 9 | 商品一覧に商品のバッジを表示します（`enableOnShop` がオンの場合のみ）。 |
| `woocommerce_sale_flash` | 10 | WooCommerce 標準のセール表示をフィルターします。 |
| `woocommerce_before_single_product_summary` | 9 | 商品ページに商品のバッジを表示します（`enableOnSingle` がオンの場合のみ）。 |
| `wp_enqueue_scripts` | 10 | バッジのスタイルシートを読み込みます。 |
| `wp_head` | 99 | バッジごとのインライン CSS を出力します。 |

ストアフロント用のハンドラーは、`wp-admin` の中ではまったく動きません。

## データベーススキーマ {#database-schema}

| テーブル | 保存する内容 |
| --- | --- |
| `{prefix}aiowc_badges` | バッジの定義：テキスト、色、サイズ、角の丸み、位置、画像または SVG、クラス。 |
| `{prefix}aiowc_badge_rules` | ルール：バッジごとの条件の種類、値、演算子、優先度。 |
| `{prefix}aiowc_badge_assignments` | バッジと商品の直接の割り当て。 |

## バックグラウンドジョブ {#background-jobs}

| フック | 間隔 | グループ | 処理内容 |
| --- | --- | --- | --- |
| `aiowc_badge_rule_evaluate` | 6時間 | `aiowc-badges` | すべてのルールをカタログに照らして再評価し、割り当てを更新します。 |

## 利用権による制限 {#entitlement-limits}

`badges` はオンかオフかの利用権です。ライセンスには、バッジ、ルール、割り当ての数の上限はありません。数値による制限は `maxBadgesPerProduct` だけで、これはライセンスではなくストアの設定です。

## ヘルスチェック {#health-check}

テーブルが見つからない場合、または WooCommerce が有効でない場合は警告を報告し、それ以外の場合は正常に動作していると報告します。

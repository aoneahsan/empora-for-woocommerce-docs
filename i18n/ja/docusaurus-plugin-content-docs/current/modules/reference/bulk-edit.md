---
id: bulk-edit
title: "商品の一括編集"
description: "多数の WooCommerce 商品の価格、在庫、寸法、公開設定、カテゴリーを1回の操作で変更できます。履歴テーブルを使って、実行した編集全体を元に戻せます。"
keywords:
  - woocommerce bulk edit
  - bulk price change
  - batch product update
  - revert bulk edit
format: md
---
## 概要 {#overview}

一括編集モジュールは、多数の商品を1回の操作で変更します。対象は価格、在庫、寸法、公開設定、タクソノミー、税の設定です。実行するたびに変更前の値とともに履歴テーブルに記録するので、保存期間内なら編集全体を元に戻せます。変更の組み合わせを、繰り返し使えるプリセットとして保存することもできます。

季節ごとの価格変更、在庫のリセット、配送クラスの修正など、1商品ずつ行うしかなかったカタログ全体の変更をしたいストアに向いています。

## 利用条件 {#availability}

| 項目 | 値 |
| --- | --- |
| モジュールキー | `bulk_edit` |
| 区分 | プレミアム |
| 利用権キー | `bulk_edit` |
| 管理画面のタブ | `bulk-edit`（**運営** の下） |
| 有効化のオプション | `aiowc_module_enabled_bulk_edit`（オンにするまではオフ） |
| REST 名前空間 | `aiowc/v1` |

モジュールを有効にすると、後述の2つのテーブルが作成され、設定の行が登録されます。

## 設定 {#settings}

1つのオプション行 `aiowc_be_settings` に保存されます。この行がまだない場合に、有効化の時点で1回だけ書き込まれます。このモジュールは共通の設定ヘルパーを使わずに行を直接書き込むので、移行が必要な以前のキーごとのオプションはありません。

| キー | 既定値 | 意味 |
| --- | --- | --- |
| `max_products_per_edit` | `500` | 商品 ID がこれより多い編集は、`too_many_products` で拒否されます。 |
| `enable_undo` | `true` | 実行前に変更前の値を記録するかどうか、および元に戻す操作を許可するかどうか。 |
| `undo_retention_days` | `30` | 適用済みの編集を元に戻せる日数。これを過ぎると元に戻せません。 |
| `editable_fields` | 後述の20項目 | 設定のルートが、編集可能として返す項目。 |

## 編集できる項目 {#editable-fields}

`regular_price`、`sale_price`、`stock_quantity`、`stock_status`、`manage_stock`、`weight`、`length`、`width`、`height`、`status`、`catalog_visibility`、`featured`、`categories`、`tags`、`sku`、`backorders`、`sold_individually`、`tax_status`、`tax_class`、`shipping_class`。

数値の項目では、値そのものだけでなく演算も指定できます。価格では `set`、`increase_fixed`、`decrease_fixed`、`increase_percent`、`decrease_percent` を、在庫数では `set`、`increase`、`decrease` を使えます。

## 管理画面 {#admin-screen}

**一括編集** タブでは、多数の商品の価格と在庫を1回の操作で変更し、後から元に戻せます。履歴に表示されるのは、まだ元に戻せる編集だけです。

## 実行時の動作 {#how-a-run-behaves}

`POST /bulk-edit/apply` は、次の順に処理します。まず、商品リストまたは変更内容が空の場合は拒否します。次に変更内容を検証し、`max_products_per_edit` より長いリストを拒否します。元に戻す機能がオンなら、変更する各項目の現在の値をすべての商品について記録します。そして、項目、商品 ID、記録した値を含む `pending` の履歴の行を書き込みます。対象が50商品以下の編集は、その後、同じリクエストの中で1商品ずつ適用されます。途中で中止せず、商品ごとのエラーをまとめて記録します。それより大きい編集は `BulkApplyJob`（[バックグラウンドジョブ](#background-jobs) を参照）に渡され、`queued: true` を付けてすぐに応答が返ります。

元に戻すときは、履歴の行を読み込みます。元に戻す機能が無効な場合、行が `applied` でない場合、行が `undo_retention_days` より古い場合は拒否し、それ以外の場合は記録した値を書き戻します。

## REST API エンドポイント {#rest-api-endpoints}

すべてのルートは `aiowc/v1` にあり、`manage_woocommerce` が必要です。Cookie で認証されたリクエストでは REST nonce も必要です。ほかの多くのモジュールとは異なり、これらのルートは共通の応答形式で包まずに、ペイロードをそのまま返します。

| メソッド | パス | 用途 | 必須の引数 |
| --- | --- | --- | --- |
| POST | `/bulk-edit/apply` | 一連の変更を適用します。本文には `productIds`、`changes`、任意の `presetId` を含めます。 | – |
| POST | `/bulk-edit/products` | 絞り込み条件に一致する商品の一覧を取得します。本文には `filters`、`limit`（既定値50）、`offset` を含めます。 | – |
| GET | `/bulk-edit/filter-options` | 絞り込みの条件に使える値。 | – |
| GET | `/bulk-edit/editable-fields` | 編集で変更できる項目。 | – |
| GET | `/bulk-edit/history` | 過去の編集。`limit`、`offset`、`status` を指定できます。 | – |
| POST | `/bulk-edit/undo/{id}` | 適用済みの編集を1つ元に戻します。 | `id` |
| GET | `/bulk-edit/presets` | 保存したプリセットの一覧を取得します。`search` を指定できます。 | – |
| POST | `/bulk-edit/presets` | プリセットを作成します。 | – |
| GET | `/bulk-edit/presets/{id}` | プリセットを取得します。 | `id` |
| PATCH | `/bulk-edit/presets/{id}` | プリセットを更新します。 | `id` |
| DELETE | `/bulk-edit/presets/{id}` | プリセットを削除します。 | `id` |
| GET | `/bulk-edit/settings` | 上記の設定を取得します。 | – |
| POST | `/bulk-edit/settings` | 上記の設定を更新します。 | – |

## WooCommerce との連携 {#woocommerce-integration}

このモジュールは、ストアフロントのフック、ショートコード、ブロックを登録しません。商品への書き込みはすべて `WC_Product` API（`wc_get_product()` と商品のセッター）を通じて行われるので、変更は WooCommerce 自身のデータ層に従います。

## データベーススキーマ {#database-schema}

| テーブル | 保存する内容 |
| --- | --- |
| `{prefix}aiowc_bulk_edit_presets` | 保存した変更の組み合わせ。 |
| `{prefix}aiowc_bulk_edit_history` | 編集1回につき1行：プリセット、ユーザー、商品数、変更した項目、商品 ID、記録した変更前の値、編集の状態。 |

## バックグラウンドジョブ {#background-jobs}

`BulkApplyJob` は `aiowc_be_bulk_apply` で待ち受けます（1回の処理は50件）。50商品を超える編集はキューに入れられ、分割して適用されます。それより小さい編集は、開始したリクエストの中で実行されます。

## 利用権による制限 {#entitlement-limits}

`bulk_edit` はオンかオフかの利用権で、ライセンス側の割り当てはありません。1回の編集の規模は、ストアの設定である `max_products_per_edit` で制限されます。

## ヘルスチェック {#health-check}

テーブルが見つからない場合は警告を報告し、それ以外の場合は正常に動作していると報告します。

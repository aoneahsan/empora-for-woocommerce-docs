---
id: inventory
title: "高度な在庫管理"
description: "WooCommerce の在庫を商品単位ではなく拠点ごとに数え、追跡できる在庫移動で拠点間を動かします。在庫のすべての変更は監査ログに残ります。"
keywords:
  - woocommerce multi location stock
  - inventory transfers
  - stock audit log
  - low stock alerts
format: md
---
## 概要 {#overview}

高度な在庫管理は、在庫を商品単位だけでなく拠点ごとにも数えます。店舗と倉庫、複数の支店など、2か所以上に在庫を持つストアでは、拠点ごとの在庫数、独自の進行状態を持つ拠点間の在庫移動、すべての変更を理由とともに記録する監査ログ、在庫が少なくなった商品を毎日知らせるメールを利用できます。

これはプレミアムモジュールです。ライセンスに `inventory` が含まれていれば、**Empora → モジュール** で有効にできます。有効にすると、3つのテーブルが作成され、設定が登録されます。

箱をスキャンして商品を探したい場合は、[バーコードと SKU の管理](/modules/reference/barcode) を追加してください。商品またはバリエーションごとに1つのコードを保存し、スキャンした内容から商品を検索できます。

## 利用条件 {#availability}

| 項目 | 値 |
| --- | --- |
| モジュールキー | `inventory` |
| 区分 | プレミアム |
| 利用権キー | `inventory` |
| 管理画面のタブ | `inventory`（**運営** の下） |
| 有効化のオプション | `aiowc_module_enabled_inventory`（有効にするまではオフ） |
| REST 名前空間 | `aiowc/v1` |

## 設定 {#settings}

1つにまとめたオプション行 `aiowc_iv_settings` に保存されます。以前の接頭辞は請求書発行モジュールの保存先と衝突していたため、現在の名前に変更されました。既存のサイトでは、アップグレード後の最初のリクエストで、キーごとのオプションが引き継がれます。

| 保存キー | 既定値 | 意味 |
| --- | --- | --- |
| `enable_multi_location` | `true` | 在庫を拠点ごとに数えます。 |
| `enable_transfers` | `true` | 拠点間の在庫移動を使えるようにします。 |
| `enable_audit_log` | `true` | 在庫のすべての変更を記録します。 |
| `enable_low_stock_alerts` | `true` | 在庫僅少のメールを送ります。 |
| `low_stock_threshold` | `5` | この数以下になると、在庫僅少とみなします。 |
| `alert_email` | サイト管理者のメールアドレス | 在庫僅少のメールの送信先。 |
| `show_location_stock` | `false` | 商品ページに拠点ごとの在庫を表示します。 |
| `show_stock_status_label` | `true` | ショップの商品一覧に在庫バッジを表示します。 |
| `enable_auto_sync` | `true` | 同期ジョブを実行します。 |
| `sync_interval` | `hourly` | `hourly`、`twicedaily`、`daily` のいずれか。それ以外の値は1時間ごととして扱われます。 |

## 管理画面 {#admin-screen}

**在庫** タブには、**概要**、**拠点**、**監査ログ**、**在庫移動**、**設定** の5つのサブタブがあり、開いているサブタブは URL に保持されます。5つとも、以下のルートを呼び出します。

## REST API エンドポイント {#rest-api-endpoints}

`InventoryRest` が `rest_api_init` で登録し、REST の仕様ファイルに記載されています。どのルートも共通の `manage_woocommerce` の権限確認で保護され、Cookie で認証されたリクエストでは REST nonce も確認されます。プラグインのほかの多くのルートとは異なり、共通の応答形式で包まず、データを直接返します。[既知の制限](#known-gaps) をご覧ください。

| メソッド | パス | 用途 | 必須の引数 |
| --- | --- | --- | --- |
| GET | `/inventory/summary` | 概要の数値。 | – |
| GET | `/inventory/locations` | 拠点の一覧を取得します。`active_only` を指定できます。 | – |
| POST | `/inventory/locations` | 拠点を作成します。住所、連絡先、`is_default`、`is_active`、`priority` を指定できます。 | `name` |
| GET | `/inventory/locations/{id}` | 拠点を取得します。 | `id` |
| PUT | `/inventory/locations/{id}` | 拠点を更新します。 | `id` |
| DELETE | `/inventory/locations/{id}` | 拠点を削除します。 | `id` |
| GET | `/inventory/logs` | 監査ログ。`product_id`、`location_id`、`change_type`、`start_date`、`end_date`、`limit`、`offset` を指定できます。 | – |
| POST | `/inventory/sync` | 在庫の同期を今すぐ実行します。 | – |
| GET | `/inventory/low-stock` | 在庫がしきい値以下の商品。`threshold`、`limit` を指定できます。 | – |
| POST | `/inventory/products/{product_id}/adjust` | 在庫を調整します。`reason` と `location_id` を指定できます。 | `product_id`、`quantity` |
| GET | `/inventory/products/{product_id}/history` | 1つの商品の在庫履歴。`limit` を指定できます。 | `product_id` |
| GET | `/inventory/transfers` | 在庫移動の一覧を取得します。`status`、`limit`、`offset` を指定できます。 | – |
| POST | `/inventory/transfers` | 在庫移動を作成します。`notes` を指定できます。 | `from_location_id`、`to_location_id`、`product_id`、`quantity` |
| GET | `/inventory/transfers/{id}` | 在庫移動を取得します。 | `id` |
| POST | `/inventory/transfers/{id}/ship` | 在庫移動を移動中にします。 | `id` |
| POST | `/inventory/transfers/{id}/complete` | 在庫移動を完了します。 | `id` |
| POST | `/inventory/transfers/{id}/cancel` | 在庫移動をキャンセルします。`reason` を指定できます。 | `id` |
| GET | `/inventory/settings` | 上記の設定を取得します。 | – |
| POST | `/inventory/settings` | 上記の設定を更新します。 | – |

在庫移動の状態は `pending`、`in_transit`、`completed`、`cancelled` です。キャンセルできるのは、保留中または移動中のものだけです。

## WooCommerce との連携 {#woocommerce-integration}

モジュールが有効で、ライセンスに利用権がある場合に、`registerHooks()` が登録します。

| フック | 目的 |
| --- | --- |
| `woocommerce_product_set_stock` | 在庫の変更を記録します。 |
| `woocommerce_variation_set_stock` | バリエーションの在庫の変更を記録します。 |
| `woocommerce_order_status_changed` | 注文の状態の変化による在庫の動きを記録します。 |
| `admin_init` | 設定を登録します。 |
| `woocommerce_get_stock_html` | 在庫のメッセージを置き換えます。 |
| `woocommerce_after_add_to_cart_form` | 拠点ごとの在庫を表示します。 |
| `woocommerce_before_shop_loop_item_title` | 商品一覧に在庫バッジを表示します。 |
| `manage_product_posts_columns` と `manage_product_posts_custom_column` | 管理画面の商品一覧に在庫の列を追加します。 |
| `wp_enqueue_scripts` | 在庫表示のアセットを読み込みます。 |

## データベーススキーマ {#database-schema}

モジュールを有効にしたときに、`Schema/DatabaseSchema.php` が作成します。

| テーブル | 保存する内容 |
| --- | --- |
| `{prefix}aiowc_inventory_locations` | 拠点：名前、コード、住所、連絡先、既定フラグ、有効フラグ、優先度。 |
| `{prefix}aiowc_inventory_logs` | 在庫の変更：商品、拠点、変更の種類、理由。 |
| `{prefix}aiowc_inventory_transfers` | 拠点間の在庫移動と、その状態。 |

## バックグラウンドジョブ {#background-jobs}

モジュールを有効にすると登録され、無効にするとスケジュールが解除されます。

| フック | スケジュール | 目的 |
| --- | --- | --- |
| `aiowc_inventory_low_stock_alerts` | 毎日 | 在庫が僅少の商品を最大100件、`alert_email` にメールで知らせます。`enable_low_stock_alerts` がオフの場合は、すぐに終了します。 |
| `aiowc_inventory_stock_sync` | `sync_interval` に従う | 在庫数を確認し、滞っている在庫移動を処理します。`enable_auto_sync` がオフの場合は、すぐに終了します。 |
| `aiowc_inventory_cleanup` | 毎日 | 90日より古いログの行と、完了またはキャンセルから180日を過ぎた在庫移動を削除します。どちらの日数もジョブ内で固定されています。 |

## 利用権による制限 {#entitlement-limits}

利用権は、オンかオフかの1つだけです。`inventory` がないとモジュールはロックされたままで、上記の機能は一切読み込まれません。拠点、在庫移動、ログの行の数に、ライセンス側の割り当てを適用するコードはありません。

## 既知の制限 {#known-gaps}

プラグインのほかの部分が応答を共通の形式で包むのに対し、このモジュールの REST ルートはデータだけを返します。これらのエンドポイントを読み取るクライアントは、包まれていない本文を前提にしてください。

モジュールを無効にすると、ジョブのスケジュールは解除されますが、3つのテーブルとその行は残ります。そのため、モジュールをいったんオフにして再びオンにしても、在庫の履歴は失われません。

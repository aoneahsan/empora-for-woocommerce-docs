---
id: dropshipping
title: "ドロップシッピングの自動化"
description: "仕入先の管理、商品と仕入先のひも付け、メール・API・Webhook による注文の自動転送、追跡番号の書き戻し、注文ごとの利益の計算に対応します。"
keywords:
  - woocommerce dropshipping
  - supplier management
  - order forwarding
  - dropship tracking
format: md
---
## 概要 {#overview}

ドロップシッピングの自動化は、ストアの注文を出荷する仕入先を管理します。商品を原価とともに仕入先にひも付けておくと、注文が入ったときに該当する明細がその仕入先に転送され、配達まで追跡されます。追跡番号は WooCommerce の注文に記録されます。

ひも付けには仕入先の **原価** が含まれるので、注文の **利益**、つまりお客様の支払額と仕入先の請求額との差を把握できます。ドロップシッピングのストアの経営を左右する数字です。

仕入先は特定のマーケットプレイスに縛られません。通知方法は仕入先ごとに、**メール**、**API** の呼び出し、**Webhook**、**手動** から選べます。手動は、電話で連絡するだけの仕入先のためのものです。

在庫の保管と発送を他社が行うストアに向いています。

## 利用条件 {#availability}

| 項目 | 値 |
| --- | --- |
| モジュールキー | `dropshipping` |
| 区分 | プレミアム |
| 利用権キー | `dropshipping` |
| 管理画面のタブ | `dropshipping` |
| 有効化のオプション | `aiowc_module_enabled_dropshipping`（オンにするまではオフ） |
| REST 名前空間 | `aiowc/v1` |

モジュールを有効にすると、後述の3つのテーブルが作成され、ジョブがスケジュールされます。

`registerHooks()` 自体はライセンスを確認しません。利用権の確認は、モジュールレジストリが1か所でまとめて行います。

## 設定 {#settings}

`aiowc_ds_` の接頭辞を付けて保存されます。REST の設定ルートに加えて、`admin_init` で WordPress 標準の設定 API にも登録されます。

| 保存キー | 既定値 | 意味 |
| --- | --- | --- |
| `auto_forward` | `true` | 注文を仕入先に自動で転送するかどうか。 |
| `auto_forward_statuses` | `['processing']` | 転送のきっかけとなる注文の状態。 |
| `notify_supplier` | `true` | 仕入先に通知するかどうか。 |
| `notification_method` | `email` | 通知方法が指定されていない仕入先に使う、既定の通知方法。 |
| `enable_inventory_sync` | `true` | 仕入先の在庫を同期するかどうか。 |
| `sync_interval` | `hourly` | 同期を実行する頻度。 |
| `low_stock_threshold` | `5` | 仕入先の在庫を僅少とみなす数。 |
| `default_margin_type` | `percentage` | 既定の利益の表し方。割合または固定額です。 |
| `default_margin_value` | `20` | 既定の利益。商品側で上書きしない限り、仕入原価の20%増しになります。 |
| `order_email_template` | `''` | 仕入先に注文を通知するときのテンプレート。**既定では空です。** |
| `tracking_email_template` | `''` | 追跡情報の更新に使うテンプレート。**既定では空です。** |

利益は商品ごとにも設定でき、その場合は `default_margin_value` より優先されます。利益の種類と値は、これらの既定値だけでなく、商品のひも付けにも保存されます。

## 仕入先 {#suppliers}

| 項目 | 意味 |
| --- | --- |
| `name`、`email`、`phone`、`website` | 仕入先の名前と連絡先。 |
| `api_url`、`api_key`、`api_secret` | API で通知する仕入先の認証情報。**後述の制限をご覧ください。** |
| `notification_method` | `email`、`api`、`webhook`、`manual` のいずれか。既定ではメールです。 |
| `webhook_url` | Webhook の通知の送信先。 |
| `default_shipping_method` | 通常の配送方法。 |
| `processing_time_days` | 処理にかかる日数。配達予定日の見積もりに使われます。 |
| 住所の項目 | 発送元の住所。 |
| `notes`、`is_active` | 内部用のメモと、利用するかどうか。 |

通知方法を `manual` を含む4種類にしているのは、現実に即した設計です。すべての仕入先に API があるわけではなく、API を前提とするモジュールでは、実際の仕入先のほとんどに使えません。

## 注文の転送 {#order-forwarding}

注文の状態が変わると、モジュールは明細を調べ、仕入先ごとにドロップシッピング注文を作成します。そこには仕入先の原価、数量、状態が含まれ、状態は `pending`、`sent`、`confirmed`、`processing`、`shipped`、`delivered`、または `cancelled` や `failed` へと進みます。

転送はバックグラウンドジョブとしても実行されます。また、`POST /dropshipping/orders/{wc_order_id}/forward` で1つの注文だけを転送することもできます。仕入先に通知が届かなかったときに、管理者が使う方法です。

## 追跡 {#tracking}

ドロップシッピング注文には、追跡番号、その URL、配送会社、発送日時が記録されます。追跡情報は `POST /dropshipping/orders/{id}/tracking` を通じて書き戻されるので、仕入先からの回答が WooCommerce の注文に、そしてお客様に届きます。

## 利益 {#profit}

`GET /dropshipping/orders/{wc_order_id}/profit` は、お客様の支払額と仕入先の原価から、その注文で得た利益を計算します。原価はひも付けに保存され、ドロップシッピング注文にコピーされます。そのため、この数字に反映されるのは、現在の請求額ではなく **注文時点の** 仕入先の請求額です。

## 管理画面 {#admin-screen}

**ドロップシッピング** タブでは、仕入先と商品のひも付けの管理、ドロップシッピング注文とその状態の一覧表示、注文の転送、追跡情報の記録、注文の利益の確認を行えます。このほか、商品を仕入先にひも付けるメタボックスが商品に、専用の列が WooCommerce の注文一覧に、パネルが注文の詳細画面に追加されます。

## REST API エンドポイント {#rest-api-endpoints}

すべてのルートは `aiowc/v1` にあり、`{ success, data, message }` 形式で応答し、管理者権限が必要です。

| メソッド | パス | 用途 | 必須の引数 |
| --- | --- | --- | --- |
| GET | `/dropshipping/orders` | すべてのドロップシッピング注文。 | – |
| POST | `/dropshipping/orders/{wc_order_id}/forward` | 注文を仕入先に転送します。 | `wc_order_id` |
| POST / PUT | `/dropshipping/orders/{id}/tracking` | ドロップシッピング注文に追跡情報を記録します。 | `id`、`tracking_number` |
| GET | `/dropshipping/orders/{wc_order_id}/profit` | 注文の利益。 | `wc_order_id` |
| GET | `/dropshipping/stats` | 管理画面の概要に表示する集計。 | – |
| POST | `/dropshipping/sync-inventory` | 在庫の同期を今すぐ実行します。 | – |
| GET / PATCH / PUT / DELETE | `/dropshipping/suppliers/{id}` | 1つの仕入先を管理します。 | `id` |
| GET / POST | `/dropshipping/suppliers` | 仕入先を一覧表示し、追加します。 | `name` |
| GET | `/dropshipping/products/{product_id}/mapping` | 商品と仕入先のひも付け。 | `product_id` |
| POST / PUT | `/dropshipping/products/{product_id}/mapping` | 商品を仕入先にひも付けます。 | `product_id`、`supplier_id` |
| DELETE | `/dropshipping/products/{product_id}/mapping` | ひも付けを解除します。 | `product_id` |
| GET | `/dropshipping/settings` | 設定を取得します。 | – |

## WooCommerce との連携 {#woocommerce-integration}

| フック | モジュールの動作 |
| --- | --- |
| `woocommerce_order_status_changed` | 注文の明細を、それぞれの仕入先に転送します。 |
| `add_meta_boxes` | 商品画面に、仕入先のひも付けのボックスを追加します。 |
| `woocommerce_process_product_meta` | ひも付けを保存します。 |
| `woocommerce_admin_order_data_after_order_details` | 注文画面に、ドロップシッピングの状態を表示します。 |
| `manage_shop_order_posts_custom_column` | 注文一覧に、ドロップシッピングの列を追加します。 |
| `admin_init` | 設定を登録します。 |
| `admin_notices` | 管理画面に問題を表示します。 |

ショートコードは登録されず、ストアフロントには何も表示されません。注文がドロップシッピングで処理されたことは、お客様には見えません。それがこの仕組みの狙いです。

## データベーススキーマ {#database-schema}

| テーブル | 保存する内容 |
| --- | --- |
| `{prefix}aiowc_dropship_suppliers` | 仕入先：連絡先、API の認証情報、通知方法と Webhook URL、既定の配送方法、処理日数、住所、メモ、有効フラグ。 |
| `{prefix}aiowc_dropship_orders` | 注文ごと、仕入先ごとに1行：WooCommerce の注文と明細、仕入先とその注文 ID、商品とバリエーション、数量、原価と合計、状態、追跡番号と URL、配送会社、発送日時。 |
| `{prefix}aiowc_dropship_products` | 商品と仕入先のひも付けと、その原価。 |

## バックグラウンドジョブ {#background-jobs}

| フック | 処理内容 |
| --- | --- |
| 注文の転送ジョブ | 保留中のドロップシッピング注文を仕入先に送ります。 |
| `aiowc_dropshipping_sync_inventory` | 仕入先の在庫数を更新します。 |

どちらも Action Scheduler の、このモジュール専用のグループで動きます。有効化の処理と競合しないように、同期はモジュールを有効にした10分後に始まります。

## 開発者向けのアクションフック {#action-hooks-for-integrators}

| フック | 実行されるタイミング |
| --- | --- |
| `aiowc_track_event` | モジュールが有効または無効になったとき。 |

仕入先や注文に関するイベントは実行されません。そのため、注文の転送や追跡番号の到着に、外部の連携から反応することはできません。

## 利用権による制限 {#entitlement-limits}

`dropshipping` はオンかオフかの利用権で、仕入先、ひも付け、ドロップシッピング注文の数に上限はありません。

## ヘルスチェック {#health-check}

テーブルが見つからない場合、または WooCommerce が有効でない場合は警告を報告し、それ以外の場合は正常に動作していると報告します。

## 既知の制限 {#known-gaps}

- 仕入先の API キーとシークレットは、**暗号化して保存されます**（AES-256-GCM、サイトの `AUTH_KEY` から鍵を生成）。REST API が値を返すことはなく、代わりに `api_key_set` / `api_secret_set` という真偽値を返します。空の値を送信しても、保存済みの値は消えずに残ります。サイトの鍵が変わったり、行が改ざんされたりして復号できない認証情報は使われずに拒否され、その仕入先は API 連携なしと報告されます。
- 🔴 暗号化の鍵は `AUTH_KEY` から作られます。**この定数を変更すると、保存済みの仕入先の認証情報はすべて読み取れなくなり**、入力し直す必要があります。これはライセンスの認証情報と同じ性質のもので、サイトのソルトを気軽に変更せず、バックアップの一部として扱うべき理由でもあります。
- **マーケットプレイスとの連携は含まれていません。** このモジュールは汎用的な仕入先管理です。AliExpress、Spocket、CJ の取り込み機能はなく、商品のインポート自体がありません。商品はこれまでどおり WooCommerce で作成し、その後で仕入先にひも付けます。
- 注文を転送すると、**お客様のデータが仕入先に送られます**。荷物を発送するのは仕入先なので、少なくとも配送先住所が含まれます。これは第三者への個人データの提供にあたるため、ストアのプライバシーに関する告知に記載する必要があります。
- ライフサイクルのフックは実行されないので、外部の連携から転送や追跡を把握するには、テーブルを定期的に確認するしかありません。
- 利益は注文ごとです。ストア全体の利益のレポートはありません。
- **2つのメールテンプレートは既定で空です**。メールによる通知を使うストアは、自動転送をオンにする前に設定してください。
- 利益の設定は、仕入原価に対する想定の上乗せ分を表すもので、モジュールがこれをもとに商品の価格を決めることはありません。販売価格はこれまでどおり WooCommerce で設定します。利益の設定は、お客様への請求額の計算ではなく、レポートに使われます。

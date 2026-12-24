---
id: pre-orders-advanced
title: "予約注文（高度）"
description: "在庫が届く前に WooCommerce の商品を販売します。購入手続きで内金を受け取り、予約注文を専用の状態で追跡し、発売時に残額を請求します。"
keywords:
  - woocommerce pre-orders
  - deposit payment
  - balance capture
  - release date
format: md
---
## 目的 {#goal}

在庫が入る前に商品を販売し、購入手続きで内金を受け取り、発売時に残額を回収します。予約注文の記録は、お客様の注文から作成され、専用の状態で追跡され、定期ジョブが、ストアの既存の WooCommerce 決済ゲートウェイを使って精算します。

## 区分と利用権 {#tier-and-entitlement}

| 項目 | 値 |
| --- | --- |
| 区分 | プレミアム |
| 利用権キー | `pre-orders-advanced` |
| 管理画面のタブ | `pre-orders` |
| モジュールキー | `pre-orders-advanced` |
| 設定の接頭辞 | `aiowc_po_` |

フックが登録されるのは、`aiowc_module_enabled_pre-orders-advanced` が true で、ライセンスで `pre-orders-advanced` の利用権が認められている場合だけです。

## コードの動作 {#what-the-code-does}

- 2つの商品メタ項目で、商品を予約注文の対象にし、発売予定日を設定します。
- 予約注文の対象にした商品は、`woocommerce_product_is_in_stock` を通じて在庫ありとして扱われます。そのため、在庫切れの間も購入でき、商品の概要にバッジが表示されます。
- 注文が処理されると、その中の予約注文の明細がそれぞれ予約注文の記録になります。記録には、商品、バリエーション、お客様、注文、内金の種類と金額、商品価格、発売予定日が含まれます。
- 残額は、注文で使われたゲートウェイについて、お客様が既定として保存している WooCommerce の支払いトークンを取得し、そのゲートウェイ自身の `process_payment` を呼び出して請求します。プラグインに独自の決済プロバイダーは含まれておらず、ストアがすでに使っているゲートウェイを動かします。
- 請求を進められない場合、予約注文は理由とともに `failed` になります。理由は `wc_unavailable`、`order_missing`、`no_customer_or_gateway`、`no_token`、`gateway_unavailable`、`gateway_failed`、`exception` のいずれかです。
- 予約注文ごとに記録され、`wp_mail` で送信されるお客様への通知。種類は `confirmation`、`reminder`、`charge_due`、`charged`、`shipping_soon`、`shipped`、`failed` です。
- お客様が自分の予約注文の状態を確認できるショートコード。

## 設定 {#settings}

`ModuleSettings` を通じて、`aiowc_po_` の接頭辞で読み取られます。既定値は `PreOrdersAdvancedModule::DEFAULTS` です。設定のエンドポイントが受け付けるのは、次の6つのキーだけです。

| 設定 | 既定値 | 意味 |
| --- | --- | --- |
| `enable_pre_orders` | `true` | 予約注文の動作の全体スイッチ |
| `require_deposit` | `false` | 全額ではなく、内金を受け取るかどうか |
| `deposit_type` | `percentage` | `deposit_amount` の解釈のしかた |
| `deposit_amount` | `50.0` | 内金の大きさ。種類に応じて、割合または固定額になります |
| `auto_charge_on_release` | `true` | 毎日の請求ジョブが、残額を自動で精算するかどうか |
| `notify_before_days` | `7` | 発売予定日の何日前に案内を送るか |

## 商品の項目 {#product-fields}

`woocommerce_product_options_advanced` で WooCommerce の商品の編集画面に表示され、`woocommerce_process_product_meta` で保存されます。保存ハンドラーは、WooCommerce が確認済みであることを前提にせず、自ら `edit_product` を確認し、商品メタの nonce を検証します。

| メタキー | 項目 | 意味 |
| --- | --- | --- |
| `_aiowc_po_enabled` | 予約注文を有効にする（チェックボックス） | `yes` または `no` として保存されます |
| `_aiowc_po_availability` | 発売予定日（`YYYY-MM-DD`） | 発売を予定している日 |

## 管理画面 {#admin-screen}

管理画面のタブは `pre-orders` です。予約注文を状態別に一覧表示し、設定フォームに加えて、REST で提供される記録ごとの操作（請求、キャンセル、履行、通知の送信）を利用できます。

## データベーススキーマ {#database-schema}

`Schema/PreOrdersSchema.php` がスキーマバージョン `1.0.0` で作成します。

| テーブル | 保存する内容 |
| --- | --- |
| `{prefix}aiowc_pre_orders` | 予約注文の明細ごとに1行。内金、残額、状態、発売予定日を含みます |
| `{prefix}aiowc_pre_order_notifications` | 予約注文について送信した通知のログ |

## REST エンドポイント {#rest-endpoints}

名前空間は `aiowc/v1` です。応答はすべて共通の形式です。

| メソッド | パス | 用途 | 必須の引数 | 権限 |
| --- | --- | --- | --- | --- |
| GET | `/pre-orders` | 予約注文の一覧を取得します。`status` で絞り込め、ページ分割されます | — | 管理 |
| POST | `/pre-orders` | 予約注文の記録を作成します | `product_id`、`order_id` | 管理 |
| GET | `/pre-orders/{id}` | 1つの予約注文を取得します | `id` | 本人の記録、または管理 |
| POST | `/pre-orders/{id}/charge` | 未払いの残額をすぐに請求します | `id` | 管理 |
| POST | `/pre-orders/{id}/cancel` | 予約注文をキャンセルします | `id` | 管理 |
| POST | `/pre-orders/{id}/fulfill` | 予約注文を履行済みにします | `id` | 管理 |
| POST | `/pre-orders/{id}/notify` | 指定した `type` の通知を1件送信します | `id`、`type` | 管理 |
| GET | `/pre-orders/my` | ログイン中のお客様の予約注文 | — | ログイン中 |
| GET | `/pre-orders/settings` | 設定を取得します | — | 管理 |
| PUT / PATCH / POST | `/pre-orders/settings` | 設定を更新します | — | 管理 |

`POST /pre-orders` には、`variation_id`、`user_id`、`deposit_type`、`deposit_amount`、`product_price`、`availability_date` も指定できます。

## WooCommerce との連携 {#woocommerce-integration}

| フック | 優先度 | 効果 |
| --- | --- | --- |
| `woocommerce_product_options_advanced` | 既定 | 2つの商品項目を表示します |
| `woocommerce_process_product_meta` | 10 | 2つの商品項目を保存します |
| `woocommerce_product_is_in_stock` | 10 | 予約注文の商品を在庫ありとして扱います |
| `woocommerce_single_product_summary` | 24 | 予約注文のバッジを表示します |
| `woocommerce_checkout_order_processed` | 30 | 注文の明細から予約注文の記録を作成します |

### ショートコード {#shortcode}

| ショートコード | 用途 |
| --- | --- |
| `[aiowc_pre_order_status]` | 現在のお客様の予約注文の状態を表示します |

ブロックは登録されません。

### 実行されるアクション {#emitted-actions}

| アクション | 実行されるタイミング |
| --- | --- |
| `aiowc_pre_order_charged` | 残額の請求が成功したとき、または請求する残額がなかったとき |
| `aiowc_track_event`（`pre_order_charged` 付き） | ゲートウェイでの請求が成功したとき |

## バックグラウンドジョブ {#background-jobs}

どちらも WordPress の cron スケジューラーで、毎日実行されます。

| フック | 用途 |
| --- | --- |
| `aiowc_pre_orders_charge` | `auto_charge_on_release` がオンの場合に、発売された予約注文の残額を請求します |
| `aiowc_pre_orders_notify` | 発売予定日の `notify_before_days` 日前に、案内を送ります |

## 利用権による制限 {#entitlement-limits}

`pre-orders-advanced` の利用権は、モジュール全体の利用の可否を決めます。モジュールのコードには、予約注文の商品や記録の数の上限はありません。

## 関連ドキュメント {#related-documentation}

- [モジュールのアーキテクチャ](/reference/architecture)

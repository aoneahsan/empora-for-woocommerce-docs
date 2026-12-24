---
id: subscriptions
title: "定期購入：WooCommerce の継続課金"
sidebar_label: "定期購入"
description: "無料体験、初期費用、予定に沿った更新、記録の残る再試行、保護された状態の変更、お客様自身による管理に対応した継続課金です。"
keywords:
  - woocommerce subscriptions
  - recurring payments
  - subscription renewals
  - payment retries
format: md
---
## 概要 {#overview}

定期購入は、定期購入の商品タイプと、継続的な支払いを動かし続ける仕組みを加えます。請求の期間と間隔、任意の無料体験、任意の初期費用、そして更新のジョブが基準にする次回の支払日を扱います。

更新のたびに新しい WooCommerce の注文が作成され、保存済みのゲートウェイのトークンで支払いが行われます。失敗しても、定期購入はすぐには止まりません。**再試行のスケジュール** に沿って再び支払いを試み、結果とゲートウェイの応答を毎回記録します。失敗は、1つの結果ではなく、経過として残ります。

状態の変更は、すべて理由と変更した人とともに専用のログに書き込まれます。状態は自由に書き換えられるのではなく、変更の可否を確認する仕組みを通ります。

お客様は、ご自身の定期購入をアカウントから管理できます。キャンセル、一時停止、再開のほか、継続中の定期購入の請求先や配送先の住所も変更できます。

継続的に商品を販売するストアに向いています。

## 利用条件 {#availability}

| 項目 | 値 |
| --- | --- |
| モジュールキー | `subscriptions` |
| 区分 | プレミアム |
| 利用権キー | `subscriptions` |
| 管理画面のタブ | `subscriptions` |
| 有効化のオプション | `aiowc_module_enabled_subscriptions`（オンにするまではオフ） |
| REST 名前空間 | `aiowc/v1` |
| 商品タイプ | 定期購入 |

モジュールを有効にすると、後述の4つのテーブルが作成され、ジョブがスケジュールされます。

`registerHooks()` 自体はライセンスを確認しません。モジュールレジストリが、利用権をまとめて確認します。ここで登録されるのは、商品タイプ、ストア側の表示、ジョブ、メール自動化のきっかけです。

## 設定 {#settings}

このモジュールは `DEFAULTS` 定数を宣言していません。設定は `GET`/`PUT /subscriptions/settings` で読み書きします。

## 定期購入の内容 {#the-subscription}

| 項目 | 意味 |
| --- | --- |
| `status` | 現在の段階。作成時は `pending`。 |
| `parent_order_id`、`last_order_id` | 定期購入のもとになった注文と、最新の更新の注文。 |
| `start_date`、`trial_end_date`、`next_payment_date`、`end_date` | スケジュール。 |
| `billing_period`、`billing_interval` | 既定では `month` が `1` ごと。「3か月ごと」は、期間と間隔の組み合わせで表します。 |
| `recurring_total`、`recurring_tax`、`recurring_shipping` | 毎回かかる金額。初期費用とは別に保存されます。 |
| `signup_fee` | 開始時に1回だけ請求されます。 |
| `payment_method`、`payment_token` | ゲートウェイと、**その発行したトークン**。カード情報ではありません。 |
| `billing_address`、`shipping_address` | 定期購入に保存されるため、変更は以後の更新に適用され、過去の注文には影響しません。 |
| `requires_manual_renewal` | ゲートウェイが自動で請求できない場合に設定されます。 |
| `retry_count` | 支払いを再び試みた回数。 |

カード情報ではなく `payment_token` を保存するのは、正しい作りです。トークンはゲートウェイが発行したもので、プラグインが支払い手段そのものを持つことはありません。

## 更新と再試行 {#renewals-and-retries}

更新のジョブは、更新の注文を作成して請求します。失敗すると、再試行のテーブルが引き継ぎます。試行ごとに、回数、予定した日時と実行した日時、結果、ゲートウェイの応答が記録されます。

`requires_manual_renewal` は、できないことを正直に示すための印です。トークンによる請求に対応していないゲートウェイでは、自動で請求できません。毎回ひっそり失敗する代わりに、定期購入がそのことを示します。

管理画面から `POST /subscriptions/{id}/force-renewal` で更新を強制的に行うこともできます。管理者が定期購入を手作業で立て直すときに使います。

## 状態の扱い {#status-handling}

状態の変更は `aiowc_subscription_can_transition` フィルターで確認されるため、ストア独自のルールに合わない変更を拒否できます。変更のたびに、変更前後の状態、理由、変更した人が状態のログに書き込まれます。

決済ゲートウェイは、`aiowc_subscription_filter_payment_gateways` で定期購入ごとに絞り込めます。モジュールは `woocommerce_available_payment_gateways` でも絞り込むので、継続的な支払いに対応できないゲートウェイは、定期購入の購入時に表示されません。

## レポート {#reporting}

`GET /subscriptions/overview` は、定期購入の全体から **月間経常収益（MRR）** と **解約率** を計算し、状態ごとの件数とともに返します。解約率は、キャンセルの数を、キャンセルと有効な定期購入の合計で割ったものです。単なる行数ではなく、データから導いた本物のレポートです。

## 管理画面 {#admin-screen}

**定期購入** タブでは、定期購入の一覧と、MRR と解約率を含む概要を表示します。キャンセル、一時停止、再開、日程の変更、更新の強制実行ができ、注文、状態の履歴、再試行の履歴を確認し、設定を編集できます。**診断** のルートは、モジュール自身の設定の状態を報告します。

## REST API エンドポイント {#rest-api-endpoints}

すべてのルートは `aiowc/v1` にあり、`{ success, data, message }` 形式で応答します。

### 管理者用のルート（`manage_woocommerce`） {#administrator-routes--manage_woocommerce}

| メソッド | パス | 用途 | 必須の引数 |
| --- | --- | --- | --- |
| GET | `/subscriptions` | すべての定期購入。 | – |
| GET | `/subscriptions/{id}` | 1件の定期購入。 | `id` |
| POST | `/subscriptions/{id}/cancel` | キャンセルします。 | `id` |
| POST | `/subscriptions/{id}/pause` | 一時停止します。 | `id` |
| POST | `/subscriptions/{id}/resume` | 再開します。 | `id` |
| POST | `/subscriptions/{id}/reschedule` | 次回の支払日を変更します。 | `id`、`next_payment_date` |
| POST | `/subscriptions/{id}/force-renewal` | 今すぐ更新します。 | `id` |
| GET | `/subscriptions/{id}/orders` | 定期購入の注文。 | `id` |
| GET | `/subscriptions/{id}/status-history` | 状態のログ。 | `id` |
| GET | `/subscriptions/{id}/retry-history` | 支払いの試行。 | `id` |
| POST | `/subscriptions/cleanup` | クリーンアップを今すぐ実行します。 | – |
| GET | `/subscriptions/overview` | MRR、解約率、状態ごとの件数。 | – |
| GET | `/subscriptions/diagnostics` | モジュール自身の詳しい状態。 | – |
| GET / PATCH / PUT / POST | `/subscriptions/settings` | 設定を読み書きします。 | – |

### お客様用のルート（お客様の権限を確認） {#customer-routes--customer-permission-check}

| メソッド | パス | 用途 |
| --- | --- | --- |
| GET | `/subscriptions/me` | 呼び出したお客様の定期購入。 |
| GET | `/subscriptions/me/{id}` | そのうちの1件。 |
| POST | `/subscriptions/me/{id}/cancel` | ご自身の定期購入をキャンセルします。 |
| POST | `/subscriptions/me/{id}/pause` | ご自身の定期購入を一時停止します。 |
| POST | `/subscriptions/me/{id}/resume` | ご自身の定期購入を再開します。 |
| PATCH / PUT / POST | `/subscriptions/me/{id}/billing-address` | 請求先の住所を更新します。 |
| PATCH / PUT / POST | `/subscriptions/me/{id}/shipping-address` | 配送先の住所を更新します。 |

お客様用のルートは、管理者用のルートの権限をゆるめたものではなく、お客様の権限を確認する別の `/me/` 以下にあります。この分離により、ID を推測してほかのお客様の定期購入を読み取ることはできません。

## WooCommerce との連携 {#woocommerce-integration}

| 領域 | フック |
| --- | --- |
| 商品タイプ | `product_type_selector`、`woocommerce_product_class`、`woocommerce_product_data_tabs` / `_panels`、`woocommerce_product_options_general_product_data`、`woocommerce_process_product_meta_subscription` |
| 商品ページ | `woocommerce_subscription_add_to_cart` |
| カート | `woocommerce_add_cart_item_data`、`_get_cart_item_from_session`、`_add_to_cart_validation`、`_get_item_data`、`_cart_item_price`、`_cart_item_subtotal`、`_cart_calculate_fees`、`_cart_totals_after_order_total` |
| 購入手続き | `woocommerce_checkout_process`、`_checkout_create_order_line_item`、`_checkout_order_created`、`woocommerce_checkout_registration_required`、`woocommerce_review_order_before_submit`、`_review_order_after_order_total` |
| ゲートウェイ | `woocommerce_available_payment_gateways`、`woocommerce_before_pay_action` |
| 支払い | `woocommerce_payment_complete`、`woocommerce_order_status_pending_to_processing` |
| 注文の状態 | `woocommerce_order_status_processing`、`_completed`、`_cancelled`、`_failed` |
| アカウント | `woocommerce_account_menu_items` と、モジュール独自のアカウントのエンドポイント |

注目したいのは `woocommerce_checkout_registration_required` です。定期購入を後から管理するにはアカウントが必要なので、定期購入を含むカートでは、モジュールがアカウントの登録を必須にします。

このモジュールは **ショートコードを登録しません**。

## データベーススキーマ {#database-schema}

| テーブル | 保存する内容 |
| --- | --- |
| `{prefix}aiowc_subscriptions` | 上記の定期購入。 |
| `{prefix}aiowc_subscription_items` | 定期購入の対象：商品、バリエーション、名前、数量、毎回の金額。 |
| `{prefix}aiowc_subscription_status_log` | すべての状態の変更：変更前後の状態、理由、変更した人。 |
| `{prefix}aiowc_subscription_retry_log` | すべての再試行：回数、予定した日時と実行した日時、結果、ゲートウェイの応答。 |

対象の行には、独自の `name` と毎回の金額が保存されます。商品の名前や価格が後から変わっても、定期購入には、何をいくらで申し込んだのかが残ります。

## バックグラウンドジョブ {#background-jobs}

| フック | 処理内容 |
| --- | --- |
| `aiowc_subscription_renewal` | 期日になった更新の注文を作成し、請求します。 |
| `aiowc_subscription_retry` | 失敗した更新を、再試行のスケジュールに沿ってもう一度試みます。 |
| `aiowc_subscription_renewal_reminder` | 更新が近いことをお客様に知らせます。 |
| `aiowc_subscription_cleanup` | 古い行を整理します。 |

## 開発者向けのアクションフック {#action-hooks-for-integrators}

ライフサイクル：`aiowc_subscription_created`、`_activated`、`_cancelled`、`_pending_cancel`、`_paused`、`_resumed`、`_reactivated`、`_on_hold`、`_expired`、`_rescheduled`、`_status_changed`。

支払い：`aiowc_subscription_payment_failed`、`_renewal_order_created`、`_renewal_payment_complete`、`_payment_method_updated`、`_manual_renewal_required`、および `aiowc_process_subscription_payment`。

フィルター：`aiowc_subscription_can_transition`、`_filter_payment_gateways`、`_allow_cart_mixing`、`_price_html`、`_add_to_cart_text`、`_single_add_to_cart_text`、`_add_to_cart_url`、`_customer_action`。

`aiowc_subscription_allow_cart_mixing` は、定期購入と1回限りの商品を同じカートに入れられるかどうかを決めます。これは技術的な制約ではなくストアの方針なので、フィルターになっています。

## 利用権による制限 {#entitlement-limits}

`subscriptions` はオンかオフかの利用権で、定期購入、対象の商品、更新の数に上限はありません。

## ヘルスチェック {#health-check}

テーブルが見つからない場合、または WooCommerce が有効でない場合は警告を報告し、それ以外の場合は正常に動作していると報告します。 診断のルートでは、さらに詳しい情報を確認できます。

## 既知の制限 {#known-gaps}

- **バリエーションのある定期購入の商品タイプはありません。** 定期購入の商品タイプは1つです。請求の選択肢が複数あるプランは、1つの商品のバリエーションではなく、別々の商品として作ります。
- **お客様は、モジュール自身のルートでは支払い方法を変更できません。** キャンセル、一時停止、再開、住所の更新はできます。保存済みの支払いトークンの更新は、ゲートウェイ自身の手順によります。`aiowc_subscription_payment_method_updated` は、ほかの処理が実行するために用意されています。
- 自動更新には、トークンによる請求に対応したゲートウェイが必要です。対応していない場合は `requires_manual_renewal` が設定され、お客様が更新のたびに手動で支払います。正直な代替手段ですが、ゲートウェイを選ぶ前に理解しておいてください。
- モジュールには設定の定数がないため、既定値がコードの1か所にまとまっていません。
- MRR と解約率は、選んだ期間ではなく、定期購入の全体から計算されます。わかるのは「今の全体の状態」で、「先月との比較」ではありません。

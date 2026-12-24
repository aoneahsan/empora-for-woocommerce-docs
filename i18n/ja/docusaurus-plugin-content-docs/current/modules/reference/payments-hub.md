---
id: payments-hub
title: "決済ハブ：購入後の分割払い"
sidebar_label: "決済ハブ"
description: "注文の支払いを、日程の決まった分割払いにできる後払いの決済ゲートウェイです。利用条件のルール、後払いの案内表示、プランごとのイベントログを備えています。"
keywords:
  - woocommerce bnpl
  - buy now pay later
  - installment payments
  - payment plans
format: md
---
## 概要 {#overview}

決済ハブは、WooCommerce に **後払い** の決済ゲートウェイを追加します。条件を満たすお客様は、購入手続きで支払いを分割できます。既定では2週間ごとの4回払いです。モジュールは分割払いのプランを作成し、各回の日程を組み、完了または不履行になるまで追跡します。

ゲートウェイの周辺には、後払いの提供に必要な機能があります。誰に提供するかを決める **利用条件のルール**、購入手続きの前に選択肢を知らせるための、商品ページとカートでの **案内の表示**、そしてプランに関するすべてのイベントのログです。

🔴 **本番のストアで有効にする前に、後述の「*支払いの受け取り*」をお読みください。** プランの日程作成は完成していますが、2回目以降の請求は完成していません。また、モジュールはテストモードがオンの状態で出荷されます。

## 利用条件 {#availability}

| 項目 | 値 |
| --- | --- |
| モジュールキー | `payments_hub` |
| 区分 | プレミアム |
| 利用権キー | `payments_hub` |
| 管理画面のタブ | `payments-hub` |
| 有効化のオプション | `aiowc_module_enabled_payments_hub`（オンにするまではオフ） |
| REST 名前空間 | `aiowc/v1` |
| ゲートウェイ | `woocommerce_payment_gateways` を通じて登録 |

`registerHooks()` は、REST ルートとゲートウェイを登録した後、**モジュールが有効でなければ途中で処理を終えます**。そのため、モジュールがオフでもゲートウェイは WooCommerce に登録されますが、フロントエンドのハンドラーとジョブは登録されません。

## 設定 {#settings}

設定は `GET`/`PUT /payments-hub/settings` を通じて読み書きします。最も重要なのは **`testMode` で、既定値は `true` です**。

ゲートウェイの認証情報は、`/payments-hub/credentials` を通じて別に保存されます。状態を確認するルートは、認証情報そのものを返さずに、登録されているかどうかを報告します。

## プラン {#the-plan}

| 項目 | 意味 |
| --- | --- |
| `plan_id` | プランの識別子。 |
| `total_amount` | 分割する注文の合計額。 |
| `installment_amount` | 1回あたりの支払額。 |
| `installments_count` | 分割回数。**既定では4回です。** |
| `installments_paid` | 支払い済みとして記録された回数。 |
| `payment_frequency` | `weekly`、`biweekly`、`monthly` のいずれか。既定では2週間ごとです。 |
| `status` | `active`、`completed`、`cancelled`、`defaulted` のいずれか。 |
| `next_payment_date` | 次回の支払期日。 |

各回の支払いはそれぞれ1つの行になり、支払期日、支払日、`pending`、`paid`、`failed`、`refunded` のいずれかの状態、再試行の回数、最後のエラー、ゲートウェイの取引 ID を持ちます。

## 利用条件のルール {#eligibility}

利用条件のルールは、最低注文額など、どのお客様とカートに分割払いを提供するかを決めます。`POST /payments-hub/eligibility/test` は、仮のケースを現在のルールで判定します。これにより、お客様の目に触れる前に、意図したとおりに提供されるかどうかを確認できます。

## 支払いの受け取り {#taking-payment}

本番で使う前に、必ず理解しておくべき部分です。

**プランの作成は機能します。** 購入手続きで、ゲートウェイはプランを組み立て、すべての回の日程を組み、記録します。

**各回の請求には3つの経路があり**、既定の経路では代金を受け取りません。

1. **テストモード（既定）。** `testMode` は `true` の状態で出荷されます。テストモードでは、すべての請求が、生成された `test_…` という識別子とともに、すぐに成功を返します。ゲートウェイには何も送信されません。
2. **フィルターが処理する場合。** 実際の連携ポイントは `aiowc_bnpl_process_gateway_payment` です。このフィルターを実装したストアは、保存済みのトークンに自社のゲートウェイで請求し、その結果を返すことができ、その結果が使われます。
3. 🔴 **フィルターがなく、テストモードがオフの場合（代替の処理）。** モジュールは、注文のゲートウェイが存在し、トークン化に対応していることを確認した後、**注文メモを追加し、架空の取引 ID を生成し、`aiowc_bnpl_installment_charged` を実行して、成功を返します。** ゲートウェイは **呼び出しません**。その回は `paid` となり、回数が進み、最終的にプランは完了します。**初回の支払いより後の代金は、一切受け取られていません。**

ソースコードもこの点を隠していません。請求の処理には、シミュレーションであるとのコメントが付いています。

**この欠けている部分の周辺で、モジュールが正しく行っていること** も述べておきます。足りないのはまさに請求の呼び出しであって、その周りの設計ではないことがわかるからです。保存済みの支払いトークンは、注文のメタデータから探し出され、`WC_Payment_Tokens` で解決され、使用前に **その注文のお客様本人のものであることが確認されます**。トークンの扱いは適切です。ゲートウェイがトークン化に対応しているかどうかも確認されます。配管はできていますが、お金を動かす呼び出しがありません。

**本番のストアで有効にする前に**、お使いのゲートウェイに合わせて `aiowc_bnpl_process_gateway_payment` を実装してください。実装しない場合は、分割払いを支払い方法として提示しないでください。

## 管理画面 {#admin-screen}

**決済ハブ** タブでは、概要と取引の表示、各回の支払いを含む1つのプランの表示、認証情報と設定の管理、利用条件のルールの編集とテスト、案内表示の設定、利用できるゲートウェイの一覧表示、イベントログの閲覧、テスト取引の実行を行えます。

## REST API エンドポイント {#rest-api-endpoints}

すべてのルートは `aiowc/v1` にあり、`{ success, data, message }` 形式で応答し、`manage_woocommerce` が必要です。

| メソッド | パス | 用途 |
| --- | --- | --- |
| GET | `/payments-hub/overview` | プランの件数と合計。 |
| GET | `/payments-hub/transactions` | すべてのプラン。 |
| GET | `/payments-hub/transactions/{id}` | 各回の支払いを含む1つのプラン。 |
| GET / PUT | `/payments-hub/settings` | 設定を読み書きします。 |
| POST / DELETE | `/payments-hub/credentials` | ゲートウェイの認証情報を保存、削除します。 |
| GET | `/payments-hub/credentials/status` | 認証情報が登録されているかどうか。 |
| GET / PUT | `/payments-hub/eligibility/rules` | 利用条件のルールを読み書きします。 |
| POST | `/payments-hub/eligibility/test` | 仮のお客様をルールで判定します。 |
| GET / PUT | `/payments-hub/promo/settings` | ストアフロントに表示する案内。 |
| GET | `/payments-hub/gateways` | 請求に使えるゲートウェイ。 |
| GET | `/payments-hub/logs` | プランのイベントログ。 |
| GET | `/payments-hub/diagnostics` | モジュール自身の状態の詳細。 |
| POST | `/payments-hub/test-transaction` | テスト用のプランを作成します。 |

認証情報の状態を確認するルートは、値を返すのではなく、意図的に登録の有無だけを報告します。

## WooCommerce との連携 {#woocommerce-integration}

| フック | モジュールの動作 |
| --- | --- |
| `woocommerce_payment_gateways` | 後払いのゲートウェイを登録します。 |
| `woocommerce_update_options_payment_gateways_*` | ゲートウェイの設定を保存します。 |
| `woocommerce_review_order_before_payment` | 購入手続きに分割払いの選択肢を表示します。 |
| `woocommerce_review_order_before_order_total` / `woocommerce_cart_totals_before_order_total` | 合計欄に分割払いの内訳を表示します。 |
| `wp_ajax_aiowc_bnpl_calculate_plan` と、対応する `nopriv` のアクション | お客様が選択肢を変えるたびに、プランを計算し直します。 |
| `wp_enqueue_scripts` | プランの計算に使うアセットを読み込みます。 |

`nopriv` の AJAX ハンドラーがあるのは、購入手続き中のゲストも、自分の分割払いのプランを確認できる必要があるためです。

## データベーススキーマ {#database-schema}

| テーブル | 保存する内容 |
| --- | --- |
| `{prefix}aiowc_bnpl_transactions` | プラン：注文とお客様、プラン ID、合計額と1回あたりの金額、分割回数と支払い済みの回数、頻度、状態、通貨、次回の支払期日。 |
| `{prefix}aiowc_bnpl_installments` | 各回の支払い：回、金額、支払期日と支払日、状態、再試行の回数、最後のエラー、ゲートウェイの取引 ID。 |
| `{prefix}aiowc_bnpl_logs` | プランのイベント：種類、メッセージ、コンテキスト。 |

## バックグラウンドジョブ {#background-jobs}

| フック | 処理内容 |
| --- | --- |
| `aiowc_bnpl_process_due_installments` | 支払期日を迎えた回を探し、それぞれの処理をスケジュールします。 |
| `aiowc_bnpl_process_installment` | 1回分の支払いを処理します。 |
| 支払い遅延のジョブ | 支払われなかった回を、不履行になるまで処理します。 |

これらは Action Scheduler で動きます。まとめて処理するジョブが1回分ごとに1つのアクションをスケジュールするのは適切な作りで、遅い請求や失敗した請求がほかの処理を止めることはありません。

## 開発者向けのアクションフック {#action-hooks-for-integrators}

| フック | 用途 |
| --- | --- |
| `aiowc_bnpl_process_gateway_payment` | 🔴 **フィルター。分割払いの請求を実際に行う連携ポイントです。** 支払いを受け取るには結果の配列を返します。`null` を返すと、モジュールは上記の、何も請求しない経路に進みます。 |
| `aiowc_bnpl_installment_charged` | 1回分の支払いが、請求済みとして記録されたとき。 |
| `aiowc_bnpl_plan_defaulted` | プランが不履行になったとき。 |

## 利用権による制限 {#entitlement-limits}

`payments_hub` はオンかオフかの利用権で、プランや分割払いの数に上限はありません。分割の回数と頻度はストアの設定です。

## ヘルスチェック {#health-check}

モジュールの診断ルートが、認証情報の有無を含む設定の状態を報告します。

## 既知の制限 {#known-gaps}

- 🔴 **そのままの状態では、2回目以降の支払いは実際には請求されません。** `testMode` がオン（既定）の場合、すべての請求はシミュレーションの成功です。テストモードがオフで、`aiowc_bnpl_process_gateway_payment` フィルターが実装されていない場合、モジュールは **ゲートウェイを呼び出さずに**、注文メモを書き、取引 ID を作り出し、その回を支払い済みにします。実際の代金で分割払いを提供する前に、必ずこのフィルターを実装してください。
- モジュールは分割払いを提供しますが、信用審査は行いません。利用条件は、注文額とお客様についてのストア独自のルールであり、支払い能力の確認ではありません。多くの法域では、これは消費者信用に関する規制に関わり、その対応はストアの責任です。
- ゲートウェイは、有効かどうかの確認より先に WooCommerce に登録されます。そのため、モジュール自体がオフでも、WooCommerce の決済設定の一覧に表示されることがあります。
- 支払い遅延の処理はプランを `defaulted` にしますが、未払いの残額を回収したり、注文を取り消したりする処理はありません。

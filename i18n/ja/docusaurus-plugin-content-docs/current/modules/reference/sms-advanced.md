---
id: sms-advanced
title: "SMS マーケティングと通知"
description: "ご自身の Twilio アカウントを使って、お客様に SMS を送信します。同意を得た登録者の一覧、即時または予約のキャンペーン、注文の状態が変わったときの自動メッセージに対応します。"
keywords:
  - woocommerce sms
  - twilio integration
  - sms campaigns
  - order notifications
format: md
---
## 概要 {#overview}

SMS モジュールは、Twilio を通じてショップから SMS を送信します。対応するのは3つです。購入手続きでの同意と受信したキーワードから作られる登録者の一覧、すぐに送信することも予約することもできるマーケティングキャンペーン、そして同意したお客様への注文の状態の自動メッセージです。

すでに Twilio アカウントをお持ちのストアに向いています。モジュール自体は認証情報を持っておらず、Account SID、認証トークン、送信元番号を入力するまで、何も送信しません。

受信したメッセージにも対応します。お客様が登録済みのキーワードを送信元番号に送ると、配信への同意や停止ができ、クーポンコードや決まった返信を受け取ることもできます。

お客様が注文のお知らせを WhatsApp で受け取りたい場合は、専用のアカウントとメッセージテンプレートを使う別のモジュール [WhatsApp Cloud メッセージ](/modules/reference/whatsapp-advanced) があります。

パキスタンのショップで、Twilio アカウントを使わずに、自分の Android スマートフォンと SIM から SMS を送りたい場合は、Zaions の別のアプリ [SMS App](/ecosystem/smsapp) を使えます。このモジュールの一部ではありません。

## 利用条件 {#availability}

| 項目 | 値 |
| --- | --- |
| モジュールキー | `sms-advanced` |
| 区分 | プレミアム |
| 利用権キー | `sms-advanced` |
| 管理画面のタブ | `sms`（**マーケティングとメール** の下） |
| 有効化のオプション | `aiowc_module_enabled_sms-advanced`（オンにするまではオフ） |
| REST 名前空間 | `aiowc/v1` |

モジュールを有効にすると、後述の4つのテーブルが作成され、既定値が登録され、2つのバックグラウンドジョブがスケジュールされます。無効にするとジョブのスケジュールは解除されます。アンインストールすると、テーブルと設定の行が削除されます。

すべてのフックと REST ルートは、利用権で保護されています。ライセンスに `sms-advanced` の利用権がない場合、`registerHooks()` はすぐに処理を終えるので、そのようなストアではルート自体が登録されません。

## 設定 {#settings}

1つにまとめたオプション行 `aiowc_sms_settings` に、自動読み込みをオフにして保存されます。以前のキーごとのオプション `aiowc_sms_<key>` は、最初の読み込み時に移行されます。

| 保存キー | 既定値 | 意味 |
| --- | --- | --- |
| `enable_sms` | `true` | 送信の全体スイッチ。 |
| `twilio_account_sid` | `''` | Twilio の Account SID。 |
| `twilio_auth_token` | `''` | Twilio の認証トークン。REST では書き込み専用で、空の値を送信すると保存済みの値が維持されます。 |
| `from_number` | `''` | 送信元番号。E.164 形式です。 |
| `opt_in_required` | `true` | ストアまたはキーワードで登録した番号にだけ送信します。 |
| `message_retention` | `180` | クリーンアップジョブが削除するまで、メッセージの履歴を保存する日数。保存時に1～3650の範囲に収められます。 |

SID、トークン、送信元番号のいずれかが欠けている場合、`SMSGatewayService::send()` は `no_credentials` で送信を拒否し、ヘルスチェックは警告を報告します。

## 管理画面 {#admin-screen}

**SMS** タブは1つの画面で、下位のタブはありません。

- **接続**：接続されているかどうか、プロバイダー、送信元番号、送信がオフの場合はその旨の表示。
- **アカウントの残高**：Twilio が報告する残高、または読み取れなかった理由。
- **プロバイダーの設定**：上記の6つの設定のフォーム。送信前にブラウザーで検証されます。
- **テスト SMS を送信**：入力した番号にメッセージを1通送信するダイアログ。認証情報が機能するかを確認できます。

この画面は、`GET /sms/status`、`GET /sms/settings`、`PUT /sms/settings`、`POST /sms/send-test` の4つのルートを呼び出します。キャンペーン、キーワード、登録者、分析の画面はありません。[既知の制限](#known-gaps) をご覧ください。

## キーワードのアクション {#keyword-actions}

キーワードの行にはアクションが設定されています。受信のハンドラーは、メッセージの本文で最初に見つかったキーワードを使い、大文字と小文字は区別しません。

| アクション | 効果 |
| --- | --- |
| `opt_in` | 送信してきた番号を登録します。 |
| `opt_out` | 送信してきた番号への配信を停止します。 |
| `coupon` | キーワードのクーポンコードを返信します。 |
| `info` / `custom` | キーワードの返信テンプレートを返信します。 |

## REST API エンドポイント {#rest-api-endpoints}

すべてのルートは `aiowc/v1` にあります。特に記載がない限り `manage_woocommerce` が必要で、Cookie で認証されたリクエストでは REST nonce も必要です。応答は `{ success, data, message }` 形式です。

| メソッド | パス | 用途 | 必須の引数 |
| --- | --- | --- | --- |
| GET | `/sms/settings` | 上記の設定を取得します。 | – |
| PUT / PATCH / POST | `/sms/settings` | 上記の設定を更新します。送信した項目だけが書き込まれます。 | – |
| GET | `/sms/status` | 接続の状態、送信元番号、Twilio の残高。 | – |
| POST | `/sms/send-test` | メッセージを1通すぐに送信します。 | `phone`、`message` |
| GET | `/sms/campaigns` | キャンペーンの一覧を取得します。 | – |
| POST | `/sms/campaigns` | キャンペーンを作成します。 | – |
| POST | `/sms/campaigns/{id}/send` | キャンペーンを、対象のセグメントに向けてすぐに送信待ちにします。 | `id` |
| POST | `/sms/campaigns/{id}/schedule` | キャンペーンを将来の日時に予約します。 | `id`、`scheduled_for` |
| GET | `/sms/analytics` | `days`（既定は30）の期間のメッセージの統計。 | – |
| GET | `/sms/keywords` | 受信キーワードの一覧を取得します。 | – |
| POST | `/sms/keywords` | キーワードを作成します。 | – |
| DELETE | `/sms/keywords/{id}` | キーワードを削除します。 | `id` |
| POST | `/sms/subscribe` | 番号を登録します。ゲストも使えます。REST nonce が必要で、1分あたり30リクエストまでです。 | `phone` |
| POST | `/sms/opt-out` | 番号への配信を停止します。登録と同じ保護があります。 | `phone` |
| POST | `/sms/webhook` | Twilio の受信メッセージの webhook。共通の形式ではなく、TwiML で応答します。 | – |

webhook のルートは、Twilio から送られるため、認証のないリクエストを受け付けます。リクエストごとに、保存済みの認証トークンで `X-Twilio-Signature` の HMAC を計算し直し、一定時間の比較で照合して認証します。この確認に失敗したリクエストは、`403 invalid_signature` で拒否されます。

## WooCommerce との連携 {#woocommerce-integration}

| フック | モジュールの動作 |
| --- | --- |
| `woocommerce_checkout_after_terms_and_conditions` | 購入手続きのフォームに、SMS の受信に同意するチェックボックスを表示します。 |
| `woocommerce_checkout_create_order` | チェックが入っている場合に、請求先の電話番号を登録し、注文に `_aiowc_sms_opt_in` を記録します。 |
| `woocommerce_order_status_changed` | 請求先の番号が有効な登録者の場合に、状態のメッセージを送信待ちにします。 |

注文のメッセージは、`processing`、`completed`、`on-hold`、`cancelled`、`refunded` で作成されます。ほかの状態では作成されません。リクエストの中で直接送信されることはなく、メッセージは送信待ちに入り、cron が順に送信します。

**ショートコード** `[aiowc_sms_subscribe]` は登録フォームを表示し、その POST は `init` で処理されます。

## データベーススキーマ {#database-schema}

| テーブル | 保存する内容 |
| --- | --- |
| `{prefix}aiowc_sms_subscribers` | 電話番号ごとに1行：状態、同意と停止の日時、ユーザー ID（任意）。 |
| `{prefix}aiowc_sms_campaigns` | キャンペーンの文面、セグメント、予約、状態、送信・配信・失敗の件数。 |
| `{prefix}aiowc_sms_messages` | 送信待ち、送信済み、受信のすべてのメッセージ。Twilio の SID とエラーの内容を含みます。 |
| `{prefix}aiowc_sms_keywords` | キーワード、アクション、返信テンプレート、クーポンコード（任意）。 |

## バックグラウンドジョブ {#background-jobs}

| フック | 間隔 | 処理内容 |
| --- | --- | --- |
| `aiowc_sms_send_queue` | 5分（`aiowc_every_5_minutes`。ジョブが追加します） | 1回につき最大50件の送信待ちメッセージを送信し、キャンペーンの件数を更新します。 |
| `aiowc_sms_cleanup` | 毎日 | `message_retention` 日より古い配信済みのメッセージを削除します。また、送信中または予約済みのキャンペーンを、件数から終了が確認できた時点で完了にします。 |

## 利用権による制限 {#entitlement-limits}

`sms-advanced` はオンかオフかの利用権です。メッセージ数の割り当てはありません。実際の上限は Twilio のアカウントの残高と料金で、管理画面が残高を読み取るのはそのためです。ライセンスのプランごとの上限（商品、注文、お客様、書き出し）は、このモジュールには適用されません。

## ヘルスチェック {#health-check}

テーブルが見つからない場合、WooCommerce が有効でない場合、または SID、認証トークン、送信元番号のいずれかが空の場合は、警告を報告します。それ以外の場合は、正常に動作していると報告します。

## 既知の制限 {#known-gaps}

- 管理画面で扱えるのは、接続、設定、テスト送信だけです。キャンペーン、キーワード、登録者、メッセージの記録は REST で利用できますが、画面はありません。
- キャンペーンのセグメントは、キャンペーンの行に自由形式の JSON として保存されます。セグメントを作成するための画面はありません。
- ゲートウェイは Twilio だけです。`SMSGatewayService` は Twilio の API に直接送信し、プロバイダーを切り替える仕組みはありません。

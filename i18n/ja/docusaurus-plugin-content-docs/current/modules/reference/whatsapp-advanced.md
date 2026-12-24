---
id: whatsapp-advanced
title: "WhatsApp Cloud メッセージ"
description: "WooCommerce を WhatsApp Business Cloud API に接続します。連絡先リスト、送信待ちのメッセージ、テンプレートの同期、署名付きの Webhook、チャットボタンに対応します。"
keywords:
  - woocommerce whatsapp
  - whatsapp business api
  - order notifications
  - chat button
format: md
---
## 概要 {#overview}

WhatsApp モジュールは、ストアを WhatsApp Business Cloud API に接続します。連絡先リストを管理し、送信するメッセージをためて予定に沿って送り、ビジネスアカウントの承認済みテンプレートを同期し、署名付きの Webhook で受信イベントを受け取ります。ストアに「WhatsApp でチャット」のボタンを表示することもできます。

WhatsApp Business アカウント、電話番号 ID、Meta の永続的なアクセストークンをすでに持っているストアに向いています。これらを入力するまで、何も送信されません。

注文状態のメッセージは、自由な文章ではなく **テンプレート** で送信されます。企業から会話を始める場合、WhatsApp は承認済みのテンプレートしか認めていないためです。

## 利用条件 {#availability}

| 項目 | 値 |
| --- | --- |
| モジュールキー | `whatsapp-advanced` |
| 区分 | プレミアム |
| 利用権キー | `whatsapp-advanced` |
| 管理画面のタブ | `whatsapp`（**マーケティングとメール** の下） |
| 有効化のオプション | `aiowc_module_enabled_whatsapp-advanced`（オンにするまではオフ） |
| REST 名前空間 | `aiowc/v1` |

モジュールを有効にすると、後述の3つのテーブルが作成され、既定値が保存され、2つのジョブがスケジュールされます。ライセンスに `whatsapp-advanced` が含まれない場合、`registerHooks()` はすぐに終了するので、フックもルートも存在しません。

## 設定 {#settings}

オプション行 `aiowc_wa_settings` にまとめて保存されます。3つの秘密の値は、REST では書き込み専用です。空の値を送ると保存済みの値がそのまま残り、読み取りでは、値の代わりに `*_set` の真偽値が返ります。

| 保存されるキー | 既定値 | 意味 |
| --- | --- | --- |
| `enable_whatsapp` | `true` | 送信全体の切り替え。 |
| `phone_number_id` | `''` | メッセージの送信元になる Cloud API の電話番号 ID。 |
| `access_token` | `''` | Meta のアクセストークン。書き込み専用です。 |
| `business_account_id` | `''` | テンプレートの同期に使う WhatsApp Business アカウントの ID。 |
| `business_phone` | `''` | チャットボタンと `wa.me` のリンクに使う公開の番号。 |
| `webhook_verify_token` | `''` | 最初に1回だけ行う `GET` の登録の確認を守ります。書き込み専用です。 |
| `app_secret` | `''` | Meta のアプリシークレット。受信イベントの署名の検証に使います。書き込み専用です。 |
| `enable_chat_button` | `true` | チャットボタンを表示します。 |
| `chat_button_label` | `''` | ボタンの文字。空の場合は「WhatsApp でチャット」になります。 |
| `notify_order_status` | `true` | 注文の状態が変わったときに、テンプレートを送信します。 |
| `status_templates` | `processing → order_confirmed`、`completed → order_delivered`、`shipped → order_shipped` | 注文の状態ごとに送るテンプレート。 |

`webhook_verify_token` と `app_secret` は、別々の確認に使う別々の値で、どちらも必要です。前者は、Webhook を最初に登録するときに Meta が送り返す値です。後者は、その後のイベントが本当に Meta から届いたことを証明します。

## 管理画面 {#admin-screen}

**WhatsApp** タブには、3つのサブタブがあります。

**接続** には、モジュールが接続済みかどうか（電話番号 ID とアクセストークンの両方があるか）、ビジネスアカウントと電話番号、`wa.me` のチャットの URL、Meta に登録する Webhook の URL、検証トークンとアプリシークレットが設定済みかどうか、状態ごとのテンプレートの数、テンプレートを最後に同期した日時、状態ごとの連絡先の数が表示されます。

**テンプレート** には、同期したテンプレートが並び、再同期を実行できます。

**自動化** には、上記の項目があります。

## メッセージと連絡先 {#messages-and-contacts}

連絡先は1つの電話番号で、状態（有効になるまでは `pending`）、任意の WhatsApp ID、名前、任意で結び付けたユーザーを持ちます。

送信するメッセージが、ページのリクエストの中で直接送られることはありません。状態 `queued` でメッセージのテーブルに書き込まれ、送信のジョブがまとめて送ります。各メッセージには WhatsApp のメッセージ ID が記録され、Webhook の報告に合わせて、送信、配信、既読の日時も記録されます。

注文状態のメッセージは、請求先の電話番号が **有効な** 連絡先と一致する場合にだけ送信待ちになります。受け取りに同意していないお客様には送信されません。

## Webhook {#webhook}

2つのルートが1つのパスを共有します。Meta が認証なしで呼び出すため、どちらも公開されています。

- `GET /whatsapp/webhook` は、`hub_verify_token` が `webhook_verify_token` と一致する場合に、チャレンジの値を返して Meta の登録の確認に応答します。
- `POST /whatsapp/webhook` は、内容をハンドラーに渡す前に、Meta の `X-Hub-Signature-256` を検証します。これは、リクエスト本文そのものを `app_secret` で計算した HMAC-SHA256 で、比較は一定時間で行われます。**アプリシークレットが設定されていない場合は、すべて拒否されます。** イベントには `403 whatsapp_app_secret_missing` が返るため、受信イベントを使うには、シークレットの設定が必要です。

## REST API エンドポイント {#rest-api-endpoints}

すべてのルートは `aiowc/v1` にあります。2つの Webhook のルートを除き、すべて `manage_woocommerce` が必要で、Cookie で認証されたリクエストには REST の nonce も必要です。応答は `{ success, data, message }` 形式です。

| メソッド | パス | 用途 | 必須の引数 |
| --- | --- | --- | --- |
| GET | `/whatsapp/status` | 接続の状態、Webhook の URL、認証情報の印、テンプレートと連絡先の数。 | – |
| GET | `/whatsapp/settings` | 設定。秘密の値は `*_set` の印だけになります。 | – |
| PUT / PATCH / POST | `/whatsapp/settings` | 設定を更新します。秘密の値が空の場合は、保存済みの値が残ります。 | – |
| POST | `/whatsapp/send` | 通常の文章のメッセージを、番号あてに送信待ちにします。 | `to`、`body` |
| POST | `/whatsapp/template/send` | テンプレートのメッセージを送信待ちにします。`variables` と `lang` を指定できます。 | `to`、`template` |
| GET | `/whatsapp/templates` | 手元に保存されているテンプレート。 | – |
| POST | `/whatsapp/templates/sync` | ビジネスアカウントからテンプレートを取り込みます。 | – |
| GET | `/whatsapp/webhook` | Meta の登録の確認。共通の形式ではなく、チャレンジの値をそのまま返します。 | – |
| POST | `/whatsapp/webhook` | 受信イベント。署名で認証されます。 | – |

## WooCommerce との連携 {#woocommerce-integration}

| フック | モジュールの動作 |
| --- | --- |
| `woocommerce_order_status_changed` | 新しい状態に対応するテンプレートを、有効な連絡先にだけ送信待ちにします。 |
| `wp_footer` | `wa.me/{number}` へのチャットボタンを表示します。 |

`notify_order_status` がオフの場合や、状態とテンプレートの対応が空の場合、注文のハンドラーは登録されません。チャットボタンも、オフの場合やビジネスの電話番号が設定されていない場合は登録されません。

**ショートコード** `[aiowc_whatsapp_button]` は、同じチャットのリンクをコンテンツの中に置きます。

## データベーススキーマ {#database-schema}

| テーブル | 保存する内容 |
| --- | --- |
| `{prefix}aiowc_whatsapp_contacts` | 電話番号ごとに1行：WhatsApp ID、名前、結び付けたユーザー、同意した日時、最後のメッセージ、状態。番号は一意です。 |
| `{prefix}aiowc_whatsapp_messages` | 送信待ち、送信済み、受信のすべてのメッセージ。テンプレート、変数、WhatsApp ID、エラー、送信、配信、既読の日時を含みます。 |
| `{prefix}aiowc_whatsapp_templates` | 同期したテンプレート：名前（一意）、言語、カテゴリー、本文、変数、状態、最後に同期した日時。 |

## バックグラウンドジョブ {#background-jobs}

| フック | 間隔 | 処理内容 |
| --- | --- | --- |
| `aiowc_whatsapp_send_queue` | 5分（ジョブが追加する `aiowc_every_5_minutes`） | 1回につき最大50件の送信待ちのメッセージを送ります。 |
| `aiowc_whatsapp_sync_templates` | 毎日 | 承認済みのテンプレートをビジネスアカウントから取り込みます。 |

## 利用権による制限 {#entitlement-limits}

`whatsapp-advanced` はオンかオフかの利用権で、メッセージの数に制限はありません。実際の上限は、Meta 自身の会話の料金とレート制限、そしてテンプレートの承認です。モジュールが送れるのは、ビジネスアカウントで承認済みのテンプレートだけです。

## 既知の制限 {#known-gaps}

- 連絡先を管理する画面はありません。連絡先は、受信イベントと送信のルートによって作成されます。同意の登録や取り消しを行う画面もありません。
- メッセージの記録にも画面はありません。配信と既読の日時は記録されますが、データベースからしか確認できません。
- テンプレートの _作成_ には対応していません。テンプレートは Meta から取り込むだけで、送ることはありません。

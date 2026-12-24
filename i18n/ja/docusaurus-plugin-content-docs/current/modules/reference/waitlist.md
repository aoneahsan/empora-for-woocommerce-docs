---
id: waitlist
title: "商品の入荷待ちリスト"
description: "よりシンプルな再入荷の受付です。同意のチェックボックスは1つ、商品やバリエーションごとの登録フォームがあり、再入荷のメールは自動でも、好きなときにも送れます。"
keywords:
  - woocommerce waitlist
  - out of stock
  - back in stock email
  - product interest
format: md
---
## 概要 {#overview}

入荷待ちリストモジュールを使うと、買い物客が在庫切れの商品に登録し、商品が戻ったときにメールを受け取れます。登録フォームは商品ページに表示され、登録は商品またはバリエーションごとに保管されます。メールは、在庫が戻ったときに自動で送るか、管理画面から好きなときに送ります。

在庫切れの商品で順番待ちを受け付け、「再入荷しました」のメールを送るタイミングを自分で決めたいストアに向いています。遅延の設定は、何百人ものお客様に知らせる前に、入荷を確認できるようにするためのものです。

[再入荷のお知らせ](/modules/reference/stock-alerts) と役割が重なります。そちらは、ダブルオプトイン、需要の分析、通知の記録を備えています。このモジュールは2つのうちシンプルなほうで、同意は必須のチェックボックス1つだけ、登録の確認の手順はありません。

## 利用条件 {#availability}

| 項目 | 値 |
| --- | --- |
| モジュールキー | `waitlist` |
| 区分 | プレミアム |
| 利用権キー | `waitlist` |
| 管理画面のタブ | `waitlist`（**商品ページ** の下） |
| 有効化のオプション | `aiowc_module_enabled_waitlist`（オンにするまではオフ） |
| REST 名前空間 | `aiowc/v1` |

モジュールを有効にすると、後述の2つのテーブルが作成され、既定値が保存され、2つのジョブがスケジュールされます。無効にすると、ジョブは解除されます。

## 設定 {#settings}

オプション行 `aiowc_waitlist_settings` に保存され、自動読み込みはオフです。既定値が書き込まれるのは、この行が空の場合だけです。

| 保存されるキー | 既定値 | 意味 |
| --- | --- | --- |
| `enable_waitlist` | `true` | 新しい登録を受け付けます。オフの場合、登録はすべて `waitlist_disabled` で失敗します。 |
| `require_login` | `false` | ゲストの登録を `login_required` で拒否します。 |
| `auto_notify` | `true` | 在庫が戻ったときに自動で送信します。オフの場合、管理画面からの操作でだけ送信されます。 |
| `notification_delay` | `0` | 再入荷から送信までの待ち時間（分）。0より大きい場合、その場で送信せず、1回限りのイベントをスケジュールします。 |
| `max_waitlist_size` | `0` | 商品ごとの上限。`0` は上限なし。いっぱいのリストは `waitlist_full` で拒否します。 |

## 登録 {#joining}

`WaitlistService::joinWaitlist()` は、次の順番で確認し、それぞれ別のエラーコードで拒否します。無効なメールアドレス、同意がない、モジュールが無効、`require_login` がオンのときのゲスト、存在しない商品、**すでに在庫のある** 商品、その商品のリストにすでにあるアドレス、`max_waitlist_size` に達したリスト。すべてを通ってはじめて、状態 `active` と同意の記録とともに登録が書き込まれます。

## 管理画面 {#admin-screen}

**商品の入荷待ちリスト** タブでは、再入荷のメールを送信します。商品 ID と、必要であればバリエーション ID を入力し、**待っている方を表示** または **待っている全員に知らせる** を押します。前者はその商品の `GET /waitlist/entries` を読み取り、後者は確認の後に送信されます。画面には、本物のメールが実際のお客様に届き、取り消せないことがはっきり書かれています。送信後は、送信できた数と失敗した数が表示されます。

## REST API エンドポイント {#rest-api-endpoints}

すべてのルートは `aiowc/v1` にあり、`{ success, data, message }` 形式で応答します。

| メソッド | パス | 用途 | 権限 | 必須の引数 |
| --- | --- | --- | --- | --- |
| POST | `/waitlist/join` | 商品またはバリエーションの入荷待ちリストに登録します。 | ゲストも可、REST の nonce、1分に30リクエスト | `product_id`、`email`、`consent` |
| DELETE | `/waitlist/{id}/leave` | 登録を取り消します。ログイン中のユーザー本人の登録かどうかを確認します。 | ログイン中のユーザー | `id` |
| GET | `/waitlist/my-items` | ログイン中のユーザーご自身の登録。 | ログイン中のユーザー | – |
| GET | `/waitlist/entries` | 登録の一覧（ページ分け）。`product_id` で絞り込めます。`per_page` の上限は50、既定値は20です。 | `manage_woocommerce` | – |
| POST | `/waitlist/notify-all` | 商品を待っている全員にメールを送ります。すぐに送信し、`sent` と `failed` を返します。 | `manage_woocommerce` | `product_id` |
| GET | `/waitlist/settings` | 設定を読み取ります。 | `manage_woocommerce` | – |
| PUT / PATCH / POST | `/waitlist/settings` | 設定を更新します。 | `manage_woocommerce` | – |

`notify-all` は、実行した時点で商品の在庫がなければ何もせず、0件と報告します。

## WooCommerce との連携 {#woocommerce-integration}

| フック | 優先度 | モジュールの動作 |
| --- | --- | --- |
| `woocommerce_single_product_summary` | 32 | 登録フォームを表示します。 |
| `woocommerce_product_set_stock_status` | 10 | `instock` になると、その商品の通知を始めます。 |
| `woocommerce_variation_set_stock_status` | 10 | `instock` になると、そのバリエーションと親商品の通知を始めます。 |

どちらの在庫のフックも `auto_notify` に従います。`notification_delay` が0より大きい場合は、その場で送信せず、`aiowc_waitlist_check_stock` イベントを1回だけスケジュールします。

**ショートコード** `[aiowc_waitlist_form]` は、商品ページ以外に登録フォームを表示します。

メールは `wp_mail()` で送信されます。

## データベーススキーマ {#database-schema}

| テーブル | 保存する内容 |
| --- | --- |
| `{prefix}aiowc_waitlists` | 待っている買い物客ごとに1行：商品、バリエーション、ユーザー ID、メールアドレス、状態、同意、お知らせした日時。 |
| `{prefix}aiowc_waitlist_notifications` | 送信した通知ごとに1行。`opened_at` 列があります。 |

## バックグラウンドジョブ {#background-jobs}

| フック | 間隔 | 処理内容 |
| --- | --- | --- |
| `aiowc_waitlist_check_stock` | 1時間ごと | 有効な登録のある商品を調べ、在庫が戻ったものを知らせます。`auto_notify` がオフの場合は、すぐに終了します。 |
| `aiowc_waitlist_cleanup` | 毎日 | 古い登録を削除します。 |

## 利用権による制限 {#entitlement-limits}

`waitlist` はオンかオフかの利用権で、数値の上限はありません。数値の制限は、ストアの設定である `max_waitlist_size` と、登録の一覧のルートの1ページ50行の上限です。

## ヘルスチェック {#health-check}

テーブルが見つからない場合、または WooCommerce が有効でない場合は警告を報告し、それ以外の場合は正常に動作していると報告します。

## 既知の制限 {#known-gaps}

- 通知のテーブルには `opened_at` 列がありますが、何も書き込まれません。開封の記録はありません。

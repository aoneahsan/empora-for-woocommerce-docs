---
id: stock-alerts
title: "再入荷のお知らせ"
description: "より本格的な再入荷通知のモジュールです。ダブルオプトイン付きの通知フォーム、再入荷時のメール、すべての通知の記録、待たれている商品のレポートを備えています。"
keywords:
  - woocommerce back in stock
  - notify me
  - stock alerts
  - restock email
format: md
---
## 概要 {#overview}

再入荷のお知らせモジュールは、在庫切れの商品に「再入荷を知らせる」フォームを表示し、待っている人の一覧を保管し、商品が戻ったときにメールを送ります。通常の商品にも、バリエーションのある商品の個々のバリエーションにも対応します。

在庫切れのページで売り上げを逃していて、実際にどの商品が待たれているのかを知りたいストアに向いています。モジュールはその需要も集計するので、待っている人の一覧が、そのまま仕入れの手がかりになります。

[商品の入荷待ちリスト](/modules/reference/waitlist) は、同じことをよりシンプルに行います。同意のチェックボックスが1つだけで、登録の確認も需要のレポートもありません。

登録は、確認のクリックがあって初めて有効になるように設定できます（ダブルオプトイン。既定でオン）。すべての通知メールには、ログインしなくても使える配信停止のリンクが付きます。

## 利用条件 {#availability}

| 項目 | 値 |
| --- | --- |
| モジュールキー | `stock_alerts` |
| 区分 | プレミアム |
| 利用権キー | `stock_alerts` |
| 管理画面のタブ | `stock-alerts`（**商品ページ** の下） |
| 有効化のオプション | `aiowc_module_enabled_stock_alerts`（オンにするまではオフ） |
| REST 名前空間 | `aiowc/v1` |

モジュールを有効にすると、後述の2つのテーブルが作成され、既定値が保存され、2つのジョブが Action Scheduler の `aiowc` グループにスケジュールされます。無効にすると、ジョブは解除されます。

## 設定 {#settings}

オプション行 `aiowc_bis_settings` にまとめて保存され、自動読み込みはオフです。

| 保存されるキー | 既定値 | 意味 |
| --- | --- | --- |
| `enable_guest_subscriptions` | `true` | ログインしていない買い物客からの登録を受け付けます。 |
| `require_double_optin` | `true` | メールで届く確認リンクを開いて初めて、登録が有効になります。 |
| `batch_size` | `50` | 1つの商品について、1回の処理で送信する通知の上限。 |
| `auto_unsubscribe_after_days` | `90` | クリーンアップのジョブが古い登録を削除するまでの日数。 |
| `show_waitlist_count` | `false` | すでに待っている人数を商品ページに表示します。 |

## 管理画面 {#admin-screen}

**在庫通知** タブは1つの画面です。再入荷通知の登録がページ分けされた表で並び、メールアドレスの検索欄と、_再入荷待ち_、_お知らせ済み_、_配信停止_、_すべて_ の状態フィルターがあります。各行には、登録した日時、商品（バリエーションがある場合はその ID も）、お客様のメールアドレス、状態、お知らせした日時が表示されます。

この画面は `GET /stock-alerts/subscriptions` を、`page`、`per_page`、`status`、`search` を付けて呼び出します。後述の需要の分析と通知の履歴のルートには、画面がありません。

## 登録の状態 {#subscription-states}

| 状態 | 意味 |
| --- | --- |
| `active` | 商品が戻るのを待っています。 |
| `notified` | 再入荷のメールを送信済みです。 |
| `unsubscribed` | お客様が停止したか、期間が過ぎてクリーンアップのジョブが停止しました。 |

ダブルオプトインがオンの場合、新しい行は `optin_token` 付きで書き込まれ、`optin_confirmed_at` が設定されるまで通知されません。`NotificationService` は、ダブルオプトインが必要な場合、確認済みの登録だけを読み取ります。

## 配信停止と確認のリンク {#unsubscribe-and-confirmation-links}

配信停止のリンクはメールソフトから開かれるため、WordPress の nonce は使えません。nonce はセッションに結び付いていて、1日以内に期限が切れるからです。その代わりに、モジュールは `wp_hash()` の `nonce` スキームを使い、メールアドレス、商品 ID、バリエーション ID からトークンを作ります。このトークンが本人の証明になります。もしトークンがなければ、ハンドラーはクエリ文字列のアドレスと商品 ID をそのまま受け入れることになり、誰でもほかの人の登録を停止できてしまいます。

ハッシュ化の前に、双方がアドレスを `sanitize_email()` で正規化し、ID を整数に変換します。ハンドラーは URL デコード済みのアドレスを受け取り、リンクを作る側は保存されたままのアドレスを受け取るためです。

## REST API エンドポイント {#rest-api-endpoints}

すべてのルートは `aiowc/v1` にあり、`{ success, data, message }` 形式で応答します。 管理者用のルートには `manage_woocommerce` が必要で、Cookie で認証されたリクエストには REST の nonce も必要です。

| メソッド | パス | 用途 | 権限 | 必須の引数 |
| --- | --- | --- | --- | --- |
| GET | `/stock-alerts/subscriptions` | 登録の一覧（ページ分け）。`status`、`product_id`、`search` で絞り込めます。 | `manage_woocommerce` | – |
| GET | `/stock-alerts/subscriptions/{id}` | 1件の登録を読み取ります。 | `manage_woocommerce` | – |
| DELETE | `/stock-alerts/subscriptions/{id}` | 1件の登録を削除します。 | `manage_woocommerce` | – |
| GET | `/stock-alerts/demand` | 全商品の需要：上位の商品、合計、通知の統計。 | `manage_woocommerce` | – |
| GET | `/stock-alerts/demand/{product_id}` | 1つの商品の需要：待っている人数、在庫状況、購入への転換、傾向。 | `manage_woocommerce` | – |
| GET | `/stock-alerts/notifications` | 通知の履歴。`status`、`product_id`、`search` で絞り込めます。 | `manage_woocommerce` | – |
| GET | `/stock-alerts/settings` | 上記の設定を読み取ります。 | `manage_woocommerce` | – |
| PUT / PATCH / POST | `/stock-alerts/settings` | 上記の設定を更新します。 | `manage_woocommerce` | – |
| POST | `/stock-alerts/subscribe` | アドレスを商品またはバリエーションに登録します。`201` を返します。 | ゲストも可、REST の nonce、1分に30リクエスト | `product_id`、`email` |
| POST | `/stock-alerts/unsubscribe` | 商品への登録を停止します。 | 公開、1分に120リクエスト | `email`、`product_id` |
| POST | `/stock-alerts/confirm` | ダブルオプトインの登録を、トークンで確認します。 | 公開、1分に120リクエスト | `token` |

## WooCommerce との連携 {#woocommerce-integration}

| フック | 優先度 | モジュールの動作 |
| --- | --- | --- |
| `woocommerce_single_product_summary` | 31 | 通知フォームを表示します。通常の商品で、在庫切れの場合だけです。 |
| `woocommerce_after_variations_form` | 10 | バリエーションのある商品に、バリエーション用の通知フォームを表示します。 |
| `wp_enqueue_scripts` | 10 | ストア側のアセットを読み込みます。 |
| `wp_loaded` | 10 | JavaScript を使わないフォームの送信を処理します。 |
| `wp_ajax_aiowc_bis_subscribe` / `wp_ajax_nopriv_aiowc_bis_subscribe` | 10 | ログイン中の買い物客とゲストの、AJAX での登録を処理します。 |
| `init` | 10 | メールの配信停止と確認のリンクを処理します。 |

通知メールは `wp_mail()` で送信されるので、ストアがすでに使っているメールの送信方法がそのまま使われます。

## データベーススキーマ {#database-schema}

| テーブル | 保存する内容 |
| --- | --- |
| `{prefix}aiowc_stock_subscriptions` | 待っている買い物客ごとに1行：商品、バリエーション、メールアドレス、ユーザー ID、状態、オプトインのトークンと確認、お知らせした日時。 |
| `{prefix}aiowc_stock_notification_log` | すべての通知の試行。状態とエラーメッセージを含みます。 |

## バックグラウンドジョブ {#background-jobs}

| フック | 間隔 | グループ | 処理内容 |
| --- | --- | --- | --- |
| `aiowc_bis_stock_check` | 30分 | `aiowc` | 待っている人がいて在庫が戻った商品を探し、通知をまとめて送信します。 |
| `aiowc_bis_cleanup` | 毎日 | `aiowc` | `auto_unsubscribe_after_days` より古い登録を停止します。 |

## 利用権による制限 {#entitlement-limits}

`stock_alerts` はオンかオフかの利用権で、数値の上限はありません。数値の制限は `batch_size` だけです。これはライセンスではなくストアの設定で、1つの商品について1回の処理で送るメールの数を決めます。

## ヘルスチェック {#health-check}

テーブルが見つからない場合、または WooCommerce が有効でない場合は警告を報告し、それ以外の場合は正常に動作していると報告します。

## 既知の制限 {#known-gaps}

- 管理画面に表示されるのは、登録の一覧だけです。需要の分析と通知の履歴は REST で取得できますが、画面はありません。
- `StockCheckJob` には、`wp_schedule_event` を1時間ごとに登録する独自の `schedule()` ヘルパーもあります。スケジュールはジョブキューを通じて30分間隔で行われ、モジュールはこのヘルパーを呼び出さないため、使われていません。

---
id: auctions
title: "オークション：自動入札、封印入札、最低落札価格"
sidebar_label: "オークション"
description: "標準、自動入札、封印入札の3方式に、最低落札価格と即決価格、段階式の入札単位、終了間際の入札対策による延長、落札者の支払い期限、再出品を備えたオークションです。"
keywords:
  - woocommerce auctions
  - proxy bidding
  - sealed bid auction
  - anti sniping
format: md
---
## 概要 {#overview}

オークションは、3つの入札方式を備えたオークション商品の種類を追加します。**標準** のオークションでは、最も高い入札が採用されます。**自動入札** のオークションでは、お客様が上限額を指定すると、その額まで代わりに入札が行われます。そのため、上限額ではなく、次点の入札者を最小の入札単位だけ上回る金額で落札できます。**封印入札** のオークションでは、終了するまですべての入札が非公開になります。

そのほか、本格的なオークションに必要な仕組みもそろっています。到達しなければ落札とならない最低落札価格、任意で設定できる即決価格、固定または金額に応じた段階式の入札単位、そして **終了間際の入札対策** です。終了直前の数分間に入札があると、上限の回数までオークションが延長されます。これにより、最も高い入札ではなく最後の入札で勝つことを防ぎます。

オークションが終了すると落札者が決まり、支払い期限が設定され、リマインダーが送られます。落札者が支払わない場合は、次点の入札者に購入の機会を案内でき、オークションを再出品することもできます。

競争入札で販売するストアに向いています。

## 新しい入札が、開いているページに届く仕組み {#how-a-new-bid-reaches-an-open-page}

プッシュサービスを接続すると（**オークション → 設定 → リアルタイム更新**。[ライブチャット](/modules/reference/livechat) と共用）、開かれているすべてのオークションページに、入札が1秒ほどで表示されます。サービスに伝わるのは、オークションに変化があったことだけです。入札額や入札者の情報が渡ることはありません。サービスを接続していない場合は、買い物客がページを開いたとき、ページに戻ったとき、または入札したときに、オークションの情報を読み込みます。

## 利用条件 {#availability}

| 項目 | 値 |
| --- | --- |
| モジュールキー | `auctions` |
| 区分 | プレミアム |
| 利用権キー | `auctions` |
| 管理画面のタブ | `auctions` |
| 有効化のオプション | `aiowc_module_enabled_auctions`（オンにするまではオフ） |
| REST 名前空間 | `aiowc/v1` |
| 商品の種類 | オークション |

モジュールを有効にすると、後述の4つのテーブルが作成され、5つのジョブがスケジュールされます。

`registerHooks()` 自体はライセンスを確認しません。利用権の確認は、モジュールレジストリが1か所でまとめて行います。登録されるのは、商品の種類、ストアフロントの処理、ジョブ、WooCommerce のメールクラスです。

## 設定 {#settings}

このモジュールには `DEFAULTS` 定数の宣言がありません。設定の読み書きは `GET`/`PUT /auctions/settings` で行い、オークションの動作を決める項目のほとんどは、オークションの行そのものに保存されます。

## オークション {#the-auction}

| 項目 | 意味 |
| --- | --- |
| `auction_type` | `standard`、`proxy`、`sealed` のいずれか。 |
| `status` | `draft`、`scheduled`、`active`、`ended`、`closed`、`cancelled` のいずれか。 |
| `start_datetime`、`end_datetime`、`original_end_datetime` | 開催期間と、延長される前の **当初の** 終了予定日時。 |
| `timezone` | 推測せず、オークションごとに保存されます。 |
| `starting_price` | 入札の開始価格。 |
| `reserve_price`、`reserve_met` | 下回ると販売しない最低価格と、そこに到達したかどうか。 |
| `buy_now_price`、`buy_now_enabled` | すぐに購入できる価格。 |
| `current_bid`、`bid_count` | 現在の状況。 |
| `increment_type`、`increment_value`、`increment_tiers` | `fixed` または `tiered`。段階式では、価格が上がるにつれて入札単位を大きくできます。 |
| `anti_sniping_enabled`、`_minutes`、`_extension`、`extension_count`、`max_extensions` | 終了間際の入札対策と、それが働いた回数。 |
| `winner_user_id`、`winner_bid_id`、`winning_price` | 結果。 |
| `payment_due_hours` | 落札者の支払い期限までの時間。既定値は48です。 |
| `pay_now_token`、`pay_now_expires` | 落札者が支払いに使う1回限りのリンクと、その有効期限。 |
| `allow_auto_relist` | 落札されなかったオークションを自動で再出品するかどうか。 |
| `featured` | 一覧で目立たせるかどうか。 |

`end_datetime` とは別に `original_end_datetime` を残しているので、延長されたオークションを後から検証できます。延長があったことと、その長さがわかります。

## 入札 {#bids}

| 項目 | 意味 |
| --- | --- |
| `bid_amount`、`max_bid` | 入札額と、自動入札の場合の上限額。 |
| `is_proxy`、`is_sealed`、`is_winning` | 入札の種類と、現在最も優位にあるかどうか。 |
| `user_id`、`user_email`、`user_name` | 入札した人。 |
| `ip_address`、`user_agent` | **すべての入札で記録されます。** 後述の制限をご覧ください。 |
| `triggered_extension` | この入札が、終了間際の入札対策による延長を発生させたかどうか。 |

入札には `aiowc_auction_max_bids_per_minute` フィルターによるレート制限があります。

## オークションの終了 {#ending-an-auction}

終了処理のジョブは **毎分** 実行されます。オークションが、次の1時間ごとの実行時ではなく、表示どおりの時刻に終わるのはこのためです。ジョブは落札者を決定し、落札価格を設定し、支払い用のトークンを発行します。

最低落札価格に達する入札がなかった場合、オークションは落札者なしで終了し、`allow_auto_relist` が設定されていれば自動で再出品されます。落札者が `payment_due_hours` 以内に支払わない場合は、設定可能なタイミングでリマインダーが送られ、ストアは次点の入札者に商品を案内できます。

## 管理画面 {#admin-screen}

**オークション** タブでは、オークションを一覧で管理し、開始、終了、キャンセル、再出品をまとめて、または1件ずつ行えます。統計と落札者の一覧の表示、次点の入札者への案内、支払いのリマインダーの送信、オークション別またはユーザー別の入札の閲覧、オークションのエクスポート、ログの閲覧もできます。

**修復機能付きの診断** もあります。`GET /auctions/diagnostics` が不整合を報告し、`POST /auctions/diagnostics/repair` が指定した不整合を修復します。このプラグインではほかにあまりない機能ですが、時刻で動くジョブによって状態が変わるモジュールでは役に立ちます。

## REST API エンドポイント {#rest-api-endpoints}

すべてのルートは `aiowc/v1` にあり、`{ success, data, message }` 形式で応答します。管理者用のルートにはすべて `manage_woocommerce` が必要です。

| メソッド | パス | 用途 | 必須の引数 |
| --- | --- | --- | --- |
| GET / POST | `/auctions` | オークションの一覧取得と作成。 | 作成時は `product_id`、`end_datetime`、`starting_price` |
| GET / PATCH / PUT / POST / DELETE | `/auctions/{id}` | 1つのオークションを管理します。 | `id` |
| POST | `/auctions/{id}/start` / `/end` | 今すぐ開始または終了します。 | `id` |
| POST | `/auctions/{id}/cancel` | 理由を付けてキャンセルします。 | `id`、`reason` |
| POST | `/auctions/{id}/relist` | 新しい終了日時で再出品します。 | `id`、`end_datetime` |
| GET | `/auctions/{id}/logs` | オークションの履歴。 | `id` |
| GET | `/auctions/bids` | すべてのオークションの入札。 | – |
| GET | `/auctions/export` | オークションをエクスポートします。 | – |
| POST | `/auctions/bulk/end` / `/bulk/cancel` | 複数をまとめて処理します。 | `ids` |
| GET | `/auctions/{auction_id}/bids` | 1つのオークションの入札。 | `auction_id` |
| DELETE | `/auctions/{auction_id}/bids/{bid_id}` | 入札を取り消します。**理由が必須です。** | `auction_id`、`bid_id`、`reason` |
| GET | `/auctions/winners` | 落札者のいるオークション。 | – |
| POST | `/auctions/winners/{id}/remind` | 落札者に支払いのリマインダーを送ります。 | `id` |
| POST | `/auctions/winners/{id}/offer-second` | 次点の入札者に商品を案内します。 | `id` |
| GET | `/auctions/statistics` / `/export` | レポートとエクスポート。 | – |
| GET | `/auctions/diagnostics` | 検出された不整合。 | – |
| POST | `/auctions/diagnostics/repair` | 指定した不整合を修復します。 | `repairs` |
| GET / PATCH / PUT / POST | `/auctions/settings` | 設定の読み取りと書き込み。 | – |
| GET | `/bids`、`/bids/{id}`、`/bids/recent`、`/bids/statistics`、`/bids/user/{user_id}` | オークションを横断して入札を閲覧します。 | – |
| GET | `/public/auctions` | 公開されているオークションの一覧。 | 公開、レート制限あり |

入札の取り消しとオークションのキャンセルに `reason` を必須としているのは、意図的なものです。どちらも競争の過程への介入にあたるため、理由が記録されます。

## WooCommerce との連携 {#woocommerce-integration}

| 領域 | フック |
| --- | --- |
| 商品の種類 | `product_type_selector`、`woocommerce_product_class`、`woocommerce_product_data_tabs` / `_panels`、`woocommerce_process_product_meta_auction` |
| 商品ページ | `woocommerce_single_product_summary`、`woocommerce_product_tabs`、`woocommerce_get_price_html` |
| カート | `woocommerce_add_to_cart_validation`、`woocommerce_cart_item_class`、`_cart_item_name`、`_cart_item_quantity`、`woocommerce_before_calculate_totals` |
| 購入手続き | `woocommerce_checkout_process`、`_checkout_create_order_line_item`、`_checkout_order_processed` |
| 注文の状態 | `woocommerce_order_status_processing`、`_completed`、`_cancelled`、`_refunded` |
| 注文の表示 | `woocommerce_order_item_meta_start`、`woocommerce_admin_order_item_headers` / `_values` |
| アカウント | `woocommerce_account_menu_items` |
| メール | `woocommerce_email_classes`。オークション用の7種類のメールが、WooCommerce の正規のメールクラスとして用意されています。 |
| 管理画面の一覧 | `manage_product_posts_custom_column` |
| その他 | `query_vars`、`template_redirect`、`body_class` |

**ショートコード** は `[aiowc_active_auctions]`、`[aiowc_auction_search]`、`[aiowc_my_auction_bids]`、`[aiowc_my_watchlist]` です。

オークションの落札は通常のカート追加とは異なるため、カートのフックが重要な役割を果たします。数量は1つに固定され、価格は落札価格になるので、お客様はどちらも変更できません。

## データベーススキーマ {#database-schema}

| テーブル | 保存する内容 |
| --- | --- |
| `{prefix}aiowc_auctions` | 上で説明したオークション。 |
| `{prefix}aiowc_auction_bids` | すべての入札：入札額、自動入札の上限額、フラグ、入札者の情報、IP アドレスとユーザーエージェント、延長を発生させたかどうか。 |
| `{prefix}aiowc_auction_watchlist` | どのお客様がどのオークションをウォッチしているか。 |
| `{prefix}aiowc_auction_logs` | オークションの履歴。保存期間のフィルターに従って削除されます。 |

## バックグラウンドジョブ {#background-jobs}

| フック | 間隔 | 処理内容 |
| --- | --- | --- |
| `aiowc_auction_closing` | 毎分 | 表示どおりの時刻にオークションを終了し、落札者を決定します。 |
| `aiowc_auction_start` | 15分ごと | 開始予定のオークションを開始します。 |
| `aiowc_auction_ending_soon` | 15分ごと | ウォッチ中の人と入札者に、オークションがまもなく終了することを知らせます。 |
| `aiowc_auction_payment_reminder` | 1時間ごと | 支払いの済んでいない落札者に督促します。 |
| `aiowc_auction_cleanup` | 毎日 | 保存期間を過ぎたログを削除します。 |

オークションが時刻どおりに終わらないときは、まず毎分の終了処理ジョブを確認してください。このジョブは WP-Cron が実際に起動することを前提としています。アクセスの少ないサイトでは、ページの訪問をきっかけに動く cron ではなく、本物のシステム cron が必要です。

## 開発者向けのアクションフック {#action-hooks-for-integrators}

ライフサイクル：`aiowc_auction_created`、`_updated`、`_deleted`、`_status_changed`、`_extended`、`_bid_placed`、`_user_outbid`、`_buy_now`、`_auto_relist`、`aiowc_sealed_bids_revealed`。

通知：`aiowc_auction_started_notification`、`_ended_notification`、`_ended_seller_notification`、`_no_winner_notification`、`_winner_notification`、`_second_chance_notification`、`_cancelled_notify`、`_payment_reminder`、`_payment_overdue`、`_payment_confirmation`、および封印入札のオークション用の2つの通知。

フィルター：`aiowc_auction_max_bids_per_minute`、`aiowc_auction_log_retention_days`、`aiowc_ending_soon_notification_windows`、`aiowc_payment_reminder_thresholds`。

## 利用権による制限 {#entitlement-limits}

`auctions` はオンかオフかの利用権で、オークション、入札、ウォッチリストの登録数に上限はありません。入札のレート制限はフィルターで設定します。

## ヘルスチェック {#health-check}

テーブルが見つからない場合、または WooCommerce が有効でない場合は警告を報告し、それ以外の場合は正常に動作していると報告します。診断のルートでは、修復できる不整合も含めて、はるかに詳しい情報を得られます。

## 既知の制限 {#known-gaps}

- **すべての入札に、入札者の IP アドレスとユーザーエージェントが保存されます。** サクラ入札や紛争を調査できるようにする記録であり、オークションとしては正当な理由がありますが、ストアのプライバシーに関する告知には必ず記載してください。2026-09-13 からは期間が限られています。`aiowc_auction_bid_retention_days` より古い入札については、クリーンアップジョブが `ip_address` と `user_agent` を空にします。その既定値は `aiowc_auction_log_retention_days` の値と同じなので、あえて2つに分けない限り、保存期間の設定は1つで済みます。
- 🔴 **入札の行そのものは残り、個人を特定できる2つの列だけが消去されます。** この行は、成立した売買についてのオークションの記録です。削除すると、確定した結果を書き換えることになります。
- 🔴 **終了処理のジョブは毎分実行されますが、WP-Cron が動くのはページへのリクエストがあったときだけです。** アクセスの少ないストアでは、次の訪問者が来たときに処理が実行されるため、終了時刻を過ぎても入札を受け付けてしまうことがあります。オークションで販売するストアには、本物のシステム cron と `DISABLE_WP_CRON` が必要です。これは設定ではなく、運用環境の要件です。
- このモジュールには設定の定数がないため、新しいオークションの既定値は、コードの1か所にまとまっていません。
- 封印入札のオークションの入札はお客様には表示されませんが、開催中でも、管理者なら入札のルートを通じて読み取れます。
- 次点の入札者への案内と再出品は手動の操作です。ただし、オークションに `allow_auto_relist` が設定されている場合の再出品は除きます。

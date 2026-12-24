---
id: gift-cards
title: "ギフトカードとストアクレジット"
description: "残高の台帳を備えたギフトカードの商品タイプです。一部だけの利用、多通貨、日時指定の配信、PDF のギフト券、管理者が発行するストアクレジットに対応します。"
keywords:
  - woocommerce gift cards
  - gift card balance
  - store credit
  - gift voucher pdf
format: md
---
## 概要 {#overview}

ギフトカードとストアクレジットは、WooCommerce に **ギフトカードの商品タイプ** を追加します。購入すると、コード、残高、受取人、任意の個人メッセージを持つカードが発行され、メールで届けられます。送るのは、すぐにでも、購入者が選んだ日にでもかまいません。

カードはクーポンではなく、本物の台帳です。利用のたびに、金額、利用前後の残高、対象の注文を記録した取引が書き込まれます。一部だけを使った場合、残りはカードに残ります。カードは独自の通貨を持ち、為替レートは発行時に固定されるので、ある通貨で購入したカードを別の通貨で使っても価値は変わりません。

同じテーブルには **ストアクレジット** も保存できます。これは種類が `store_credit` のカードで、購入されるのではなく管理者が発行します。ストアクレジットを管理するのは [ストアクレジット](/modules/reference/store-credit) モジュールなので、これが当てはまるのは、その台帳の準備ができていない間だけです。後述の「*ストアクレジットと台帳*」をご覧ください。

ギフトカードを販売し、お客様のアカウントにクレジットを発行するストアに向いています。

2つのギフトカードモジュールのうち、大きい方です。小さい方の [ギフトカードとギフト券](/modules/reference/gift-cards-advanced) は、独自デザインのカードを中心に作られています。

## ストアクレジットと台帳 {#store-credit-and-the-ledger}

ストアクレジットの台帳の準備ができると（現在のバージョンでストアクレジットがオンになると）、このモジュールのストアクレジットは、`gift_cards:` の接頭辞が付いた冪等性キーを使って `StoreCreditLedger` を通ります。

- **新しいストアクレジット**（`/store-credit/issue` ルート、またはストアクレジットで受け取る返金）は、新しいカードではなく、台帳への入金になります。
- **既存の `store_credit` カード** は、所有者の残高が初めて読み取られたとき、購入手続きでコードが初めて試されたとき、または管理画面のページの読み込み時に上限付きのまとまり（オプション `aiowc_gc_ledger_migration_version`）で、台帳に移されます。台帳にはキー付きの入金が、カードには `adjustment` の出金が記録されるので、残高の移動先はカード自身の履歴でわかります。カード、コード、取引はそのまま残ります。
- ストアと異なる通貨のカードは **移されません**。そのまま使えるカードとして残ります。

ストアクレジットを一度もオンにしていない場合、このモジュールはこれまでどおりストアクレジットのカードを発行し、利用を受け付けます。残高がほかのモジュールの残高と合算されることはなく、そのことは Empora の画面とダッシュボードの管理画面の通知で案内されます。

## 利用条件 {#availability}

| 項目 | 値 |
| --- | --- |
| モジュールキー | `gift_cards` |
| 区分 | プレミアム |
| 利用権キー | 🔴 **`vouchers`**（`gift_cards` ではありません） |
| 管理画面のタブ | `gift-cards` |
| 有効化のオプション | `aiowc_module_enabled_gift_cards`（オンにするまではオフ） |
| REST 名前空間 | `aiowc/v1` |
| 商品タイプ | `gift_card` |

**利用権キーは、モジュールキーではなく `vouchers` です。** `vouchers` を含むライセンスでこのモジュールを使えますが、`gift_cards` と書かれたライセンスでは使えません。ライセンスのデータを読むときや、モジュールを有効にできない原因を調べるときに知っておくと役立ちます。

`registerHooks()` 自体はライセンスを確認しません。利用権の確認は、モジュールレジストリが呼び出しの前に1か所でまとめて行います。

## 設定 {#settings}

このモジュールには `DEFAULTS` 定数がありません。設定は `GET`/`PUT /gift-cards/settings` を通じて読み書きされ、モジュールのクラスに定数として宣言されるのではなく、モジュール独自の設定処理によって保存されます。

## カード {#the-card}

| 項目 | 意味 |
| --- | --- |
| `code` | 利用時に入力するコード。モジュールが生成します。 |
| `type` | 既定値は `purchased`。管理者が発行したカードでは `store_credit` です。 |
| `status` | `active` と、その他のライフサイクルの状態。 |
| `initial_balance`、`current_balance` | 発行時の金額と現在の残高。小数点以下4桁まで保存されます。 |
| `currency_code`、`locked_exchange_rate` | カード独自の通貨と、発行時に固定されたレート。 |
| `purchaser_*`、`recipient_*` | 購入者と受取人。ユーザー ID とメールアドレスで保存されます。 |
| `personal_message`、`sender_name` | 購入者が書いた内容。 |
| `delivery_date`、`delivered_at` | 送信予定の日時と、実際に送信した日時。 |
| `expires_at`、`reminder_sent_at` | 失効する日時と、お客様に事前に知らせた日時。 |
| `is_transferable` | 受取人が他の人に譲れるかどうか。既定ではオンです。**ただし** ストアクレジットは譲渡できません。 |
| `is_physical` | メールではなく、実物のカードかどうか。 |
| `template_id` | PDF に使うギフト券のデザイン。 |

## 利用 {#redeeming}

お客様は、カートまたは購入手続きでコードを適用します。一部だけの利用にも対応し、残高より少ない額を使うと残りはカードに残ります。残高が動くたびに、前後の残高を含む取引の行が書き込まれるので、台帳をいつでもたどり直せます。

返金にも対応しています。モジュールは `woocommerce_order_refunded` と `woocommerce_create_refund` にフックするので、返金された注文の金額は宙に浮くことなく、カードに戻せます。

## ギフト券、PDF、QR コード {#vouchers-pdfs-and-qr-codes}

カードは、保存済みのデザインから PDF のギフト券として作成できます。PDF の生成には、プラグインに同梱の **Dompdf** を使います。サイトに TCPDF がある場合は、代わりに TCPDF を使います。

ギフト券の QR コードは、利用できるライブラリで生成されます。順番は `chillerlan/php-qrcode`、次に `endroid/qr-code` で、どちらもインストールされていない場合は **Google Charts の画像 URL** で代用します。

🔴 **どちらの QR ライブラリもプラグインには同梱されていない** ため、標準のインストールではこの代用が使われます。そこから、次の2つの重要な点が生じます。

- ギフト券の QR 画像は **第三者である Google のエンドポイント** から読み込まれ、ギフトカードのコードを含む利用 URL が、そのリクエストのクエリ文字列に入ります。ギフトカードのコードを、持っているだけで使える認証情報として扱う場合は、この点を考慮してください。
- このエンドポイントは、Google の旧来の Image Charts サービスです。QR コードを確実に表示したい場合は、2つの QR ライブラリのどちらかをインストールしてください。モジュールが画像をローカルで生成するようになります。

## 多通貨 {#multi-currency}

モジュールは独自の通貨サービスを持ち、`aiowc_get_enabled_currencies` と `aiowc_get_exchange_rate` のフィルターを通じてストアの通貨設定を読み取ります。これは [多通貨](/modules/reference/multi-currency) が提供するフィルターと同じものです。カードには通貨と発行時に固定したレートが、取引には換算後の金額とともに元の金額と通貨が記録されます。

## 管理画面 {#admin-screen}

**ギフトカード** タブでは、カードの一覧表示、発行、編集、削除、残高の調整、再送信、取引の確認を行えます。ギフト券の **テンプレート** をプレビュー付きで管理し、すべてのカードの統計を表示することもできます。さらに、そのストアでのモジュールの設定を確認する **診断** エンドポイントもあります。

## REST API エンドポイント {#rest-api-endpoints}

すべてのルートは `aiowc/v1` にあり、`{ success, data, message }` 形式で応答します。

### 管理者用のルート：`manage_woocommerce` {#administrator-routes--manage_woocommerce}

| メソッド | パス | 用途 |
| --- | --- | --- |
| GET / POST | `/gift-cards` | カードの一覧を取得します。または1枚発行します（`amount`、`recipient_email`）。 |
| GET | `/gift-cards/{id}` | 1枚のカード。 |
| PATCH / PUT / POST | `/gift-cards/{id}` | カードを更新します。 |
| DELETE | `/gift-cards/{id}` | カードを削除します。 |
| POST | `/gift-cards/{id}/adjust` | 残高を変更します（`amount`）。 |
| POST | `/gift-cards/{id}/resend` | カードをもう一度送ります。 |
| GET | `/gift-cards/{id}/transactions` | そのカードの台帳。 |
| GET | `/gift-cards/statistics` | すべてのカードの合計。 |
| GET | `/gift-cards/diagnostics` | モジュール自身の状態の詳細。 |
| GET / PATCH / PUT / POST | `/gift-cards/settings` | 設定を読み書きします。 |
| GET / POST | `/gift-cards/templates` | ギフト券のデザインの一覧を取得し、作成します。 |
| GET / PATCH / PUT / POST / DELETE | `/gift-cards/templates/{id}` | 1つのデザインを管理します。 |
| GET | `/gift-cards/templates/{id}/preview` | 確認用にデザインを表示します。 |
| GET | `/store-credit/customer/{user_id}` | お客様のストアクレジット。 |
| POST | `/store-credit/issue` | ストアクレジットを発行します（`user_id`、`amount`）。 |

### お客様用のルート {#customer-routes}

| メソッド | パス | 用途 | 権限 |
| --- | --- | --- | --- |
| GET | `/public/gift-cards/check` | コードの残高を確認します（`code`）。 | 公開、レート制限あり |
| POST | `/public/gift-cards/apply` | コードをカートに適用します（`code`）。 | nonce、レート制限あり |
| DELETE | `/public/gift-cards/remove` | 適用したコードを外します（`code`）。 | nonce、レート制限あり |
| GET | `/public/gift-cards/applied` | このカートに適用されているもの。 | 公開、レート制限あり |
| GET | `/public/gift-cards/my-cards` | ログイン中のお客様のカード。 | ログイン中のユーザー |
| POST | `/public/gift-cards/transfer` | カードを他の人に譲ります。 | ログイン中のユーザー |

譲渡にはお客様のログインが必要です。これにより、誰が譲渡したのかを特定できます。

## WooCommerce との連携 {#woocommerce-integration}

| 領域 | フック |
| --- | --- |
| 商品タイプ | `product_type_selector`、`woocommerce_product_class`、`woocommerce_product_data_tabs` / `_panels`、`woocommerce_product_options_general_product_data`、`woocommerce_process_product_meta_gift_card` |
| カート | `woocommerce_add_cart_item_data`、`_get_cart_item_from_session`、`_get_item_data`、`_add_to_cart_validation`、`_after_cart_item_quantity_update`、`_cart_item_removed`、`_cart_emptied` |
| 合計 | `woocommerce_before_calculate_totals`、`_cart_calculate_fees`、`_cart_totals_before_order_total`、`_review_order_before_order_total` |
| クーポン | `woocommerce_applied_coupon`、`_removed_coupon`、`_cart_coupon` |
| 注文 | `woocommerce_checkout_create_order_line_item`、`_order_status_processing`、`_order_status_completed`。注文の支払いが済むとカードを発行します |
| 返金 | `woocommerce_create_refund`、`woocommerce_order_refunded` |
| アカウント | `woocommerce_account_menu_items`、`woocommerce_account_dashboard`、およびモジュール独自のアカウントエンドポイント |
| 注文の表示 | `woocommerce_order_details_after_order_table`、`woocommerce_admin_order_totals_after_total` |
| AJAX | `wp_ajax_aiowc_apply_gift_card` / `_remove_gift_card`、およびログインしていないお客様用の `nopriv` の組 |

モジュールは `aiowc_ea_register_triggers` を通じて **メール自動化のトリガー** も登録します。そのため、ギフトカードのイベントを、メールと自動化モジュールの一連のメールのきっかけにできます。

## データベーススキーマ {#database-schema}

| テーブル | 保存する内容 |
| --- | --- |
| `{prefix}aiowc_gift_cards` | ストアクレジットを含むカード。残高、通貨、受取人、配信、有効期限も保存します。 |
| `{prefix}aiowc_gift_card_transactions` | 残高のすべての動き：種類、金額、前後の残高、通貨と元の金額、注文、譲渡に関連するカード、メモ。 |
| `{prefix}aiowc_gift_card_templates` | ギフト券のデザイン：名前、スラッグ、既定かどうか、JSON 形式のデザイン設定、プレビューの URL。 |

これらの名前はこのモジュールのものです。別の [ギフトカードとギフト券](/modules/reference/gift-cards-advanced) モジュールは、`gc_` の接頭辞が付いた専用のテーブルを使うので、2つが行を共有することはありません。

## バックグラウンドジョブ {#background-jobs}

| フック | 間隔 | 処理内容 |
| --- | --- | --- |
| `aiowc_gc_scheduled_delivery` | 15分ごと | 配信日になったカードを送ります。 |
| `aiowc_gc_expiration_check` | 毎日、午前0時 | 有効期限を過ぎたカードを期限切れにします。 |
| `aiowc_gc_expiration_reminder` | 毎日、午前9時 | カードの失効が近いことをお客様に知らせます。 |
| `aiowc_gc_log_cleanup` | 毎週 | 古いログの行を削除します。 |

4つとも WP-Cron で動きます。実行時刻は、モジュールを有効にした時刻任せではなく、意図して選ばれています。

## 開発者向けのアクションフック {#action-hooks-for-integrators}

このモジュールは、開発者向けの拡張ポイントがプラグインの中で最も豊富です。ライフサイクルのイベントは、`aiowc_gift_card_created`、`_delivered`、`_redeemed`、`_expiring`、`_expired`、`_transferred`、`_applied_to_cart`、`_removed_from_cart`、`_balance_adjusted`、`_code_generated`、そして `aiowc_store_credit_issued` です。

フィルターは、`aiowc_gift_card_validation`、`_pdf_template`、`_email`、`_delivery_email`、`_reminder_email`、`_redemption_base_url` です。加えて、通貨用に `aiowc_get_enabled_currencies` と `aiowc_get_exchange_rate`、メール自動化用に `aiowc_ea_fire_trigger` があります。

## 利用権による制限 {#entitlement-limits}

`vouchers` はオンかオフかの利用権で、カード、取引、テンプレートの数に上限はありません。金額の範囲はストアの設定です。

## ヘルスチェック {#health-check}

テーブルが見つからない場合、または WooCommerce が有効でない場合は警告を報告し、それ以外の場合は正常に動作していると報告します。`/gift-cards/diagnostics` ルートでは、ヘルスチェックだけの場合より詳しい情報を得られます。

## 既知の制限 {#known-gaps}

- **QR コードの代用では、利用 URL をクエリ文字列に入れて、第三者である Google のエンドポイントを呼び出します**。QR ライブラリがプラグインに同梱されていないためです。画像をローカルで生成するには、`chillerlan/php-qrcode` または `endroid/qr-code` をインストールしてください。
- **モジュールキーが `gift_cards` であるのに対し、利用権キーは `vouchers` です**。ライセンスを読むときや連携を組むときに、間違えやすい点です。
- ストアクレジットをオンにするまで、このモジュールのストアクレジットのカードは、[スマートクーポン（高度）](/modules/reference/smart-coupons-advanced) の残高とは別のままです。それを知らせるのは、管理画面の通知だけです。
- 設定はモジュールの既定値として宣言されていないため、どのような設定があり、既定値が何であるかを1か所で確認できるコードはありません。

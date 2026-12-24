---
id: catalog-mode
title: "カタログモードと見積もり依頼"
description: "価格とカート追加ボタンを非表示にして、代わりに問い合わせを受け付けます。価格を公開せずに見積もりで対応する、卸売、受注生産、業者向けのストアに適しています。"
keywords:
  - woocommerce catalog mode
  - hide prices
  - quote request
  - enquiry form
format: md
---
## 概要 {#overview}

カタログモードモジュールは、WooCommerce ストアを閲覧用のカタログに変えます。価格を非表示にし、カート追加ボタンを取り除き、代わりに問い合わせフォームを表示できます。問い合わせは保存され、管理画面から返信でき、双方にメールが送られます。

価格を公開せずに見積もりで対応する卸売、受注生産、業者向けのストアや、購入手続きを止めている間もカタログを公開しておきたいストアに向いています。

ここでの問い合わせは、メッセージのやり取りです。ショップが価格を提示し、お客様が承諾すると注文になる仕組みが必要な場合は、[見積もりを依頼](/modules/reference/quotes) をご覧ください。

## 利用条件 {#availability}

| 項目 | 値 |
| --- | --- |
| モジュールキー | `catalog_mode` |
| 区分 | プレミアム |
| 利用権キー | `catalog_mode` |
| 管理画面のタブ | `catalog-mode`（**価格とプロモーション** の下） |
| 有効化のオプション | `aiowc_module_enabled_catalog_mode`（オンにするまではオフ） |
| REST 名前空間 | `aiowc/v1` |

モジュールを有効にすると、後述の2つのテーブルが作成され、既定値が登録され、クリーンアップジョブがスケジュールされます。ストアフロントの動作は、既定ですべてオフです。`hide_prices`、`hide_add_to_cart`、`enable_inquiry_form` の少なくとも1つをオンにするまで、モジュールを有効にしても買い物客に見える内容は何も変わりません。

## 設定 {#settings}

1つにまとめたオプション行 `aiowc_cm_settings` に保存されます。以前のキーごとのオプション `aiowc_cm_<key>` は、最初の読み込み時に移行されます。

| API 名 | 保存キー | 既定値 | 意味 |
| --- | --- | --- | --- |
| `hidePrices` | `hide_prices` | `false` | 価格のフィルターを登録します。 |
| `hideAddToCart` | `hide_add_to_cart` | `false` | カートボタンのフィルターを登録します。 |
| `enableInquiryForm` | `enable_inquiry_form` | `false` | 問い合わせのボタン、モーダル、送信処理を登録します。 |
| `inquiryEmail` | `inquiry_email` | サイト管理者のメールアドレス | 新しい問い合わせの通知先で、返信の差出人アドレスにもなります。 |
| `showCallForPrice` | `show_call_for_price` | `true` | 価格が表示されるはずの場所に、代わりのテキストを表示します。 |
| `replacementText` | `replacement_text` | 「価格はお問い合わせください」 | 価格の代わりに表示するテキスト。 |
| `applyToRoles` | `apply_to_roles` | `[]`（すべてのユーザー） | 設定すると、これらの権限グループのユーザーだけがカタログモードの対象になります。 |
| `applyToCategories` | `apply_to_categories` | `[]`（すべての商品） | 設定すると、これらのカテゴリーの商品だけにカタログモードが適用されます。 |
| `cleanupDays` | `cleanup_days` | `180` | 終了済みの問い合わせを削除するまでの日数。`0` 以下にすると、クリーンアップは無効になります。 |

3つのスイッチは、フックの登録時に1回だけ読み込まれます。そのため、変更は処理中のリクエストではなく、次のリクエストから反映されます。

## ルール {#rules}

モジュール全体のスイッチに加えて、ルールでカタログモードの適用範囲を絞り込めます。ルールには、種類、対象の ID、独自の `hide_price`、`hide_cart`、`show_inquiry` フラグ、任意の代替テキスト、優先度、有効フラグがあります。

ルールは、対象が最も具体的なものから順に判定されます。`product`、`role`、`category`、`global` の順で、同じ種類の中では優先度の数値が小さいものが採用されます。商品と訪問者の組み合わせごとに、採用されるルールは必ず1つです。結果は、そのリクエストの間、商品と権限グループごとにキャッシュされます。

## 管理画面 {#admin-screen}

**カタログモード** タブには3つのサブタブがあり、どれを開いているかは URL に保持されます。

| サブタブ | できること |
| --- | --- |
| **ルール** | ルール編集のダイアログで、カタログのルールを作成、編集、削除します。 |
| **問い合わせ** | 問い合わせの一覧、詳細のダイアログ、状態の変更、管理者用メモ、返信。 |
| **設定** | 上記のモジュール設定のフォーム。 |

## REST API エンドポイント {#rest-api-endpoints}

すべてのルートは `aiowc/v1` にあります。管理用のルートには `manage_woocommerce` が必要で、Cookie で認証されたリクエストでは REST nonce も必要です。送信用のルートはゲストも利用できますが、REST nonce が必要で、1分あたり30リクエストに制限されます。

| メソッド | パス | 用途 | 必須の引数 | 権限 |
| --- | --- | --- | --- | --- |
| POST | `/catalog-mode/inquire` | 問い合わせを送信します。`customer_phone` と `message` を指定できます。 | `product_id`、`customer_name`、`customer_email` | 公開の書き込み |
| GET | `/catalog-mode/inquiries` | 問い合わせの一覧を取得します。`status`、`page`、`per_page` を指定できます。 | – | 管理 |
| GET | `/catalog-mode/inquiries/{id}` | 1件の問い合わせを取得します。 | `id` | 管理 |
| PUT / PATCH / POST | `/catalog-mode/inquiries/{id}` | 状態または管理者用メモを更新します。 | `id` | 管理 |
| DELETE | `/catalog-mode/inquiries/{id}` | 問い合わせを削除します。 | `id` | 管理 |
| POST | `/catalog-mode/inquiries/{id}/reply` | お客様に返信をメールで送り、記録します。`admin_notes` を指定できます。 | `id`、`reply_text` | 管理 |
| GET | `/catalog-mode/rules` | ルールの一覧を取得します。`limit`、`offset` を指定できます。 | – | 管理 |
| POST | `/catalog-mode/rules` | ルールを作成します。`target_ids`、`hide_price`、`hide_cart`、`show_inquiry`、`replacement_text`、`priority`、`is_active` を指定できます。 | `rule_type` | 管理 |
| PUT / PATCH / POST | `/catalog-mode/rules/{id}` | ルールを更新します。 | `id` | 管理 |
| DELETE | `/catalog-mode/rules/{id}` | ルールを削除します。 | `id` | 管理 |
| GET | `/catalog-mode/settings` | 上記の設定を取得します。 | – | 管理 |
| PUT / PATCH / POST | `/catalog-mode/settings` | 上記の設定を更新します。 | – | 管理 |

## WooCommerce との連携 {#woocommerce-integration}

ストアフロント用のハンドラーは `wp-admin` の中では動かず、各グループは対応するスイッチがオンの場合にのみ登録されます。

### 価格の非表示（`hide_prices`） {#hiding-prices-hide_prices}

| フィルター | 優先度 |
| --- | --- |
| `woocommerce_get_price_html` | 100 |
| `woocommerce_cart_item_price` | 100 |
| `woocommerce_cart_item_subtotal` | 100 |
| `woocommerce_variable_price_html` | 100 |

### カートボタンの非表示（`hide_add_to_cart`） {#hiding-the-cart-button-hide_add_to_cart}

| フック | 優先度 | 効果 |
| --- | --- | --- |
| `woocommerce_loop_add_to_cart_link` | 100 | 商品一覧のボタンを置き換えます。 |
| `woocommerce_is_purchasable` | 100 | 商品を購入不可にします。 |
| `woocommerce_single_product_summary` | 1 | 個別の商品ページのカート追加の表示を取り除きます。 |
| `woocommerce_add_to_cart_validation` | 100 | カートへの直接の追加を拒否します。 |

購入できるかどうかと、カート追加時の検証の両方をフィルターしているので、非表示にした商品を、カートの URL に直接送信して追加することはできません。

### 問い合わせフォーム（`enable_inquiry_form`） {#enquiry-form-enable_inquiry_form}

| フック | 効果 |
| --- | --- |
| `woocommerce_single_product_summary`（35） | 商品ページに問い合わせボタンを表示します。 |
| `woocommerce_after_shop_loop_item`（15） | 商品一覧に問い合わせボタンを表示します。 |
| `wp_footer` | 問い合わせのモーダルを表示します。 |
| `wp_ajax_aiowc_submit_inquiry`、`wp_ajax_nopriv_aiowc_submit_inquiry` | ログイン中の訪問者とゲストのフォーム送信を処理します。 |
| `wp_enqueue_scripts` | 問い合わせ用のアセットを読み込みます。 |

そのため、フォームは admin-ajax と `POST /catalog-mode/inquire` のどちらからでも送信できます。

### メール {#email}

新しい問い合わせは `inquiry_email` にメールで届きます。この設定が空の場合は、サイト管理者のアドレスに届きます。返信は、同じアドレスからお客様に送られます。どちらも `wp_mail` を通るので、サイトですでに設定されている送信方法が使われます。

## データベーススキーマ {#database-schema}

| テーブル | 保存する内容 |
| --- | --- |
| `{prefix}aiowc_catalog_mode_rules` | ルール：種類、対象の ID、ルールごとの非表示フラグ、代替テキスト、優先度、有効かどうか。 |
| `{prefix}aiowc_catalog_inquiries` | 問い合わせ：商品、お客様の名前、メールアドレス、電話番号、メッセージ、状態、管理者用メモ、返信。 |

## バックグラウンドジョブ {#background-jobs}

| フック | 間隔 | 処理内容 |
| --- | --- | --- |
| `aiowc_catalog_inquiry_cleanup` | 24時間 | `cleanupDays` より古い終了済みの問い合わせを削除します。この設定が `0` 以下の場合は、すぐに終了します。 |

## 利用権による制限 {#entitlement-limits}

`catalog_mode` はオンかオフかの利用権で、ルールや問い合わせについてライセンス側の割り当てはありません。問い合わせの量は、公開の書き込みに対するレート制限（呼び出し元ごとに1分あたり30リクエスト）で、保存期間は `cleanupDays` で制限されます。

## ヘルスチェック {#health-check}

テーブルが見つからない場合、または WooCommerce が有効でない場合は警告を報告し、それ以外の場合は正常に動作していると報告します。

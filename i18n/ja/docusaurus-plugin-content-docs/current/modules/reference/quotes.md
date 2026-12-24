---
id: quotes
title: "見積もりを依頼：見積もりリストと価格の提示"
sidebar_label: "見積もりを依頼"
description: "価格を交渉する商品をお客様が見積もりリストに入れ、ショップとメッセージをやり取りし、提示価格を受け取ります。承諾された見積もりは WooCommerce の注文になります。"
keywords:
  - woocommerce request a quote
  - quote basket
  - b2b quoting
  - negotiated pricing
format: md
---
## 目的 {#goal}

価格を交渉で決める商品で、「カートに追加」を「見積もりを依頼」に置き換えます。訪問者は見積もりリストに商品を集めて依頼を送り、ショップとメッセージをやり取りし、提示価格を受け取ります。承諾された見積もりは、実際の WooCommerce の注文に変換されます。業者向け、卸売、受注生産のストアに向いています。

価格を隠して問い合わせを受けるだけで、価格の提示が不要な場合は、より軽い [カタログモード](/modules/reference/catalog-mode) モジュールが適しています。

取引先のお客様がいつも同じ割引価格で購入するなら、交渉は必要ありません。[卸売](/modules/reference/wholesale) を使えば、ログインするとすぐにその価格が表示されます。

## 区分と利用権 {#tier-and-entitlement}

| 項目 | 値 |
| --- | --- |
| 区分 | プレミアム |
| 利用権キー | `quotes` |
| 管理画面のタブ | `quotes` |
| モジュールキー | `quotes` |
| 設定の接頭辞 | `aiowc_qt_` |

フックが登録されるのは、`aiowc_module_enabled_quotes` が true で、ライセンスで `quotes` の利用権が認められている場合だけです。

## コードの動作 {#what-the-code-does}

- 訪問者ごとに保持される見積もりリスト。ログイン中の訪問者とログインしていない訪問者の両方に登録された、3つの admin-ajax アクションで動きます。
- 商品ページとショップの商品一覧で、カートに追加ボタンの後に表示される **見積もりに追加** ボタン。
- お客様のメールアドレス、名前、電話番号、会社名、メモと、依頼する商品を含む見積もり依頼。
- 見積もりごとのメッセージのやり取り。お客様とショップの両方が書き込めます。
- ショップが商品ごとに設定する提示価格と、お客様が承諾する操作。
- 承諾された見積もりの、`wc_create_order()` による WooCommerce の注文への変換。
- WooCommerce のマイアカウントに追加される **見積もり** エンドポイント。専用のメニュー項目とページタイトルが付きます。
- `wp_mail` で送信される6種類の取引メール。WooCommerce のメールの仕組みではなく、モジュール自身のアクションをきっかけに送られます。

### 見積もりの状態 {#quote-statuses}

`updateStatus()` が受け付けるのは、`pending`、`replied`、`accepted`、`declined`、`expired`、`converted` の6つだけです。それ以外の値は拒否されます。

## 設定 {#settings}

`ModuleSettings` を通じて、`aiowc_qt_` の接頭辞で読み取られます。既定値は `QuotesModule::DEFAULTS` です。

| 設定 | 既定値 | 意味 |
| --- | --- | --- |
| `enable_for_guests` | `true` | ログインしていない訪問者が見積もりを依頼できるかどうか |
| `require_login` | `false` | 依頼にアカウントを必須にするかどうか |
| `quote_validity_days` | `14` | 期限切れのジョブが見積もりを終了するまでの有効日数 |
| `notification_email` | 空 | ショップ用の控えの送信先 |
| `enable_negotiations` | `true` | メッセージのやり取りを使えるようにするかどうか |
| `min_quote_amount` | `0` | 依頼に必要な、リストの合計額の下限 |
| `show_on_all_products` | `false` | 見積もりボタンを、選んだ商品だけでなくすべての商品に表示するかどうか |
| `basket_page_id` | `0` | 見積もりリストのショートコードを置くページ |
| `reminder_days_before` | `3` | 期限の何日前に案内を送るか |

## 管理画面 {#admin-screen}

管理画面のタブは `quotes` です。状態での絞り込みと検索ができる見積もりの一覧表示、見積もりを開いてのメッセージの閲覧と返信、提示価格の設定、状態の変更、承諾された見積もりの注文への変換、概要の数値の表示を行えます。

## データベーススキーマ {#database-schema}

`Schema/DatabaseSchema.php` がスキーマバージョン `1.0.0` で作成します。

| テーブル | 保存する内容 |
| --- | --- |
| `{prefix}aiowc_quotes` | 依頼そのもの：お客様の情報、状態、メモ、有効期限 |
| `{prefix}aiowc_quote_items` | 依頼された商品、数量、提示価格 |
| `{prefix}aiowc_quote_messages` | お客様とショップのメッセージのやり取り |

## REST エンドポイント {#rest-endpoints}

名前空間は `aiowc/v1` です。応答はすべて共通の形式です。

### お客様用 {#customer}

| メソッド | パス | 用途 | 必須の引数 | 権限 |
| --- | --- | --- | --- | --- |
| POST | `/quotes` | 見積もり依頼を送信します。`name`、`phone`、`company`、`customer_notes` も指定できます | `email`、`items` | 公開の書き込み用の確認 |
| GET | `/quotes/my-quotes` | お客様自身の見積もり。ページ分割されます | — | お客様 |
| GET | `/quotes/{id}` | 1つの見積もりを取得します | `id` | お客様 |
| POST | `/quotes/{id}/accept` | 提示価格を承諾します | `id` | お客様 |
| GET | `/quotes/{id}/messages` | メッセージのやり取りを取得します | `id` | お客様 |
| POST | `/quotes/{id}/messages` | お客様のメッセージを投稿します | `id`、`message` | お客様 |

### ショップ用 {#shop}

権限：管理。

| メソッド | パス | 用途 | 必須の引数 |
| --- | --- | --- | --- |
| GET | `/quotes/admin` | 見積もりの一覧を取得します。`status` と `search` で絞り込め、ページ分割されます | — |
| GET | `/quotes/overview` | 管理画面の概要に表示される集計値 | — |
| POST | `/quotes/{id}/offer` | 見積もりの商品に提示価格を設定します | `id`、`prices` |
| POST | `/quotes/{id}/reply` | ショップのメッセージを投稿します | `id`、`message` |
| PUT / PATCH / POST | `/quotes/{id}/status` | 状態を変更します。`notes` を任意で記録できます | `id`、`status` |
| POST | `/quotes/{id}/convert` | 見積もりから WooCommerce の注文を作成します | `id` |
| GET | `/quotes/settings` | 設定を取得します | — |
| PUT / PATCH / POST | `/quotes/settings` | 設定を更新します | — |

## WooCommerce・WordPress との連携 {#woocommerce-and-wordpress-integration}

### ストアフロント {#storefront}

| フック | 優先度 | 効果 |
| --- | --- | --- |
| `woocommerce_after_add_to_cart_button` | 既定 | 商品ページに見積もりボタンを表示します |
| `woocommerce_after_shop_loop_item` | 15 | ショップの商品一覧に見積もりボタンを表示します |
| `wp_enqueue_scripts` | 既定 | モジュールのアセットを読み込みます |

### マイアカウント {#my-account}

| フック | 優先度 | 効果 |
| --- | --- | --- |
| `init` | 既定 | `quotes` のアカウントエンドポイントを登録します |
| `woocommerce_account_menu_items` | 既定 | 「見積もり」のメニュー項目を追加します |
| `woocommerce_account_quotes_endpoint` | 既定 | 見積もりのページを表示します |
| `the_title` | 10 | エンドポイントのページタイトルを設定します |

### 見積もりリスト {#basket}

| フック | 効果 |
| --- | --- |
| `wp_ajax_aiowc_add_to_quote_basket` / `wp_ajax_nopriv_…` | リストに商品を追加します |
| `wp_ajax_aiowc_remove_from_quote_basket` / `wp_ajax_nopriv_…` | 商品を削除します |
| `wp_ajax_aiowc_update_quote_basket` / `wp_ajax_nopriv_…` | 数量を更新します |

### ショートコード {#shortcode}

| ショートコード | 用途 |
| --- | --- |
| `[aiowc_quote_basket]` | 見積もりリストを表示します |

ブロックは登録されません。

### メールと、そのきっかけとなるアクション {#emails-and-the-actions-behind-them}

通知サービスは、モジュール自身の4つのアクションを受け取り、`wp_mail` で送信します。

| アクション | 送信されるメール |
| --- | --- |
| `aiowc_quote_created` | ショップへの通知、お客様への確認 |
| `aiowc_quote_status_changed` | 承諾、辞退、期限切れ、注文への変換をお客様に知らせるメール |
| `aiowc_quote_admin_reply` | 返信があったことをお客様に知らせるメール |
| `aiowc_quote_customer_message` | メッセージがあったことをショップに知らせるメール |

## バックグラウンドジョブ {#background-jobs}

3つとも WordPress の cron スケジューラーで動きます。

| フック | スケジュール | 用途 |
| --- | --- | --- |
| `aiowc_raq_check_expiration` | 1時間ごと | `quote_validity_days` を過ぎた見積もりを期限切れにします |
| `aiowc_quote_reminder` | 1日2回 | 期限の `reminder_days_before` 日前に案内を送ります |
| `aiowc_raq_cleanup` | 毎日 | 古い見積もりのデータを削除します |

## 利用権による制限 {#entitlement-limits}

`quotes` の利用権は、モジュール全体の利用の可否を決めます。`min_quote_amount` は、ショップが設定する依頼の下限額で、ライセンスの制限ではありません。見積もりの数にも、1つの見積もりに含まれる商品の数にも上限はありません。

## 関連ドキュメント {#related-documentation}

- [モジュールのアーキテクチャ](/reference/architecture)

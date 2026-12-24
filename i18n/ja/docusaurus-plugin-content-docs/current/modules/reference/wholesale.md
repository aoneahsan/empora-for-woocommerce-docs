---
id: wholesale
title: "卸売：取引先ごとの価格"
sidebar_label: "卸売"
description: "承認した取引先に専用の価格を用意します。割引と免税を設定できる卸売の権限グループと、数量の段階が付いた権限グループごとの商品価格に対応します。"
keywords:
  - woocommerce wholesale
  - b2b pricing
  - trade prices
  - quantity tiers
format: md
---
## 概要 {#overview}

卸売モジュールは、承認した取引先に専用の価格を用意します。割引と任意の免税を設定できる卸売の権限グループを定義し、商品と権限グループごとに、数量の段階が付いた価格を保存します。WooCommerce の価格を置き換えるので、ログイン中の卸売のお客様には卸売の価格が表示され、その価格で支払えます。B2B の申請も受け付け、管理者が承認します。

1つの商品カタログで、一般のお客様と取引先の両方に販売するストアに向いています。

## 利用条件 {#availability}

| 項目 | 値 |
| --- | --- |
| モジュールキー | `wholesale` |
| 区分 | プレミアム |
| 利用権キー | `wholesale` |
| 管理画面のタブ | `wholesale`（**ロイヤルティとお客様** の下） |
| 有効化のオプション | `aiowc_module_enabled_wholesale`（オンにするまではオフ） |
| REST 名前空間 | `aiowc/v1` |

モジュールを有効にすると、後述の3つのテーブルが作成され、既定値が保存され、価格の同期のジョブが Action Scheduler の `aiowc-wholesale` グループにスケジュールされます。無効にすると、ジョブは解除されます。

## 設定 {#settings}

オプション行 `aiowc_ws_settings` にまとめて保存されます。

| 保存されるキー | 既定値 | 意味 |
| --- | --- | --- |
| `enable_registration` | `true` | B2B の申請を受け付けます。 |
| `registration_approval` | `true` | 申請は `pending` で届きます。オフの場合は、その場で承認されます。 |
| `min_order_amount` | `0` | ストア全体の最低注文額。権限グループごとにも設定できます。 |
| `hide_prices_guests` | `false` | ログインしていない訪問者に価格を隠し、購入できないようにします。 |
| `tax_exempt_roles` | `[]` | カートで VAT 免税として扱う権限グループ。 |

## 権限グループ、価格、ルール {#roles-prices-and-rules}

価格を決めるときは、次の3つを、この順番で確認します。

1. **数量の段階が付いた商品ごとの価格** — 商品、バリエーション、権限グループ、最小数量で決まる行です。カートの数量に最も合う行が使われます。
2. **カテゴリーのルール** — `category_discount` という種類の、権限グループのルールです。JSON データで `category_ids`、`discount_type`、`discount_value` を指定します。当てはまるすべてのルールを計算し、最も安い価格が使われます。
3. **権限グループ自体の割引** — `percentage` または `fixed` で、商品の通常価格に適用されます。割引が0の権限グループは、何も変えません。

3つのうち、最初に価格が決まったものが使われます。どれも当てはまらない場合、お客様は通常の価格で支払います。

卸売のお客様とは、ユーザーメタの卸売の状態が `approved` で、権限グループが割り当てられている WordPress のユーザーです。申請、承認、却下は、テーブルではなく、すべてユーザーメタに記録されます。

## 管理画面 {#admin-screen}

**卸売** タブには、独自の価格を持つ取引先の権限グループと、承認を待っているお客様が、**権限グループ**、**登録申請**、**設定** の3つのサブタブに分けて表示されます。

## REST API エンドポイント {#rest-api-endpoints}

すべてのルートは `aiowc/v1` にあり、`{ success, data, message }` 形式で応答します。 別に記載した2つの申請のルートを除き、すべて `manage_woocommerce` が必要で、Cookie で認証されたリクエストには REST の nonce も必要です。

### 権限グループ {#roles}

| メソッド | パス | 用途 | 必須の引数 |
| --- | --- | --- | --- |
| GET | `/wholesale/roles` | 権限グループを一覧表示します。 | – |
| POST | `/wholesale/roles` | 権限グループを作成します。`discount_type`、`discount_value`、`min_order_amount`、`tax_exempt` を指定できます。 | `role_key`、`name` |
| PUT / PATCH / POST | `/wholesale/roles/{id}` | 権限グループを更新します。 | `id` |
| DELETE | `/wholesale/roles/{id}` | 権限グループを削除します。 | `id` |

### 価格とルール {#prices-and-rules}

| メソッド | パス | 用途 | 必須の引数 |
| --- | --- | --- | --- |
| GET | `/wholesale/prices` | 価格。`product_id` と `role_id` で絞り込めます。 | – |
| POST | `/wholesale/prices` | 価格の行を1つ作成または更新します。`variation_id` と `min_quantity` を指定できます。 | `product_id`、`role_id`、`price` |
| DELETE | `/wholesale/prices/{id}` | 価格の行を削除します。 | `id` |
| GET | `/wholesale/rules` | ルール。`role_id` で絞り込めます。 | – |
| POST | `/wholesale/rules` | ルールを作成します。 | `role_id`、`rule_type`、`rule_data` |
| PUT / PATCH / POST | `/wholesale/rules/{id}` | ルールを更新します。 | `id` |
| DELETE | `/wholesale/rules/{id}` | ルールを削除します。 | `id` |

### 申請、概要、設定 {#registrations-overview-and-settings}

| メソッド | パス | 用途 | 権限 | 必須の引数 |
| --- | --- | --- | --- | --- |
| POST | `/wholesale/register` | 会社名、税務番号、電話番号、住所、メッセージを添えて申請を送信します。 | ログイン中のユーザー | `role_id` |
| GET | `/wholesale/register/status` | 呼び出した本人の申請の状態。 | ログイン中のユーザー | – |
| GET | `/wholesale/registrations` | 審査待ちの申請。 | `manage_woocommerce` | – |
| POST | `/wholesale/registrations/{user_id}/approve` | 申請を承認し、希望の権限グループを割り当てます。 | `manage_woocommerce` | `user_id` |
| POST | `/wholesale/registrations/{user_id}/reject` | 申請を却下します。`reason` は任意です。 | `manage_woocommerce` | `user_id` |
| GET | `/wholesale/overview` | 管理者用の概要の件数。 | `manage_woocommerce` | – |
| GET | `/wholesale/settings` | 上記の設定を読み取ります。 | `manage_woocommerce` | – |
| PUT / PATCH / POST | `/wholesale/settings` | 上記の設定を更新します。 | `manage_woocommerce` | – |

## WooCommerce との連携 {#woocommerce-integration}

| フック | 優先度 | モジュールの動作 |
| --- | --- | --- |
| `woocommerce_product_get_price` | 99 | 卸売の価格に置き換えます。 |
| `woocommerce_product_get_regular_price` | 99 | 卸売のお客様には、通常価格を置き換えます。 |
| `woocommerce_product_variation_get_price` | 99 | バリエーションについても同じです。 |
| `woocommerce_product_variation_get_regular_price` | 99 | バリエーションについても同じです。 |
| `woocommerce_get_price_html` | 99 | 表示される価格を書き換えます。 |
| `woocommerce_get_price_html` | 100 | `hide_prices_guests` がオンの場合、ゲストに価格を隠します。 |
| `woocommerce_is_purchasable` | 100 | 同じ設定のとき、ゲストの購入を止めます。 |
| `woocommerce_before_calculate_totals` | 99 | カートに卸売の価格を適用します。 |
| `woocommerce_check_cart_items` | 10 | 最低注文額を確認します。 |
| `woocommerce_cart_totals_before_order_total` と `woocommerce_review_order_before_order_total` | 10 | お客様が得をした額を表示します。 |
| `woocommerce_customer_is_vat_exempt` | 10 | 権限グループの免税を適用します。 |
| `woocommerce_cart_item_name` | 10 | カートの行に、卸売の価格であることを示します。 |
| `woocommerce_account_menu_items` | 10 | マイアカウントに卸売の申請ページを加えます。 |
| `woocommerce_account_wholesale-register_endpoint` | 10 | そのページを表示します。 |
| `woocommerce_register_form` | 10 | 登録フォームに卸売の項目を加えます。 |
| `woocommerce_created_customer` | 10 | アカウント作成時に送信された卸売の申請を処理します。 |
| `wp_loaded` | 10 | 単独の申請フォームの送信を処理します。 |

申請のハンドラーは `wp-admin` の中では登録されません。価格とカートのハンドラーは、常に登録されます。

## データベーススキーマ {#database-schema}

| テーブル | 保存する内容 |
| --- | --- |
| `{prefix}aiowc_wholesale_roles` | 権限グループ：キー（一意）、名前、割引の種類と値、最低注文額、免税の印、有効の印。 |
| `{prefix}aiowc_wholesale_prices` | 商品ごとの価格：商品、バリエーション、権限グループ、価格、最小数量。この組み合わせで一意です。 |
| `{prefix}aiowc_wholesale_rules` | 権限グループのルール：種類、JSON データ、有効の印、優先度。 |

申請の内容、希望の権限グループ、承認の状態、却下の理由は、テーブルではなく **ユーザーメタ** に保存されます。

## バックグラウンドジョブ {#background-jobs}

| フック | 間隔 | グループ | 処理内容 |
| --- | --- | --- | --- |
| `aiowc_wholesale_price_sync` | 6時間 | `aiowc-wholesale` | バリエーションのある商品の権限グループの価格を、価格のないバリエーションに反映し、商品やバリエーションが削除された価格の行を取り除きます。 |

## 利用権による制限 {#entitlement-limits}

`wholesale` はオンかオフかの利用権で、権限グループ、価格、卸売のお客様の数に上限はありません。数値の制限はストアの設定で、ストア全体と権限グループごとの最低注文額です。

## ヘルスチェック {#health-check}

テーブルが見つからない場合、または WooCommerce が有効でない場合は警告を報告し、それ以外の場合は正常に動作していると報告します。

## 既知の制限 {#known-gaps}

- 商品の卸売価格を設定する画面はないため、価格は `/wholesale/prices` に直接送信する必要があります。
- テーブルの `rule_type` は自由な文字列で、作成のルートはどんな値も受け付けますが、価格の計算で使われるのは `category_discount` だけです。それ以外の種類のルールは、保存されても使われません。

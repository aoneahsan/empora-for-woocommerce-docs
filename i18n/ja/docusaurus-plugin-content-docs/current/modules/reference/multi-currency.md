---
id: multi-currency
title: "多通貨：複数の通貨での価格表示"
sidebar_label: "多通貨"
description: "複数の通貨で販売できます。為替レートの定期更新、通貨ごとの端数処理と上乗せ率、商品ごとの固定価格、訪問者の位置の判定、決済ゲートウェイの制限に対応します。"
keywords:
  - woocommerce multi currency
  - currency switcher
  - exchange rates
  - geolocation currency
format: md
---
## 概要 {#overview}

多通貨モジュールを使うと、ストアで複数の通貨による価格表示と支払いに対応できます。通貨は、記号、書式、為替レート、端数処理、任意の上乗せ率を持つ1つの行として保存され、モジュールは WooCommerce が価格を表示するすべての場所で換算を行います。

機能は換算だけではありません。訪問者の位置から通貨を **判定** し、お客様が切り替えることもできます。特定の商品の特定の通貨では、換算の代わりに **固定価格** を使えます。決済ゲートウェイは通貨ごとに制限できます。選ばれた通貨は構造化データと正規 URL に反映されるので、検索エンジンとお客様に異なる通貨が示されることはありません。

レートは為替レートのプロバイダーから定期的に取得され、取得のたびに履歴のテーブルに残ります。

国境を越えて販売するストアに向いています。

## 利用条件 {#availability}

| 項目 | 値 |
| --- | --- |
| モジュールキー | `multi_currency` |
| 区分 | プレミアム |
| 利用権キー | `multi_currency` |
| 管理画面のタブ | `multi-currency` |
| 有効化のオプション | `aiowc_module_enabled_multi_currency`（オンにするまではオフ） |
| REST 名前空間 | `aiowc/v1` |

モジュールを有効にすると、後述の3つのテーブルが作成され、レートの更新ジョブと履歴のクリーンアップジョブがスケジュールされます。

`registerHooks()` 自体はライセンスを確認しません。利用権の確認は、モジュールレジストリが呼び出しの前に1か所でまとめて行います。

## 設定 {#settings}

`aiowc_mc_` の接頭辞を付けて保存されます。最も重要な設定は `rate_provider` で、既定値は **`open_exchange_rates`** です。

## 通貨 {#currencies}

| 項目 | 意味 |
| --- | --- |
| `code`、`name`、`symbol` | 通貨のコード、名前、記号。 |
| `symbol_position` | `left`、`right`、`left_space`、`right_space` のいずれか。 |
| `decimal_separator`、`thousand_separator`、`decimals` | 金額の書式。 |
| `exchange_rate`、`rate_updated_at` | 基準通貨に対するレート（小数点以下10桁まで）と、設定された日時。 |
| `is_default`、`is_enabled`、`priority` | どの通貨が基準か、どの通貨を提供するか、その順序。 |
| `rounding_type`、`rounding_value` | `none`、`up`、`down`、`nearest` のいずれかと、端数処理の単位。 |
| `pricing_markup` | 換算時に加える割合。海外販売の費用をまかなうためのものです。 |
| `flag_emoji` | 切り替えメニューに表示する国旗。 |

換算しただけの金額を、店頭にふさわしい価格に整えるのが、端数処理と上乗せ率です。たとえば、換算結果の 18.47 を、計算どおりの数字ではなく 18.99 と表示できます。

## 為替レート {#exchange-rates}

2つのプロバイダーに対応しています。**Open Exchange Rates**（既定）と **ExchangeRate-API** です。

🔴 **どちらにも API キーが必要で、キーは付属していません。** キーが空の間、プロバイダーは未設定であると報告するので、キーがなければ定期更新では何も取得されません。これは故障ではありません。`PUT /multi-currency/rates/{currency}` または管理画面で、通貨ごとにレートを手動で設定できるので、モジュールは動作します。キーがないと利用できないのは、レートの **自動** 更新です。

取得したレートはすべて、プロバイダーとタイムスタンプとともに履歴のテーブルに書き込まれるので、過去の換算の根拠を説明できます。履歴は専用のジョブが削除します。

## 固定価格 {#fixed-prices}

商品と通貨ごとに、換算の代わりとなる価格を設定できます。固定価格の行は、1つの商品またはバリエーションの1つの通貨について、通常価格、セール価格、セール期間を持ちます。固定価格がある場合は、換算せずにその価格が使われます。これにより、換算した金額ではなく、現地向けの切りのよい価格を設定できます。

## 決済ゲートウェイ {#payment-gateways}

決済ゲートウェイは通貨ごとに設定でき、それに応じて `woocommerce_available_payment_gateways` がフィルターされます。そのため、選択中の通貨で決済できないゲートウェイは、購入手続きの最後で失敗するのではなく、はじめから表示されません。

## 判定と切り替え {#detection-and-switching}

お客様の通貨は、30日間有効な Cookie に保存されます。位置からの判定、おすすめの提示、明示的な切り替えができ、それぞれに専用の公開ルートがあります。通貨の切り替えメニューは、ウィジェットと `[aiowc_currency_switcher]` ショートコードで利用できます。

## SEO への対応 {#seo-handling}

モジュールは `get_canonical_url`、`woocommerce_structured_data_product`、および Yoast の `wpseo_canonical` と `wpseo_sitemap_entry` にフックします。訪問のたびに価格が変わるのではなく、クローラーに対して、構造化データの一貫した1つの正規ページを示すことが目的です。

## 管理画面 {#admin-screen}

**多通貨** タブでは、通貨の管理（作成、編集、一括操作、既定の設定）、概要の表示、レートのプロバイダーとその設定状況の一覧表示、レートの手動設定、レートの更新の実行、通貨ごとのレート履歴の表示、商品ごとの固定価格の管理、通貨ごとの決済ゲートウェイの設定を行えます。

## REST API エンドポイント {#rest-api-endpoints}

すべてのルートは `aiowc/v1` にあり、`{ success, data, message }` 形式で応答します。

### 管理者用のルート：`manage_woocommerce` {#administrator-routes--manage_woocommerce}

| メソッド | パス | 用途 |
| --- | --- | --- |
| GET / POST | `/multi-currency/currencies` | 通貨の一覧を取得し、作成します。 |
| GET / PATCH / PUT / POST / DELETE | `/multi-currency/currencies/{id}` | 1つの通貨を管理します。 |
| POST | `/multi-currency/currencies/{id}/set-default` | 通貨を基準通貨にします。 |
| POST | `/multi-currency/currencies/bulk` | 複数の通貨をまとめて操作します。 |
| GET | `/multi-currency/overview` | 設定の概要。 |
| GET | `/multi-currency/providers` | レートのプロバイダーと、それぞれが設定済みかどうか。 |
| PATCH / PUT / POST | `/multi-currency/rates/{currency}` | レートを手動で設定します。 |
| GET | `/multi-currency/rates/history` | 通貨の過去のレート。 |
| POST | `/multi-currency/rates/update` | レートをすぐに取得します。 |
| GET / POST | `/multi-currency/products/{product_id}/prices` | 固定価格を取得し、設定します。 |
| DELETE | `/multi-currency/products/{product_id}/prices/{currency}` | 固定価格を削除します。 |
| GET | `/multi-currency/gateways` | 通貨ごとの決済ゲートウェイの利用可否。 |
| PATCH / PUT / POST | `/multi-currency/gateways/{gateway_id}` | 決済ゲートウェイのモードを設定します。 |
| GET / PATCH / PUT / POST | `/multi-currency/settings` | 設定を読み書きします。 |

### ストアフロント用のルート：公開、レート制限あり {#storefront-routes--public-rate-limited}

| メソッド | パス | 用途 |
| --- | --- | --- |
| GET | `/public/currencies` | 提供している通貨。 |
| GET | `/public/currency` | 訪問者の現在の通貨。 |
| POST | `/public/currency/switch` | 通貨を切り替えます（`code`）。 |
| POST | `/public/currency/detect` | 位置から通貨を判定します。 |
| GET | `/public/currency/suggest` | 切り替えずに、おすすめの通貨を示します。 |
| GET | `/public/currency/gateways` | 現在の通貨で使える決済ゲートウェイ。 |
| GET | `/public/convert` | 1つの価格を換算します（`price`）。 |
| POST | `/public/convert/batch` | 多数の価格をまとめて換算します（`prices`）。 |

まとめて換算するルートがあるので、カタログページは商品ごとではなく、1回のリクエストで換算できます。

## WooCommerce との連携 {#woocommerce-integration}

| 領域 | フック |
| --- | --- |
| 通貨 | `woocommerce_currency`、`woocommerce_currency_symbol`、`wc_price_args` |
| 商品価格 | `woocommerce_product_get_price`、`_get_regular_price`、`_get_sale_price`、対応する3つの `product_variation_get_*`、`woocommerce_variation_prices`、`woocommerce_get_variation_prices_hash` |
| 表示 | `woocommerce_get_price_html`、`woocommerce_cart_item_price`、`_cart_item_subtotal` |
| カート | `woocommerce_before_calculate_totals`、`woocommerce_before_cart`、`woocommerce_add_to_cart_fragments`、`woocommerce_widget_shopping_cart_before_buttons` |
| 購入手続き | `woocommerce_before_checkout_form`、`_checkout_process`、`_checkout_create_order`、`_checkout_order_created` |
| 決済ゲートウェイ | `woocommerce_available_payment_gateways` |
| 配送 | `woocommerce_package_rates` |
| クーポン | `woocommerce_coupon_get_amount` |
| 注文 | `woocommerce_admin_order_data_after_billing_address`、`woocommerce_email_order_meta_fields` |
| SEO | `get_canonical_url`、`woocommerce_structured_data_product`、`wpseo_canonical`、`wpseo_sitemap_entry` |
| その他 | `widgets_init`、`wp_head`、`wp_enqueue_scripts`、`wp_ajax_aiowc_get_mini_cart` と、対応する `nopriv` のアクション |

バリエーション価格の **ハッシュ** のフィルターは重要です。これがないと、WooCommerce は1つの通貨のバリエーション価格をキャッシュし、それをすべてのお客様に表示してしまいます。

## データベーススキーマ {#database-schema}

| テーブル | 保存する内容 |
| --- | --- |
| `{prefix}aiowc_currencies` | 通貨：コード、名前、記号とその位置、区切り文字と小数点以下の桁数、レートと設定日時、既定と有効のフラグ、優先度、端数処理、上乗せ率、国旗。 |
| `{prefix}aiowc_exchange_rate_history` | 取得したすべてのレート：通貨、基準通貨、レート、プロバイダー、日時。 |
| `{prefix}aiowc_currency_fixed_prices` | 商品ごと、通貨ごとの上書き：通常価格、セール価格、セール期間。 |

## バックグラウンドジョブ {#background-jobs}

| フック | 処理内容 |
| --- | --- |
| `aiowc_multi_currency_rate_update` | 設定されたプロバイダーからレートを取得します。 |
| `aiowc_multi_currency_history_cleanup` | レートの履歴を削除します。 |

これらは Action Scheduler で動きます。モジュールは、1時間ごと、1日2回、毎日、毎週という独自の間隔を登録するので、更新の頻度は固定ではなく、ストアが選べます。

## 開発者向けのアクションフック {#action-hooks-for-integrators}

| フック | 用途 |
| --- | --- |
| `aiowc_currency_changed` | 訪問者が通貨を切り替えたとき。 |
| `aiowc_multi_currency_order_created` | 注文が作成されたとき。注文時の通貨が渡されます。 |
| `aiowc_mini_cart_fragments` | フィルター。モジュールが更新するミニカートの断片を調整します。 |
| `aiowc_track_event`、`aiowc_capture_error` | モジュールのライフサイクルと、検出されたエラー。 |

このモジュールは `aiowc_get_enabled_currencies` と `aiowc_get_exchange_rate` も **提供します**。[ギフトカードとストアクレジット](/modules/reference/gift-cards) はこれを読み取り、お客様の通貨でカードの価格を示します。

## 利用権による制限 {#entitlement-limits}

`multi_currency` はオンかオフかの利用権で、通貨、レート、固定価格の数に上限はありません。

## ヘルスチェック {#health-check}

テーブルが見つからない場合、または WooCommerce が有効でない場合は警告を報告し、それ以外の場合は正常に動作していると報告します。

## 既知の制限 {#known-gaps}

- **レートの自動更新には、2つのプロバイダーのどちらかの API キーが必要で、キーは付属していません。** キーがないと、定期ジョブは何も取得せず、レートは最後に設定された値のまま、通知もなく据え置かれます。レートを手動で設定するか、キーを追加してください。プロバイダー一覧のエンドポイントで設定済みのものがわかるので、状況は確認できます。
- モジュールは、2つの価格設定モジュールと同じ WooCommerce のフックで商品価格をフィルターします。多通貨を [動的な価格設定](/modules/reference/dynamic-pricing) や [動的な価格ルール](/modules/reference/dynamic-pricing-rules) と一緒に使うと、複数のフィルターが1つの価格を調整するので、結果はフィルターの順序に左右されます。
- 上乗せ率と端数処理は通貨ごとの設定で、商品やカテゴリーごとではありません。そのため、海外への送料が高い商品だけに上乗せすることはできません。
- レートの履歴は定期的に削除されますが、ほかの通貨の設定と並ぶ保存期間の設定はありません。

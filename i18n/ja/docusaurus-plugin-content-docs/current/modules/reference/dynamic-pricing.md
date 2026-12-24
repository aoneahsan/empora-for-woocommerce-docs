---
id: dynamic-pricing
title: "動的な価格設定：無料の価格ルール"
sidebar_label: "動的な価格設定"
description: "無料コアの価格エンジンです。商品の価格を変えるルール、カート全体の割引、条件を満たすと追加される無料プレゼントの3つの機能を1つにまとめています。"
keywords:
  - woocommerce dynamic pricing
  - cart discount rules
  - free gift rule
  - automatic discounts
format: md
---
## 概要 {#overview}

動的な価格設定は、無料コアに含まれる8つのモジュールの1つです。お客様の支払額を変えるルールを、3つの異なる方法で適用します。**商品の価格** の調整、**カート全体の割引**、ルールの条件を満たしたときのカートへの **無料プレゼント** の追加です。

この3つは、仕組みがまったく異なります。商品価格のルールは WooCommerce の価格取得処理をフィルターするので、新しい価格は、ショップの商品一覧、商品ページ、バリエーションの価格、カートの明細など、価格が表示されるすべての場所に反映されます。カート割引は、カートの合計に対するマイナスの手数料です。プレゼントのルールは、カートに商品を入れ、お客様ではなくモジュールの条件に従ってそこに保ちます。

無料コアの価格エンジンで、すべてのプランで利用できます。

お客様の権限グループ別の数量の段階、割引バッジ、価格のキャッシュが必要な場合は、商品価格に絞ってさらに多機能な、プレミアムの [動的な価格ルール](/modules/reference/dynamic-pricing-rules) モジュールをご覧ください。

## 利用条件 {#availability}

| 項目 | 値 |
| --- | --- |
| モジュールキー | `dynamic_pricing` |
| 区分 | **無料**（無料コアの一部） |
| 利用権キー | `dynamic_pricing` |
| 管理画面のタブ | `dynamic-pricing` |
| 有効化のオプション | `aiowc_module_enabled_dynamic_pricing`（オンにするまではオフ） |
| REST 名前空間 | `aiowc/v1` |

モジュールを有効にすると、後述の2つのテーブルが作成され、クリーンアップジョブがスケジュールされます。

`registerHooks()` 自体はライセンスを確認せず、有効化の設定も読み込みません。REST ルート、3つの適用処理、ストアフロントのハンドラー、ジョブのリスナーを無条件に登録します。無料プランのモジュールなので、利用権はいずれにしてもすべてのプランで付与されます。

## 設定 {#settings}

モジュール全体の2つの設定は、オプション `aiowc_dyp_settings` に1つにまとめて保存され、最初の読み込み時に既定値が登録されます。

| キー | 既定値 | 内容 |
| --- | --- | --- |
| `conflict_strategy` | `highest_priority` | 複数のルールが一致したときの決定方法。`highest_priority`、`first`、`best_discount`、`stack_all` のいずれかです。 |
| `usage_retention_days` | `90` | 使用履歴の行を保存する期間（7～3650日）。その後、`aiowc_dynamic_pricing_usage_retention_days` を通ります。 |

これらは、管理画面の **設定** タブ、または `/dynamic-pricing/settings` で変更できます。それ以外はすべてルールごとに設定します。ルールの行に、単独適用、セール商品、使用回数の上限の項目があるのはこのためです。

## ルールの種類 {#rule-types}

| `rule_type` | 内容 |
| --- | --- |
| `product_price` | WooCommerce の価格フィルターを通じて、商品の価格を変えます。 |
| `cart_discount` | マイナスの手数料として、カートに割引を適用します。 |
| `free_gift` | 条件を満たしている間、カートに商品を無料で追加します。 |

| `discount_type` | 意味 |
| --- | --- |
| `percentage` | 割合の割引。 |
| `fixed` | 固定額の割引。 |
| `fixed_product` | 値引き額ではなく、商品の固定価格。 |

ルールの状態は `active`、`draft`、`scheduled`、`expired` のいずれかです。終了日を過ぎたルールは、クリーンアップジョブが期限切れにします。

## ルール {#rules}

| 項目 | 意味 |
| --- | --- |
| `conditions` | ルールを適用する条件。JSON として保存されます。 |
| `discount_config` | 適用したときの内容。JSON として保存されます。 |
| `priority` | 複数のルールが一致したときに、どれを採用するか。 |
| `start_date`、`end_date` | ルールが有効な期間。 |
| `usage_limit` | ルールを使える合計回数。 |
| `usage_limit_per_user` | 1人のお客様が使える回数。 |
| `is_exclusive` | 設定すると、このルールだけが適用され、ほかのルールは重なりません。 |
| `exclude_sale_items` | すでにセール中の商品を対象から外します。 |
| `created_by` | ルールを作成した管理者。 |

適用のたびに、ルール、注文、お客様、割引額が使用履歴のテーブルに記録されます。回数の上限の適用にも、ルールごとの統計にも、この記録が使われます。

## 無料プレゼント {#free-gifts}

プレゼントのルールは、商品をカートに追加します。その明細を管理するのはモジュールです。明細の価格、名前、数量欄、削除リンクを上書きし、お客様が削除したときや、カートの変化によって条件を満たさなくなったときに対応します。モジュールがカートの商品表示に関するフックを多く使うのは、このためです。お客様が価格を変えられたり、条件を満たさなくなっても手元に残せたりするなら、プレゼントとは言えません。

## ルールが重なったとき {#conflicts-between-rules}

1つの商品やカートに複数のルールが一致することがあります。単独適用のルールがあれば、それだけが適用されます。それ以外の場合は、保存された `conflict_strategy` に従って決まり、特定の2つのルールを重ねられるかどうかは `aiowc_dynamic_pricing_can_stack_rules` フィルターでも判定されます。モジュールが認識しない種類の条件は `aiowc_dynamic_pricing_evaluate_condition` に渡されるので、モジュールに手を加えずに独自の条件を追加できます。

## 管理画面 {#admin-screen}

**動的な価格設定** タブには、ルールの一覧と、ルールの数や適用回数の概要が表示されます。ルールの作成、編集、複製、一括削除ができ、ルールごとの統計も確認できます。**プレビュー** のエンドポイントを使うと、保存する前に、仮のルールでの価格を計算できます。**設定** タブでは、複数のルールが一致したときの決定方法と、使用履歴の保存期間を変更します。

## REST API エンドポイント {#rest-api-endpoints}

すべてのルートは `aiowc/v1` にあり、`{ success, data, message }` 形式で応答し、`manage_woocommerce` が必要です。

| メソッド | パス | 用途 | 必須の引数 |
| --- | --- | --- | --- |
| GET | `/dynamic-pricing/rules` | すべてのルール。 | – |
| POST | `/dynamic-pricing/rules` | ルールを作成します。 | `name`、`rule_type` |
| GET | `/dynamic-pricing/rules/{id}` | 1つのルール。 | `id` |
| PATCH / PUT / POST | `/dynamic-pricing/rules/{id}` | ルールを更新します。3つのメソッドすべてが登録されています。 | `id` |
| DELETE | `/dynamic-pricing/rules/{id}` | ルールを削除します。 | `id` |
| POST | `/dynamic-pricing/rules/{id}/duplicate` | ルールを複製します。 | `id` |
| GET | `/dynamic-pricing/rules/{id}/stats` | ルールが適用された回数と金額。 | `id` |
| POST | `/dynamic-pricing/bulk` | 複数のルールに同じ操作をまとめて適用します。 | `action`、`ids` |
| GET | `/dynamic-pricing/overview` | 概要に表示される件数。 | – |
| POST | `/dynamic-pricing/preview` | ルールを保存せずに価格を計算します。 | `rule_type` |
| GET | `/dynamic-pricing/settings` | 型と範囲を整えた、まとまった設定。 | – |
| POST / PUT / PATCH | `/dynamic-pricing/settings` | 送信されたキーだけを書き込み、保存された内容を返します。 | – |

すべてのルートは管理者専用です。ストアフロントは API を呼び出さず、WooCommerce のフィルターを通じて価格を受け取ります。

## WooCommerce との連携 {#woocommerce-integration}

このモジュールは、価格設定のモジュールの中で最も多くのフックを使います。価格を矛盾なく変えるには、表示されるすべての場所で変える必要があるためです。

| 領域 | フック |
| --- | --- |
| 商品価格 | `woocommerce_product_get_price`、`_get_regular_price`、`_get_sale_price`、`_is_on_sale`、対応する3つの `product_variation_get_*` フィルター、および `woocommerce_variation_prices_price` |
| 価格の表示 | `woocommerce_get_price_html`、`woocommerce_after_shop_loop_item_title`、`woocommerce_single_product_summary` |
| カートの合計 | `woocommerce_before_calculate_totals`、`woocommerce_cart_calculate_fees`、`woocommerce_cart_totals_before_order_total`、`woocommerce_review_order_before_order_total` |
| カートの明細 | `woocommerce_cart_item_price`、`_subtotal`、`_name`、`_quantity`、`_remove_link`、`_removed` |
| カートのライフサイクル | `woocommerce_add_to_cart`、`woocommerce_cart_updated`、`woocommerce_cart_loaded_from_session` |
| クーポン | `woocommerce_applied_coupon`、`woocommerce_removed_coupon`。クーポンの使用にルールが反応できるようにします |
| 注文 | `woocommerce_checkout_create_order`、`woocommerce_checkout_order_processed`、`woocommerce_order_status_completed`。使用状況を記録します |
| 注文の表示 | `woocommerce_order_details_after_order_table`、`woocommerce_admin_order_data_after_billing_address` |

## データベーススキーマ {#database-schema}

| テーブル | 保存する内容 |
| --- | --- |
| `{prefix}aiowc_pricing_rules` | ルール：名前、スラッグ、説明、種類、状態、優先度、JSON 形式の条件と割引の設定、期間、使用回数の上限と実績、単独適用かどうか、セール商品の除外、作成者。 |
| `{prefix}aiowc_rule_usage` | 適用1回につき1行：ルール、注文、お客様、割引額。 |

`aiowc_pricing_rules` はこのモジュールのテーブルです。プレミアムの [動的な価格ルール](/modules/reference/dynamic-pricing-rules) モジュールは、`dpr_` の接頭辞が付いた専用のテーブルを使うので、無料とプレミアムのモジュールが行を共有することはありません。

## バックグラウンドジョブ {#background-jobs}

| フック | 処理内容 |
| --- | --- |
| `aiowc_dynamic_pricing_cleanup` | 終了日を過ぎたルールを期限切れにし、古い使用履歴の行を削除します。 |

このジョブは Action Scheduler で動きます。

## 開発者向けのアクションフック {#action-hooks-for-integrators}

| フック | 用途 |
| --- | --- |
| `aiowc_dynamic_pricing_evaluate_condition` | フィルター。モジュールが認識しない種類の条件を評価します。 |
| `aiowc_dynamic_pricing_can_stack_rules` | フィルター。一致した2つのルールを組み合わせてよいかを決めます。 |
| `aiowc_dynamic_pricing_usage_retention_days` | フィルター。使用履歴の行の保存期間。 |
| `aiowc_track_event` | モジュールが有効または無効になったとき。 |
| `aiowc_capture_error` | ルールの評価中または適用中にエラーが検出されたとき。 |

## 利用権による制限 {#entitlement-limits}

`dynamic_pricing` は無料プランを含むすべてのプランで付与され、ルールの数に上限はありません。使用回数の上限はルールごとの設定で、ライセンスの制限ではありません。

## ヘルスチェック {#health-check}

テーブルが見つからない場合、または WooCommerce が有効でない場合は警告を報告し、それ以外の場合は正常に動作していると報告します。モジュールが無効のときは、無効であると報告します。

## 既知の制限 {#known-gaps}

- **2つのモジュールが `woocommerce_product_get_price` をフィルターします**。このモジュールと、プレミアムの [動的な価格ルール](/modules/reference/dynamic-pricing-rules) です。両方を有効にすると、互いの存在を知らないまま同じ価格を調整するので、最終的な価格は、どちらのモジュールの決定方法でもなく、フィルターの順序に左右されます。どちらか一方だけを使ってください。
- 設定には、ストアフロントの動作だけを止めるスイッチがありません。モジュールは、すべてのフックとともにオンになるか、完全に無効になるかのどちらかです。
- ルールの期限切れは、読み込み時の確認ではなくバックグラウンドジョブで処理されます。そのため、次にジョブが実行されるまで、終了日を過ぎたルールが少しの間適用されることがあります。
- プレビューのエンドポイントは、ルールを単独で計算します。すでに有効なほかのルールとの組み合わせの結果は表示されません。

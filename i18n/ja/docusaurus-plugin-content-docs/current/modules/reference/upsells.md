---
id: upsells
title: "販売ファネルとアップセル"
description: "購入手続きでの追加提案、購入後のオファー、よく一緒に購入されている商品、カートのクロスセルという4つの場面で商品を提案します。A/B テストにも対応します。"
keywords:
  - woocommerce upsells
  - order bump
  - post purchase offer
  - cross-sell
format: md
---
## 概要 {#overview}

アップセルモジュールは、買い物の流れの4つの場面で追加の商品を提案します。購入手続きの注文内容での追加提案、サンキューページでの購入後のオファー、商品ページの「よく一緒に購入されている商品」、カートの表の下のクロスセルです。

オファーごとに表示回数、成約数、売上が記録されます。2つのオファーを A/B テストで比べることもでき、十分な表示回数が集まると、毎日のジョブが結果を確定します。

ファネル用のプラグインを別に入れずに、平均注文額を上げたいストアに向いています。オファーは WooCommerce の商品としてではなく、プラグイン独自のテーブルに保存されます。

## 利用条件 {#availability}

| 項目 | 値 |
| --- | --- |
| モジュールキー | `upsells` |
| 区分 | プレミアム |
| 利用権キー | `upsells` |
| 管理画面のタブ | `upsells`（**価格とプロモーション** の下） |
| 有効化のオプション | `aiowc_module_enabled_upsells`（オンにするまではオフ） |
| REST 名前空間 | `aiowc/v1` |

モジュールを有効にすると、後述の3つのテーブルが作成され、既定値が保存され、2つのジョブが Action Scheduler でスケジュールされます。無効にすると、ジョブは解除されます。

## 設定 {#settings}

オプション行 `aiowc_up_settings` にまとめて保存されます。以前のキーごとのオプション `aiowc_up_<key>` は、最初の読み取り時に移行されます。`registerHooks()` が、設定を読み取る前にこの移行を行います。

| 保存されるキー | 既定値 | 意味 |
| --- | --- | --- |
| `enable_order_bumps` | `true` | 購入手続きでの追加提案のハンドラーを登録します。 |
| `enable_post_purchase` | `true` | サンキューページのハンドラーを登録します。 |
| `enable_fbt` | `true` | よく一緒に購入されている商品のハンドラーを登録します。 |
| `fbt_algorithm` | `manual` | 保存され、設定のルートで返されます。提案そのものは、条件に合うオファーから選ばれます。 |
| `default_discount_type` | `percentage` | 新しいオファーの最初の割引の種類。 |
| `ab_test_min_sample` | `100` | A/B テストを確定する前に、各バリアントに必要な表示回数。 |

3つの `enable_*` は、フックの登録時に1回だけ読み取られます。オフにすると、そのリクエストではハンドラーが作られません。カートのクロスセルのハンドラーには切り替えがなく、常に登録されます。

## オファーの種類 {#offer-types}

| 種類 | 表示される場所 |
| --- | --- |
| `order_bump` | 購入手続きの、注文ボタンの前。 |
| `post_purchase` | 注文後のサンキューページ。 |
| `fbt` | 個別の商品ページの、概要の下。 |
| `cross_sell` | カートの表の下。 |

各オファーには、きっかけになる商品の ID、提案する商品の ID、割引の種類（`percentage`、`fixed`、`free`）と値、優先度、表示位置、JSON 形式の条件、状態があります。表示回数、成約数、売上は、オファーの行に積み上がります。

## A/B テスト {#ab-tests}

テストは、2つのオファー ID をバリアント A とバリアント B として組み合わせ、表示の配分を決めます（既定値は50）。`AbTestEvaluationJob` が毎日実行され、両方のバリアントの表示回数が `ab_test_min_sample` 以上になるとテストを確定し、勝者の ID と完了時刻をテストの行に書き込みます。

## 管理画面 {#admin-screen}

**アップセル** タブには、3つの集計とオファーの表が表示され、`GET /upsells/offers` を呼び出します。**おすすめを新規作成** を押すと新しいオファーのフォームが開き、内容はアップセルモジュールに保存されます。

## REST API エンドポイント {#rest-api-endpoints}

すべてのルートは `aiowc/v1` にあり、`{ success, data, message }` 形式で応答します。 いずれも `manage_woocommerce` が必要で、Cookie で認証されたリクエストには REST の nonce も必要です。

| メソッド | パス | 用途 | 必須の引数 |
| --- | --- | --- | --- |
| GET | `/upsells/offers` | オファーの一覧（ページ分け）。`type` と `status` で絞り込めます。`page` と `per_page` も指定できます。 | – |
| POST | `/upsells/offers` | オファーを作成します。 | – |
| GET | `/upsells/offers/{id}` | 1つのオファーを読み取ります。 | – |
| PUT / PATCH / POST | `/upsells/offers/{id}` | オファーを更新します。 | – |
| DELETE | `/upsells/offers/{id}` | オファーを削除します。 | – |
| GET | `/upsells/ab-tests` | A/B テストを一覧表示します。 | – |
| POST | `/upsells/ab-tests` | 2つのオファーのバリアントで A/B テストを作成します。 | – |
| GET | `/upsells/ab-tests/{id}` | 1つのテストの結果。 | – |
| GET | `/upsells/analytics` | 全オファーの表示回数、成約数、売上。 | – |
| GET | `/upsells/settings` | 上記の設定を読み取ります。 | – |
| PUT / PATCH / POST | `/upsells/settings` | 上記の設定を更新します。 | – |

## WooCommerce との連携 {#woocommerce-integration}

| フック | 優先度 | モジュールの動作 |
| --- | --- | --- |
| `woocommerce_review_order_before_submit` | 20 | 購入手続きに追加提案を表示します。 |
| `woocommerce_checkout_order_processed` | 10 | 受け入れられた追加提案を注文に反映します。 |
| `woocommerce_thankyou` | 5 | 購入後のオファーを表示します。 |
| `woocommerce_after_single_product_summary` | 15 | よく一緒に購入されている商品の欄を表示します。 |
| `woocommerce_after_cart_table` | 10 | カートのクロスセルの欄を表示します。 |
| `wp_enqueue_scripts` | 10 | 各ハンドラーのアセットを読み込みます。 |

オファーの受け入れと辞退は `admin-ajax.php` を通ります。ログイン中の買い物客とゲストの両方に登録されています。

| AJAX アクション | 動作 |
| --- | --- |
| `aiowc_accept_order_bump` | 購入手続きの追加提案を受け入れます。 |
| `aiowc_accept_post_purchase` | 購入後のオファーを受け入れます。 |
| `aiowc_decline_post_purchase` | 購入後のオファーを辞退します。 |
| `aiowc_add_fbt_bundle` | よく一緒に購入されている商品のセットをカートに追加します。 |

## データベーススキーマ {#database-schema}

| テーブル | 保存する内容 |
| --- | --- |
| `{prefix}aiowc_upsell_offers` | オファー：タイトル、種類、きっかけの商品と提案する商品の ID、割引、優先度、位置、条件、状態、表示回数と成約数と売上の累計。 |
| `{prefix}aiowc_upsell_ab_tests` | テスト：オファー ID、2つのバリアントの ID、表示の配分、状態、勝者、日時。 |
| `{prefix}aiowc_upsell_logs` | 表示、受け入れ、辞退ごとに1行。バリアントと売上を含みます。 |

オファーの読み取りは、`aiowc_up_offer_*` というキーの一時データに1時間キャッシュされます。

## バックグラウンドジョブ {#background-jobs}

| フック | 間隔 | 処理内容 |
| --- | --- | --- |
| `aiowc_upsell_ab_evaluate` | 毎日 | バリアントの表示回数が `ab_test_min_sample` に達した A/B テストを確定します。 |
| `aiowc_upsell_log_cleanup` | 毎週 | 180日より古いログの行を削除します。日数は `aiowc_upsell_log_retention_days` フィルターで変えられます。 |

## 利用権による制限 {#entitlement-limits}

`upsells` はオンかオフかの利用権で、数値の上限はありません。モジュールにある数値の制限は、ストアの設定と定数です。A/B テストの最小の表示回数、180日間のログの保存、1時間のオファーのキャッシュがこれにあたります。

## ヘルスチェック {#health-check}

テーブルが見つからない場合、または WooCommerce が有効でない場合は警告を報告し、それ以外の場合は正常に動作していると報告します。

## 既知の制限 {#known-gaps}

- **おすすめを新規作成** のフォームで、オファーを作成できます。管理画面には、オファーを編集または削除する方法も、A/B テストや分析の画面もありません。
- `fbt_algorithm` は保存され、返されますが、アルゴリズムを選ぶものではありません。値にかかわらず、よく一緒に購入されている商品の提案は、きっかけの商品が一致するオファーから選ばれます。

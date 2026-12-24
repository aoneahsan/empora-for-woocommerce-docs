---
id: advanced-shipping
title: "高度な配送ルール"
description: "条件付きの送料を WooCommerce の配送方法として追加します。条件を組み合わせたルール、6種類の料金、1つのカートに複数のルールが一致したときの5つの決定方法を備えています。"
keywords:
  - woocommerce advanced shipping
  - conditional shipping rates
  - shipping rules engine
  - tiered shipping
format: md
---
## 概要 {#overview}

高度な配送ルールは、固定の料金表ではなくルールによって料金が決まる配送方法を WooCommerce に追加します。ルールには、カートの合計、重量、配送先、お客様の権限グループ、日付などの条件と、条件を満たしたときに請求する金額を定めた料金の設定が含まれます。

1つのカートに複数のルールが一致することもあります。その場合にどうするかは決定方法で選びます。優先度が最も高いルールを使う、最も安いものを使う、最も高いものを使う、すべてを合算する、といった方法です。単独適用に設定されたルールがあれば、この決定方法よりも優先され、単独適用のルールのうち優先度が最も高いものだけが適用されます。

定額料金や重量別の料金表では送料を表せないストアに向いています。

配送を別の方法で扱うモジュールがほかに2つあります。[料金表による配送](/modules/reference/table-rate-shipping) は区分表から料金を調べ、[条件付き配送ルール](/modules/reference/shipping-rules) はほかの配送方法が算出した料金を変更します。

## 利用条件 {#availability}

| 項目 | 値 |
| --- | --- |
| モジュールキー | `advanced_shipping` |
| 区分 | プレミアム |
| 利用権キー | `advanced_shipping` |
| 管理画面のタブ | `advanced-shipping` |
| 有効化のオプション | `aiowc_module_enabled_advanced_shipping`（オンにするまではオフ） |
| REST 名前空間 | `aiowc/v1` |
| 配送方法 | `aiowc_advanced_shipping` |

モジュールを有効にすると、後述の3つのテーブルが作成され、クリーンアップジョブがスケジュールされます。

`registerHooks()` 自体はライセンスを確認しません。その必要がないためです。モジュールレジストリがこれを呼び出すのは、有効になっていて、かつライセンスで許可されているモジュールだけです。利用権の確認は、モジュールが何かを登録する前に、1か所でまとめて1回だけ行われます。

## 設定 {#settings}

モジュール全体の設定は、オプション `aiowc_ash_settings` に1つにまとめて保存され、最初の読み込み時に既定値が登録されます。

| キー | 既定値 | 内容 |
| --- | --- | --- |
| `conflict_strategy` | `highest_priority` | 複数のルールが一致したときの決定方法。後述の5つの方法のいずれかです。 |
| `usage_retention_days` | `365` | 使用履歴の行を保存する期間（7～3650日）。後述の保存期間のフィルターは、この値に対してさらに適用されます。 |

これらは、管理画面の **設定** タブ、または `/shipping-rules/settings` で変更できます。

それ以外の設定は、次の2か所にあります。

- **各ルール** はデータベースの行で、管理画面または REST ルートで作成・編集します。
- **配送方法のインスタンス** は、**WooCommerce → 設定 → 配送** で配送地域ごとに設定します。項目は4つで、配送方法のタイトル、課税の状態、一致するルールがないときに使う予備の料金、適用中のルールの概要（表示専用）です。

つまり、配送方法を地域に追加するのは WooCommerce の画面で、ルールを作成するのは Empora の画面です。

## ルール {#rules}

ルールには、状態、優先度、料金の種類、一連の条件があります。

| 状態 | 意味 |
| --- | --- |
| `active` | 一致の対象になります。 |
| `draft` | 保存されていますが、一致することはありません。 |
| `scheduled` | 開始日を待っています。 |
| `expired` | 終了日を過ぎています。クリーンアップジョブがこの状態にします。 |

| 料金の種類 | 請求する金額 |
| --- | --- |
| `flat` | 固定額。 |
| `percentage` | カートに対する割合。 |
| `per_item` | 商品1点ごとの金額。 |
| `per_weight` | 重量の単位ごとの金額。 |
| `tiered` | ルール自身の段階から読み取った金額。 |
| `free` | 無料。 |

## 条件 {#conditions}

条件はグループにまとめられます。グループごとに一致の種類があり、すべての条件を満たす必要があるか、いずれか1つでよいかを指定できます。

評価される条件の種類は、`cart_total`、`cart_quantity`、`cart_weight`、`product_in_cart`、`category_in_cart`、`user_role`、`user_order_count`、`shipping_country`、`shipping_state`、`shipping_postcode`、`shipping_class`、`date_range`、`time_range` の13種類です。それ以外は `aiowc_advanced_shipping_evaluate_condition` フィルターに渡されるので、モジュールに手を加えずに、ストア独自の条件の種類を追加できます。

演算子は `=`、`!=`、`>`、`>=`、`<`、`<=`、`between`、`contains`、`not_contains`、`in`、`not_in`、`starts_with` です。ゲストは対象から外れるのではなく、`user_role` で1つの独立した権限グループとして照合されます。

## 複数のルールが一致したときの決定方法 {#resolving-several-matching-rules}

`ConflictResolver` が、`conflict_strategy` に保存された方法を適用します。既定は優先度が最も高いルールです。

| 方法 | 結果 |
| --- | --- |
| `highest_priority` | 優先度が最も高いルール。**既定の方法です。** |
| `first` | ルールが返された順で、最初に一致したもの。 |
| `lowest_rate` | 計算した料金が最も安いもの。同額の場合は優先度で決まります。 |
| `highest_rate` | 計算した料金が最も高いもの。同額の場合は優先度で決まります。 |
| `stack_all` | 単独適用でないすべてのルールの合算。 |

単独適用のルールがあると、これらはすべて省略されます。一致したルールの中に単独適用のものが1つでもあれば、そのうち優先度が最も高いルールだけが適用されます。2つのルールを合算できるかどうかは、`aiowc_advanced_shipping_can_stack_rules` フィルターでも判定されます。

## 管理画面 {#admin-screen}

**高度な配送** タブには、3つのタブと1つのテストツールがあります。

- **概要** には、ルールの数、有効なルールの数、実行された計算の回数が表示されます。
- **ルール** は、ページ送り付きのルールの一覧です。作成、編集、複製、削除に加え、一括操作とルールごとの統計があります。新しいルールはメニューから料金の種類を選んで作り始めるので、定額、割合、商品ごと、重量ごと、段階式、無料のそれぞれに合ったフォームが最初から開きます。
- **設定** では、上記の2つの設定（複数のルールが一致したときの決定方法と、使用履歴の保存期間）を変更します。
- **送料計算のテスト** は、合計、数量、重量、国、州・都道府県、郵便番号、地域を指定したサンプルのカートを `/shipping-rules/test` に送り、ルールによる送料を表示します。注文は発生しません。

## REST API エンドポイント {#rest-api-endpoints}

すべてのルートは `aiowc/v1` にあり、`{ success, data, message }` 形式で応答し、`manage_woocommerce` が必要です。

| メソッド | パス | 用途 | 必須の引数 |
| --- | --- | --- | --- |
| GET | `/shipping-rules` | ページ分割されたルールの一覧。`status` と `rate_type` で絞り込めます。 | – |
| POST | `/shipping-rules` | 条件と段階を含むルールを作成します。 | `name`、`rate_config` |
| GET | `/shipping-rules/{id}` | 1つのルール。 | `id` |
| PATCH / PUT / POST | `/shipping-rules/{id}` | ルールを更新します。3つのメソッドすべてが登録されています。 | `id` |
| DELETE | `/shipping-rules/{id}` | ルールを削除します。 | `id` |
| POST | `/shipping-rules/{id}/duplicate` | ルールを複製します。 | `id` |
| GET | `/shipping-rules/{id}/stats` | ルールが適用された回数。 | `id` |
| POST | `/shipping-rules/bulk` | 複数のルールに同じ操作をまとめて適用します。 | `action`、`ids` |
| GET | `/shipping-rules/overview` | 概要タブに表示される件数。 | – |
| POST | `/shipping-rules/test` | サンプルのカートの送料をルールに照らして計算します。 | – |
| GET | `/shipping-rules/settings` | 型と範囲を整えた、まとまった設定。 | – |
| POST / PUT / PATCH | `/shipping-rules/settings` | 送信されたキーだけを書き込み、保存された内容を返します。 | – |

`/shipping-rules/{id}` の3つの書き込みメソッドはどれも同じ更新用コールバックに届くので、クライアントは好きなものを使えます。

## WooCommerce との連携 {#woocommerce-integration}

| フック | モジュールの動作 |
| --- | --- |
| `woocommerce_shipping_init` | 配送方法のクラスを読み込みます。 |
| `woocommerce_shipping_methods` | 地域に追加できるように `aiowc_advanced_shipping` を登録します。 |
| `woocommerce_cart_updated` | カートが変わったときにルールを再評価します。 |
| `woocommerce_checkout_create_order_shipping_item` | どのルールがその料金を算出したかを注文に記録します。 |
| `woocommerce_checkout_order_processed` | 統計の集計元になる使用履歴の行を書き込みます。 |
| `woocommerce_admin_order_item_headers` | 注文画面の配送明細にルールの列を追加します。 |
| `woocommerce_update_options_shipping_*` | 配送方法のインスタンスの設定を保存します。 |

## データベーススキーマ {#database-schema}

| テーブル | 保存する内容 |
| --- | --- |
| `{prefix}aiowc_advanced_shipping_rules` | ルール：名前、スラッグ、説明、状態、優先度、条件と料金の設定、単独適用かどうか、予備の料金、開始日と終了日、適用する地域。 |
| `{prefix}aiowc_shipping_rate_tiers` | 段階式のルールに属する段階。 |
| `{prefix}aiowc_shipping_rule_usage` | ルールが料金を算出するたびに1行。ルールごとの統計は、この行を数えたものです。 |

ルールのテーブル名が `aiowc_shipping_rules` ではなく `aiowc_advanced_shipping_rules` なのは、簡潔なほうの名前を別の [条件付き配送ルール](/modules/reference/shipping-rules) モジュールが使っているためです。モジュールはそれぞれ自分のテーブルを持ち、互いのテーブルを読み取ることはありません。

## バックグラウンドジョブ {#background-jobs}

| フック | スケジュール | 処理内容 |
| --- | --- | --- |
| `aiowc_advanced_shipping_cleanup` | 毎日、午前1時から | 終了日を過ぎたルールを期限切れにし、保存期間を過ぎた使用履歴の行を削除し、古くなった料金のキャッシュを消去します。 |

このジョブは WP-Cron ではなく **Action Scheduler** で動き、`aiowc-advanced-shipping` グループにスケジュールされます。Action Scheduler を利用できない場合、スケジュールの呼び出しは何もせずに終わります。ジョブが実行されないだけで、エラーは発生しません。

使用履歴の行は `usage_retention_days`（既定値は **365**）の日数だけ保存されます。この値は、さらに `aiowc_advanced_shipping_usage_retention_days` フィルターを通ります。

## 開発者向けのアクションフック {#action-hooks-for-integrators}

| フック | 用途 |
| --- | --- |
| `aiowc_advanced_shipping_evaluate_condition` | フィルター。モジュールが認識しない種類の条件を評価します。 |
| `aiowc_advanced_shipping_can_stack_rules` | フィルター。一致した2つのルールを合算してよいかを決めます。 |
| `aiowc_advanced_shipping_usage_retention_days` | フィルター。使用履歴の行の保存期間。 |
| `aiowc_track_event` | モジュールが有効または無効になったとき。 |
| `aiowc_capture_error` | ルールの評価中にエラーが検出されたとき。 |

## 利用権による制限 {#entitlement-limits}

`advanced_shipping` はオンかオフかの利用権で、ルール、段階、使用履歴の行の数に上限はありません。

## ヘルスチェック {#health-check}

テーブルが見つからない場合、または WooCommerce が有効でない場合は警告を報告し、それ以外の場合は正常に動作していると報告します。モジュールが無効のときは、無効であると報告します。

## 既知の制限 {#known-gaps}

- 料金のキャッシュは、ルールの編集時ではなくスケジュールに沿って消去されます。そのため、毎日のジョブが実行されるまで、キャッシュされた料金が使われることがあります。
- クリーンアップジョブは、WooCommerce に同梱されている Action Scheduler に依存しています。Action Scheduler がないサイトではジョブが一度も実行されず、終了日を過ぎたルールが期限切れになりません。その場合も、ヘルスチェックは警告を出しません。

---
id: multi-step-checkout
title: "複数ステップの購入手続き"
description: "WooCommerce の従来型の購入手続きを、入力しながら保存されるステップに分けます。ステップごとの検証、途中からの再開、追加のおすすめ商品1点の提示に対応します。"
keywords:
  - woocommerce multi step checkout
  - checkout steps
  - save checkout progress
  - order bump
format: md
---
## 概要 {#overview}

複数ステップの購入手続きは、WooCommerce の1ページの購入手続きを、一連のステップに分けます。既定ではカート、配送、お支払い、確認の順で、お客様が進むたびに内容が保存されます。途中で離れて戻ってきたお客様は、入力済みの内容とともに、到達していたステップから再開できます。

ステップごとに検証されるので、お客様は送信時にすべてのエラーをまとめて見せられるのではなく、問題のあるステップでそれを知ることができます。

成約につなげるための機能も2つあります。お支払いのステップの横に表示する信頼バッジと、購入手続き中に1つの商品を提案する **購入手続きでの追加のおすすめ** です。

1つのフォームでは途中で離脱されてしまう、長い購入手続きに向いています。

## 利用条件 {#availability}

| 項目 | 値 |
| --- | --- |
| モジュールキー | `multi-step-checkout` |
| 区分 | プレミアム |
| 利用権キー | `multi-step-checkout` |
| 管理画面のタブ | `multi-step-checkout` |
| 有効化のオプション | `aiowc_module_enabled_multi-step-checkout`（オンにするまではオフ） |
| REST 名前空間 | `aiowc/v1` |

モジュールを有効にすると、後述の2つのテーブルが作成され、既定値が登録され、セッションのクリーンアップジョブがスケジュールされます。

ライセンスに `multi-step-checkout` の利用権がない場合、`registerHooks()` は途中で処理を終えます。

## 設定 {#settings}

1つにまとめたオプション行 `aiowc_msc_settings` に保存されます。

| 保存キー | 既定値 | 意味 |
| --- | --- | --- |
| `enable_multi_step` | `true` | 購入手続きをステップに分けるかどうか。 |
| `step_labels` | `['Cart','Shipping','Payment','Review']` | 進行状況の表示に使う4つのステップの名前。 |
| `show_trust_badges` | `true` | 信頼バッジを表示するかどうか。 |
| `trust_badges` | 安全な購入手続き（錠前） | バッジ本体：それぞれのラベルとアイコン名。 |
| `order_bump_product_id` | `0` | 購入手続きで追加でおすすめする商品。`0` はなしを意味します。 |
| `session_ttl_days` | `30` | 保存した購入手続きのセッションを残しておく日数。 |

## ステップと保存された進行状況 {#steps-and-saved-progress}

お客様がステップを終えるたびに、その内容がモジュールのセッションテーブルに保存されます。キーはセッション ID で、ログイン中のお客様の場合はユーザー ID も使われます。`GET /checkout/restore` は、保存されたステップのデータと最後に到達したステップを返すので、進行状況の表示とフォームは、お客様が離れた時点の状態に戻ります。

セッションには `session_ttl_days` から決まる有効期限があり、期限を過ぎるとクリーンアップジョブが削除します。

## ステップの項目 {#step-fields}

モジュールには専用の項目テーブルがあり、項目を特定のステップに割り当てられます。項目ごとに、ラベル、種類、必須フラグ、選択肢、検証ルール、並び順を設定できます。これにより、購入手続きのフォームが通常配置する場所ではなく、たとえばステップ2に項目を表示できます。

## 購入手続きでの追加のおすすめ {#order-bump}

`order_bump_product_id` に商品を指定すると、`woocommerce_review_order_before_payment` でその商品が提案されます。表示されるのはお支払い欄の横、つまりお客様が購入を決める場面です。提案できるのは1つの商品で、一覧ではありません。

## 管理画面 {#admin-screen}

**複数ステップの購入手続き** タブでは、ステップの名前、信頼バッジ、追加でおすすめする商品、セッションの保存日数を編集し、ステップごとの項目を管理できます。

## REST API エンドポイント {#rest-api-endpoints}

すべてのルートは `aiowc/v1` にあり、`{ success, data, message }` 形式で応答します。

| メソッド | パス | 用途 | 権限 | 必須の引数 |
| --- | --- | --- | --- | --- |
| GET | `/checkout/steps/fields` | すべてのステップの項目の定義。 | `manage_woocommerce` | – |
| POST | `/checkout/steps/fields` | ステップの項目を作成します。 | `manage_woocommerce` | – |
| PATCH | `/checkout/steps/fields/{id}` | ステップの項目を更新します。 | `manage_woocommerce` | `id` |
| DELETE | `/checkout/steps/fields/{id}` | ステップの項目を削除します。 | `manage_woocommerce` | `id` |
| GET / PATCH / PUT / POST | `/checkout/steps/settings` | モジュールの設定を読み書きします。 | `manage_woocommerce` | – |
| POST | `/checkout/save-step` | ステップでのお客様の進行状況を保存します。 | nonce、レート制限あり | – |
| POST | `/checkout/validate-step` | 注文を送信せずに、1つのステップを検証します。 | nonce、レート制限あり | – |
| GET | `/checkout/restore` | 保存されたセッションのステップとデータを復元します。 | 公開、レート制限あり | – |

これらは `/checkout/steps/` と、ステップ用の3つの操作の下にあります。別の [購入手続きの独自項目](/modules/reference/checkout) モジュールは `/checkout/fields` と `/checkout/settings` を使うので、互いのルートを隠すことはありません。

## WooCommerce との連携 {#woocommerce-integration}

| フック | モジュールの動作 |
| --- | --- |
| `woocommerce_before_checkout_form` | フォームの上に、ステップの進行状況を表示します。 |
| `woocommerce_checkout_fields` | 設定した項目を、それぞれのステップに割り当てます。 |
| `woocommerce_checkout_process` | 送信内容を、すべてのステップにわたって検証します。 |
| `woocommerce_review_order_before_payment` | 信頼バッジと、追加のおすすめを表示します。 |
| `wp_enqueue_scripts` | ステップの移動と進行状況の保存に使うアセットを読み込みます。 |

## データベーススキーマ {#database-schema}

| テーブル | 保存する内容 |
| --- | --- |
| `{prefix}aiowc_checkout_sessions` | 保存された進行状況：セッション ID、ログインしている場合はお客様、ステップのデータ、最後に到達したステップ、有効期限。 |
| `{prefix}aiowc_msc_checkout_fields` | ステップの項目の定義：キー、ラベル、種類、属するステップ、必須フラグ、選択肢、検証ルール、並び順、有効フラグ。 |

項目のテーブルに `msc_` の接頭辞が付いているのは、簡潔な名前を別の [購入手続きの独自項目](/modules/reference/checkout) モジュールが使っているためです。

## バックグラウンドジョブ {#background-jobs}

| フック | 間隔 | 処理内容 |
| --- | --- | --- |
| `aiowc_checkout_cleanup_sessions` | 毎日 | 有効期限を過ぎた、保存済みのセッションを削除します。 |

このジョブは WP-Cron で動き、最初の実行はモジュールを有効にした1時間後です。

## 開発者向けのアクションフック {#action-hooks-for-integrators}

| フック | 実行されるタイミング |
| --- | --- |
| `aiowc_track_event` | モジュールが有効または無効になったとき。 |

## 利用権による制限 {#entitlement-limits}

`multi-step-checkout` はオンかオフかの利用権で、ステップの項目や保存されたセッションの数に上限はありません。追加でおすすめできる商品が **1つ** なのは設計によるもので、ライセンスによる制限ではありません。

## ヘルスチェック {#health-check}

テーブルが見つからない場合、または WooCommerce が有効でない場合は警告を報告し、それ以外の場合は正常に動作していると報告します。モジュールが無効のときは、無効であると報告します。

## 既知の制限 {#known-gaps}

- **2つのモジュールが `woocommerce_checkout_fields` をフィルターします**。このモジュールと [購入手続きの独自項目](/modules/reference/checkout) です。両方を有効にすると、どちらも同じ項目の配列を変更します。結果を調整する仕組みも、両方が有効であることを警告する仕組みもありません。
- ステップの数は、既定の名前に合わせて4つに固定されています。設定で変えられるのはステップの名前で、数を増減することはできません。
- 購入手続きでの追加のおすすめは、対象を絞り込めない1つの商品 ID です。カートの中身に関係なく、すべてのお客様に提案されます。
- 保存されたセッションには、お客様が入力した内容が有効期限（既定では30日）まで残ります。これは保管中の購入手続きのデータにあたるため、ストアのデータ保存とプライバシーの方針に含めて考えてください。

## 2026-12-12 の変更 {#changed-on-2026-12-12}

信頼バッジ `Money-Back Guarantee` は、既定では含まれなくなりました。現在の既定は **安全な購入手続き** だけです。

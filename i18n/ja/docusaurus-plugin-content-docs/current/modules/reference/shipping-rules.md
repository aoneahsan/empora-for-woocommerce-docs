---
id: shipping-rules
title: "条件付き配送ルール"
description: "WooCommerce が算出した配送料を、カート、配送先、お客様、クーポンの条件に応じて、表示、非表示、または金額の変更を行うルールです。"
keywords:
  - woocommerce conditional shipping
  - hide shipping method
  - shipping rules
  - free shipping rule
format: md
---
## 概要 {#overview}

条件付き配送ルールは、配送方法を新しく作るものではありません。WooCommerce がすでに算出した配送料を編集します。カートが条件を満たさないときに配送方法を非表示にしたり、普段は隠している配送方法を表示したり、料金を置き換えたり、加算したり、無料にしたりできます。

`woocommerce_package_rates` をフィルターするので、定額の配送、送料無料、配送業者のプラグインなど、ストアにすでにある配送方法を置き換えずに、そのまま使えます。ルールには、アクション、対象の配送方法（任意）、料金、優先度、適用する条件を設定します。

配送方法自体は正しいものの、カートの内容によって使えるかどうかを変えたいストアに向いています。

ルールで料金が決まる配送方法を新しく作る場合は、[高度な配送ルール](/modules/reference/advanced-shipping) をご覧ください。

## 利用条件 {#availability}

| 項目 | 値 |
| --- | --- |
| モジュールキー | `shipping-rules` |
| 区分 | プレミアム |
| 利用権キー | `shipping-rules` |
| 管理画面のタブ | `shipping-rules` |
| 有効化のオプション | `aiowc_module_enabled_shipping-rules`（オンにするまではオフ） |
| REST 名前空間 | `aiowc/v1` |

モジュールを有効にすると、後述の3つのテーブルが作成され、既定値が登録され、キャッシュの更新ジョブがスケジュールされます。

ライセンスに `shipping-rules` の利用権がない場合、`registerHooks()` は途中で処理を終えます。続いて REST ルートが登録され、配送料のフィルターは `enable_filter` がオンの場合にのみ登録されます。そのため、この設定をオフにすると、画面とルートは使えるまま、モジュールは購入手続きに一切影響しなくなります。

## 設定 {#settings}

1つにまとめたオプション行 `aiowc_as_settings` に保存されます。

| 保存キー | 既定値 | 意味 |
| --- | --- | --- |
| `enable_filter` | `true` | 購入手続きの配送料にルールを適用するかどうか。 |
| `dimensional_weight_enabled` | `false` | 容積重量を計算し、条件として使えるようにするかどうか。 |
| `dimensional_weight_factor` | `5000.0` | その計算に使う除数。 |
| `free_shipping_threshold` | `0.0` | カートの合計がこの金額を超えると送料無料になります。0は基準額なしを意味します。 |

## ルール {#rules}

ルールには、アクションを1つ設定します。

| アクション | WooCommerce が算出した配送料への効果 |
| --- | --- |
| `show` | 対象の配送方法を表示します。 |
| `hide` | 対象の配送方法を購入手続きから取り除きます。 |
| `set_cost` | 配送方法の料金を、ルールの料金に置き換えます。 |
| `add_cost` | 配送方法の料金に、ルールの料金を加えます。 |
| `free` | 料金を0にします。 |
| `disable` | 削除せずに、ルールをオフにします。 |

ルールは優先度の順に並びます。それぞれの適用範囲は、WooCommerce の配送地域ではなく、このモジュールで定義した独自の地域に絞り込めます。

## 条件 {#conditions}

条件はルールごとに保存され、`>=`、`<=`、`=`、`!=`、`in`、`not_in`、`between` の演算子で評価されます。

| 条件の分類 | 種類 |
| --- | --- |
| 数値 | `cart_total`、`weight`、`item_count`、`dimensional_weight` |
| 文字列 | `country`、`state`、`postcode` |
| リスト | `category`、`product`、`user_role`、`coupon_applied` |

`dimensional_weight` は `dimensional_weight_enabled` がオンの場合にのみ意味を持ちます。オフの場合、この値は計算されません。

## 独自の地域 {#custom-zones}

このモジュールは専用の地域のテーブルを持つので、WooCommerce の配送地域に対応しない国、都道府県、郵便番号の組み合わせも、ルールの対象にできます。地域には、名前、国・都道府県・郵便番号の一覧、優先度、有効フラグがあります。

## 管理画面 {#admin-screen}

このモジュールには、管理者用の画面が **2つ** あり、同じ画面ではありません。

- Empora の管理画面の **配送ルール** は、モジュール自身のタブから開く React の画面です。
- それとは別に、モジュールの PHP の管理用ハンドラーが、WordPress 自体の管理画面に最上位の **配送ルール** メニューを登録します。飛行機のアイコンが付き、メニューの位置は58です。シンプルなルールの表と作成フォームを表示し、保存は `admin_post_aiowc_as_save_rule`、削除は `admin_post_aiowc_as_delete_rule` を通じて行います。どちらも nonce と `manage_woocommerce` の権限の確認で保護されています。

どちらも同じルールのテーブルを読み書きするので、一方で作成したルールはもう一方にも表示されます。

## REST API エンドポイント {#rest-api-endpoints}

すべてのルートは `aiowc/v1` にあり、`{ success, data, message }` 形式で応答し、`manage_woocommerce` が必要です。

| メソッド | パス | 用途 | 必須の引数 |
| --- | --- | --- | --- |
| GET | `/shipping/rules` | すべてのルール。 | – |
| POST | `/shipping/rules` | ルールを作成します。 | `name` |
| PATCH / PUT / POST | `/shipping/rules/{id}` | ルールを更新します。3つのメソッドすべてが登録されています。 | `id` |
| DELETE | `/shipping/rules/{id}` | ルールを削除します。 | `id` |
| GET / PATCH / PUT / POST | `/shipping/rules/settings` | モジュールの設定を読み書きします。 | – |
| GET | `/shipping/zones` | すべての独自の地域。 | – |
| POST | `/shipping/zones` | 独自の地域を作成します。 | `name` |
| PATCH / PUT / POST | `/shipping/zones/{id}` | 独自の地域を更新します。 | `id` |
| DELETE | `/shipping/zones/{id}` | 独自の地域を削除します。 | `id` |
| POST | `/shipping/calculate` | 渡されたカートの内容に対して、ルールを評価します。 | – |

これらは `/shipping/` の下にあり、別のモジュールである [高度な配送ルール](/modules/reference/advanced-shipping) は `/shipping-rules/` を使います。一方のルートがもう一方を隠さないように、2つの接頭辞は意図的に分けられています。

## WooCommerce との連携 {#woocommerce-integration}

| フック | モジュールの動作 |
| --- | --- |
| `woocommerce_package_rates`| WooCommerce が算出した配送料に、一致するルールを適用します。これがこの機能のすべてです。 |
| `admin_menu` | 独立した WordPress の管理ページを登録します。 |
| `admin_post_aiowc_as_save_rule` / `_delete_rule` | そのページのフォームの送信を処理します。 |

## データベーススキーマ {#database-schema}

| テーブル | 保存する内容 |
| --- | --- |
| `{prefix}aiowc_shipping_rules` | ルール：名前、アクション、対象の配送方法の ID、料金、優先度、有効フラグ、適用する地域。 |
| `{prefix}aiowc_shipping_conditions` | ルールの条件ごとに1行：種類、演算子、値、並び順。 |
| `{prefix}aiowc_shipping_zones_custom` | モジュール独自の地域：名前、国、都道府県、郵便番号、優先度、有効フラグ。 |

## バックグラウンドジョブ {#background-jobs}

| フック | 間隔 | 処理内容 |
| --- | --- | --- |
| `aiowc_shipping_cache_refresh` | 1時間ごと | 配送料のフィルターが読み取る、キャッシュされたルールを作り直します。 |

このジョブは WP-Cron で動き、モジュールを有効にした1時間後からスケジュールされます。

## 開発者向けのアクションフック {#action-hooks-for-integrators}

| フック | 実行されるタイミング |
| --- | --- |
| `aiowc_track_event` | モジュールが有効または無効になったとき。 |

独自の種類の条件を追加するためのフィルターは用意されていません。

## 利用権による制限 {#entitlement-limits}

`shipping-rules` はオンかオフかの利用権で、ルール、条件、地域の数に上限はありません。

## ヘルスチェック {#health-check}

テーブルが見つからない場合、または WooCommerce が有効でない場合は警告を報告し、それ以外の場合は正常に動作していると報告します。モジュールが無効のときは、無効であると報告します。

## 既知の制限 {#known-gaps}

- **1つのモジュールに、管理用の画面が2つあります。** Empora のタブと、WordPress の最上位の別メニューです。両者をつなぐリンクはないため、一方だけを見つけて、もう一方の存在に気付かないことが起こりえます。
- 設定の接頭辞は `aiowc_as_` で、このモジュールではなく「advanced shipping」の略のように読めます。[高度な配送ルール](/modules/reference/advanced-shipping) モジュールは設定を `aiowc_ash_` に保存しているので、現在は衝突していません。ただし、名前としては適切ではなく、そのモジュールが自然に思える接頭辞を使うようになれば衝突します。
- `free_shipping_threshold` はルールではなく設定として保存されるため、ほかの条件とは別の場所で設定します。
- 条件のフィルターはないため、独自の種類の条件を追加するには、モジュールに手を加える必要があります。

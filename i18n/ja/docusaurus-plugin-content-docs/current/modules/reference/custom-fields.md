---
id: custom-fields
title: "商品の独自項目"
description: "お客様ではなくストアが入力する商品データです。ISBN、素材、仕入先コードなどを一度定義すれば、商品やバリエーションごとに設定でき、REST で検索できます。"
keywords:
  - woocommerce custom fields
  - product attributes
  - product metadata
  - searchable product fields
format: md
---
## 概要 {#overview}

商品の独自項目は、ISBN、素材、保証期間、仕入先コードなど、ストア自身が管理する構造化された項目を商品に追加します。[商品アドオン](/modules/reference/addons) とは異なり、お客様への質問ではなく、価格も変わりません。商品を編集する人が入力する、商品の属性です。

項目は、キー、種類、検証ルールを一度だけ定義し、商品の編集画面のパネルで商品ごとに入力します。値は商品ページに表示でき、WooCommerce の商品 REST クエリで検索できるようにすることもできます。

WooCommerce に入力欄のないデータをカタログで扱うストアに向いています。

## 利用条件 {#availability}

| 項目 | 値 |
| --- | --- |
| モジュールキー | `custom-fields` |
| 区分 | プレミアム |
| 利用権キー | `custom-fields` |
| 管理画面のタブ | `custom-fields` |
| 有効化のオプション | `aiowc_module_enabled_custom-fields`（オンにするまではオフ） |
| REST 名前空間 | `aiowc/v1` |

モジュールを有効にすると、後述の2つのテーブルが作成され、既定値が登録されます。

ライセンスに `custom-fields` の利用権がない場合、`registerHooks()` は途中で処理を終えます。REST ルートと商品の編集パネルは常に登録され、任意の2つのハンドラーは、対応する設定がオンの場合にのみ登録されます。

## 設定 {#settings}

1つにまとめたオプション行 `aiowc_cf_settings` に保存されます。

| 保存キー | 既定値 | 意味 |
| --- | --- | --- |
| `allow_frontend_display` | `true` | 表示対象に指定した項目を、個別の商品ページに出力するかどうか。 |
| `search_custom_fields` | `true` | 検索対象に指定した項目を、WooCommerce の商品 REST クエリに含めるかどうか。 |

どちらの設定も、ハンドラー全体のオン・オフを切り替えます。オフにすると、後から出力を隠すのではなく、そのフック自体がリクエストからなくなります。

## 項目 {#fields}

項目の定義には、次の内容が含まれます。

| 項目 | 意味 |
| --- | --- |
| `name`、`label` | 内部名と、入力する人に表示されるラベル。 |
| `field_key` | 値の保存と検索に使う、変わらないキー。 |
| `field_type` | 使用する入力欄の種類。既定値は `text` です。 |
| `options` | 選択肢のある種類の項目で使う選択肢。 |
| `validation_rules` | 送信された値に適用するルール。 |
| `is_searchable` | 値を商品検索の対象にするかどうか。 |
| `is_frontend_display` | 値を商品ページに表示するかどうか。既定ではオンです。 |
| `scope` | 項目を関連付ける対象。既定値は `product` です。 |
| `applies_to` | 項目の対象を、特定の商品やカテゴリーに絞ります。 |
| `sort_order` | 編集パネルでの項目の表示順。 |

値は商品ごとに保存されます。バリエーションごとに保存することもできるので、バリエーションのある商品では、それぞれに異なる値を設定できます。

## 管理画面 {#admin-screen}

**カスタムフィールド** タブでは、項目の作成、編集、削除、一括編集を行い、項目を定義します。値そのものは別の場所で入力します。WooCommerce の **商品の編集画面** に専用のタブとパネルが追加され、そこで入力した内容は `woocommerce_process_product_meta` で保存されます。

## REST API エンドポイント {#rest-api-endpoints}

すべてのルートは `aiowc/v1` にあり、`{ success, data, message }` 形式で応答します。

| メソッド | パス | 用途 | 権限 | 必須の引数 |
| --- | --- | --- | --- | --- |
| GET | `/custom-fields` | すべての項目の定義。 | `manage_woocommerce` | – |
| POST | `/custom-fields` | 項目の定義を作成します。 | `manage_woocommerce` | `name`、`key`、`label`、`field_type` |
| PATCH | `/custom-fields/{id}` | 項目の定義を更新します。 | `manage_woocommerce` | `id` |
| DELETE | `/custom-fields/{id}` | 項目の定義とその値を削除します。 | `manage_woocommerce` | – |
| POST | `/custom-fields/bulk` | 複数の定義に同じ操作をまとめて適用します。 | `manage_woocommerce` | – |
| GET / PATCH / PUT / POST | `/custom-fields/settings` | モジュールの設定を読み書きします。 | `manage_woocommerce` | – |
| GET | `/products/{id}/fields` | 1つの商品の項目の値。 | 公開、レート制限あり | `id` |
| PUT | `/products/{id}/fields` | 1つの商品の項目の値を書き込みます。 | `edit_products` | `id` |

書き込みのルートに必要なのは、`manage_woocommerce` ではなく `edit_products` です。そのため、商品を編集できるショップの担当者は、ストア全体の管理権限がなくても項目の値を入力できます。

## WooCommerce との連携 {#woocommerce-integration}

| フック | モジュールの動作 |
| --- | --- |
| `woocommerce_product_data_tabs` | 商品の編集画面に、カスタム項目のタブを追加します。 |
| `woocommerce_product_data_panels` | そのタブに項目を表示します。 |
| `woocommerce_process_product_meta` | 商品の保存時に、入力された値を保存します。 |
| `woocommerce_product_meta_end` | 表示対象の値を個別の商品ページに出力します。 |
| `woocommerce_rest_product_object_query` | 商品の REST クエリを拡張し、検索対象の項目で絞り込めるようにします。 |

## データベーススキーマ {#database-schema}

| テーブル | 保存する内容 |
| --- | --- |
| `{prefix}aiowc_custom_fields` | 項目の定義：名前、キー、ラベル、種類、選択肢、検証ルール、検索と表示のフラグ、関連付ける対象、絞り込み、並び順。 |
| `{prefix}aiowc_custom_field_values` | 値：項目、商品、任意でバリエーション、値そのもの。 |

## バックグラウンドジョブ {#background-jobs}

このモジュールがスケジュールするバックグラウンドジョブはありません。

## 開発者向けのアクションフック {#action-hooks-for-integrators}

| フック | 実行されるタイミング |
| --- | --- |
| `aiowc_track_event` | モジュールが有効または無効になったとき。 |

## 利用権による制限 {#entitlement-limits}

`custom-fields` はオンかオフかの利用権で、定義や値の数に上限はありません。

## ヘルスチェック {#health-check}

テーブルが見つからない場合、または WooCommerce が有効でない場合は警告を報告し、それ以外の場合は正常に動作していると報告します。モジュールが無効のときは、無効であると報告します。

## 既知の制限 {#known-gaps}

- 項目の定義を削除すると、保存されている値も一緒に削除されます。アーカイブも、事前のエクスポートもありません。
- `is_searchable` が働くのは、WooCommerce の **REST** の商品クエリだけです。通常のストアフロントの検索ボックスには影響しないので、検索対象に指定した項目でも、買い物客がサイトの検索で見つけられるとは限りません。
- 独自の項目の種類や検証ルールを追加するフィルターはありません。
- 一括入力はありません。値は編集画面で1商品ずつ入力するか、REST を使って1商品ずつ書き込みます。

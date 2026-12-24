---
id: variations-enhanced
title: "商品バリエーション（拡張）"
description: "属性のドロップダウンの代わりにスウォッチを表示し、選んだバリエーションの価格、在庫、説明をフォームの下に示します。バリエーションの一括編集もできます。"
keywords:
  - woocommerce variation swatches
  - variable products
  - bulk edit variations
  - colour swatches
format: md
---
## 概要 {#overview}

バリエーションモジュールは、WooCommerce のバリエーションのある商品に3つの機能を加えます。属性のドロップダウンをスウォッチに置き換え、選んだバリエーションの価格、在庫、説明をフォームの下に表示し、バリエーションの項目を1つずつではなくまとめて編集できるようにします。

色、素材、サイズの違う商品を扱い、`<select>` より色のチップを並べたほうが見やすいストアや、バリエーションが多く、1つずつの編集が現実的でないストアに向いています。

スウォッチは、商品ではなく属性の **用語** に結び付きます。そのため、スウォッチを1つ定義すれば、その用語を使うすべての商品に適用されます。

## 利用条件 {#availability}

| 項目 | 値 |
| --- | --- |
| モジュールキー | `variations-enhanced` |
| 区分 | プレミアム |
| 利用権キー | `variations-enhanced` |
| 管理画面のタブ | `variations-enhanced`（**商品ページ** の下） |
| 有効化のオプション | `aiowc_module_enabled_variations-enhanced`（オンにするまではオフ） |
| REST 名前空間 | `aiowc/v1` |

モジュールを有効にすると、後述の2つのテーブルが作成され、既定値が保存されます。アンインストールすると、テーブルと設定の行が削除されます。ライセンスに `variations-enhanced` が含まれない場合、`registerHooks()` はすぐに終了します。

## 設定 {#settings}

オプション行 `aiowc_ve_settings` にまとめて保存されます。

| 保存されるキー | 既定値 | 意味 |
| --- | --- | --- |
| `enable_swatches` | `true` | スウォッチの表示を登録します。オフの場合、WooCommerce のドロップダウンはそのままです。 |
| `swatch_size` | `medium` | 表示するスウォッチに付けるサイズのクラス。 |
| `enable_tooltips` | `true` | マウスを重ねたときに、スウォッチの説明を表示します。 |
| `show_variation_stock` | `true` | 選んだバリエーションの在庫状況を、フォームの下に表示します。 |
| `show_variation_price` | `true` | 選んだバリエーションの価格を、フォームの下に表示します。 |
| `enable_bulk_update` | `true` | 商品の編集画面に、一括更新の操作を登録します。 |

`enable_swatches` と `enable_bulk_update` は、フックの登録時に1回だけ読み取られます。`show_variation_stock` と `show_variation_price` が両方ともオフの場合、詳細の欄はまったく出力されません。

## スウォッチの種類 {#swatch-types}

| 種類 | 表示 | 使う項目 |
| --- | --- | --- |
| `color` | 色のチップ。 | `color_value`。3桁または6桁の16進数の値として検証されます。 |
| `image` | サムネイル。 | `image_url` |
| `button` | ラベル付きのボタン。 | `button_label` |
| `label` | 文字のラベル。 | `button_label` |

スウォッチには任意の説明と並び順も設定でき、属性スラッグと用語 ID の組み合わせで一意になります。

## 管理画面 {#admin-screen}

**商品バリエーション（拡張）** タブには、2つのサブタブがあります。モジュールの管理者用ルートを呼び出す画面がなかったために作られたものです。

**スウォッチ** では、属性のスウォッチを作成、編集、削除します（`/variations/swatches` への `POST`、`PATCH`、`DELETE`）。

**バリエーションのデータ** では、バリエーションのメタデータを編集します。1つのバリエーションには `PATCH /variations/{id}/meta`、多数のバリエーションには `POST /variations/bulk-update` を使います。

スウォッチは、用語のある場所でも編集できます。モジュールは、WooCommerce のすべての商品属性のタクソノミーで、用語の追加と編集のフォームにスウォッチの項目を加えます。そのため、色の用語を作りながら色のスウォッチを設定できます。

## 一括更新 {#bulk-update}

`POST /variations/bulk-update` は更新のリストを受け取り、次の項目だけを適用します。更新に含まれるそれ以外のものは無視されます。

`price`、`regular_price`、`sale_price`、`stock_quantity`、`stock_status`、`sku`、`description`、`weight`、`dimensions`、`custom_meta`。

`stock_status` には `instock`、`outofstock`、`onbackorder` を指定できます。独自のメタデータは、投稿メタではなく、モジュール専用のバリエーションメタのテーブルに書き込まれます。

## REST API エンドポイント {#rest-api-endpoints}

すべてのルートは `aiowc/v1` にあり、`{ success, data, message }` 形式で応答します。

| メソッド | パス | 用途 | 権限 | 必須の引数 |
| --- | --- | --- | --- | --- |
| GET | `/variations/{id}/meta` | バリエーションの追加のメタデータを読み取ります。 | 公開、1分に120回 | `id` |
| PATCH | `/variations/{id}/meta` | バリエーションの追加のメタデータを書き込みます。 | `edit_products` | `id`、`fields` |
| POST | `/variations/bulk-update` | 許可された項目を、多数のバリエーションに適用します。 | `edit_products` | `updates` |
| GET | `/variations/swatches/{attribute_slug}` | 属性のスウォッチを一覧表示します。 | 公開、1分に120回 | `attribute_slug` |
| POST | `/variations/swatches` | スウォッチを作成します。 | `manage_woocommerce` | `attribute_slug`、`term_id`、`swatch_type` |
| PATCH | `/variations/swatches/{id}` | スウォッチを更新します。 | `manage_woocommerce` | `id` |
| DELETE | `/variations/swatches/{id}` | スウォッチを削除します。 | `manage_woocommerce` | `id` |
| GET / PATCH / PUT / POST | `/variations/settings` | モジュールの設定を読み書きします。 | `manage_woocommerce` | – |

バリエーションのデータを書き込む2つのルートに必要なのは、`manage_woocommerce` ではなく `edit_products` です。そのため、商品を編集できるショップ運営者や編集者も使えます。

## WooCommerce との連携 {#woocommerce-integration}

| フック | モジュールの動作 |
| --- | --- |
| `woocommerce_dropdown_variation_attribute_options_html` | 属性にスウォッチがある場合、ドロップダウンをスウォッチに置き換えます。 |
| `woocommerce_after_variations_form` | 価格、在庫、説明の欄を出力します。中身は `found_variation` イベントで表示されます。 |
| `wp_enqueue_scripts` | 商品ページでだけ、スウォッチのスタイルシートとスクリプトを読み込みます。 |
| `admin_init` | すべての商品属性のタクソノミーの用語フォームに、スウォッチの項目を加えます。 |
| `created_pa_*` / `edited_pa_*` | 用語とともにスウォッチの項目を保存します。 |
| `woocommerce_product_options_general_product_data` | 商品の編集画面に、一括更新の操作を表示します。 |
| `admin_enqueue_scripts` | その操作のアセットを読み込みます。 |

スウォッチのない属性には手を加えません。フィルターは、WooCommerce 自身のマークアップをそのまま返します。

## データベーススキーマ {#database-schema}

| テーブル | 保存する内容 |
| --- | --- |
| `{prefix}aiowc_variation_swatches` | 属性の用語ごとに1行：種類、色、画像の URL、ボタンのラベル、説明、並び順。属性スラッグと用語 ID の組み合わせで一意です。 |
| `{prefix}aiowc_variation_meta` | バリエーションごとの追加のメタデータ（キーと値）。バリエーション ID とキーの組み合わせで一意です。 |

## バックグラウンドジョブ {#background-jobs}

ありません。定期的な処理はなく、`onDisable()` はイベントを記録するだけです。

## 利用権による制限 {#entitlement-limits}

`variations-enhanced` はオンかオフかの利用権で、数値の上限はありません。スウォッチ、バリエーション、一括更新の数にも制限はありません。

## ヘルスチェック {#health-check}

テーブルが見つからない場合、または WooCommerce が有効でない場合は警告を報告し、それ以外の場合は正常に動作していると報告します。

## 既知の制限 {#known-gaps}

- バリエーションの詳細の欄は、WooCommerce の jQuery イベント `found_variation` に結び付いたインラインスクリプトで表示されるため、標準のバリエーションフォームが前提です。このフォームを置き換えるテーマでは、中身が表示されません。
- `swatch_size` は、クラス名として表示処理に渡されます。モジュールに含まれるスタイルシートは1つで、値の検証は行いません。

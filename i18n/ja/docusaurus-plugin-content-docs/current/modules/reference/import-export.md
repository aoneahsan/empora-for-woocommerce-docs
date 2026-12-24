---
id: import-export
title: "商品のインポート/エクスポート"
description: "WooCommerce の商品を、CSV または XML で分割処理しながら出し入れします。無料プランは基本項目、有料プランは全項目とバリエーションに対応し、1行ずつ確認します。"
keywords:
  - woocommerce product import
  - csv export
  - xml product feed
  - catalogue migration
format: md
---
## 概要 {#overview}

インポート/エクスポートモジュールは、CSV または XML で商品をストアに取り込み、またストアから書き出します。アップロードしたファイルはジョブになり、ジョブは一定の行数ずつ処理されます。各行は検証された後、WooCommerce の商品 API を通じて書き込まれ、行ごとのログが残ります。列の対応付けは、ファイルの見出しから検出し、保存して再利用できます。

カタログの移行や一括メンテナンスのためのモジュールです。仕入先のフィードを取り込む、現在の状態を書き出す、カタログを別のストアに移す、そしてそのどれを繰り返すときにも、毎回列を指定し直す必要はありません。

## プランごとに扱える内容 {#what-each-plan-moves}

| | 無料プラン、および WordPress.org 版 | すべての有料プラン（プレミアム版） |
| --- | --- | --- |
| 項目 | 12個：`id`、`type`、`sku`、`name`、`status`、`short_description`、`description`、`regular_price`、`sale_price`、`stock_quantity`、`stock_status`、`categories` | 後述の50個すべて |
| バリエーション | 書き出されません | 親商品のすぐ後に、1つにつき1行 |
| 書き出される商品 | ゴミ箱以外のすべての状態：公開済み、予約済み、下書き、保留中、非公開 | 同じ |
| プランに含まれない項目の列を取り込んだ場合 | 飛ばされます。その行は保存されます | 読み込まれます |
| 1か月あたりの実行回数 | 上限なし | 上限なし |

50個の項目を、書き出される順に示します：`id`、`type`、`sku`、`global_unique_id`（GTIN、UPC、EAN、ISBN。WooCommerce 9.2 以降）、`name`、`slug`、`parent`、`status`、`featured`、`catalog_visibility`、`short_description`、`description`、`regular_price`、`sale_price`、`date_on_sale_from`、`date_on_sale_to`、`tax_status`、`tax_class`、`manage_stock`、`stock_quantity`、`stock_status`、`low_stock_amount`、`backorders`、`sold_individually`、`virtual`、`downloadable`、`downloads`、`download_limit`、`download_expiry`、`weight`、`length`、`width`、`height`、`shipping_class`、`categories`、`tags`、`brands`、`images`、`attributes`、`default_attributes`、`upsells`、`cross_sells`、`grouped_products`、`product_url`、`button_text`、`purchase_note`、`reviews_allowed`、`menu_order`、`date_created`、`meta`。

ファイルを手作業で用意できるように、わかりにくい項目の書き方を示します。

- **関連する商品**（`parent`、`upsells`、`cross_sells`、`grouped_products`）は SKU で、SKU のない商品は `id:123` で指定します。ストアにまだない商品へのリンクは飛ばされるので、親商品はバリエーションより上に置いてください。
- **カテゴリー** は `Clothing > Shirts` のようなパスで指定します。存在しないカテゴリーは、正しい親の下に作成されます。
- **属性** は JSON で指定します。商品では `{name, taxonomy, options, visible, variation}` のリスト、バリエーションでは属性と値を対にしたオブジェクト（`{"pa_colour": "red"}`）です。ストアにないグローバル属性は作成されます。
- **ダウンロードファイル** は `{name, file}` の JSON のリストで指定します。各ファイルは、これまでどおり WooCommerce が承認済みのダウンロードフォルダーと照合します。
- **カスタムフィールド**（`meta`）は JSON のオブジェクトで指定します。アンダースコアで始まるキーは、ほかのプラグインの内部状態を保持するものなので、書き出しも取り込みもされません。
- **はい/いいえの項目** は `yes` または `no`、日付は ISO 8601 で指定します。

販売数と評価は移されません。これらは商品ではなく、注文やレビューについての情報だからです。

## 利用条件 {#availability}

| 項目 | 値 |
| --- | --- |
| モジュールキー | `import_export` |
| 区分 | 無料（基本項目）。有料プランではすべての項目を扱えます |
| 利用権キー | `import_export` |
| 管理画面のタブ | `import-export`（**運営** の下） |
| 有効化のオプション | `aiowc_module_enabled_import_export`（オンにするまではオフ） |
| REST 名前空間 | `aiowc/v1` |

モジュールを有効にすると、後述の3つのテーブルが作成され、設定の行が登録され、クリーンアップジョブがスケジュールされます。

## 設定 {#settings}

オプション行 `aiowc_ie_settings` に保存されます。

| キー | 既定値 | 意味 |
| --- | --- | --- |
| `default_format` | `csv` | 最初に選ばれている形式。 |
| `batch_size` | `50` | 1回に処理する行数。ジョブと処理ルートの両方で使われます。 |
| `enable_scheduled_imports` | `false` | 保存されるだけのフラグです。このリリースには、これを読み取る定期取り込みの処理はありません。 |
| `import_images` | `true` | 取り込み時に商品画像を取得するかどうか。 |
| `update_existing` | `true` | 一致する商品を、飛ばさずに更新するかどうか。 |
| `export_fields` | `id`、`name`、`sku`、`regular_price`、`sale_price`、`stock_quantity`、`categories` | 既定で書き出しに含める項目。 |

## 形式とファイル {#formats-and-files}

アップロードできるのは、拡張子が `.csv` または `.xml` のファイルだけです。それ以外は拒否されます。書き出しも CSV または XML で、`export-<jobId>-<hash>.<format>` という名前で、保護されたアップロードフォルダーに保存されます。ハッシュが付いているので、`.htaccess` を無視するサーバーでもファイル名を推測されません。

## ジョブの流れ {#how-a-job-runs}

1. `POST /import-export/import` がファイルをアップロードし、検証し、行数を数えて、形式、パス、総行数、列の対応付け、オプションを保持するジョブの行を作成します。
2. `POST /import-export/jobs/{id}/process` が `batch_size` 行をまとめて1回処理し、ジョブの新しい状態を返します。
3. 最初の処理は、ジョブの作成時にスケジュールされます。状態が `processing` の間は、バックグラウンドジョブが次の処理を自らスケジュールするので、管理画面を開いていなくてもジョブは最後まで進みます。
4. `GET /import-export/jobs/{id}` は進み具合を、`GET /import-export/jobs/{id}/logs` は行ごとのログを、`GET /import-export/jobs/{id}/download` は完了した書き出しファイルを返します。

書き出しも、`POST /import-export/export` から同じ流れで進みます。

## 対応付け {#mappings}

`POST /import-export/detect-mapping` は、ファイルの見出しを読み取り、商品の項目への対応付けを提案します。対応付けは保存、一覧表示、削除ができるので、同じ仕入先のファイルを、列を指定し直さずに取り込めます。

## 管理画面 {#admin-screen}

**取り込み/書き出し** タブで、すべての作業を行えます。ファイルのアップロード、検出された対応付けの確認、取り込みや書き出しの開始、ジョブの一覧の確認、保存した対応付けと設定の管理ができます。

## REST API エンドポイント {#rest-api-endpoints}

すべてのルートは `aiowc/v1` にあり、`manage_woocommerce` が必要です。Cookie で認証されたリクエストでは REST nonce も必要です。一括編集のルートと同様に、共通の応答形式で包まず、データを直接返します。

| メソッド | パス | 用途 |
| --- | --- | --- |
| POST | `/import-export/import` | ファイルをアップロードし、取り込みジョブを作成します。ファイルは `file` として送信します。 |
| POST | `/import-export/export` | 書き出しジョブを作成します。 |
| POST | `/import-export/detect-mapping` | ファイルの見出しから、列の対応付けを提案します。 |
| GET | `/import-export/fields` | 対応付けや書き出しに使える商品の項目。 |
| GET | `/import-export/jobs` | ジョブの一覧を取得します。 |
| GET | `/import-export/jobs/{id}` | 1つのジョブの状態と進み具合を取得します。 |
| POST | `/import-export/jobs/{id}/process` | そのジョブの次のまとまりを処理します。 |
| GET | `/import-export/jobs/{id}/logs` | そのジョブの行ごとのログ。 |
| GET | `/import-export/jobs/{id}/download` | 完了した書き出しファイルをダウンロードします。 |
| GET | `/import-export/mappings` | 保存した対応付けの一覧を取得します。 |
| POST | `/import-export/mappings` | 対応付けを保存します。 |
| DELETE | `/import-export/mappings/{id}` | 対応付けを削除します。 |
| GET | `/import-export/settings` | 上記の設定を取得します。 |
| POST | `/import-export/settings` | 上記の設定を更新します。 |

どのルートも、個別の引数を宣言していません。データは JSON の本文、クエリ文字列、またはアップロードされたファイルから読み取られます。

## WooCommerce との連携 {#woocommerce-integration}

ストアフロントのフック、ショートコード、ブロックは登録されません。商品の読み書きは WooCommerce の商品 API を通じて行われます。そのため、取り込みでは WooCommerce 自身の検証が守られ、書き出しにはデータベースの生の行ではなく、WooCommerce が返す内容が反映されます。

## データベーススキーマ {#database-schema}

| テーブル | 保存する内容 |
| --- | --- |
| `{prefix}aiowc_import_jobs` | ジョブ：種類、形式、ファイルのパス、総行数と処理済みの行数、対応付け、オプション、状態。 |
| `{prefix}aiowc_import_mappings` | 保存した列の対応付け。 |
| `{prefix}aiowc_import_logs` | 処理した1行につき1行と、その結果。 |

## バックグラウンドジョブ {#background-jobs}

| フック | スケジュール | 処理内容 |
| --- | --- | --- |
| `aiowc_ie_process_import` | 単発のアクション、自動で繰り返し | 取り込みを1回分処理し、ジョブが処理中の間は自らを再スケジュールします。 |
| `aiowc_ie_process_export` | 単発のアクション、自動で繰り返し | 書き出しについて、同じ処理をします。 |
| `aiowc_ie_cleanup` | 毎日 | 7日より古いアップロードファイルと書き出しファイル、30日より古いログの行を削除します。どちらの日数もジョブ内で固定されており、設定ではありません。 |

## 利用権による制限 {#entitlement-limits}

`import_export` はすべてのプランでオンになっており、実行回数を制限するプランはありません。ジョブに対する制限は、1回あたりの `batch_size` だけです。プランによって変わるのは、上の表に示した項目の範囲です。

## ヘルスチェック {#health-check}

テーブルが見つからない場合は警告を報告し、それ以外の場合は正常に動作していると報告します。

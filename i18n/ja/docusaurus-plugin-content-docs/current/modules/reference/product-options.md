---
id: product-options
title: "商品オプション：使い回せるオプションセット"
sidebar_label: "商品オプション"
description: "名入れや額装などのオプションセットを1つ作り、多くの商品、カテゴリー、タグに適用できます。条件付きの項目、アップロード、固定額や数式での価格設定に対応します。"
keywords:
  - woocommerce product options
  - option sets
  - configurable products
  - formula pricing
format: md
---
## 概要 {#overview}

商品オプションは、設定可能な入力欄を **オプションセット** にまとめ、商品、カテゴリー、タグ、またはすべての商品に適用します。[商品アドオン](/modules/reference/addons) が入力欄を1つずつ定義するのに対し、オプションセットは「名入れ」「ギフト包装」「額装」のような使い回せるひとまとまりで、必要な場所に割り当て、1か所で編集できます。

セットの項目は、条件付きの表示ルールとともに、JSON としてセット自体に保存されます。そのため、セットに項目を追加すると、そのセットを適用したすべての商品が変わります。価格は、固定額、割合、および商品の価格と入力値から計算する **数式** で設定できます。

同じ構成がカタログ全体で繰り返されるストアに向いています。

## 利用条件 {#availability}

| 項目 | 値 |
| --- | --- |
| モジュールキー | `product_options` |
| 区分 | プレミアム |
| 利用権キー | `product_options` |
| 管理画面のタブ | `product-options` |
| 有効化のオプション | `aiowc_module_enabled_product_options`（オンにするまではオフ） |
| REST 名前空間 | `aiowc/v1` |

モジュールを有効にすると、後述の3つのテーブルが作成され、ファイルのクリーンアップジョブがスケジュールされます。

`registerHooks()` 自体はライセンスを確認しません。利用権の確認は、モジュールレジストリが呼び出しの前に1か所でまとめて行います。

## 設定 {#settings}

ストア全体のアップロードに関する2つの設定は、オプション `aiowc_popt_settings` に1つにまとめて保存され、最初の読み込み時に既定値が登録されます。

| キー | 既定値 | 内容 |
| --- | --- | --- |
| `max_upload_mb` | `5` | 買い物客がアップロードできるファイルの最大サイズ（1～50 MB）。その範囲内で、項目ごとの `max_size` ルールも適用されます。 |
| `allow_pdf_uploads` | `true` | 画像の形式に加えて、PDF を受け付けるかどうか。 |

これらは、管理画面の **設定** タブ、または `/product-options/settings` で変更できます。それ以外はすべてオプションセットごとに設定します。2つのフィルターとの関係については、後述の「*アップロード*」をご覧ください。

## オプションセット {#option-sets}

| 項目 | 意味 |
| --- | --- |
| `name`、`slug` | セットの名前と、変わらない識別子。 |
| `description` | 内部用のメモ。 |
| `is_global` | 割り当てに関係なく、すべての商品に適用するかどうか。 |
| `priority` | 1つの商品に複数のセットが当てはまるときの、適用の順序。 |
| `status` | `draft`、`active`、`archived` のいずれか。**新しいセットの既定値は `draft` です。** |
| `fields` | セットの項目。JSON として保存されます。 |
| `conditional_logic` | ほかの回答に応じて項目を表示または非表示にするルール。JSON として保存されます。 |

セットは有効にするまで `draft` のままです。そのため、セットを作成して割り当てるだけでは、ストアフロントに表示されません。

## 割り当て {#assignments}

割り当ては、セットを対象に適用します。

| `target_type` | セットを適用する対象 |
| --- | --- |
| `product` | ID で指定した1つの商品。 |
| `category` | カテゴリー内のすべての商品。 |
| `tag` | タグの付いたすべての商品。 |
| `all` | すべての商品。 |

割り当てにはそれぞれ優先度があるので、商品への割り当てを、カテゴリーへの割り当てより先にすることもできます。

## 項目の検証 {#field-validation}

各項目には、お客様の送信時に適用される検証ルールを設定できます。`required`、最小値と最大値、最小文字数と最大文字数、正規表現の `pattern` です。区切り文字のないパターンには使用前に区切り文字が付けられるので、式をそのまま書けば動作します。

## 価格設定 {#pricing}

| 種類 | 効果 |
| --- | --- |
| `fixed` | 固定額を加えます。 |
| `percent` | 商品価格に対する割合を加えます。 |
| `formula` | 算術式を計算します。 |

数式では、プレースホルダー `{base_price}`、`{value}`、`{qty}` と、演算子 `+`、`-`、`*`、`/`、かっこを使えます。数式は、PHP の評価機能では **なく**、モジュール自身がトークンに分解して計算します。受け付けるのは数字、小数点、この4つの演算子、かっこ、空白だけなので、数式を使ってコードを実行することはできません。0での除算はエラーにならず `0.0` になり、数値でない入力値は `0` として扱われます。

## アップロード {#uploads}

ファイルの項目は `/product-options/upload` に送信されます。受け付ける形式は `image/jpeg`、`image/png`、`image/gif`、`image/webp` と、`allow_pdf_uploads` がオンの間は `application/pdf` で、サイズは `max_upload_mb`（既定では **5 MB**）までです。この形式の一覧とバイト数の上限は、続いて `aiowc_product_options_allowed_mime_types` と `aiowc_product_options_max_upload_bytes` を通るので、コードの断片を使ってどちらも調整できます。

アップロードされたファイルは、訪問者のセッションに対して有効期限付きで記録され、購入手続きが完了すると注文に関連付けられます。関連付けられなかったファイルは、クリーンアップジョブが削除します。

## 管理画面 {#admin-screen}

**商品オプション** タブでは、オプションセットの一覧表示、作成、編集、複製、削除、各セットの項目と条件付きの表示ルールの編集、どの商品に適用するかを決める割り当ての管理を行えます。**設定** タブでは、アップロードのサイズの上限と、PDF を受け付けるかどうかを変更します。

## REST API エンドポイント {#rest-api-endpoints}

すべてのルートは `aiowc/v1` にあり、`{ success, data, message }` 形式で応答します。

| メソッド | パス | 用途 | 権限 | 必須の引数 |
| --- | --- | --- | --- | --- |
| GET | `/product-options/option-sets` | すべてのオプションセット。 | `manage_woocommerce` | – |
| POST | `/product-options/option-sets` | オプションセットを作成します。 | `manage_woocommerce` | `name` |
| GET | `/product-options/option-sets/{id}` | 1つのオプションセット。 | `manage_woocommerce` | `id` |
| PATCH / PUT / POST | `/product-options/option-sets/{id}` | セットを更新します。3つのメソッドすべてが登録されています。 | `manage_woocommerce` | `id` |
| DELETE | `/product-options/option-sets/{id}` | セットを削除します。 | `manage_woocommerce` | `id` |
| POST | `/product-options/option-sets/{id}/duplicate` | セットを項目ごと複製します。 | `manage_woocommerce` | `id` |
| GET | `/product-options/option-sets/{id}/assignments` | セットの割り当て。 | `manage_woocommerce` | `id` |
| POST | `/product-options/option-sets/{id}/assignments` | セットを対象に適用します。 | `manage_woocommerce` | `id`、`target_type` |
| DELETE | `/product-options/assignments/{id}` | 割り当てを解除します。 | `manage_woocommerce` | `id` |
| GET | `/product-options/products/{id}/option-sets` | 1つの商品に適用されるセット。 | 公開、レート制限あり | `id` |
| POST | `/product-options/upload` | ファイルの項目にファイルをアップロードします。 | アップロード用の確認 | – |
| DELETE | `/product-options/upload/{fileId}` | 購入手続きの前に、アップロードを破棄します。 | アップロード用の確認 | `fileId` |
| GET | `/product-options/settings` | 型と範囲を整えた、まとまった設定。 | `manage_woocommerce` | – |
| POST / PUT / PATCH | `/product-options/settings` | 送信されたキーだけを書き込み、保存された内容を返します。 | `manage_woocommerce` | – |

## WooCommerce との連携 {#woocommerce-integration}

| フック | モジュールの動作 |
| --- | --- |
| `woocommerce_before_add_to_cart_button` | 商品ページにオプションの項目を表示します。 |
| `woocommerce_add_to_cart_validation` | 必須の項目が空の場合や、ルールを満たさない場合に、追加を拒否します。 |
| `woocommerce_add_cart_item_data` | 回答をカートの商品に取り込みます。 |
| `woocommerce_cart_item_key` | 回答をカートの商品の識別に含めます。同じ商品でも、設定が異なれば別々の明細になります。 |
| `woocommerce_before_calculate_totals` | 価格を適用します。 |
| `woocommerce_get_item_data` | カートと購入手続きに回答を表示します。 |
| `woocommerce_checkout_create_order_line_item` | 回答を注文明細に書き込みます。 |
| `woocommerce_checkout_order_processed` | アップロードされたファイルを注文に関連付けます。 |
| `woocommerce_order_item_name` / `_meta_end` | 注文に設定内容を表示します。 |
| `woocommerce_before_order_itemmeta` | 管理画面の注文画面に設定内容を表示します。 |
| `wp_enqueue_scripts` | オプションの項目のアセットを読み込みます。 |

## データベーススキーマ {#database-schema}

| テーブル | 保存する内容 |
| --- | --- |
| `{prefix}aiowc_option_sets` | セット：名前、スラッグ、説明、全商品フラグ、優先度、状態、JSON 形式の項目と条件付きの表示ルール。 |
| `{prefix}aiowc_option_set_assignments` | セットと対象の対応：セット、対象の種類と ID、優先度。 |
| `{prefix}aiowc_uploaded_files` | 注文を待っているファイル：ファイル ID、セッション、セットと項目、元の名前、サイズ、MIME タイプ、関連付けられた注文、有効期限。 |

`fields` と `conditional_logic` のカラムは MySQL の `JSON` 型なので、このモジュールには、この型に対応するデータベースが必要です。

## バックグラウンドジョブ {#background-jobs}

| フック | 処理内容 |
| --- | --- |
| `aiowc_product_options_file_cleanup` | 注文に関連付けられないまま有効期限を過ぎた、アップロード済みのファイルを削除します。 |

## 開発者向けのアクションフック {#action-hooks-for-integrators}

| フック | 用途 |
| --- | --- |
| `aiowc_product_options_max_upload_bytes` | フィルター。`max_upload_mb` を適用した後の、アップロードのサイズの上限（バイト）。 |
| `aiowc_product_options_allowed_mime_types` | フィルター。受け付ける MIME タイプ。 |
| `aiowc_product_options_set_created` | オプションセットが作成されたとき。 |
| `aiowc_product_options_set_updated` | オプションセットが更新されたとき。 |
| `aiowc_product_options_set_deleted` | オプションセットが削除されたとき。 |
| `aiowc_product_options_set_duplicated` | オプションセットが複製されたとき。 |
| `aiowc_product_options_assignment_created` | セットが対象に適用されたとき。 |
| `aiowc_product_options_assignment_deleted` | 割り当てが解除されたとき。 |
| `aiowc_product_options_delete_file` | 関連付けられていないアップロードが破棄されたとき。 |
| `aiowc_track_event`、`aiowc_capture_error` | モジュールのライフサイクルのイベントと、検出されたエラー。 |

商品の設定に関するモジュールの中で、開発者向けの拡張ポイントが最も豊富です。セットと割り当てのあらゆる変更に、定期的な確認をせずに反応できます。

## 利用権による制限 {#entitlement-limits}

`product_options` はオンかオフかの利用権で、セット、項目、割り当ての数に上限はありません。

## ヘルスチェック {#health-check}

テーブルが見つからない場合、または WooCommerce が有効でない場合は警告を報告し、それ以外の場合は正常に動作していると報告します。モジュールが無効のときは、無効であると報告します。

## 既知の制限 {#known-gaps}

- **新しいオプションセットは下書きとして作成され**、下書きのセットはストアフロントに適用されません。セットを作成して割り当てるだけでは不十分で、有効にする必要があります。見落としやすい点です。
- 記載の4つ以外の画像形式は、MIME のフィルターでのみ追加できます。設定で切り替えられるのは PDF だけです。
- 設定には、ストアフロントの動作だけを止めるスイッチがありません。モジュールは、すべてのフックとともにオンになるか、完全に無効になるかのどちらかです。
- 同じ商品に入力欄を追加できるモジュールは2つあります。このモジュールと [商品アドオン](/modules/reference/addons) です。テーブル、管理画面、注文明細のデータはそれぞれ別で、両者を調整する仕組みも、両方が有効であることを警告する仕組みもありません。

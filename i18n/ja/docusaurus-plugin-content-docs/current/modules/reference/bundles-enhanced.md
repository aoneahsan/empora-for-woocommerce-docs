---
id: bundles-enhanced
title: "商品セット（拡張）"
description: "既存の商品を土台に、お客様が内容を選んで組み立てるセットです。受け付ける前にルールで検証し、価格は内容に応じた変動制または固定です。ショートコードでも設置できます。"
keywords:
  - woocommerce bundle builder
  - configurable bundles
  - dynamic bundle pricing
  - bundle rules
format: md
---
## 概要 {#overview}

商品セット（拡張）は、既存の WooCommerce 商品にセットを関連付け、お客様がカートに追加する前に内容を選べるようにします。価格の決め方は2通りです。**変動制** では、選んだ商品の合計に、任意で割合の割引を適用します。**固定価格** では、内容にかかわらずセット全体の価格が一定になります。

よりシンプルな [商品セット](/modules/reference/bundles) モジュールとの違いは、ルールのテーブルがあることです。セットには選べる内容を制限するルールを持たせることができ、ビルダーサービスが、内容を受け付ける前にルールを評価します。

セットは商品ページだけでなくショートコードでも設置できるので、通常の商品テンプレートの中に置く必要はありません。

セットをそのまま買ってもらうのではなく、お客様に内容を選んでもらうストアに向いています。

## 利用条件 {#availability}

| 項目 | 値 |
| --- | --- |
| モジュールキー | `bundles-enhanced` |
| 区分 | プレミアム |
| 利用権キー | `bundles-enhanced` |
| 管理画面のタブ | `bundles-enhanced` |
| 有効化のオプション | `aiowc_module_enabled_bundles-enhanced`（オンにするまではオフ） |
| REST 名前空間 | `aiowc/v1` |

モジュールを有効にすると、後述の3つのテーブルが作成され、既定値が登録され、在庫の同期がスケジュールされます。

`registerHooks()` が途中で処理を終える場合は2つあります。ライセンスに `bundles-enhanced` の利用権がない場合と、`enable_bundles` がオフの場合です。そのため、この設定をオフにすると、REST ルートとすべてのフックがリクエストから完全になくなります。また、**同期ジョブの状態はリクエストのたびに調整されます**。`sync_inventory_hourly` がオンならジョブがスケジュールされ、オフなら解除されるので、設定を変更すれば、ほかの操作をしなくても反映されます。

## 設定 {#settings}

1つにまとめたオプション行 `aiowc_pb_settings` に保存されます。

| 保存キー | 既定値 | 意味 |
| --- | --- | --- |
| `enable_bundles` | `true` | 全体のスイッチ。オフにすると、フック、ルート、セットの UI がすべてなくなります。 |
| `sync_inventory_hourly` | `true` | 1時間ごとの在庫の同期を実行するかどうか。リクエストのたびに調整されます。 |

## セット {#bundles}

| 項目 | 意味 |
| --- | --- |
| `name` | セットの名前。 |
| `product_id` | セットを関連付ける WooCommerce 商品。 |
| `pricing_mode` | `dynamic`（既定値）または固定価格。 |
| `fixed_price` | セット全体の価格。価格の決め方が固定の場合に使われます。 |
| `discount_percent` | 割引の割合。変動制の場合に適用されます。 |
| `allow_variable_quantity` | お客様が商品の数量を変更できるかどうか。既定ではオンです。 |
| `track_inventory` | セットの在庫状況を、構成する商品の在庫から求めるかどうか。 |
| `is_active` | セットを提供するかどうか。 |

セット内の各商品には、商品と、必要に応じてバリエーションを指定し、既定・最小・最大の数量、任意かどうかのフラグ、独自の割引率、並び順を設定します。

## ルール {#rules}

セットのルールは専用のテーブルに保存され、それぞれがルールの種類と値を持ちます。ルールは、内容が送信されたときにビルダーサービスが評価します。そのため、ルールに反する内容は、後から修正されるのではなく、カートに入る前に拒否されます。

## 管理画面 {#admin-screen}

**商品セット** タブでは、セットの一覧をページ送り付きで表示し、作成と編集、各セットの商品の管理を行います。削除の前には確認が表示されます。一覧には、データがないとき、読み込み中、エラーのときの表示がそれぞれ用意されているので、読み込み中に空の表が表示されることはありません。

WooCommerce の **商品の編集画面** にもパネルが追加されるので、セットを関連付けた商品の側からも設定できます。

## REST API エンドポイント {#rest-api-endpoints}

すべてのルートは `aiowc/v1` にあり、`{ success, data, message }` 形式で応答します。

| メソッド | パス | 用途 | 権限 | 必須の引数 |
| --- | --- | --- | --- | --- |
| GET | `/bundles-enhanced` | すべてのセット。 | `manage_woocommerce` | – |
| POST | `/bundles-enhanced` | セットを作成します。 | `manage_woocommerce` | `name`、`pricing_mode` |
| GET | `/bundles-enhanced/{id}` | 1つのセットと、その商品。ストアフロントから読み取られます。 | 公開、レート制限あり | `id` |
| PATCH | `/bundles-enhanced/{id}` | セットを更新します。 | `manage_woocommerce` | – |
| DELETE | `/bundles-enhanced/{id}` | セットを削除します。 | `manage_woocommerce` | `id` |
| GET / PATCH / PUT / POST | `/bundles-enhanced/settings` | モジュールの設定を読み書きします。 | `manage_woocommerce` | – |
| POST | `/bundles-enhanced/{id}/configure` | カートに追加せずに、選んだ内容の価格の計算と検証を行います。 | nonce、レート制限あり | `id`、`selections` |
| POST | `/bundles-enhanced/add-to-cart` | 内容を選んだセットをカートに追加します。 | nonce、レート制限あり | `bundle_id`、`selections` |

`/configure` があるので、カートには何も反映せずに、お客様が選ぶのに合わせてビルダーに現在の価格を表示できます。

## WooCommerce との連携 {#woocommerce-integration}

| フック | モジュールの動作 |
| --- | --- |
| `woocommerce_single_product_summary` | 商品ページにセットのビルダーを表示します。 |
| `woocommerce_add_to_cart_validation` | セットのルールに反する内容を拒否します。 |
| `woocommerce_add_cart_item_data` | 選んだ内容をカートの商品に記録します。 |
| `woocommerce_get_cart_item_from_session` | セッションからカートを再構築するときに、内容を復元します。 |
| `woocommerce_before_calculate_totals` | 価格の決め方に従ってセットの価格を計算します。 |
| `woocommerce_get_item_data` | カートの明細の下に、選んだ内容を一覧で表示します。 |
| `woocommerce_checkout_create_order_line_item` | 選んだ内容を注文明細に書き込みます。 |
| `woocommerce_product_data_tabs` / `_panels` | 商品の編集画面にセットのパネルを追加します。 |

**ショートコード** `[aiowc_bundle]` を使うと、サイトのどこにでもセットのビルダーを表示できます。

## データベーススキーマ {#database-schema}

| テーブル | 保存する内容 |
| --- | --- |
| `{prefix}aiowc_pb_bundles` | セット：名前、関連付けた商品、価格の決め方、固定価格、割引率、数量と在庫のフラグ、有効フラグ。 |
| `{prefix}aiowc_pb_bundle_items` | 内容：商品とバリエーション、既定・最小・最大の数量、任意フラグ、商品ごとの割引、並び順。 |
| `{prefix}aiowc_bundle_rules` | セットの制約：ルールの種類と、保存された値。 |

最初の2つに `pb_` の接頭辞が付いているのは、簡潔なほうの名前を別の [商品セット](/modules/reference/bundles) モジュールが使っているためです。モジュールはそれぞれ自分のテーブルを持ち、互いのテーブルを読み取ることはありません。

## バックグラウンドジョブ {#background-jobs}

| フック | 間隔 | 処理内容 |
| --- | --- | --- |
| `aiowc_bundles_sync_inventory` | 1時間ごと | セットの在庫状況を、構成する商品の在庫に合わせます。 |

このジョブは WP-Cron で動き、リクエストのたびに `sync_inventory_hourly` に合わせてスケジュールまたは解除されます。

## 開発者向けのアクションフック {#action-hooks-for-integrators}

| フック | 実行されるタイミング |
| --- | --- |
| `aiowc_track_event` | モジュールが有効または無効になったとき。 |

セットの価格を変更するフィルターや、ルールの種類を追加するフィルターはありません。

## 利用権による制限 {#entitlement-limits}

`bundles-enhanced` はオンかオフかの利用権で、セット、商品、ルールの数に上限はありません。

## ヘルスチェック {#health-check}

テーブルが見つからない場合、または WooCommerce が有効でない場合は警告を報告し、それ以外の場合は正常に動作していると報告します。モジュールが無効のときは、無効であると報告します。

## 既知の制限 {#known-gaps}

- **セットのモジュールは2つあり、両方を同時にオンにできてしまいます。** このモジュールと [商品セット](/modules/reference/bundles) は、どちらもカートのフックを使い、セットの価格を計算します。両方が有効であることを検出する仕組みはないので、どちらか一方を選んでください。
- セットに設定できるルールの種類は、種類と値を自由形式で持つ行として保存され、拡張するためのフィルターはありません。ビルダーが対応していない制約を追加するには、モジュール自体の変更が必要です。
- `track_inventory` はセットごとのフラグですが、同期はモジュール全体に対して1時間ごとに実行されます。そのため、セットの在庫状況は実際の在庫より最大1時間遅れることがあります。
- セットを複製する操作はないため、似たセットも一から作成します。

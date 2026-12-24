---
id: google-shopping-feed
title: "Google Shopping フィード"
description: "GTIN、MPN、ブランド、Google カテゴリーを商品ごとに設定できる公開の商品フィードです。カテゴリーの対応付け、フィードの検証、Content API との同期にも対応します。"
keywords:
  - google shopping feed
  - product feed xml
  - gtin mpn
  - merchant feed
format: md
---
## 概要 {#overview}

Google Shopping フィードは、公開 URL に商品フィードを生成します。Google Merchant Center や、商品フィードを利用するほかのサービスは、このフィードを定期的に取得できます。カタログを Google に取り込む2つの方法のうち簡単な方で、OAuth は必要ありません。

商品には、ショッピングフィードに必要な識別情報である **GTIN**、**MPN**、ブランド、Google の商品カテゴリーを持たせることができ、WooCommerce の在庫タブで商品ごとに編集できます。対応付けのテーブルは、ストア独自のカテゴリーや値を Google のものに変換します。

商品を個別にフィードから除外することもできます。各商品には、最後に同期した日時と発生したエラーが記録されます。

マーチャント ID とアクセストークンを設定すれば、Content API に直接送信することもできます。ただし、トークンの保存方法については後述の制限をご覧ください。

OAuth で接続せずにショッピングフィードを使いたいストアに向いています。

## 利用条件 {#availability}

| 項目 | 値 |
| --- | --- |
| モジュールキー | `google-shopping-feed` |
| 区分 | プレミアム |
| 利用権キー | `google-shopping-feed` |
| 管理画面のタブ | `google-shopping-feed` |
| 有効化のオプション | `aiowc_module_enabled_google-shopping-feed`（オンにするまではオフ） |
| REST 名前空間 | `aiowc/v1` |

モジュールを有効にすると、後述の3つのテーブルが作成され、既定値が登録され、2つのジョブがスケジュールされます。

ライセンスに `google-shopping-feed` の利用権がない場合、`registerHooks()` は途中で処理を終えます。

## 設定 {#settings}

1つにまとめたオプション行 `aiowc_gs_settings` に保存されます。

| 保存キー | 既定値 | 意味 |
| --- | --- | --- |
| `auto_sync` | `false` | 商品を自動で API に送信するかどうか。**既定ではオフです。** |
| `include_variations` | `true` | バリエーションを個別の商品として載せるかどうか。 |
| `exclude_out_of_stock` | `true` | 在庫切れの商品を除くかどうか。**既定ではオンです。** |
| `default_brand` | `''` | ブランドが設定されていない商品に使うブランド。 |
| `default_condition` | `new` | 商品について申告する状態。 |
| `default_google_category` | `''` | カテゴリーが設定されていない商品に使うカテゴリー。 |
| `merchant_id` | `''` | API での同期に使う Merchant Center アカウント。 |
| `access_token` | `''` | API のトークン。**後述の制限をご覧ください。** |
| `feed_url` | `''` | 生成したフィードを配信する場所。 |
| `feed_name` | `aiowc-google-shopping` | フィードの名前。 |

## 商品ごとのデータ {#per-product-data}

各商品には、フィード用の識別情報を個別に設定できます。WooCommerce の商品画面の **在庫** タブで編集します。

| 項目 | 意味 |
| --- | --- |
| `gtin` | 国際取引商品番号。 |
| `mpn` | 製造者の部品番号。 |
| `brand` | `default_brand` を上書きします。 |
| `google_category` | `default_google_category` を上書きします。 |
| `is_excluded` | 商品をフィードから除外します。 |
| `last_synced_at`、`last_error` | 最後に送信した日時と、発生した問題。 |

これらを別の画面ではなく在庫タブに置いているのは、SKU と同じ場所で編集できるようにするためです。商品の識別情報を管理する人は、普段からそこで作業しています。

## 公開フィード {#the-public-feed}

フィードは、レート制限付きの公開ルートと、独自のクエリ変数を使って `template_redirect` に登録されたフロントエンドのハンドラーから配信されます。そのため、Google が定期的に取得する先として、REST のパスだけでなく、わかりやすい URL も用意されます。

フィードは公開されるので、その中身もすべて公開されます。商品名、価格、在庫状況、上記の識別情報がこれにあたります。ショッピングフィードとしては当然のことですが、掲載したくない商品については、`is_excluded` を忘れずに設定してください。

## 検証 {#validation}

`POST /feeds/validate` は、Google より先に、フィードが要件を満たしているかを確認します。GTIN の抜けや対応付けのないカテゴリーを、Merchant Center の不承認を待たずに見つけられます。

## 管理画面 {#admin-screen}

**Google Shopping フィード** タブでは、フィードに含まれる商品の一覧表示と識別情報の編集、カテゴリーと値の対応付けの管理、フィードの生成、同期の実行、フィードの検証、実行ログの確認を行えます。

## REST API エンドポイント {#rest-api-endpoints}

すべてのルートは `aiowc/v1` にあり、`{ success, data, message }` 形式で応答します。

| メソッド | パス | 用途 | 権限 | 必須の引数 |
| --- | --- | --- | --- | --- |
| GET | `/feeds/google-shopping` | 生成されたフィード。 | 公開、レート制限あり | – |
| POST | `/feeds/generate` | フィードをすぐに作り直します。 | `manage_woocommerce` | – |
| POST | `/feeds/sync` | Content API に送信します。 | `manage_woocommerce` | – |
| POST | `/feeds/validate` | フィードに問題がないか確認します。 | `manage_woocommerce` | – |
| GET | `/feeds/products` | 商品と、そのフィード用の識別情報。 | `manage_woocommerce` | – |
| PATCH | `/feeds/products/{product_id}` | 1つの商品の識別情報を編集します。 | `manage_woocommerce` | `product_id` |
| GET | `/feeds/mappings` | 1つの種類の対応付け。 | `manage_woocommerce` | `type` |
| POST | `/feeds/mappings` | 対応付けを作成します。 | `manage_woocommerce` | `type`、`local_value`、`mapped_value` |
| DELETE | `/feeds/mappings/{id}` | 対応付けを削除します。 | `manage_woocommerce` | `id` |
| GET | `/feeds/logs` | 過去の生成と同期の実行履歴。 | `manage_woocommerce` | – |
| GET / PATCH / PUT / POST | `/feeds/settings` | モジュールの設定を読み書きします。 | `manage_woocommerce` | – |

## WooCommerce との連携 {#woocommerce-integration}

| フック | モジュールの動作 |
| --- | --- |
| `woocommerce_product_options_inventory_product_data` | 在庫タブに、フィード用の識別情報の項目を追加します。 |
| `woocommerce_process_product_meta` | 商品の保存時に、その項目を保存します。 |
| `init`、`query_vars`、`template_redirect` | 専用の URL でフィードを配信します。 |

## データベーススキーマ {#database-schema}

| テーブル | 保存する内容 |
| --- | --- |
| `{prefix}aiowc_feed_products` | 商品ごとのフィード用データ：GTIN、MPN、ブランド、Google カテゴリー、除外フラグ、最終同期、最後のエラー。 |
| `{prefix}aiowc_feed_mappings` | 値の変換：対応付けの種類、ストア側の値、対応する値。 |
| `{prefix}aiowc_feed_logs` | 実行ごとの記録：種類、状態、メッセージ、商品数、所要時間、時刻。 |

## バックグラウンドジョブ {#background-jobs}

| フック | 間隔 | 処理内容 |
| --- | --- | --- |
| `aiowc_feeds_regenerate` | 1時間ごと | フィードのファイルを作り直します。 |
| `aiowc_feeds_sync_google` | 毎日 | 設定されている場合に、Content API に送信します。 |

どちらも WP-Cron で動き、実行時刻は互いにずらされています。

## 開発者向けのアクションフック {#action-hooks-for-integrators}

| フック | 実行されるタイミング |
| --- | --- |
| `aiowc_track_event` | モジュールが有効または無効になったとき。 |

フィードや同期に関するイベントは実行されません。そのため、フィードの再生成や同期の失敗を、外部の連携から把握することはできません。

## 利用権による制限 {#entitlement-limits}

`google-shopping-feed` はオンかオフかの利用権で、商品、対応付け、ログの行の数に上限はありません。

## ヘルスチェック {#health-check}

テーブルが見つからない場合、または WooCommerce が有効でない場合は警告を報告し、それ以外の場合は正常に動作していると報告します。

## 既知の制限 {#known-gaps}

- Content API のアクセストークンは、**暗号化して保存されます**（AES-256-GCM、サイトの `AUTH_KEY` から鍵を生成）。設定を読み取ってもトークンが返されることはなく、代わりに `access_token_set` という真偽値を返します。以前のビルドが平文で書き込んだトークンは、最初に読み取られたときに暗号化された形式へ移行されます。サイトの鍵が変わって復号できないトークンは、使われずに拒否されます。壊れたベアラートークンを送信する代わりに、認証情報がないことが同期の結果として報告されます。
- 🔴 暗号化の鍵は `AUTH_KEY` から作られます。**この定数を変更すると、保存済みのトークンは読み取れなくなり**、もう一度貼り付ける必要があります。
- このモジュールに OAuth フローはありません。`access_token` は別の場所で取得して貼り付ける必要があり、更新する仕組みもありません。そのため、トークンの有効期限が切れると API での同期は止まり、その失敗は期限切れの通知ではなく、同期エラーとして表示されます。
- **役割の重なる別のモジュールも、商品を Google に送信します**。[Google Listings & Ads](/modules/reference/google-listings-ads) です。両方を有効にすると、同じ Merchant Center アカウントに対して、商品の対応付けと同期のスケジュールが2組ずつできてしまいます。どちらか一方を選んでください。
- フィードや同期のイベントは実行されないため、失敗はログを読まないとわかりません。
- フィードは、設計上、公開されています。カタログを広く公開したくないストアのための、署名付きやトークン付きのフィード URL はありません。

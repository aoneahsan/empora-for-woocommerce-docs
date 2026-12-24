---
id: social-advanced
title: "ソーシャルメディア連携（高度）"
description: "共有数を表示する共有ボタン、確認済みのお客様の写真、Facebook、Instagram、Pinterest へのカタログの送信。"
keywords:
  - woocommerce social sharing
  - user generated content
  - product catalogue feed
format: md
---
## 概要 {#overview}

ソーシャルモジュールは、3つの別々のことを行います。商品ページに共有ボタンを表示して共有の件数を数え、買い物客から商品への写真や動画の投稿を受け付けて確認待ちにし、商品カタログを Facebook、Instagram、Pinterest に送信します。ログインボタンは、[ソーシャルログイン](/modules/reference/social-login)モジュールの機能です。

商品ページに共有の件数と買い物客の写真を載せたいストアで、Meta と Pinterest の開発者用の認証情報をすでにお持ちの場合に向いています。認証情報がなければ、外部との通信は一切行われません。その場合、カタログの同期は失敗にはならず、同期件数0を返します。

無料プランのモジュールです。既定の利用権で付与されるので、ライセンスがなくても使えます。

## 利用条件 {#availability}

| 項目 | 値 |
| --- | --- |
| モジュールキー | `social-advanced` |
| 区分 | 無料 |
| 利用権キー | `social-advanced` |
| 管理画面のタブ | `social-advanced`（**マーケティングとメール** の下） |
| 有効化のオプション | `aiowc_module_enabled_social-advanced`（オンにするまではオフ） |
| REST 名前空間 | `aiowc/v1` |

モジュールを有効にすると、下記の2つのテーブルが作成され、既定値が保存され、カタログのジョブがスケジュールされます。無効にすると、ジョブは解除されます。

## 設定 {#settings}

1つにまとめたオプション行 `aiowc_soc_settings` に保存されます。以前のキーごとのオプション `aiowc_soc_<key>` は、最初の読み込み時に移行されます。

| 保存キー | 既定値 | 意味 |
| --- | --- | --- |
| `enable_share_buttons` | `true` | 商品ページに、共有ボタンと共有の件数を表示します。 |
| `enable_user_content` | `true` | 買い物客からの写真と動画を受け付けます。オフの場合、ルートは 403 を返します。 |
| `facebook_access_token` | `''` | カタログの同期で使う、Graph API のトークン。 |
| `facebook_catalog_id` | `''` | Facebook と Instagram の同期先のカタログ。 |
| `pinterest_feed_key` | `''` | Pinterest のフィードファイルを書き込むかどうかを決めるキー。空の場合、フィードは作成されません。 |

共有ボタンの設定は、フックの登録時に1回だけ読み取られます。オフの場合、そのリクエストではボタンが追加されません。

**設定**サブタブは、`/social/settings` に対する `GET` と `PATCH`/`POST`/`PUT` で、これらの値を編集します（管理者のみ）。🔴 **読み取りでは認証情報が伏せられます。** `facebook_access_token` と `pinterest_feed_key` は、書き込みでは受け付けられますが、読み取りで返されることはありません。

## 管理画面 {#admin-screen}

**ソーシャルメディア** タブには、2つの下位のタブがあります。

**投稿の確認** には2つのカードがあります。**投稿** は確認待ちの一覧で、`GET /social/content/queue` から読み取ります。ID、商品、種類、内容、キャプション、投稿日をページ分割した表で、確認待ち、承認済み、却下の状態で絞り込め、各行で承認と却下を行えます。どちらの操作もすぐに反映され、元に戻すことはできません。その下の2つ目のカードは、商品 ID を指定して _承認済みの_ 内容を読み取ります。承認した結果を、買い物客に見えるとおりに確認できます。

**カタログの同期** は、カタログを1つまたはすべてのプラットフォームに送信し、プラットフォームごとの結果を報告します。応答に含まれないプラットフォームは、実行されなかったものです。画面では、実行されたものの同期件数が0だったプラットフォームとは区別されます。

## 共有の記録 {#share-tracking}

対応するプラットフォームは、`facebook`、`twitter`、`pinterest`、`linkedin`、`whatsapp`、`email` の6つです。それ以外は拒否されます。共有は、商品とプラットフォームの組み合わせごとに、一意キーの付いた1つの行で数えられるので、行が重複せずに件数が積み上がります。

## カタログの同期 {#catalogue-sync}

| プラットフォーム | 動作 |
| --- | --- |
| Facebook | 商品を `graph.facebook.com/v18.0/{catalog_id}/products` に送信します。トークンとカタログ ID の両方が必要で、ない場合はエラーなしで同期件数0を返します。 |
| Instagram | Facebook の同期に任せます。別の連携ではなく、同じカタログです。 |
| Pinterest | アップロードフォルダーに XML のフィードファイルを書き込みます。`pinterest_feed_key` の設定が必要です。 |

## REST API エンドポイント {#rest-api-endpoints}

すべてのルートは `aiowc/v1` にあり、`{ success, data, message }` 形式で応答します。

| メソッド | パス | 用途 | 権限 | 必須の引数 |
| --- | --- | --- | --- | --- |
| POST | `/social/share` | プラットフォームでの商品の共有を記録し、新しい件数を返します。 | ゲストも可、REST nonce、1分あたり30リクエスト | `product_id`、`platform` |
| GET | `/social/content/{product_id}` | 商品の **承認済み** の内容の一覧を取得します。最大50行です。 | 公開の読み取り、1分あたり120リクエスト | `product_id` |
| GET | `/social/content/queue` | 確認待ちの一覧：`status`（既定は `pending`）別の投稿。`page` と `per_page`（最大50）でページ分割されます。 | `manage_woocommerce` | – |
| POST | `/social/content` | 商品に内容を投稿します。状態 `pending` で保存されます。 | ログイン中のユーザー | `product_id`、`content_url` |
| POST | `/social/content/{id}/approve` | 1つの投稿を承認します。 | `manage_woocommerce` | `id` |
| POST | `/social/content/{id}/reject` | 1つの投稿を却下します。 | `manage_woocommerce` | `id` |
| POST | `/social/sync-catalog` | `facebook`、`instagram`、`pinterest`、または `all` のカタログの同期を実行します。 | `manage_woocommerce` | – |

## WooCommerce との連携 {#woocommerce-integration}

| フック | 優先度 | モジュールの動作 |
| --- | --- | --- |
| `woocommerce_single_product_summary` | 38 | 6つの共有ボタンを表示します（`enable_share_buttons` がオンの場合のみ）。 |
| `woocommerce_product_meta_end` | 10 | 商品のメタ情報の下に、共有の件数を表示します。 |

**ショートコード**

| ショートコード | 表示内容 |
| --- | --- |
| `[aiowc_social_share product_id="123"]` | 指定した商品の共有ボタン。 |
| `[aiowc_social_gallery product_id="123" limit="12"]` | 商品の、承認済みの買い物客の投稿。 |

## データベーススキーマ {#database-schema}

| テーブル | 保存する内容 |
| --- | --- |
| `{prefix}aiowc_social_shares` | 商品とプラットフォームごとに1行。共有の件数と最終更新日時を含みます。 |
| `{prefix}aiowc_user_content` | 買い物客の投稿：商品、ユーザー、種類、URL、キャプション、状態。 |

## バックグラウンドジョブ {#background-jobs}

| フック | 間隔 | 処理内容 |
| --- | --- | --- |
| `aiowc_social_sync_catalog` | 毎日 | Facebook、Instagram、Pinterest の同期を実行し、件数を記録します。 |

## 利用権による制限 {#entitlement-limits}

`social-advanced` は無料プランで付与されるため、利用権による制限はありません。実際の上限はモジュール自体のもので、商品の読み取り1回につき承認済みの投稿が50件、Pinterest フィードの商品が2,000点です。

## 既知の制限 {#known-gaps}

- **公開の商品の読み取りは、承認済みのものだけです。** `listContent` では状態が `approved` に固定されていて、状態の引数はありません。ショップのページとしては正しい動作です。保留中や却下など、それ以外の状態は、管理者用の一覧のルートでのみ取得できます。
- Instagram は別の連携ではなく、Facebook のカタログの呼び出しを再利用しています。

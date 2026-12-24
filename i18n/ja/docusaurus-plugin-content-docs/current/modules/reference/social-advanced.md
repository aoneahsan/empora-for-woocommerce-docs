---
id: social-advanced
title: "ソーシャルメディア連携（高度）"
description: "件数付きの共有ボタン、Facebook と Google でのログイン、確認後に公開される買い物客の写真、Facebook・Instagram・Pinterest へのカタログの送信に対応します。"
keywords:
  - woocommerce social sharing
  - social login
  - user generated content
  - product catalogue feed
format: md
---
## 概要 {#overview}

ソーシャルモジュールは、4つの別々のことを行います。商品ページに共有ボタンを表示して共有の件数を数え、WooCommerce のログインと会員登録のフォームに Facebook と Google のログインボタンを表示し、買い物客から商品への写真や動画の投稿を受け付けて確認待ちにし、商品カタログを Facebook、Instagram、Pinterest に送信します。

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

モジュールを有効にすると、後述の3つのテーブルが作成され、既定値が登録され、2つのジョブがスケジュールされます。無効にするとジョブのスケジュールは解除されます。

## 設定 {#settings}

1つにまとめたオプション行 `aiowc_soc_settings` に保存されます。以前のキーごとのオプション `aiowc_soc_<key>` は、最初の読み込み時に移行されます。

| 保存キー | 既定値 | 意味 |
| --- | --- | --- |
| `enable_share_buttons` | `true` | 商品ページに、共有ボタンと共有の件数を表示します。 |
| `enable_social_login` | `true` | ログインと会員登録のフォームに、Facebook と Google のボタンを表示します。 |
| `enable_user_content` | `true` | 宣言されていますが、モジュール内のどこからも読み取られません。[既知の制限](#known-gaps) をご覧ください。 |
| `facebook_app_id` | `''` | Facebook のログイン URL の作成に使う、Meta のアプリ ID。 |
| `facebook_access_token` | `''` | カタログの同期で使う、Graph API のトークン。 |
| `facebook_catalog_id` | `''` | Facebook と Instagram の同期先のカタログ。 |
| `google_client_id` | `''` | Google のログイン URL の作成に使う、Google の OAuth クライアント ID。 |
| `pinterest_feed_key` | `''` | Pinterest のフィードファイルを書き込むかどうかを決めるキー。空の場合、フィードは作成されません。 |
| `oauth_callback_url` | `''` | プロバイダーのログイン URL に入れるリダイレクト URI。 |

共有ボタンとソーシャルログインの設定は、フックの登録時に一度だけ読み取られます。どちらかをオフにすると、そのリクエストでは対応するハンドラーが作成されません。

**設定のルートはありますが、設定フォームはまだありません。** `/social/settings` に対する `GET` と `PATCH`/`POST`/`PUT` で、上記のすべての値を読み書きできます（管理者のみ）。🔴 **読み取りでは認証情報が伏せられます。** `facebook_access_token` と `pinterest_feed_key` は、書き込みでは受け付けられますが、読み取りで返されることはありません。足りないのはこのルートを呼び出す管理画面なので、現在はフォームではなくプログラムから設定します。

⚠️ このページの以前の版では、設定のルートはまったくなく、値はデータベースでしか変更できないと説明していました。ルートが追加された時点でこの説明は正しくなくなりましたが、ページの更新が追いついていませんでした。

## 管理画面 {#admin-screen}

**ソーシャルメディア** タブには、2つの下位のタブがあります。

**投稿の確認** には2つのカードがあります。**投稿** は確認待ちの一覧で、`GET /social/content/queue` から読み取ります。ID、商品、種類、内容、キャプション、投稿日をページ分割した表で、確認待ち、承認済み、却下の状態で絞り込め、各行で承認と却下を行えます。どちらの操作もすぐに反映され、元に戻すことはできません。その下の2つ目のカードは、商品 ID を指定して _承認済みの_ 内容を読み取ります。承認した結果を、買い物客に見えるとおりに確認できます。

**カタログの同期** は、カタログを1つまたはすべてのプラットフォームに送信し、プラットフォームごとの結果を報告します。応答に含まれないプラットフォームは、実行されなかったものです。画面では、実行されたものの同期件数が0だったプラットフォームとは区別されます。

## 共有の記録 {#share-tracking}

対応するプラットフォームは、`facebook`、`twitter`、`pinterest`、`linkedin`、`whatsapp`、`email` の6つです。それ以外は拒否されます。共有は、商品とプラットフォームの組み合わせごとに、一意キーの付いた1つの行で数えられるので、行が重複せずに件数が積み上がります。

`ShareTrackingService::fetchExternalShareCount()` は、外部から報告された件数を保存済みの件数に統合できます。1時間ごとのジョブがこれを使って、最もよく共有されている商品の件数を更新します。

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
| POST | `/social/login` | プロバイダーのアクセストークンを、連携済みの WordPress ユーザー ID に交換します。 | ゲストも可、REST nonce、1分あたり30リクエスト | `provider`、`token` |
| GET | `/social/content/{product_id}` | 商品の **承認済み** の内容の一覧を取得します。最大50行です。 | 公開の読み取り、1分あたり120リクエスト | `product_id` |
| GET | `/social/content/queue` | 確認待ちの一覧：`status`（既定は `pending`）別の投稿。`page` と `per_page`（最大50）でページ分割されます。 | `manage_woocommerce` | – |
| POST | `/social/content` | 商品に内容を投稿します。状態 `pending` で保存されます。 | ログイン中のユーザー | `product_id`、`content_url` |
| POST | `/social/content/{id}/approve` | 1つの投稿を承認します。 | `manage_woocommerce` | `id` |
| POST | `/social/content/{id}/reject` | 1つの投稿を却下します。 | `manage_woocommerce` | `id` |
| POST | `/social/sync-catalog` | `facebook`、`instagram`、`pinterest`、または `all` のカタログの同期を実行します。 | `manage_woocommerce` | – |

## ソーシャルログイン {#social-login}

`SocialLoginService` が受け付けるのは `facebook` と `google` だけです。アクセストークンを受け取ると、プロバイダーのプロフィールを取得し、決まった順番でユーザーを特定します。まず、そのプロバイダー ID の既存の連携。なければ、現在ログイン中のユーザー（プロバイダーをそのアカウントに連携します）。なければ、同じメールアドレスの既存の WordPress ユーザー。なければ、新しく作成したユーザーです。

2番目の手順は、このモジュールに特有のものです。すでにログインしている場合、プロバイダーが返したメールアドレスに関係なく、プロバイダーのアカウントはそのセッションのユーザーに連携されます。別のモジュールである [ソーシャルログイン](/modules/reference/social-login) にはこの手順がなく、「既存の連携がない」場合は、すぐにメールアドレスの照合に進みます。

## WooCommerce との連携 {#woocommerce-integration}

| フック | 優先度 | モジュールの動作 |
| --- | --- | --- |
| `woocommerce_single_product_summary` | 38 | 6つの共有ボタンを表示します（`enable_share_buttons` がオンの場合のみ）。 |
| `woocommerce_product_meta_end` | 10 | 商品のメタ情報の下に、共有の件数を表示します。 |
| `woocommerce_login_form` | 10 | ログインフォームに、Facebook と Google のボタンを表示します。 |
| `woocommerce_register_form` | 10 | 会員登録のフォームに、同じボタンを表示します。 |

**ショートコード**

| ショートコード | 表示内容 |
| --- | --- |
| `[aiowc_social_login]` | サイト内の任意の場所に、プロバイダーのボタンを表示します。 |
| `[aiowc_social_share product_id="123"]` | 指定した商品の共有ボタン。 |
| `[aiowc_social_gallery product_id="123" limit="12"]` | 商品の、承認済みの買い物客の投稿。 |

## データベーススキーマ {#database-schema}

| テーブル | 保存する内容 |
| --- | --- |
| `{prefix}aiowc_social_shares` | 商品とプラットフォームごとに1行。共有の件数と最終更新日時を含みます。 |
| `{prefix}aiowc_social_logins` | プロバイダーとの連携：ユーザー ID、プロバイダー、プロバイダーのユーザー ID、メールアドレス、表示名。 |
| `{prefix}aiowc_user_content` | 買い物客の投稿：商品、ユーザー、種類、URL、キャプション、状態。 |

## バックグラウンドジョブ {#background-jobs}

| フック | 間隔 | 処理内容 |
| --- | --- | --- |
| `aiowc_social_sync_catalog` | 毎日 | Facebook、Instagram、Pinterest の同期を実行し、件数を記録します。 |
| `aiowc_social_update_shares` | 1時間ごと | 最大50個の商品について、外部の共有の件数を更新します。 |

## 利用権による制限 {#entitlement-limits}

`social-advanced` は無料プランで付与されるので、利用権による制限はありません。実際の上限はモジュール自身のものです。商品ごとの読み取りは承認済み50件まで、Pinterest のフィードは2,000商品まで、共有の件数の更新は1回につき50商品までです。

## 既知の制限 {#known-gaps}

- **公開の商品の読み取りは、承認済みのものだけです。** `listContent` では状態が `approved` に固定されていて、状態の引数はありません。ショップのページとしては正しい動作です。保留中や却下など、それ以外の状態は、管理者用の一覧のルートでのみ取得できます。
- **`enable_user_content` には効果がありません。** `DEFAULTS` で定義されていますが、どこからも読み取られません。
- Instagram は別の連携ではなく、Facebook のカタログの呼び出しを再利用しています。

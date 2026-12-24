---
id: instagram-shop-advanced
title: "Instagram Shop 連携（高度）"
description: "接続した Instagram のメディアをストアにグリッド表示し、表示回数とクリック数を記録し、Instagram Shop の基盤となる Facebook カタログに商品を送信します。"
keywords:
  - woocommerce instagram
  - instagram shop
  - facebook catalogue
  - social commerce
format: md
---
## 概要 {#overview}

Instagram モジュールは、接続した Instagram アカウントの最近のメディアをストアに取り込み、グリッドで表示し、その投稿の表示回数とクリック数を記録します。また、Instagram Shop の基盤となる Facebook カタログに WooCommerce の商品を送信し、投稿の指定した位置に商品をタグ付けします。

すでに Instagram で販売していて、同じメディアと同じカタログを自社サイトでも使いたいストアに向いています。

## 利用条件 {#availability}

| 項目 | 値 |
| --- | --- |
| モジュールキー | `instagram-shop-advanced` |
| 区分 | プレミアム |
| 利用権キー | `instagram-shop-advanced` |
| 管理画面のタブ | `instagram`（**連携** の下） |
| 有効化のオプション | `aiowc_module_enabled_instagram-shop-advanced`（オンにするまではオフ） |
| REST 名前空間 | `aiowc/v1` |

`registerHooks()` と `onEnable()` はどちらも利用権を改めて確認し、利用権がなければすぐに処理を終えます。

## 接続 {#connection}

モジュールは、どちらの処理でも Facebook Graph API のバージョン 18.0 と通信します。フィードの読み取りには `<ig_user_id>/media`、投稿へのタグ付けには `<media_id>/product_tags`、カタログへの商品の送信には `<catalog_id>/products` を使います。リクエストのタイムアウトは10秒で、2xx 以外の応答は例外にはせず、失敗として返します。

接続情報はストアオーナーが用意し、サイト自身のオプションの、1つにまとめた設定の行に保存されます。

## 設定 {#settings}

1つにまとめたオプション行 `aiowc_ig_settings` に保存されます。

| 保存キー | 既定値 | 意味 |
| --- | --- | --- |
| `access_token` | 空 | メディアの読み取りと投稿へのタグ付けに使う、Instagram Graph の認証情報。 |
| `ig_user_id` | 空 | メディアを読み取る Instagram アカウント。 |
| `facebook_access_token` | 空 | カタログへの送信に使う認証情報。 |
| `facebook_catalog_id` | 空 | 商品の送信先のカタログ。 |
| `show_feed_on_site` | `false` | オンにすると、サイトのフッターにフィードのグリッドが表示されます。 |
| `feed_count` | `12` | 既定で表示する投稿の数。1～50の範囲に収められます。 |
| `auto_sync_catalog` | `true` | カタログのジョブ用に保存されるフラグ。 |
| `auto_refresh_feed` | `true` | フィードのジョブ用に保存されるフラグ。 |

認証情報が保存されていない場合、API サービスは未設定であると報告し、取得も送信も行わずに終了します。このモジュールには設定用の REST ルートがないため、これらの値を API から変更することはできません。

2つの `auto_*` フラグは保存されますが、読み取られません。どちらのジョブも、モジュールが有効である限りスケジュールされ、フラグに関係なく実行されます。

## 管理画面 {#admin-screen}

**Instagram** タブは、仮の画面です。見出し、「今すぐ同期」ボタン、認証情報の代わりに固定の仮の文字列を表示する読み取り専用の欄、「Instagram アカウントを再接続」ボタン、4つの空の画像枠が表示されます。どれもリクエストにはつながっていません。後述のルートは API を直接呼び出すことでのみ利用でき、接続の設定はデータベースでのみ変更できます。

## REST API エンドポイント {#rest-api-endpoints}

すべてのルートは `aiowc/v1` にあります。

| メソッド | パス | 用途 | 必須の引数 | 権限 |
| --- | --- | --- | --- | --- |
| GET | `/instagram/feed` | 保存済みの最近の投稿。`limit` を指定できます。 | – | 誰でも読み取り可、レート制限あり |
| POST | `/instagram/posts/{id}/track-click` | 投稿のクリック数を増やします。不明な投稿には 404 を返します。 | `id` | 公開の書き込み |
| POST | `/instagram/sync` | 商品を Facebook カタログに送信します。1回の実行につき最大500件です。 | – | 管理 |
| POST | `/instagram/tag-products` | 投稿の座標 `x` と `y` の位置に商品をタグ付けします。 | `post_id`、`product_id` | 管理 |
| DELETE | `/instagram/tags/{id}` | タグを削除します。 | `id` | 管理 |
| GET | `/instagram/analytics` | 固定の30日間の表示回数とクリック数。 | – | 管理 |

「管理」は `manage_woocommerce` を意味し、Cookie で認証されたリクエストでは REST nonce も必要です。誰でも可能な読み取りは、呼び出し元ごとに1分あたり120リクエスト、公開の書き込みは1分あたり30リクエストに制限され、書き込みには REST nonce が必要です。

分析の対象期間はコントローラー内で30日に固定されており、変更できません。

## ストアフロントでの表示 {#storefront-output}

| フック | モジュールの動作 |
| --- | --- |
| `wp_footer` | フィードのグリッドを表示します。`show_feed_on_site` がオンの場合に限ります。`wp-admin` の中や、保存済みの投稿がない場合には何も表示されません。 |

グリッドは、スタイルをインラインで含むレスポンシブな CSS グリッドです。その場で API を呼び出すのではなく、保存済みの投稿の行から作られます。

### ショートコード {#shortcodes}

| ショートコード | 表示内容 |
| --- | --- |
| `[aiowc_instagram_feed count="12"]` | 最近の投稿のグリッド。`count` は1～50の範囲に収められます。 |
| `[aiowc_instagram_post]` | 保存済みの1つの投稿。 |

## データベーススキーマ {#database-schema}

| テーブル | 保存する内容 |
| --- | --- |
| `{prefix}aiowc_ig_posts` | アカウントから取り込んだメディアと、その表示回数とクリック数。 |
| `{prefix}aiowc_ig_products` | WooCommerce の各商品の、Facebook カタログへの送信状態。 |
| `{prefix}aiowc_ig_tags` | 投稿に付けた商品タグと、その座標。 |

## バックグラウンドジョブ {#background-jobs}

| フック | スケジュール | 処理内容 |
| --- | --- | --- |
| `aiowc_instagram_refresh_feed` | 1時間ごと | 最近のメディアを取得し、投稿のテーブルに保存します。 |
| `aiowc_instagram_sync_catalog` | 毎日 | 商品を Facebook カタログに送信します。 |

どちらも WP-Cron のイベントで、有効化のときにスケジュールされ、無効化のときに解除されます。認証情報が保存されていない場合も実行はされますが、何も書き込まずに終了します。

## 利用権による制限 {#entitlement-limits}

`instagram-shop-advanced` はオンかオフかの利用権で、ライセンス側の割り当てはありません。制限はモジュール自身によるもので、カタログの同期1回につき商品500件、フィードの表示1回につき投稿1～50件、分析の期間は30日です。これに加えて Facebook 自身の API のレート制限が適用されますが、このモジュールでは管理しません。

## ヘルスチェック {#health-check}

テーブルが見つからない場合、または WooCommerce が有効でない場合は警告を報告し、それ以外の場合は正常に動作していると報告します。

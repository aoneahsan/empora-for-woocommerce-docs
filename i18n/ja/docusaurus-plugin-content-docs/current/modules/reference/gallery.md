---
id: gallery
title: "商品ギャラリー：動画と360°表示"
sidebar_label: "商品ギャラリー"
description: "WooCommerce の商品ギャラリーを、動画や360度の素材も扱えるギャラリーに置き換えます。並び順と代替テキストを個別に管理でき、レイアウトは商品ごとに選べます。"
keywords:
  - woocommerce product gallery
  - product video
  - 360 product view
  - gallery layout
format: md
---
## 概要 {#overview}

ギャラリーモジュールは、WooCommerce の商品ギャラリーを、動画や360度の素材も扱えるギャラリーに置き換えます。並び順と代替テキストを独自に管理し、商品ごとにレイアウトを変えられます。YouTube と Vimeo の URL は解析され、埋め込みとサムネイルに変換されます。

写真を並べるだけでは足りないストアに向いています。写真の横に実演動画を置く、回転表示を加える、1つの商品だけ別のレイアウトにする、といった使い方ができます。

## 利用条件 {#availability}

| 項目 | 値 |
| --- | --- |
| モジュールキー | `gallery` |
| 区分 | プレミアム |
| 利用権キー | `gallery` |
| 管理画面のタブ | `gallery`（**商品ページ** の下） |
| 有効化のオプション | `aiowc_module_enabled_gallery`（オンにするまではオフ） |
| REST 名前空間 | `aiowc/v1` |

モジュールを有効にすると、後述の2つのテーブルが作成され、既定値が登録され、サムネイルのクリーンアップジョブがスケジュールされます。

## 設定 {#settings}

ストア全体の既定値で、1つにまとめたオプション行 `aiowc_gal_settings` に保存されます。以前のキーごとのオプション `aiowc_gal_<key>` は、最初の読み込み時に移行されます。

| API 名 | 保存キー | 既定値 | 意味 |
| --- | --- | --- | --- |
| `enableZoom` | `enable_zoom` | `true` | メイン画像のズーム。 |
| `enableLightbox` | `enable_lightbox` | `true` | 素材をライトボックスで開きます。 |
| `enableVideo` | `enable_video` | `true` | ギャラリーで動画を使えるようにします。 |
| `enable360` | `enable_360` | `false` | 360度の素材を使えるようにします。 |
| `thumbnailPosition` | `thumbnail_position` | `bottom` | サムネイルの列の位置：`bottom`、`top`、`left`、`right` のいずれか。 |
| `galleryLayout` | `gallery_layout` | `slider` | ストア全体の既定のレイアウト。 |
| `zoomType` | `zoom_type` | `inner` | `inner`、`window`、`lens` のいずれか。 |
| `lightboxAnimation` | `lightbox_animation` | `fade` | `fade`、`slide`、`zoom` のいずれか。 |
| `videoAutoplay` | `video_autoplay` | `false` | 埋め込んだ動画を自動で再生するかどうか。 |
| `thumbnailsPerRow` | `thumbnails_per_row` | `4` | 1列に並べるサムネイルの数。 |

商品ごとの設定ルートを使うと、商品側でレイアウトを上書きし、独自のオプションを持たせることができます。この行は、商品ごとに一意のキーを持つ別のテーブルに保存されます。

## メディア項目 {#media-items}

各項目は1つの商品に属し、種類、メディアの URL、任意のサムネイル URL、代替テキスト、並び順、JSON 形式のオプションを持ちます。種類は `image`、`video`、`360` のいずれかで、カラムの定義によって制限されます。

動画の URL は、YouTube（視聴ページ、埋め込み、短縮 URL、ショートの各形式）と Vimeo に対応して解析されます。サービスは動画の ID を取り出し、指定したサイズと任意の自動再生で埋め込み用のマークアップを組み立て、項目のサムネイルを決定します。

## 管理画面 {#admin-screens}

### プラグインの管理タブ {#plugin-admin-tab}

**ギャラリー** タブには、ストア全体の設定フォームがあります。レイアウト、サムネイルの位置と数、ズームのオン・オフと種類、ライトボックスのオン・オフとアニメーション、動画と360度表示への対応、動画の自動再生を設定できます。保存には設定ルートが使われます。

### 商品の編集画面 {#product-edit-screen}

モジュールは、商品の編集画面のサイドバーに **商品ギャラリー（拡張）** メタボックスを追加します。商品のメディアの一覧が表示され、追加、削除、商品ごとのレイアウトの設定ができます。`save_post_product` で保存されます。

## REST API エンドポイント {#rest-api-endpoints}

すべてのルートは `aiowc/v1` にあり、`manage_woocommerce` が必要です。Cookie で認証されたリクエストでは REST nonce も必要です。ただし、商品メディアの読み取りは例外で、誰でも利用でき、1分あたり120リクエストに制限されます。

| メソッド | パス | 用途 | 必須の引数 |
| --- | --- | --- | --- |
| GET | `/gallery/products/{product_id}/media` | 商品のギャラリーの項目。誰でも読み取れます。 | `product_id` |
| POST | `/gallery/products/{product_id}/media` | 項目を追加します。`media_type`、`thumbnail_url`、`alt_text`、`sort_order` を指定できます。 | `product_id`、`media_url` |
| PUT / PATCH / POST | `/gallery/media/{id}` | 項目の URL、サムネイル、代替テキスト、位置を更新します。 | `id` |
| DELETE | `/gallery/media/{id}` | 項目を削除します。 | `id` |
| PUT / PATCH / POST | `/gallery/products/{product_id}/reorder` | 商品の項目を並べ替えます。 | `product_id`、`order` |
| GET | `/gallery/products/{product_id}/settings` | 商品ごとのギャラリー設定を取得します。 | `product_id` |
| POST | `/gallery/products/{product_id}/settings` | 商品ごとの設定を更新します。`layout` を指定できます。 | `product_id` |
| GET | `/gallery/settings` | 上記のストア全体の設定を取得します。 | – |
| POST | `/gallery/settings` | 上記のストア全体の設定を更新します。 | – |

## WooCommerce との連携 {#woocommerce-integration}

ストアフロントのハンドラーは `wp-admin` の中では動かず、管理画面のハンドラーは管理画面でのみ動きます。

| フック | 優先度 | モジュールの動作 |
| --- | --- | --- |
| `wp_enqueue_scripts` | 10 | ギャラリーのアセットを読み込みます。 |
| `woocommerce_single_product_image_thumbnail_html` | 10 | WooCommerce 標準のサムネイルのマークアップをフィルターします。 |
| `woocommerce_before_single_product_summary` | 5 | 標準のギャラリーを、このモジュールのものに置き換えます。 |
| `add_meta_boxes` | 10 | 商品の編集画面に、ギャラリーのメタボックスを追加します。 |
| `save_post_product` | 10 | メタボックスの内容を保存します。 |
| `admin_enqueue_scripts` | 10 | メタボックスのアセットを読み込みます。 |

ショートコードもブロックも登録されません。

## データベーススキーマ {#database-schema}

| テーブル | 保存する内容 |
| --- | --- |
| `{prefix}aiowc_gallery_media` | ギャラリーの項目：商品、種類（`image`、`video`、`360`）、メディアの URL、サムネイル URL、並び順、代替テキスト、JSON 形式のオプション。 |
| `{prefix}aiowc_gallery_settings` | 商品ごとのレイアウトとオプション。1商品につき1行です。 |

## バックグラウンドジョブ {#background-jobs}

| フック | 間隔 | グループ | 処理内容 |
| --- | --- | --- | --- |
| `aiowc_gallery_thumbnail_cleanup` | 24時間 | `aiowc-gallery` | どのギャラリー項目からも参照されていない、生成済みのサムネイルを削除します。 |

## 利用権による制限 {#entitlement-limits}

`gallery` はオンかオフかの利用権で、メディア項目や商品の数にライセンス側の上限はありません。`thumbnailsPerRow` は表示の設定であり、商品に登録できるメディアの数を制限するものではありません。

## ヘルスチェック {#health-check}

テーブルが見つからない場合、または WooCommerce が有効でない場合は警告を報告し、それ以外の場合は正常に動作していると報告します。

---
id: wishlist
title: "ほしい物リスト：保存と値下がりのお知らせ"
sidebar_label: "ほしい物リスト"
description: "ゲストも含めて、買い物客が WooCommerce の商品を複数のリストに保存し、リンクで共有し、保存した商品が値下がりしたときにメールを受け取れます。"
keywords:
  - woocommerce wishlist
  - saved products
  - price drop alert
  - share wishlist
format: md
---
## 概要 {#overview}

ほしい物リストモジュールを使うと、買い物客が商品を後で見るために保存し、複数のリストを持ち、リンクで共有し、保存した商品が値下がりしたときにメールを受け取れます。ゲストもリストを持てます。ゲストのリストは WooCommerce のセッションに保存され、ログインするとアカウントに統合されます。

購入までにじっくり商品を見て回るお客様が多く、価格が動いたときに保存した商品をメールで知らせる価値があるストアに向いています。

これは無料のモジュールです。既定の利用権に含まれているので、ライセンスがなくても使えます。

似た商品のどれにするか迷っているお客様には、同じく無料の [商品比較](/modules/reference/compare) モジュールが、商品を並べて見せます。

## 利用条件 {#availability}

| 項目 | 値 |
| --- | --- |
| モジュールキー | `wishlist` |
| 区分 | 無料 |
| 利用権キー | `wishlist` |
| 管理画面のタブ | `wishlist`（**ロイヤルティとお客様** の下） |
| 有効化のオプション | `aiowc_module_enabled_wishlist`（オンにするまではオフ） |
| REST 名前空間 | `aiowc/v1` |

モジュールを有効にすると、後述の2つのテーブルが作成され、既定値が保存され、2つのジョブが Action Scheduler の `aiowc-wishlist` グループにスケジュールされます。無効にすると、ジョブは解除されます。ストア側のハンドラーは、`wp-admin` の中では作られません。

## 設定 {#settings}

オプション行 `aiowc_wl_settings` にまとめて保存されます。以前のキーごとのオプション `aiowc_wl_<key>` は、最初の読み取り時に移行されます。REST では、各キーがキャメルケースの名前で公開され、書き込み時に元のキーに戻されます。

| API の名前 | 保存されるキー | 既定値 | 意味 |
| --- | --- | --- | --- |
| `enableForGuests` | `enable_for_guests` | `true` | ログインしていない買い物客にも、ほしい物リストを認めます。 |
| `defaultPrivacy` | `default_privacy` | `private` | `private`、`shared`（リンクで共有）、`public`。 |
| `buttonPosition` | `button_position` | `after_add_to_cart` | 商品ページで保存ボタンを表示する位置。 |
| `showCount` | `show_count` | `true` | マイアカウントのメニューに、保存した商品の数を表示します。 |
| `priceDropThreshold` | `price_drop_threshold` | `10` | 値下がりとみなす割合（%）。 |
| `priceDropEmail` | `price_drop_email` | `true` | 値下がりのメールを送信します。オフの場合、ジョブは何も確認せずに終了します。 |
| `maxWishlistsPerUser` | `max_wishlists_per_user` | `5` | 買い物客ごとのリストの上限。 |
| `cleanupDays` | `cleanup_days` | `90` | クリーンアップのジョブが、放置されたゲストのリストを削除するまでの日数。 |

## ログイン中のユーザーとゲスト {#identity-signed-in-and-guest}

リストの行には、`user_id` か `session_id` のどちらか一方だけが入り、両方が入ることはありません。ゲストのセッション ID は WooCommerce のお客様 ID なので、アカウントがなくても、ページを移動してもリストが残ります。`wp_login` のとき、モジュールはそのセッションのゲストのリストを、ログインしたユーザーのリストに統合します。

ほとんどのルートを守っているのが `wishlist_session_permission` です。1分に120リクエストまでに制限し、REST の nonce を必須にします。`enableForGuests` がオフの場合、ゲストは `aiowc_wishlist_login_required` で拒否されます。

## 公開範囲と共有 {#privacy-and-sharing}

リストの公開範囲は、3つの値のいずれかです。`GET /wishlists/{id}/share` は、リストのスラッグから作った共有用の URL を返します。公開の読み取りは `GET /wishlists/shared/{slug}` だけで、認証は不要ですが、レート制限があります。

## 値下がり {#price-drops}

`PriceDropService::checkAndNotify()` は、保存された商品の `price_at_add` を現在の価格と比べ、`priceDropThreshold` パーセント以上下がったものを集めて、買い物客ごとに1通のメールにまとめて送ります。送信に成功すると `price_at_add` を書き換えるので、同じ値下がりがもう一度知らされることはありません。

`priceDropEmail` がオフの場合、ジョブ全体がすぐに終了します。

## 管理画面 {#admin-screen}

**ほしい物リストとお気に入り** タブは、1つの画面です。

- 4つの集計：リスト、保存された商品、ログイン中の買い物客、ゲストのリスト。
- **よく保存されている商品**：最も多くのリストに入っている商品の表。
- **ストアでの動作**：上記の設定のフォーム。ゲストのリスト、保存数の表示、値下がりのメール、既定の公開範囲、ボタンの位置、しきい値、リストの上限、クリーンアップまでの日数。

`GET /wishlists/overview`、`GET /wishlists/settings`、`PUT /wishlists/settings` を呼び出します。

## REST API エンドポイント {#rest-api-endpoints}

すべてのルートは `aiowc/v1` にあり、`{ success, data, message }` 形式で応答します。 特に記載がない場合、権限は上記のセッションの確認です。

| メソッド | パス | 用途 | 権限 | 必須の引数 |
| --- | --- | --- | --- | --- |
| GET | `/wishlists` | 呼び出した本人のリスト。 | セッションの確認 | – |
| POST | `/wishlists` | リストを作成します。`privacy` を指定できます。 | セッションの確認 | `title` |
| GET | `/wishlists/{id}` | 1つのリストを、商品ごと読み取ります。 | セッションの確認 | `id` |
| PUT / PATCH / POST | `/wishlists/{id}` | リストの名前や公開範囲を変更します。 | セッションの確認 | `id` |
| DELETE | `/wishlists/{id}` | リストを削除します。 | セッションの確認 | `id` |
| POST | `/wishlists/quick-remove` | 呼び出した本人のリストから商品を外します。 | セッションの確認 | `product_id` |
| POST | `/wishlists/{id}/items` | 商品を追加します。`variation_id` と `quantity` を指定できます。 | セッションの確認 | `id`、`product_id` |
| DELETE | `/wishlists/items/{item_id}` | 商品を削除します。 | セッションの確認 | `item_id` |
| POST | `/wishlists/{id}/move-to-cart` | リストのすべての商品をカートに移します。 | セッションの確認 | `id` |
| GET | `/wishlists/{id}/share` | リストの共有用の URL。 | セッションの確認 | `id` |
| POST | `/wishlists/quick-add` | 呼び出した本人の既定のリストに商品を追加します。リストがなければ作成します。 | セッションの確認 | `product_id` |
| GET | `/wishlists/shared/{slug}` | 共有されたリストをスラッグで読み取ります。認証は不要です。 | 公開、1分に120回 | `slug` |
| GET | `/wishlists/overview` | 管理画面用の合計と、よく保存されている商品。 | `manage_woocommerce` | – |
| GET | `/wishlists/settings` | 上記の設定を、キャメルケースで読み取ります。 | `manage_woocommerce` | – |
| PUT / PATCH / POST | `/wishlists/settings` | 上記の設定を更新します。 | `manage_woocommerce` | – |

## WooCommerce との連携 {#woocommerce-integration}

| フック | モジュールの動作 |
| --- | --- |
| `woocommerce_before_add_to_cart_button` / `woocommerce_after_add_to_cart_button` / `woocommerce_after_single_product_summary` | `buttonPosition` で指定した位置に保存ボタンを表示します。 |
| `woocommerce_after_shop_loop_item`（15） | 商品一覧に保存ボタンを表示します。 |
| `woocommerce_cart_item_remove_link` | カートの各行に、ほしい物リストへ移すリンクを加えます。 |
| `wp_loaded` | その移動を処理します。 |
| `wp_login` | ゲストのセッションのリストをアカウントに統合します。 |
| `woocommerce_account_menu_items` | マイアカウントに **ほしい物リスト** を加えます。 |
| `woocommerce_account_wishlists_endpoint` | ほしい物リストのページを表示します。 |
| `init` | `wishlists` アカウントのエンドポイントを登録します。 |
| `the_title` | そのエンドポイントのページタイトルを設定します。 |
| `wp_enqueue_scripts` | ストア側のアセットを読み込みます。 |

## データベーススキーマ {#database-schema}

| テーブル | 保存する内容 |
| --- | --- |
| `{prefix}aiowc_wishlists` | リストごとに1行：ユーザー ID **または** セッション ID、タイトル、スラッグ、既定の印、公開範囲。 |
| `{prefix}aiowc_wishlist_items` | 保存した商品：商品、バリエーション、数量、追加日、メモ、優先度、保存時の価格。リスト、商品、バリエーションの組み合わせで一意です。 |

## バックグラウンドジョブ {#background-jobs}

| フック | 間隔 | グループ | 処理内容 |
| --- | --- | --- | --- |
| `aiowc_wishlist_price_drop_check` | 12時間 | `aiowc-wishlist` | 値下がりのしきい値を超えた商品を探し、リストの持ち主にメールを送ります。 |
| `aiowc_wishlist_cleanup` | 毎日 | `aiowc-wishlist` | `cleanupDays` より長く放置されたリストを削除します。 |

## 利用権による制限 {#entitlement-limits}

`wishlist` は無料プランに含まれるため、利用権による制限はありません。ストア自身の制限は、`maxWishlistsPerUser`、`cleanupDays` の期間、セッションの確認があるルートの1分120リクエストのレート制限です。

## ヘルスチェック {#health-check}

テーブルが見つからない場合、または WooCommerce が有効でない場合は警告を報告し、それ以外の場合は正常に動作していると報告します。

## 既知の制限 {#known-gaps}

- 個々のほしい物リストを見たり編集したりする管理画面はありません。概要に表示されるのは、合計と、よく保存されている商品だけです。

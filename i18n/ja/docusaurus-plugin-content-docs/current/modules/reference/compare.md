---
id: compare
title: "商品比較：横に並べて比べるリスト"
sidebar_label: "商品比較"
description: "買い物客が WooCommerce 商品をリストに集め、価格、評価、在庫、属性、寸法を横に並べて比較できます。無料コアに含まれ、ライセンスは不要です。"
keywords:
  - woocommerce compare products
  - comparison table
  - free woocommerce module
  - product comparison
format: md
---
## 概要 {#overview}

比較モジュールを使うと、買い物客は複数の商品を比較リストに集め、価格、説明、評価、SKU、在庫、重量、寸法、共通の属性を横に並べて見比べられます。リストの内容はフローティングツールバーに表示され、比較表はショートコードで任意のページに設置できます。

商品ページの体験を高める無料プランのモジュールで、ライセンスも外部サービスも不要です。

## 利用条件 {#availability}

| 項目 | 値 |
| --- | --- |
| モジュールキー | `compare` |
| 区分 | **無料コア** |
| 利用権キー | `compare` |
| 管理画面のタブ | `compare`（**商品ページ** の下） |
| 有効化のオプション | `aiowc_module_enabled_compare`（オンにするまではオフ） |
| REST 名前空間 | `aiowc/v1` |

無料プランでは `compare` の利用権が最初から付与されているので、ライセンスキーがなくてもモジュールを有効にできます。ただし、オンにするまではオフのままです。有効にすると、後述のテーブルが作成され、クリーンアップジョブがスケジュールされます。

## 設定 {#settings}

1つにまとめたオプション行 `aiowc_cmp_settings` に保存されます。以前のキーごとのオプション `aiowc_cmp_<key>` は、最初の読み込み時に移行されます。

| API 名 | 保存キー | 既定値 | 意味 |
| --- | --- | --- | --- |
| `maxProducts` | `max_products` | `4` | リストに入れられる商品の数。それを超える追加は拒否されます。 |
| `compareFields` | `compare_fields` | `price`、`description`、`rating`、`sku`、`stock`、`weight`、`dimensions` | 比較表に表示する項目。 |
| `showButtonPosition` | `show_button_position` | `after_add_to_cart` | 商品ページでのボタンの位置（後述）。 |
| `enableForGuests` | `enable_for_guests` | `true` | アカウントのない訪問者がリストを作成できるかどうか。 |
| `comparePageId` | `compare_page_id` | `0` | ツールバーとボタンのリンク先となる、比較表全体を表示するページ。 |

`showButtonPosition` には `before_add_to_cart`、`after_add_to_cart`、`after_summary` を指定できます。それ以外の値では、個別の商品ページにボタンは表示されません。ショップの商品一覧のボタンは、この設定に関係なく追加されます。

`enableForGuests` が参照されるのは、リクエストにログイン中のユーザーも WooCommerce のセッション ID もない場合だけです。WooCommerce のセッションがある通常のゲストはこの確認を通過するので、設定をオフにしても、実際にはほとんどのゲストを制限できません。

## 管理画面 {#admin-screen}

**比較** タブには、3つの項目からなる小さな設定フォームがあります。ゲストの比較を許可する、商品の最大数、ショップページにボタンを表示する、の3つです。

フォームは `guest_compare`、`max_items`、`show_on_shop` を送信します。一方、設定のルートが受け付けるのは `maxProducts`、`compareFields`、`showButtonPosition`、`enableForGuests`、`comparePageId` だけで、それ以外は無視されます。そのため現時点では、この画面から保存しても、保存済みの設定は変わりません。設定のルート自体は正しく動作します。画面側の項目名が、ルートの項目名と一致していないのです。

## リストと所有者の識別 {#lists-and-identity}

リストは、ログイン中のユーザーの ID か、ゲストの WooCommerce セッション ID のどちらかに属します。読み取りや書き込みのたびに、`getOrCreate` が現在の訪問者のリストを特定します。ゲストのリストをアカウントに移す統合処理は、サービスとリポジトリに用意されていますが、呼び出す箇所がありません。そのため、ログインしてもゲストのリストは引き継がれません。

## REST API エンドポイント {#rest-api-endpoints}

すべてのルートは `aiowc/v1` にあります。

| メソッド | パス | 用途 | 必須の引数 | 権限 |
| --- | --- | --- | --- | --- |
| GET | `/compare` | 現在の訪問者のリスト。 | – | 公開の読み取り、レート制限あり |
| GET | `/compare/data` | 現在のリストの比較表のデータ。 | – | 公開の読み取り、レート制限あり |
| POST | `/compare/add` | リストに商品を追加します。 | `product_id` | 公開の書き込み（nonce、レート制限あり） |
| POST | `/compare/remove` | リストから商品を外します。 | `product_id` | 公開の書き込み（nonce、レート制限あり） |
| DELETE | `/compare/clear` | リストを空にします。 | – | 公開の書き込み（nonce、レート制限あり） |
| GET | `/compare/overview` | 管理画面の概要に表示する件数。 | – | 管理（`manage_woocommerce`） |
| GET | `/compare/settings` | 上記の設定を取得します。 | – | 管理 |
| PUT / PATCH / POST | `/compare/settings` | 上記の設定を更新します。 | – | 管理 |

公開の読み取りは、呼び出し元ごとに1分あたり120リクエストに制限されます。公開の書き込みは1分あたり30リクエストに制限され、REST nonce が必要です。

## WooCommerce との連携 {#woocommerce-integration}

ストアフロント用のハンドラーは、`wp-admin` の中では動きません。

| フック | 優先度 | モジュールの動作 |
| --- | --- | --- |
| `woocommerce_before_add_to_cart_button` | 10 | `showButtonPosition` が `before_add_to_cart` の場合の比較ボタン。 |
| `woocommerce_after_add_to_cart_button` | 10 | `showButtonPosition` が `after_add_to_cart` の場合の比較ボタン。 |
| `woocommerce_after_single_product_summary` | 6 | `showButtonPosition` が `after_summary` の場合の比較ボタン。 |
| `woocommerce_after_shop_loop_item` | 16 | ショップの商品一覧の比較ボタン。 |
| `wp_enqueue_scripts` | 10 | 比較用のアセットを読み込みます。 |
| `wp_footer` | 10 | 商品、ショップ、カテゴリー、タグ、比較の各ページにのみ、フローティングツールバーを表示します。 |
| `template_redirect` | 10 | クエリ文字列に `aiowc-compare` がある場合、比較表をページの本文に組み込みます。 |
| `the_content` | 10 | メインクエリでのみ、比較表を挿入します。 |

### ショートコード {#shortcode}

| ショートコード | 表示内容 |
| --- | --- |
| `[aiowc_compare]` | 比較表の全体。 |

## データベーススキーマ {#database-schema}

| テーブル | 保存する内容 |
| --- | --- |
| `{prefix}aiowc_compare_lists` | ユーザーまたはゲストのセッションごとに1つのリストと、それに含まれる商品 ID。 |

## バックグラウンドジョブ {#background-jobs}

| フック | 間隔 | グループ | 処理内容 |
| --- | --- | --- | --- |
| `aiowc_compare_cleanup` | 24時間 | `aiowc-compare` | 30日より古いゲストのリストを削除します。30日という期間はジョブ内で固定されており、設定ではありません。 |

## 利用権による制限 {#entitlement-limits}

`compare` は無料プランで付与されるので、実際にはライセンスによる制限も割り当てもありません。買い物客に関わる制限は、ストアの設定である `maxProducts`（既定値4）だけです。

## ヘルスチェック {#health-check}

テーブルが見つからない場合、または WooCommerce が有効でない場合は警告を報告し、それ以外の場合は正常に動作していると報告します。

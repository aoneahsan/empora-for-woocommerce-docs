---
id: recently-viewed
title: "最近見た商品"
description: "訪問者が見た WooCommerce の商品を記録し、もう一度表示します。記録はログイン中のアカウントに、ゲストの場合は Cookie のセッションに結び付けて保存されます。"
keywords:
  - woocommerce recently viewed
  - browsing history
  - product recall
  - storefront widget
format: md
---
## 目的 {#goal}

訪問者が見た商品を記録し、もう一度表示します。閲覧の記録は、ログイン中のユーザー、またはゲストの場合は Cookie に保存されたセッション ID に結び付けて、サーバー側に保存されます。そのため、アカウントのある方はデバイスが変わっても、ゲストはページを移っても、一覧が引き継がれます。

## 区分と利用権 {#tier-and-entitlement}

| 項目 | 値 |
| --- | --- |
| 区分 | プレミアム |
| 利用権キー | `recently-viewed` |
| 管理画面のタブ | `recently-viewed` |
| モジュールキー | `recently-viewed` |
| 設定の接頭辞 | `aiowc_rv_` |

フックが登録されるのは、`aiowc_module_enabled_recently-viewed` が true で、ライセンスで `recently-viewed` の利用権が認められている場合だけです。

## コードの動作 {#what-the-code-does}

- 商品ページが表示されると、`template_redirect` で閲覧が記録されます。REST の呼び出しで記録することもできます。
- ログイン中のユーザーは、ユーザー ID で記録されます。ゲストは、`aiowc_rv_sid` Cookie に保存された匿名のセッション ID で、`anonymous_tracking` がオンの場合にのみ記録されます。
- 一覧は、商品ページのテンプレートの後に表示されます。`show_on_account` がオンの場合はマイアカウントのダッシュボードにも表示され、`empora/recently-viewed` ブロックまたはショートコードを使えばどこにでも表示できます。
- 訪問者は、自分の一覧を消去できます。
- ショップは、一定期間に最もよく見られた商品を確認できます。
- 毎日のジョブが、90日より古い閲覧の行を削除します。保存期間は `Jobs/CleanupJob.php` の定数で、設定ではありません。

## 設定 {#settings}

ほかの多くのモジュールとは異なり、4つの値はすべて **1つの配列のオプション** `aiowc_rv_settings` にまとめて保存されます。`RecentlyViewedModule::getAllSettings()` を通じて読み取られ、`DEFAULTS` に上書きする形で統合されます。更新時に受け付けるのは `DEFAULTS` にあるキーだけで、それぞれ既定値の型に変換されます。

| 設定 | 既定値 | 意味 | 使われるかどうか |
| --- | --- | --- | --- |
| `enable_tracking` | `true` | 閲覧の記録と表示の全体スイッチ | はい：記録と表示の両方のサービス |
| `max_products` | `10` | 一覧に表示する商品の数 | はい：表示のサービス。下限は1です |
| `anonymous_tracking` | `true` | ゲストを Cookie で記録するかどうか | はい：表示のサービスは、オンの場合にのみ Cookie の一覧を代わりに使います |
| `show_on_account` | `true` | マイアカウントのダッシュボードに一覧を表示します | はい：`woocommerce_account_dashboard` にフックします |

一覧は、商品ページのテンプレートの後、マイアカウントのダッシュボード、そしてブロックまたはショートコードを置いた場所に表示されます。

## 管理画面 {#admin-screen}

管理画面のタブは `recently-viewed` です。選んだ日数の間に最もよく見られた商品と、上記の設定が表示されます。

## データベーススキーマ {#database-schema}

`Schema/RecentlyViewedSchema.php` がスキーマバージョン `1.0.0` で作成します。

| テーブル | 保存する内容 |
| --- | --- |
| `{prefix}aiowc_product_views` | 商品の閲覧1回につき1行。ユーザー ID または匿名のセッション ID で識別されます |

## REST エンドポイント {#rest-endpoints}

名前空間は `aiowc/v1` です。応答はすべて共通の形式です。

| メソッド | パス | 用途 | 必須の引数 | 権限 |
| --- | --- | --- | --- | --- |
| POST | `/viewed/track` | 商品の閲覧を記録します | `product_id` | 公開の書き込み用の確認 |
| GET | `/viewed/recent` | 呼び出し元が最近見た商品。最大 `limit` 件です | — | 公開の読み取り、レート制限あり |
| POST | `/viewed/clear` | 呼び出し元の一覧を消去します | — | 公開の書き込み用の確認 |
| GET | `/viewed/admin/top` | `days` の期間に最もよく見られた商品。最大 `limit` 件です | — | 管理 |
| GET | `/viewed/settings` | 設定を取得します | — | 管理 |
| POST | `/viewed/settings` | 設定を更新します | — | 管理 |

## WooCommerce・WordPress との連携 {#woocommerce-and-wordpress-integration}

| フック | 優先度 | 効果 |
| --- | --- | --- |
| `template_redirect` | 既定 | 商品ページの読み込み時に、閲覧を記録します |
| `woocommerce_after_single_product` | 20 | 最近見た商品の一覧を表示します |

### ショートコード {#shortcode}

| ショートコード | 用途 |
| --- | --- |
| `[aiowc_recently_viewed]` | 最近見た商品の一覧を表示します |

### ブロック {#block}

`empora/recently-viewed`（**最近見た商品**、WooCommerce のブロックカテゴリー内）は、ショートコードと同じレンダラーを使ってサーバー側で表示されます。そのため、エディターのプレビューとストアフロントには同じ一覧が表示されます。属性は `count` の1つだけで、既定値は4、1～12の範囲に収められます。ショートコードも引き続き使えます。

注文、カート、メールのアクションには一切フックしません。

## バックグラウンドジョブ {#background-jobs}

| フック | スケジュール | 用途 |
| --- | --- | --- |
| `aiowc_views_cleanup` | 毎日、WordPress の cron スケジューラー | 90日より古い閲覧の行を削除します |

## プライバシーについて {#privacy-note}

ゲストの記録では、Cookie（`aiowc_rv_sid`）を書き込み、商品の閲覧ごとに1行を保存します。`anonymous_tracking` をオフにすると、ゲスト用のこの処理は止まります。

## 利用権による制限 {#entitlement-limits}

`recently-viewed` の利用権は、モジュール全体の利用の可否を決めます。`max_products` は表示の設定で、ライセンスの制限ではありません。保存される閲覧の行の数には、90日のクリーンアップ以外の上限はありません。

## 関連ドキュメント {#related-documentation}

- [モジュールのアーキテクチャ](/reference/architecture)

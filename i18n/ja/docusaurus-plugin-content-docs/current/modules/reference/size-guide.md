---
id: size-guide
title: "サイズガイドと採寸"
description: "WooCommerce の商品ページにサイズ表を表示し、買い物客が入力した採寸値からサイズを提案します。サイズ違いによる返品を減らせます。"
keywords:
  - woocommerce size guide
  - size chart
  - fit recommendation
  - reduce returns
format: md
---
## 目的 {#goal}

商品ページにサイズ表を表示し、買い物客が入力した採寸値からサイズを提案して、サイズが原因の返品を減らします。ガイドは商品カテゴリーごとに割り当てられ、メートル法またはヤード・ポンド法で保存され、読み取り時に換算されます。

## 区分と利用権 {#tier-and-entitlement}

| 項目 | 値 |
| --- | --- |
| 区分 | プレミアム |
| 利用権キー | `size-guide` |
| 管理画面のタブ | `size-guide` |
| モジュールキー | `size-guide` |
| 設定の接頭辞 | `aiowc_sg_` |

フックが登録されるのは、`aiowc_module_enabled_size-guide` が true で、ライセンスで `size-guide` の利用権が認められている場合だけです。

## コードの動作 {#what-the-code-does}

- サイズガイド。それぞれに名前、スラッグ、カテゴリー、単位系、有効フラグがあります。
- ガイドに属するサイズ表。買い物客が見る寸法の行です。
- サイズの提案。買い物客が体の採寸値を送信すると、`Service/RecommendationService.php` がガイドの単位系にそろえ、サイズ表の各行を採点し、最も近いものを返します。
- 読み取り時と提案時の両方で行われる、`metric` と `imperial` の換算。一方の単位系で作成したガイドを、もう一方で表示できます。
- 提案は、ユーザー ID またはセッション ID に結び付けて記録されます。分析のエンドポイントは、この記録を集計します。
- ガイドは商品概要に表示されるほか、ショートコードを使ってどこにでも表示できます。

## 管理画面 {#admin-screen}

**サイズガイド** タブには、**ガイド** と **設定** の2つのタブがあります。**ガイド** には、ストアのサイズガイドが一覧表示されます。**サイズガイドを追加** で新しく作成し、名前、**適用先** のカテゴリー（0にするとすべての商品に適用されます）、**有効** かどうかを設定します。無効なガイドは保存されたままですが、買い物客には表示されません。**編集** ではこれらの内容を変更できます。**サイズ表を見る** では、ガイドの寸法の行をどちらの単位系でも表示でき、そこにある **行を編集** で、サイズと寸法の項目の追加、名前の変更、並べ替え、削除を行えます。**削除** はガイドを取り除きます。表計算ソフトのセルの範囲を、行に貼り付けることもできます。**設定** には、**既定の単位** を含む、以下のオプションがあります。

## 設定 {#settings}

1つの配列のオプション `aiowc_sg_settings` にまとめて保存され、モジュールを有効にしたときに、オプションが空の場合にのみ書き込まれます。4つすべてが実際に使われます。

| 設定 | 既定値 | 意味 |
| --- | --- | --- |
| `enable_size_guide` | `true` | 商品ページのガイドの全体スイッチ |
| `show_popup` | `true` | 商品ページで、ガイドをポップアップで開くかどうか。商品ページに表示するには、これと `enable_size_guide` の両方がオンである必要があります |
| `enable_recommendations` | `true` | 採寸値に基づく提案を用意するかどうか |
| `unit_system` | `metric` | 表示に使う既定の単位系 |

## データベーススキーマ {#database-schema}

`Schema/SizeGuideSchema.php` がスキーマバージョン `1.0.0` で作成します。

| テーブル | 保存する内容 |
| --- | --- |
| `{prefix}aiowc_size_guides` | ガイド：名前、スラッグ、カテゴリー、単位系、有効フラグ |
| `{prefix}aiowc_size_charts` | ガイドに属するサイズ表の行 |
| `{prefix}aiowc_size_recommendations` | 行われた提案。ユーザーまたはセッションで識別されます |

## REST エンドポイント {#rest-endpoints}

名前空間は `aiowc/v1` です。応答はすべて共通の形式です。

| メソッド | パス | 用途 | 必須の引数 | 権限 |
| --- | --- | --- | --- | --- |
| GET | `/size-guides` | ガイドの一覧を取得します。`category_id` で絞り込めます | — | 公開の読み取り、レート制限あり |
| GET | `/size-guides/{id}` | 1つのガイドとそのサイズ表を取得します。`unit_system` への換算も指定できます | `id` | 公開の読み取り、レート制限あり |
| POST | `/size-guides` | ガイドを作成します。`slug`、`category_id`、`unit_system`、`is_active` も指定できます | `name` | 管理 |
| PUT / PATCH / POST | `/size-guides/{id}` | ガイドを更新します | `id` | 管理 |
| DELETE | `/size-guides/{id}` | ガイドを削除します | `id` | 管理 |
| POST | `/size-guides/{id}/recommend` | 送信された採寸値からサイズを提案します | `id`、`product_id` | 公開の書き込み用の確認 |
| GET | `/size-guides/analytics` | 提案の集計値 | — | 管理 |
| GET / PATCH / PUT / POST | `/size-guides/settings` | モジュールの設定を読み書きします。 | — | 管理 |

## WooCommerce との連携 {#woocommerce-integration}

| フック | 優先度 | 効果 |
| --- | --- | --- |
| `woocommerce_single_product_summary` | 25 | 商品のカテゴリーに対応するサイズガイドを表示します |

### ショートコード {#shortcode}

| ショートコード | 用途 |
| --- | --- |
| `[aiowc_size_guide]` | サイズガイドを表示します |

ブロックは登録されず、注文、カート、メールのアクションにもフックしません。

## バックグラウンドジョブ {#background-jobs}

| フック | スケジュール | 用途 |
| --- | --- | --- |
| `aiowc_size_guide_cleanup` | 毎日、WordPress の cron スケジューラー | 90日より古い提案の行を削除します |

ジョブ自体のコメントには、本来は毎月の実行を想定していたと書かれています。WordPress には標準の `monthly` スケジュールがないため、毎日実行し、代わりに経過日数で削除します。90日という期間は定数で、設定ではありません。

## 利用権による制限 {#entitlement-limits}

`size-guide` の利用権は、モジュール全体の利用の可否を決めます。ガイド、サイズ表、提案の数には、90日のクリーンアップ以外の上限はありません。

## 関連ドキュメント {#related-documentation}

- [モジュールのアーキテクチャ](/reference/architecture)

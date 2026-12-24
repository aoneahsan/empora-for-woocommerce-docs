---
id: recommendations
title: "商品のおすすめ"
description: "ストアでの買い物客の実際の行動から商品をおすすめします。手作業で選んだ一覧ではなく、記録した行動と、定期的に計算し直すスコアに基づきます。"
keywords:
  - woocommerce recommendations
  - related products
  - behavioural scoring
  - cross-sell
format: md
---
## 目的 {#goal}

手作業で選んだアップセルの一覧ではなく、ストアでの買い物客の実際の行動をもとに、欲しいと思われる商品をおすすめします。行動を記録し、スコアを定期的に計算し直し、3つの方法を1つの順位にまとめます。

## 区分と利用権 {#tier-and-entitlement}

| 項目 | 値 |
| --- | --- |
| 区分 | プレミアム |
| 利用権キー | `recommendations` |
| 管理画面のタブ | `recommendations` |
| モジュールキー | `recommendations` |
| 設定の接頭辞 | `aiowc_rec_` |

`registerHooks()` は二重に確認します。ライセンスでモジュールが許可されていない場合と、`enable_recommendations` がオフの場合に、途中で処理を終えます。そのどちらよりも前に、レジストリ自身による、有効かどうかと利用権の確認が行われます。

## 順位の決まり方 {#how-the-ranking-works}

3つのサービスがスコアを算出し、`Service/RecommendationEngine.php` がそれを重みに応じて合成し、最低スコアで絞り込みます。

| 方法 | サービス | 根拠 |
| --- | --- | --- |
| 協調フィルタリング | `CollaborativeFilteringService` | この商品に反応した買い物客が、ほかに反応した商品 |
| 内容ベース | `ContentBasedService` | 商品の属性とタクソノミーの重なり |
| 人気上昇中 | `TrendingAnalysisService` | 過去24時間の行動の量 |

それぞれの方法には、求める件数の3倍の候補が要求されます。結果は重みに応じて合成され、`min_score_threshold` を下回るものは除かれ、合成後の結果は `cache_duration` 秒間キャッシュされます。

## 設定 {#settings}

`ModuleSettings` を通じて、`aiowc_rec_` の接頭辞で読み取られます。既定値は `RecommendationsModule::DEFAULTS` です。`/recommendations/settings` を通じて読み書きします（管理者のみ）。

| 設定 | 既定値 | 意味 | 使われるかどうか |
| --- | --- | --- | --- |
| `enable_recommendations` | `true` | 全体のスイッチ。オフにすると、フックは一切登録されません | はい |
| `collaborative_weight` | `40` | 協調フィルタリングのスコアの重み | はい |
| `content_based_weight` | `30` | 内容ベースのスコアの重み | はい |
| `trending_weight` | `30` | 人気上昇中のスコアの重み | はい |
| `min_score_threshold` | `0.3` | 合成後のスコアがこれを下回る候補を除きます | はい |
| `cache_duration` | `3600` | 合成後の結果をキャッシュする秒数 | はい |
| `interaction_days` | `90` | 行動の行を削除するまでの日数 | はい：クリーンアップジョブに渡されます |
| `show_on_product_page` | `true` | 商品ページのおすすめ欄を表示するかどうか | はい：フックを追加するかどうかを決めます |
| `show_on_cart` | `true` | カートのクロスセルを表示するかどうか | はい：フックを追加するかどうかを決めます |
| `max_recommendations` | `8` | ショートコードの一覧の件数 | はい：ショートコードに `limit` の指定がない場合に使われます。商品ページのおすすめ欄は、引き続き `8` を使います |

## 管理画面 {#admin-screen}

管理画面のタブは `recommendations` です。人気上昇中の商品と、商品ごとのおすすめのエンドポイントを読み取り、手動で更新する操作を用意しています。

## データベーススキーマ {#database-schema}

`Schema/RecommendationsSchema.php` がスキーマバージョン `1.0.0` で作成します。

| テーブル | 保存する内容 |
| --- | --- |
| `{prefix}aiowc_recommendation_views` | 各方法のもとになる商品の閲覧 |
| `{prefix}aiowc_recommendation_interactions` | 購入を含む、その他の種類の行動 |
| `{prefix}aiowc_recommendation_scores` | 再計算ジョブが書き込むスコア |
| `{prefix}aiowc_recommendation_cache` | アルゴリズム別にキャッシュされた、合成後の結果 |

## REST エンドポイント {#rest-endpoints}

名前空間は `aiowc/v1` です。応答はすべて共通の形式です。

| メソッド | パス | 用途 | 必須の引数 | 権限 |
| --- | --- | --- | --- | --- |
| GET | `/recommendations/{product_id}` | 1つの商品に対するおすすめ。最大 `limit` 件です | `product_id` | 公開の読み取り、レート制限あり |
| GET | `/recommendations/personalized` | 呼び出し元へのおすすめ。最大 `limit` 件です | — | 公開の読み取り、レート制限あり |
| GET | `/recommendations/trending` | 人気上昇中の商品。最大 `limit` 件です | — | 公開の読み取り、レート制限あり |
| POST | `/recommendations/track` | 指定した `type` の行動を記録します | `product_id`、`type` | 公開の書き込み用の確認 |
| POST | `/recommendations/refresh` | スコアをすぐに計算し直します | — | 管理 |
| GET / POST / PUT / PATCH | `/recommendations/settings` | 上記の設定を読み書きします | — | 管理 |

## WooCommerce との連携 {#woocommerce-integration}

| フック | 優先度 | 効果 |
| --- | --- | --- |
| `woocommerce_after_single_product_summary` | 15 | 「よく一緒に購入されている商品」と「こちらもいかがですか」の2つのおすすめ欄を表示し、閲覧を記録します。`show_on_product_page` がオンの場合にのみ追加されます |
| `woocommerce_cart_collaterals` | 20 | カートのクロスセルを表示します。`show_on_cart` がオンの場合にのみ追加されます |
| `woocommerce_order_status_completed` | 10 | 注文の商品について、`purchase` の行動を記録します |

### ショートコード {#shortcodes}

| ショートコード | 用途 |
| --- | --- |
| `[aiowc_recommendations]` | おすすめ欄を表示します |
| `[aiowc_trending]` | 人気上昇中の商品の欄を表示します |

### ブロック {#block}

`empora/recommendations`（**商品のおすすめ**、WooCommerce のブロックカテゴリー内）は、ショートコードのレンダラーを使ってサーバー側で表示されます。属性は次のとおりです。

| 属性 | 既定値 | 意味 |
| --- | --- | --- |
| `source` | `trending` | `trending` は人気上昇中の商品の欄を、`product` は1つの商品に関連するおすすめを表示します。 |
| `productId` | `0` | `source: product` で使う商品。`0` の場合、商品ページでは表示中の商品を使います。 |
| `count` | `4` | 表示する商品の数。1～12の範囲に収められます。 |

どちらのショートコードも引き続き使えます。

## バックグラウンドジョブ {#background-jobs}

3つとも WordPress の cron スケジューラーで動きます。

| フック | スケジュール | 用途 |
| --- | --- | --- |
| `aiowc_recommendations_calculate` | 6時間ごと（ジョブが登録する独自の `aiowc_every_6_hours` 間隔） | 過去90日間の履歴からスコアを計算し直します |
| `aiowc_trending_update` | 1時間ごと | 24時間分の行動から人気上昇中の一覧を計算し直し、スコアを正規化して1時間キャッシュします |
| `aiowc_recommendations_cleanup` | 毎日 | `interaction_days` より古い行動の行を削除します |

再計算ジョブが使う90日間の履歴の範囲はジョブ内の定数で、クリーンアップジョブが使う `interaction_days` の設定とは別のものです。

## 利用権による制限 {#entitlement-limits}

`recommendations` の利用権はモジュールの利用の可否を決め、`registerHooks()` は何かを行う前にそれを改めて確認します。記録する行動や生成するおすすめの数に、割り当てはありません。

## 関連ドキュメント {#related-documentation}

- [モジュールのアーキテクチャ](/reference/architecture)

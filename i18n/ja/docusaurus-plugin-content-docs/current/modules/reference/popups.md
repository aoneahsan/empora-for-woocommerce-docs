---
id: popups
title: "ポップアップと離脱防止"
description: "独自の内容、離脱の検知などのトリガー、表示対象のルールを設定したポップアップをストアフロントに表示し、それぞれの表示回数と成約数を数えます。"
keywords:
  - woocommerce popups
  - exit intent
  - popup targeting
  - conversion tracking
format: md
---
## 目的 {#goal}

対象を絞ったポップアップをストアフロントに表示し、効果があったかどうかを測ります。ポップアップは、内容、デザイン、トリガー、表示対象のルールを持つ記録として保存されます。ストアフロントは、現在のページに当てはまるポップアップをプラグインに問い合わせて表示します。表示と成約はログに記録され、同じポップアップの2つのバリエーションを比べることもできます。

## 区分と利用権 {#tier-and-entitlement}

| 項目 | 値 |
| --- | --- |
| 区分 | プレミアム |
| 利用権キー | `popups` |
| 管理画面のタブ | `popups` |
| モジュールキー | `popups` |
| 設定の接頭辞 | `aiowc_pop_` |

フックが登録されるのは、`aiowc_module_enabled_popups` が true で、ライセンスで `popups` の利用権が認められている場合だけです。

## コードの動作 {#what-the-code-does}

- 名前、種類、内容、デザインのデータ、トリガーの一覧、表示対象のルール、状態を持つポップアップの記録。状態の既定値は `draft` です。
- `Service/TriggerService.php` で許可されている6種類のトリガー：`exit_intent`、`time_delay`、`scroll_depth`、`click`、`page_load`、`inactivity`。各トリガーには整数値を設定できます。待ち時間や操作のない時間では秒数、スクロールの深さでは割合です。
- `Service/TargetingService.php` がサーバー側で判定する表示対象。ルールは、ページ URL の一部、商品または投稿のカテゴリー、デバイス、ユーザーの権限グループ、除外するパスの5つのグループに分かれます。除外は対象の指定より先に適用されるので、除外したパスが常に優先されます。
- カートと購入手続きでの非表示：`disable_on_cart_checkout` がオンの場合、`/cart` または `/checkout` を含む URL では、ルールを読み取る前に処理を終えます。
- 呼び出し元が渡すセッション ID に基づく、表示と成約の記録。
- A/B テスト：ポップアップに追加したバリエーションを比べます。毎日のジョブが、比率の差の z 検定（正規近似）を使い、信頼度のしきい値 0.95 で勝者を選び、負けたバリエーションを終了します。

## 設定 {#settings}

`ModuleSettings` を通じて、`aiowc_pop_` の接頭辞で読み取られます。既定値は `PopupsModule::DEFAULTS` です。

| 設定 | 既定値 | 意味 |
| --- | --- | --- |
| `enable_popups` | `true` | ストアフロントでの表示の全体スイッチ |
| `disable_on_cart_checkout` | `true` | カートと購入手続きの URL で、すべてのポップアップを非表示にします |
| `enable_mobile_popups` | `true` | モバイル端末でポップアップを表示の対象にするかどうか |
| `frequency_days` | `7` | 同じ訪問者にもう一度ポップアップを表示するまでの日数 |
| `max_popups_per_session` | `1` | 1回の訪問セッションで表示するポップアップの上限 |

## 管理画面 {#admin-screen}

管理画面のタブは `popups` です。この画面では、ポップアップの一覧と、内容、デザイン、トリガー、表示対象のルールを編集するビルダーを管理でき、ポップアップごとの分析エンドポイントを読み取ります。

## データベーススキーマ {#database-schema}

`Schema/PopupsSchema.php` がスキーマバージョン `1.0.0` で作成します。

| テーブル | 保存する内容 |
| --- | --- |
| `{prefix}aiowc_popups` | ポップアップ本体：`name`、`popup_type`、`content`、`design`、`triggers`、`rules`、`status` |
| `{prefix}aiowc_popup_displays` | 表示1回につき1行。表示回数の集計に使われます |
| `{prefix}aiowc_popup_conversions` | 成約1件につき1行。種類と、任意のデータを含みます |
| `{prefix}aiowc_popup_ab_tests` | ポップアップに属するバリエーションと、その終了日時 |

`content`、`design`、`triggers`、`rules` は JSON のテキストとして保存されます。

## REST エンドポイント {#rest-endpoints}

名前空間は `aiowc/v1` です。応答はすべて共通の形式です。

### 管理 {#management}

権限：管理。

| メソッド | パス | 用途 | 必須の引数 |
| --- | --- | --- | --- |
| GET | `/popups` | ポップアップの一覧を取得します。`status` と `popup_type` で絞り込め、ページ分割されます | — |
| POST | `/popups` | ポップアップを作成します | — |
| GET | `/popups/{id}` | 1つのポップアップを取得します | `id` |
| PUT / PATCH / POST | `/popups/{id}` | ポップアップを更新します | `id` |
| DELETE | `/popups/{id}` | ポップアップを削除します | `id` |
| POST | `/popups/{id}/ab-test` | A/B テストのバリエーションを追加します | `id`、`variant_name` |
| GET | `/popups/{id}/analytics` | 表示回数、成約数、バリエーションごとの数値 | `id` |
| GET / PATCH / PUT / POST | `/popups/settings` | モジュールの設定を読み書きします。 | — |

### ストアフロント {#storefront}

| メソッド | パス | 用途 | 必須の引数 | 権限 |
| --- | --- | --- | --- | --- |
| GET | `/popups/active` | 現在の `url`、`post_id`、`device` に一致するポップアップ | — | 公開の読み取り、レート制限あり |
| POST | `/popups/{id}/display` | 表示を記録します | `id`、`session_id` | 公開の書き込み用の確認 |
| POST | `/popups/{id}/convert` | 成約を記録します | `id`、`session_id`、`conversion_type` | 公開の書き込み用の確認 |

## WordPress・WooCommerce との連携 {#wordpress-and-woocommerce-integration}

| フック | 効果 |
| --- | --- |
| `wp_enqueue_scripts` | ポップアップのアセットを読み込みます |
| `wp_footer` | クライアントのスクリプトが読み取る初期データを出力します |

WooCommerce の注文、商品、メールのアクションには一切フックせず、ショートコードもブロックも登録しません。WooCommerce に固有の動作は、上記の、カートと購入手続きの URL での非表示だけです。

### 実行されるアクション {#emitted-action}

| アクション | 実行されるタイミング |
| --- | --- |
| `aiowc_popup_ab_winner_picked` | 毎日のジョブが勝ったバリエーションを選んだとき。ポップアップの ID と、勝ったバリエーションの ID を受け取ります |

## バックグラウンドジョブ {#background-jobs}

どちらも WordPress の cron スケジューラーで、毎日実行されます。

| フック | 用途 |
| --- | --- |
| `aiowc_popups_cleanup` | 30日より古い表示の行を削除します。保存期間は定数で、設定ではありません |
| `aiowc_popups_ab_winner` | 実行中の A/B テストを調べ、いずれかのバリエーションが信頼度 0.95 に達したら、負けた方を終了します |

## 利用権による制限 {#entitlement-limits}

`popups` の利用権は、モジュール全体の利用の可否を決めます。訪問者ごとの上限（`frequency_days` と `max_popups_per_session`）は設定であって、ライセンスの制限ではありません。作成できるポップアップの数にも上限はありません。

## 関連ドキュメント {#related-documentation}

- [モジュールのアーキテクチャ](/reference/architecture)

---
id: reviews
title: "レビュー機能の拡張"
description: "WooCommerce のレビューを置き換えずに拡張します。良い点と気になる点、項目別の評価、おすすめの表示、写真を、WordPress のコメントに追加します。"
keywords:
  - woocommerce reviews
  - verified purchase
  - review photos
  - sub-ratings
format: md
---
## 目的 {#goal}

WooCommerce 標準の商品レビューを、置き換えるのではなく拡張します。レビューは WordPress のコメントのままで、このモジュールが構造化された情報を追加します。追加されるのは、良い点と気になる点、項目別の評価、おすすめの表示、写真と動画、「参考になった」の投票、ショップからの返信です。レビューの一覧の上には、評価の概要も表示します。

## 区分と利用権 {#tier-and-entitlement}

| 項目 | 値 |
| --- | --- |
| 区分 | **無料コア** |
| 利用権キー | `reviews` |
| 管理画面のタブ | `reviews` |
| モジュールキー | `reviews` |
| 設定の接頭辞 | `aiowc_rev_` |

このグループの中で、無料プランに含まれる5つのモジュールの1つです。ほかはプレミアムです。フックが登録されるのは、無料であっても `aiowc_module_enabled_reviews` が true の場合だけです。

## コードの動作 {#what-the-code-does}

- WooCommerce のレビューフォームに項目を追加し、`comment_post` でコメントに関連付けて保存します。
- 商品のレビュー一覧の上に、評価の概要を表示します。
- `comment_text` フィルターを通じて、レビューの本文に購入確認済みのバッジを追加します。
- 各レビューの本文の後に、レビューの画像や動画と、「参考になった」の投票ボタンを表示します。
- 「参考になった」の投票をレビューごとに記録し、商品の最も参考になったレビューを返すエンドポイントを用意しています。
- ショップの返信を、専用の日時とともにレビューに関連付けて保存します。
- 画像と動画を確認します。`auto_approve_media` がオンでない限り、アップロードは承認待ちになり、ショップが一覧の表示、承認、削除を行えます。
- レビューのコメントが削除されると、対応するモジュール自身の行も削除されます（`delete_comment`）。

### レビューごとに保存される構造化項目 {#structured-fields-stored-per-review}

`pros`、`cons`、`quality_rating`、`value_rating`、`features_rating`、`recommended` です。

### 画像と動画のアップロードの処理 {#media-upload-handling}

アップロードは、WordPress の `wp_handle_upload()` で処理されます。形式の確認は、クライアントが送信した `Content-Type` ではなく、ディスク上の実際のバイト列に対して `wp_check_filetype_and_ext()` で行われます。受け付けるのは `image/jpeg`、`image/png`、`image/gif`、`image/webp`、`video/mp4` だけです。WordPress には、確認済みの形式が渡されます。

## 設定 {#settings}

`aiowc_rev_` の接頭辞が付いた個別のオプションで、`admin_init` で `aiowc_reviews` グループに登録されます。既定値は `ReviewsModule::getDefaultSettings()` から取得します。

| オプション（`aiowc_rev_` + キー） | 既定値 | 意味 |
| --- | --- | --- |
| `enable_pros_cons` | `true` | 良い点と気になる点の項目を用意します |
| `enable_sub_ratings` | `true` | 品質、価格に見合う価値、機能の評価を用意します |
| `enable_recommendations` | `true` | 「おすすめする」の表示を用意します |
| `enable_voting` | `true` | 「参考になった」の投票を用意します |
| `enable_photos` | `true` | 写真のアップロードを受け付けます |
| `enable_videos` | `false` | 動画のアップロードを受け付けます |
| `auto_approve_media` | `false` | アップロードされた画像と動画を、確認なしで公開します |
| `max_photos` | `5` | レビュー1件あたりの写真の枚数 |
| `enable_reminders` | `true` | レビューをお願いするメールを送信します |
| `reminder_days` | `7` | 注文から何日後にメールを送信するか |
| `auto_hide_reports` | `5` | レビューが自動的に非表示になる報告の件数 |
| `verified_badge_only` | `false` | 購入が確認されたお客様のレビューだけを表示します |

## 管理画面 {#admin-screen}

管理画面のタブは `reviews` です。タブは3つあり、表示中のタブは URL ハッシュの `reviewsTab` に保持されます。

- **概要**：レビューの動き。
- **レビューに添付された画像と動画**：確認待ちの一覧。承認と削除を行えます。
- **設定**：上記のオプション。

## データベーススキーマ {#database-schema}

`Schema/DatabaseSchema.php` がスキーマバージョン `1.0.0` で作成します。レビュー自体は WordPress のコメントのままで、これらのテーブルには追加の情報だけが保存されます。

| テーブル | 保存する内容 |
| --- | --- |
| `{prefix}aiowc_reviews_meta` | 良い点、気になる点、項目別の評価、おすすめの表示。コメント ID で識別されます |
| `{prefix}aiowc_reviews_votes` | 「参考になった」の投票と報告 |
| `{prefix}aiowc_reviews_media` | アップロードされた写真と動画。承認の状態を含みます |

## REST エンドポイント {#rest-endpoints}

名前空間は `aiowc/v1` です。これらは共通の形式ではなく、応答の本文をそのまま返します。

### 公開・お客様用 {#public-and-customer}

| メソッド | パス | 用途 | 必須の引数 | 権限 |
| --- | --- | --- | --- | --- |
| GET | `/products/{product_id}/reviews/summary` | 商品の評価の概要 | `product_id` | 公開の読み取り、レート制限あり |
| GET | `/products/{product_id}/reviews/helpful` | 最も参考になったレビュー。最大 `limit` 件です | `product_id` | 公開の読み取り、レート制限あり |
| GET | `/reviews/{id}` | 1つのレビューの追加情報を取得します | `id` | 公開の読み取り、レート制限あり |
| POST | `/reviews/{id}/vote` | 「参考になった」の投票または報告を送ります。`reason` は任意です | `id`、`vote_type` | 公開の書き込み用の確認 |
| POST | `/reviews/{id}/meta` | 良い点、気になる点、項目別の評価、おすすめの表示を保存します | `id` | レビューの投稿者 |
| POST | `/reviews/{id}/media` | 写真または動画をアップロードします | `id` | レビューの投稿者 |

### ショップ用 {#shop}

権限：管理者。

| メソッド | パス | 用途 | 必須の引数 |
| --- | --- | --- | --- |
| POST | `/reviews/{id}/reply` | レビューにショップの返信を投稿します | `id`、`reply` |
| GET | `/reviews/media` | 画像と動画の一覧。`status` で絞り込め、最大 `limit` 件です | — |
| POST | `/reviews/media/{id}/approve` | 画像または動画を1つ承認します | `id` |
| GET | `/reviews/summary` | ストア全体の評価の集計。 | — |
| DELETE | `/reviews/media/{id}` | 画像または動画を1つ削除します | `id` |
| GET | `/reviews/settings` | 設定を取得します | — |
| POST | `/reviews/settings` | 設定を更新します | — |

## WooCommerce・WordPress との連携 {#woocommerce-and-wordpress-integration}

| フック | 効果 |
| --- | --- |
| `woocommerce_before_single_product_reviews` | 評価の概要を表示します |
| `woocommerce_product_review_comment_form_args` | レビューフォームの引数を調整します |
| `comment_form_before_fields` | 拡張した項目をフォームに追加します |
| `comment_post` | 拡張した項目を、新しいコメントに関連付けて保存します |
| `comment_text` | 購入確認済みのバッジを追加します |
| `woocommerce_review_after_comment_text` | レビューの画像と動画、および投票ボタンを表示します |
| `wp_enqueue_scripts` | モジュールのアセットを読み込みます |
| `delete_comment` | 削除されたレビューに対応する、モジュールの行を削除します |

ショートコードもブロックも登録されません。

## バックグラウンドジョブ {#background-jobs}

どちらも Action Scheduler の `aiowc-reviews` グループで動きます。

| フック | スケジュール | 用途 |
| --- | --- | --- |
| `aiowc_reviews_moderation` | 1時間ごと | 報告の件数が `auto_hide_reports` に達したレビューを非表示にします。ショップへの通知は、レビューごとに1日1回までです |
| `aiowc_reviews_send_reminders` | 毎日、最初の実行は10:00 | 注文から `reminder_days` 日後のお客様に、レビューをお願いするメールを送信します |

## 利用権による制限 {#entitlement-limits}

`reviews` は無料プランの利用権なので、プレミアムライセンスがなくても使えます。`max_photos` はライセンスの制限ではなく、レビュー1件あたりの設定です。レビュー、投票、画像と動画の合計の数に上限はありません。

## 関連ドキュメント {#related-documentation}

- [モジュールのアーキテクチャ](/reference/architecture)

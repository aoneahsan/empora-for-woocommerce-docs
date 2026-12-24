---
id: google-listings-ads
title: "Google Listings & Ads"
description: "OAuth で Google Merchant Center に接続し、変更のあった商品だけを送信します。掲載状況と検証の問題も取得でき、トークンは暗号化して保存します。"
keywords:
  - google merchant center
  - woocommerce google shopping
  - product sync
  - google content api
format: md
---
## 概要 {#overview}

Google Listings & Ads は、**OAuth** でストアを Google Merchant Center アカウントに接続し、Content API を通じて商品を送信します。商品ごとに対応付けの行が作られ、Google のオファー ID、Google が報告する掲載状況（保留中、承認済み、不承認、期限切れ間近）、Google が指摘した検証の問題が記録されます。

同期は、差分だけを送る設計です。各対応付けは **同期ハッシュ** を持つので、カタログ全体ではなく、実際に変わったものだけが送信されます。

同期のたびに、処理した内容、失敗した内容とその理由がログに書き込まれます。さらに、モジュール自身の状態を正すための、修復操作付きの診断機能も備えています。

Google を通じてカタログを宣伝するストアに向いています。

## 利用条件 {#availability}

| 項目 | 値 |
| --- | --- |
| モジュールキー | `google_listings_ads` |
| 区分 | プレミアム |
| 利用権キー | `google_listings_ads` |
| 管理画面のタブ | `google-listings-ads` |
| 有効化のオプション | `aiowc_module_enabled_google_listings_ads`（オンにするまではオフ） |
| REST 名前空間 | `aiowc/v1` |

`registerHooks()` が登録するのは、REST ルートとジョブだけです。**このモジュールは WooCommerce のどこにもフックしません**。価格をフィルターすることも、カートを変えることも、ストアフロントに何かを表示することもありません。商品を読み取り、Google と通信するだけです。

## 設定 {#settings}

フィードの設定と同期の設定は分かれており、それぞれ専用のルートがあります。

| フィードの設定 | 既定値 | 意味 |
| --- | --- | --- |
| `target_country` | `US` | フィードの対象国。 |
| `content_language` | `en` | フィードの言語。 |
| `channel` | `online` | `online` または `local`。 |
| `include_variations` | `true` | バリエーションを個別のオファーとして送るかどうか。 |
| `include_out_of_stock` | `false` | 在庫切れの商品を送るかどうか。**既定ではオフです。** |
| `shipping_settings`、`tax_settings`、`category_mappings` | – | フィードの構成。構造化された値として保存されます。 |

## 接続 {#connecting}

モジュールは、Google に対する完全な OAuth フローを実装しています。

- `POST /google-listings-ads/connect` でフローを開始します。
- `GET /google-listings-ads/oauth/callback` で Google からのリダイレクトを受け取ります。Google は認証済みのリクエストとしてではなく、お客様のブラウザーで呼び出すため、これは **公開でレート制限付き** のルートです。
- `POST /google-listings-ads/disconnect` でトークンを取り消します。

要求するスコープは `content` と `userinfo.email` です。接続を解除すると、トークンをローカルで忘れるだけでなく、Google の取り消しエンドポイントを通じて無効にします。

🔴 **トークンは暗号化して保存されます。** 通常の設定としてではなく、書き込む前に暗号化し、読み取り時に復号する専用のリポジトリに保存されます。これは、類似の [Google Shopping フィード](/modules/reference/google-shopping-feed) モジュールより明らかに優れた点です。同モジュールのページの制限をご覧ください。

## 同期 {#syncing}

同期の種類は `full`、`incremental`、`single` のいずれかです。実行のたびに、処理した件数と失敗した件数、開始と完了の時刻、エラーメッセージ、詳細を含むログの行が書き込まれます。

対応付けには、Google 側の見方も戻されます。`listing_status` はオファーについて Merchant Center が示す状態を、`validation_issues` は指摘された問題を保持します。そのため、Google に不承認とされた商品を、Merchant Center にログインせずに WordPress で確認できます。

## 管理画面 {#admin-screen}

**Google Listings & Ads** タブでは、接続の管理、Merchant Center アカウントと概要の表示、フィードと同期の設定の編集、生成したフィードのプレビューとダウンロード、即時同期、同期の状態とログの表示、商品の対応付けの一覧表示、修復操作付きの診断を行えます。

## REST API エンドポイント {#rest-api-endpoints}

すべてのルートは `aiowc/v1` にあり、`{ success, data, message }` 形式で応答します。OAuth のコールバックを除き、すべて `manage_woocommerce` が必要です。

| メソッド | パス | 用途 |
| --- | --- | --- |
| POST | `/google-listings-ads/connect` | OAuth フローを開始します。 |
| GET | `/google-listings-ads/oauth/callback` | Google からのリダイレクトを受け取ります。公開、レート制限あり。 |
| POST | `/google-listings-ads/disconnect` | トークンを取り消して破棄します。 |
| GET | `/google-listings-ads/connection` | ストアが接続済みかどうか。 |
| GET | `/google-listings-ads/merchant` | 接続中の Merchant Center アカウント。 |
| GET | `/google-listings-ads/overview` | 掲載と同期の状態の概要。 |
| GET / POST | `/google-listings-ads/feed/settings` | フィードの設定を読み書きします。 |
| GET | `/google-listings-ads/feed/preview` | 生成したフィードをプレビューします。 |
| GET | `/google-listings-ads/feed/download` | フィードをダウンロードします。 |
| GET / POST | `/google-listings-ads/sync/settings` | 同期の設定を読み書きします。 |
| POST | `/google-listings-ads/sync/now` | すぐに同期を実行します。 |
| GET | `/google-listings-ads/sync/status` | 同期が実行中かどうか。 |
| GET | `/google-listings-ads/sync/logs` | 過去の同期の実行履歴。 |
| GET | `/google-listings-ads/sync/logs/{id}` | 1回の実行の詳細。 |
| POST | `/google-listings-ads/sync/logs/clear` | 同期ログを消去します。 |
| GET | `/google-listings-ads/mappings` | 商品と Google の対応付けと、その状態。 |
| GET | `/google-listings-ads/diagnostics` | 検出された問題。 |
| POST | `/google-listings-ads/diagnostics/repair` | 問題を修復します。 |

## WooCommerce との連携 {#woocommerce-integration}

ありません。モジュールは WooCommerce のフックを一切登録しません。同期の実行時に WooCommerce 自身の API を通じて商品を読み取り、それ以外のときはリクエストに関わりません。

## データベーススキーマ {#database-schema}

| テーブル | 保存する内容 |
| --- | --- |
| `{prefix}aiowc_google_feed_settings` | フィードの構成：対象国、言語、チャネル、含めるかどうかのフラグ、配送、税、カテゴリーの対応付け。 |
| `{prefix}aiowc_google_product_mappings` | 商品ごとに1行：Google の商品 ID とオファー ID、掲載状況、最終同期日時、同期ハッシュ、検証の問題。 |
| `{prefix}aiowc_google_sync_logs` | 実行ごとの記録：種類、状態、処理した件数と失敗した件数、時刻、エラーメッセージ、詳細。 |

OAuth トークンはこれらのテーブルには **ありません**。暗号化された専用のオプションに保存されます。

## バックグラウンドジョブ {#background-jobs}

| フック | 間隔 | 処理内容 |
| --- | --- | --- |
| `aiowc_google_product_sync` | 設定可能、1時間以上 | 変更のあった商品を Merchant Center に送ります。 |
| `aiowc_google_sync_cleanup` | 毎日 | 古い同期ログを削除します。 |

同期の間隔は固定値ではなく設定なので、カタログが大きい場合は同期の頻度を下げられます。

## 開発者向けのアクションフック {#action-hooks-for-integrators}

| フック | 実行されるタイミング |
| --- | --- |
| `aiowc_google_feed_settings_created` / `_updated` | フィードの設定が変わったとき。 |
| `aiowc_google_mapping_created` / `_updated` / `_deleted` | 商品の対応付けが変わったとき。 |
| `aiowc_google_sync_log_created` / `_updated` | 同期が開始または終了したとき。 |
| `aiowc_track_event` | モジュールが有効または無効になったとき。 |

## 利用権による制限 {#entitlement-limits}

`google_listings_ads` はオンかオフかの利用権で、商品、対応付け、同期の実行回数に上限はありません。Google 側では、Merchant Center 独自の割り当てが適用されます。

## ヘルスチェック {#health-check}

診断ルートが、接続、トークン、対応付けといったモジュール自身の状態を報告し、修復操作が、直せるものを直します。

## 既知の制限 {#known-gaps}

- **接続するには、Merchant Center を利用できる Google アカウントと OAuth クライアントが必要です。** どちらもプラグインには含まれていないため、Google 側での設定が完了するまで、モジュールは何もしません。
- **役割の重なる別のモジュールも、商品を Google に送信します**。[Google Shopping フィード](/modules/reference/google-shopping-feed) です。2つはテーブルも設定も同期ジョブも別々で、両方が有効であることを検出する仕組みはありません。どちらか一方を選んでください。安全性の面でより優れているのは、このモジュールです。
- WooCommerce には何もフックしないので、管理画面で編集した商品は、次の定期同期まで送信されません。同期ハッシュによって変更は検出されますが、すぐにではありません。
- Google の掲載状況は、最後の同期の時点のものです。そのため、同期と同期の間に Google が不承認にしても、次の同期までわかりません。

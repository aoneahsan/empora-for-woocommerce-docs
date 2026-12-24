---
id: square
title: "Square 同期：在庫を Square とそろえる"
sidebar_label: "Square 同期"
description: "Square の拠点に OAuth で接続し、WooCommerce の在庫と Square の在庫を双方向でそろえます。署名付きの Webhook と、トークンの自動更新に対応します。"
keywords:
  - square woocommerce
  - square inventory sync
  - pos integration
  - square oauth
format: md
---
## 概要 {#overview}

Square 同期は、ストアを **OAuth** で Square アカウントに接続し、両者の在庫をそろえます。店頭では Square、オンラインでは WooCommerce で販売するお店は、1つの在庫数を2つのシステムに持っています。その2つが食い違わないようにするのが、このモジュールの役目です。

同期は **双方向** で、実行のたびに方向が記録されます。各商品には、Square の商品とバリエーションへの対応付けと同期ハッシュが保存されるので、1回の実行で動くのは変わったものだけです。

**Webhook** のエンドポイントにより、次の定期実行を待たずに、Square が変更をその都度送信できます。**トークン更新のジョブ** が OAuth の接続を維持するので、手作業でつなぎ直す必要はありません。

店頭とオンラインの両方で販売する小売店に向いています。

## 利用条件 {#availability}

| 項目 | 値 |
| --- | --- |
| モジュールキー | `square` |
| 区分 | プレミアム |
| 利用権キー | `square` |
| 管理画面のタブ | `square` |
| 有効化のオプション | `aiowc_module_enabled_square`（オンにするまではオフ） |
| REST 名前空間 | `aiowc/v1` |

`registerHooks()` が登録するのは、REST ルートとジョブだけです。**このモジュールは WooCommerce に何もフックしません。** 購入手続きに決済ゲートウェイを追加することも、ストアの表示を変えることもありません。名前から受ける印象とは違い、実装されているのは **同期** の部分です。

## 設定 {#settings}

同期の設定は `GET`/`POST /square/sync/settings` で読み書きし、Webhook の設定には専用のルートがあります。同期の間隔は固定値ではなく、設定で変えられます。

## 接続 {#connecting}

- `POST /square/connect` は、Square の認可エンドポイントに対して OAuth のフローを開始します。
- `GET /square/oauth/callback` は、リダイレクトを受け取ります。Square がブラウザーから呼び出すため、**公開されており、レート制限があります**。
- `POST /square/disconnect` は、接続を終了します。
- `POST /square/locations/select` は、ストアが同期する Square の **拠点** を選びます。1つの Square アカウントに複数の拠点があり、在庫は拠点ごとに管理されます。そのため、この選択によって、どの店舗の在庫を WooCommerce に映すかが決まります。

トークンは専用のトークンリポジトリに保存され、**トークン更新のジョブ** が1日2回実行されて、期限が切れる前に更新します。

## 同期 {#syncing}

実行のたびにログの行が書き込まれ、種類、**方向**、状態、処理した件数と失敗した件数、所要時間、エラーメッセージが記録されます。

対応付けは、WooCommerce の商品を Square の商品 ID とバリエーション ID に結び付け、同期ハッシュを添えたものです。Square も WooCommerce とほぼ同じように商品とバリエーションを扱うため、対応付けには両方の階層が入ります。

## Webhook {#the-webhook}

`POST /square/webhook` は、Square の通知を受け取る、レート制限付きの公開ルートです。設定用のルートも別にあります。定期的な同期をほぼリアルタイムにするのが、この Webhook です。Square の端末で売れた分を、次の実行を待たずに WooCommerce の在庫から減らせます。

受信した通知は、`x-square-hmacsha256-signature` ヘッダーの **HMAC-SHA256 署名** を、Webhook の設定にある署名キーと照合して認証されます。**署名キーが保存されていない場合、すべての通知が拒否され**、警告がログに記録されます。Webhook の設定時に、キーも必ず保存してください。

## 管理画面 {#admin-screen}

**Square** タブでは、接続の管理、Square の拠点の一覧表示と選択、Square のカタログの閲覧、商品の対応付けの管理、同期と Webhook の設定の編集、その場での同期、同期の状態とログの表示、修復機能付きの診断を行えます。

## REST API エンドポイント {#rest-api-endpoints}

すべてのルートは `aiowc/v1` にあり、`{ success, data, message }` 形式で応答します。 OAuth のコールバックと Webhook を除き、すべて管理者の権限が必要です。

| メソッド | パス | 用途 |
| --- | --- | --- |
| POST | `/square/connect` | OAuth のフローを開始します。 |
| GET | `/square/oauth/callback` | Square のリダイレクトを受け取ります。公開、レート制限あり。 |
| POST | `/square/disconnect` | 接続を終了します。 |
| GET | `/square/connection` | ストアが接続済みかどうか。 |
| GET | `/square/locations` | Square アカウントの拠点。 |
| POST | `/square/locations/select` | 同期する拠点を選びます。 |
| GET | `/square/catalog` | Square のカタログ。 |
| GET / POST | `/square/mappings` | 商品の対応付けの一覧を取得し、作成します。 |
| DELETE | `/square/mappings/{id}` | 対応付けを削除します。 |
| GET / POST | `/square/sync/settings` | 同期の設定を読み書きします。 |
| POST | `/square/sync/now` | 同期を今すぐ実行します。 |
| GET | `/square/sync/status` | 同期が実行中かどうか。 |
| GET | `/square/sync/logs` | 過去の実行。 |
| GET | `/square/sync/logs/{id}` | 1回の実行の詳細。 |
| POST | `/square/webhook` | Square の通知を受け取ります。公開、レート制限あり。 |
| GET / POST | `/square/webhook/settings` | Webhook の設定を読み書きします。 |
| GET | `/square/diagnostics` | 検出された問題。 |
| POST | `/square/diagnostics/repair` | 問題を修復します。 |

## WooCommerce との連携 {#woocommerce-integration}

ありません。同期の間隔を追加するために `cron_schedules` を登録するほかは、リクエストの処理に関わらず、同期の実行時に商品を読み書きするだけです。

## データベーススキーマ {#database-schema}

| テーブル | 保存する内容 |
| --- | --- |
| `{prefix}aiowc_square_product_mappings` | WooCommerce の商品と、Square の商品とバリエーションの対応付け。同期ハッシュと最後に同期した時刻を含みます。 |
| `{prefix}aiowc_square_sync_logs` | 各実行：種類、方向、状態、処理した件数と失敗した件数、所要時間、エラーと詳細。 |

OAuth のトークンは、これらのテーブルではなく、専用のリポジトリに保存されます。

## バックグラウンドジョブ {#background-jobs}

| フック | 間隔 | 処理内容 |
| --- | --- | --- |
| `aiowc_square_inventory_sync` | 設定で変更可能 | WooCommerce と Square の在庫を同期します。 |
| `aiowc_square_token_refresh` | 1日2回 | 期限が切れる前に OAuth のトークンを更新します。 |
| `aiowc_square_sync_cleanup` | 毎日 | 古い同期ログを削除します。 |

この連携が数週間後にひっそり止まってしまうのを防いでいるのが、トークン更新のジョブです。WP-Cron が安定しないサイトでは、実際に動いているか確認しておくと安心です。

## 開発者向けのアクションフック {#action-hooks-for-integrators}

| フック | 実行されるタイミング |
| --- | --- |
| `aiowc_square_mapping_created` / `_updated` / `_deleted` | 商品の対応付けが変わったとき。 |
| `aiowc_square_sync_log_created` / `_updated` / `_deleted` | 同期の実行の状態が変わったとき。 |
| `aiowc_track_event` | モジュールが有効または無効になったとき。 |

## 利用権による制限 {#entitlement-limits}

`square` はオンかオフかの利用権で、対応付けや同期の回数に上限はありません。Square 側では、Square 自身の API のレート制限が適用されます。

## ヘルスチェック {#health-check}

診断のルートは、接続、トークン、対応付けといったモジュール自身の状態を報告します。修復の操作は、直せるものを直します。

## 既知の制限 {#known-gaps}

- **このモジュールが同期するのは在庫とカタログです。支払いは受け付けません。** そのため、WooCommerce の決済ゲートウェイは登録されません。
- **Square アカウントと OAuth アプリケーションが必要です。** プラグインには含まれていないため、Square 側での設定が終わるまで、モジュールは何もしません。
- 一度に同期できる拠点は1つだけです。複数の Square の拠点を持つチェーンでは、合計ではなく、そのうちの1つが WooCommerce に映ります。
- 在庫の同期は、トークン更新のジョブが動いていることが前提です。WP-Cron が動かないとトークンの期限が切れ、同期が止まります。このとき報告されるのは、期限切れではなく、同期の失敗です。

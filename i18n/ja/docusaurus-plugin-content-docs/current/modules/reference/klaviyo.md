---
id: klaviyo
title: "Klaviyo 連携"
description: "ストアのイベント、お客様のプロフィール、商品カタログを Klaviyo に送信します。重複しないキュー配信、記録の残る再試行、メールと SMS の別々の同意管理に対応します。"
keywords:
  - klaviyo woocommerce
  - email marketing integration
  - customer profile sync
  - catalog sync
format: md
---
## 概要 {#overview}

Klaviyo 連携は、ストアでの動きを Klaviyo に送り、メールと SMS のフローで活用できるようにします。送るものは3つです。**イベント**（商品の閲覧、カートへの追加、注文の確定、キャンセル、返金）、**プロフィール**（同意の状態を含むお客様の情報）、**カタログ**（Klaviyo がメールに表示するための商品）です。

単純な Webhook との違いは、配信は失敗しうるものとして設計されている点です。すべてのイベントは、**冪等性キー**、状態、試行回数、次回の再試行時刻とともにローカルのテーブルに入り、失敗したものは再試行ジョブが処理します。Klaviyo からの応答もイベントとともに保存されるので、失敗の原因を推測ではなく記録から調べられます。

同意は明示的に管理されます。プロフィールの対応付けには、メールと SMS の同意が別々に記録されます。

Klaviyo でマーケティングを行うストアに向いています。

## 利用条件 {#availability}

| 項目 | 値 |
| --- | --- |
| モジュールキー | `klaviyo` |
| 区分 | プレミアム |
| 利用権キー | `klaviyo` |
| 管理画面のタブ | `klaviyo` |
| 有効化のオプション | `aiowc_module_enabled_klaviyo`（オンにするまではオフ） |
| REST 名前空間 | `aiowc/v1` |

`registerHooks()` は REST ルートとジョブを登録した後、**ストアが接続済みの場合にだけ** WooCommerce のイベントリスナーを登録します。これは適切な作りです。認証情報がなければストアのイベントは記録されず、存在しない接続のためにキューがたまることもありません。

## 設定 {#settings}

設定は `GET`/`POST /klaviyo/settings` を通じて読み書きします。認証情報は、通常の設定とは別の、専用の認証情報リポジトリに保存されます。

## イベント {#events}

リスナーは、WooCommerce と WordPress の次のイベントを記録します。

| フック | Klaviyo での意味 |
| --- | --- |
| `woocommerce_add_to_cart` | 商品がカートに追加された。 |
| `woocommerce_checkout_init` | 購入手続きが始まった。 |
| `woocommerce_checkout_order_processed` | 注文が確定した。 |
| `woocommerce_order_status_completed` | 注文が完了した。 |
| `woocommerce_order_status_cancelled` | 注文がキャンセルされた。 |
| `woocommerce_order_status_refunded` | 注文が返金された。 |
| `woocommerce_created_customer` | お客様のアカウントが作成された。 |
| `woocommerce_customer_save_address`、`profile_update` | お客様の情報が変わった。 |

それぞれが1つの行になり、種類と名前、お客様のメールアドレスと ID、JSON 形式のデータ、**冪等性キー** を保持します。フックがもう一度実行されたり、ジョブが再試行されたりしても、同じイベントが Klaviyo に二重に記録されないのは、このキーがあるためです。

## 配信と再試行 {#delivery-and-retries}

イベントの状態は `pending`、`sent`、`failed`、`retrying` のいずれかで、試行回数、最後に試行した時刻、次に試行する時刻も保存されます。送信ジョブがキューを処理し、再試行ジョブが失敗したものを処理します。エラーメッセージと Klaviyo 自身の応答は、その行に保存されます。

再試行は手動でも行えます。`/klaviyo/events/retry` は1つのイベントを、`/klaviyo/events/retry-all` は未処理のものすべてを再試行します。認証情報や障害の問題を解決した後に、管理者が使うものです。

## プロフィールと同意 {#profiles-and-consent}

プロフィールの対応付けは、WooCommerce のお客様を Klaviyo のプロフィール ID に結び付け、メールアドレス、電話番号、**メールの同意と SMS の同意を別々に** 記録します。最後に送った属性のハッシュも保存するので、変わっていないプロフィールは再送されません。

同意のフラグを分けることは重要です。メールへの同意は、SMS への同意ではありません。この2つを1つにまとめるモジュールを使うと、ストアはその違いを守れない立場に置かれます。

## カタログ {#catalogue}

カタログの項目は、WooCommerce の商品を Klaviyo のアイテム ID に対応付けます。同期ハッシュと、`pending`、`synced`、`failed` のいずれかの状態を持ち、失敗した場合はエラーも保存します。

## 管理画面 {#admin-screen}

**Klaviyo** タブでは、アカウントの接続と解除、接続の状態と概要の表示、Klaviyo のリストと対応付け済みのプロフィールの一覧表示、プロフィールやカタログの同期とカタログの状態の確認、イベントログの閲覧と消去、失敗したイベントの個別または一括の再試行、設定の編集、修復操作付きの診断を行えます。

## REST API エンドポイント {#rest-api-endpoints}

すべてのルートは `aiowc/v1` にあり、`{ success, data, message }` 形式で応答し、管理者権限が必要です。

| メソッド | パス | 用途 |
| --- | --- | --- |
| POST | `/klaviyo/connect` | アカウントを接続します。 |
| POST | `/klaviyo/disconnect` | 接続を解除します。 |
| GET | `/klaviyo/connection` | ストアが接続済みかどうか。 |
| GET | `/klaviyo/overview` | イベント、プロフィール、カタログの状態の概要。 |
| GET | `/klaviyo/lists` | 接続中のアカウントにあるリスト。 |
| GET | `/klaviyo/profiles` | 対応付け済みのお客様のプロフィール。 |
| POST | `/klaviyo/profiles/sync` | プロフィールをすぐに同期します。 |
| GET | `/klaviyo/catalog/status` | カタログの同期の状態。 |
| POST | `/klaviyo/catalog/sync` | カタログをすぐに同期します。 |
| GET | `/klaviyo/events/logs` | イベントのキューとその履歴。 |
| POST | `/klaviyo/events/retry` | 1つのイベントを再試行します。 |
| POST | `/klaviyo/events/retry-all` | 未処理のものをすべて再試行します。 |
| POST | `/klaviyo/events/logs/clear` | ログを消去します。 |
| GET / POST | `/klaviyo/settings` | 設定を読み書きします。 |
| GET | `/klaviyo/diagnostics` | 検出された問題。 |
| POST | `/klaviyo/diagnostics/repair` | 問題を修復します。 |

## WooCommerce との連携 {#woocommerce-integration}

上記のイベントのフックに加えて、同期ジョブが使う間隔を追加するために `cron_schedules` を登録します。ストアフロントには何も表示せず、WooCommerce の動作も変えません。観察して報告するだけです。

## データベーススキーマ {#database-schema}

| テーブル | 保存する内容 |
| --- | --- |
| `{prefix}aiowc_klaviyo_event_logs` | イベントのキュー：種類と名前、お客様のメールアドレスと ID、データ、冪等性キー、状態、試行回数、最後の試行と次回の再試行、エラーメッセージ、Klaviyo の応答。 |
| `{prefix}aiowc_klaviyo_profile_mappings` | お客様と Klaviyo のプロフィールの対応：プロフィール ID、メールアドレス、電話番号、メールと SMS の同意、属性のハッシュ、最終同期日時。 |
| `{prefix}aiowc_klaviyo_catalog_items` | 商品と Klaviyo のアイテムの対応：アイテム ID、同期ハッシュ、状態、最終同期日時、エラー。 |

## バックグラウンドジョブ {#background-jobs}

| フック | 処理内容 |
| --- | --- |
| `aiowc_klaviyo_send_event` | 保留中のイベントのキューを処理します。 |
| `aiowc_klaviyo_retry_failed` | 失敗したイベントを、再試行のスケジュールに従って再び送ります。 |
| `aiowc_klaviyo_profile_sync` | お客様のプロフィールを同期します。 |
| `aiowc_klaviyo_catalog_sync` | 商品カタログを同期します。 |
| `aiowc_klaviyo_log_cleanup` | 古いイベントの行を削除します。 |

## 開発者向けのアクションフック {#action-hooks-for-integrators}

| フック | 実行されるタイミング |
| --- | --- |
| `aiowc_klaviyo_event_log_created` / `_updated` | イベントがキューに入ったとき、または状態が変わったとき。 |
| `aiowc_track_event` | モジュールが有効または無効になったとき。 |

## 利用権による制限 {#entitlement-limits}

`klaviyo` はオンかオフかの利用権で、イベント、プロフィール、カタログの項目の数に上限はありません。Klaviyo 側では、アカウント独自の制限が適用されます。

## ヘルスチェック {#health-check}

診断ルートがモジュール自身の状態を報告し、修復操作が、直せるものを直します。

## 既知の制限 {#known-gaps}

- **Klaviyo のアカウントと API の認証情報が必要です**。どちらもプラグインには含まれていません。ストアが接続するまで、モジュールはイベントを一切記録しません。これは正しい動作ですが、接続前は「何も起きない」のが想定どおりの状態だということです。
- 🔴 **お客様の個人データがストアの外に出ます。** イベントにはお客様のメールアドレスと JSON 形式のデータが、プロフィールにはメールアドレスと電話番号が含まれます。それこそが連携の目的ですが、特定できるお客様のデータを第三者に渡すことになります。ストアのプライバシーに関する告知に必ず記載し、適法な根拠と、該当する場合は Klaviyo とのデータ処理契約を用意してください。
- モジュールは、メールと SMS の同意をプロフィールに記録しますが、その同意は別の場所で得ておく必要があります。このモジュールには、お客様に同意を求める機能はありません。
- イベントのデータは、すべてローカルにも保存されます。そのため、イベントログ自体がお客様のデータの保管場所となり、クリーンアップジョブでのみ削除されます。
- キューに入る前のイベントを変更したり止めたりするフィルターはありません。特定の種類のイベントを除外するには、コードでフックを無効にする必要があります。

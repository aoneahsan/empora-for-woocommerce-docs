---
id: reporting
title: "高度なレポートと分析"
description: "WooCommerce の標準機能を超えて、売上、お客様、在庫をレポートします。定期的なスナップショットの保存、レポートの書き出し、スケジュールに沿ったメール送信に対応します。"
keywords:
  - woocommerce reports
  - sales analytics
  - scheduled report email
  - inventory report
format: md
---
## 目的 {#goal}

WooCommerce の標準の表示を超えて、売上、お客様、在庫をレポートします。定期的にスナップショットを保存して推移を残し、レポートを書き出し、スケジュールに沿ってメールで送信できます。

## 区分と利用権 {#tier-and-entitlement}

| 項目 | 値 |
| --- | --- |
| 区分 | プレミアム |
| 利用権キー | `reporting` |
| 管理画面のタブ | `reporting` |
| モジュールキー | `reporting` |
| 設定の接頭辞 | `aiowc_rep_` |

フックが登録されるのは、`aiowc_module_enabled_reporting` が true で、ライセンスで `reporting` の利用権が認められている場合だけです。

## レポート {#reports}

数値は、`SalesReportService`、`CustomerReportService`、`InventoryReportService` の3つのサービスが算出します。書き出しの機能は、11種類のレポートに対応しています。

| グループ | レポートの種類 |
| --- | --- |
| 売上 | `sales_overview`、`revenue_by_period`、`top_products`、`top_categories` |
| お客様 | `new_customers`、`customer_ltv`、`customer_segments` |
| 在庫 | `low_stock`、`out_of_stock`、`stock_value`、`stock_movement` |

売上とお客様のエンドポイントは `start_date`、`end_date`、`group_by` を受け取り、在庫のエンドポイントは在庫の `threshold` を受け取ります。

## 書き出しの形式：実際の動作 {#export-formats--what-actually-happens}

`Service/ExportService.php` は、選んだレポートの HTML の表を作成し、その後は次のように動作します。

- `TCPDF` クラスが利用できる場合は、その HTML から A4 横向きの PDF を作成します。
- 利用できない場合は、HTML をそのまま返し、クライアント側で PDF として印刷します。

**TCPDF は、このプラグインの依存パッケージではありません。** `composer.json` にも vendor ツリーにも含まれておらず、モジュールのマニフェストには、この不足が `missing classes: TCPDF` と記録されています。そのため、標準のインストールで PDF を書き出すと、PDF ファイルではなく、印刷用の HTML が返されます。TCPDF を別途インストールしたサイトでは、PDF が作成されます。

## 設定 {#settings}

`ModuleSettings` を通じて、`aiowc_rep_` の接頭辞で読み取られます。既定値は `ReportingModule::DEFAULTS` です。

| 設定 | 既定値 | 意味 |
| --- | --- | --- |
| `snapshot_frequency` | `daily` | スナップショットを取る頻度 |
| `email_reports` | `false` | スケジュールしたレポートのメールを送信するかどうか |
| `default_date_range` | `30` | 期間の指定がないときに、レポートの対象になる日数 |
| `currency_display` | `symbol` | 金額に通貨記号を表示するか、通貨コードを表示するか |
| `cleanup_days` | `90` | レポートの作業用データを削除するまでの日数 |
| `snapshot_retention` | `365` | スナップショットを保存する日数 |

## 管理画面 {#admin-screen}

管理画面のタブは `reporting` です。選んだ期間の売上、お客様、在庫のレポートを表示し、メールのスケジュールを管理し、設定フォームを備えています。

このモジュールは、WordPress のダッシュボードに **ストアの概要** カードも追加します。カードは、プラグイン共通の `DashboardCardRegistry` を通じて登録されます。`wp_dashboard_setup` フックと権限の確認はレジストリが受け持ち、モジュールはカードだけを提供します。

## データベーススキーマ {#database-schema}

`Schema/DatabaseSchema.php` がスキーマバージョン `1.0.0` で作成します。

| テーブル | 保存する内容 |
| --- | --- |
| `{prefix}aiowc_report_snapshots` | レポートの数値の、定期的なスナップショット |
| `{prefix}aiowc_report_schedules` | スケジュールしたレポートのメール：種類、頻度、送信先、形式 |

## REST エンドポイント {#rest-endpoints}

名前空間は `aiowc/v1` です。応答はすべて共通の形式です。

### レポート {#reports-1}

権限：閲覧。

| メソッド | パス | 用途 | 必須の引数 |
| --- | --- | --- | --- |
| GET | `/reporting/sales` | `start_date`～`end_date` の売上の数値。`group_by` でまとめます | — |
| GET | `/reporting/customers` | 同じパラメーターでの、お客様の数値 | — |
| GET | `/reporting/inventory` | 在庫の `threshold` に基づく、在庫の数値 | — |

### 書き出しとスケジュール {#export-and-schedules}

権限：管理。

| メソッド | パス | 用途 | 必須の引数 |
| --- | --- | --- | --- |
| GET | `/reporting/export` | 1つの `report_type` を `format` で書き出します。期間は任意で指定できます | `report_type` |
| GET | `/reporting/schedules` | メールのスケジュールの一覧を取得します | — |
| POST | `/reporting/schedules` | スケジュールを作成します。`frequency` と `format` も指定できます | `report_type`、`recipients` |
| DELETE | `/reporting/schedules/{id}` | スケジュールを削除します | — |
| GET | `/reporting/settings` | 設定を取得します | — |
| PUT / PATCH / POST | `/reporting/settings` | 設定を更新します | — |

既存のスケジュールを更新するエンドポイントはありません。変更するには、削除して作り直します。

## WooCommerce・WordPress との連携 {#woocommerce-and-wordpress-integration}

このモジュールは、ストアフロントのフック、ショートコード、ブロックを一切登録しません。レポートのサービスを通じて WooCommerce の注文と商品のデータを読み取り、上記のダッシュボードカードを追加します。

## バックグラウンドジョブ {#background-jobs}

3つとも Action Scheduler の `aiowc` グループで動きます。間隔は固定で、設定ではなくジョブ内の定数として定義されています。

| フック | 間隔 | 用途 |
| --- | --- | --- |
| `aiowc_report_snapshot` | 6時間（21,600秒） | スナップショットの行を書き込みます |
| `aiowc_report_email` | 1時間（3,600秒） | 送信時刻になったレポートを送信します |
| `aiowc_report_cleanup` | 24時間（86,400秒） | 保存期間を過ぎたスナップショットと作業用データを削除します |

`snapshot_frequency` の設定は意図する頻度を表すもので、スナップショットのジョブ自体は、上記の固定の6時間間隔で繰り返されます。

## 利用権による制限 {#entitlement-limits}

`reporting` の利用権は、モジュール全体の利用の可否を決めます。モジュールのコードには、レポートの実行回数、スケジュール、スナップショットの行の数の上限はありません。保存期間は `cleanup_days` と `snapshot_retention` で決まります。

## 関連ドキュメント {#related-documentation}

- [モジュールのアーキテクチャ](/reference/architecture)

---
id: shipment-tracking
title: "配送の追跡"
description: "WooCommerce の注文に配送業者の追跡番号を追加し、注文メール、ご注文完了ページ、マイアカウントで、お客様に追跡リンクを表示します。"
keywords:
  - woocommerce shipment tracking
  - tracking number
  - carrier tracking
  - order tracking
format: md
---
## 概要 {#overview}

配送の追跡モジュールを使うと、ストアの運営者は WooCommerce の注文に追跡情報を追加できます。追跡リンクは、メールとマイアカウントのページで、お客様に自動的に表示されます。

## 機能 {#features}

### 主な機能 {#core-features}

- **複数の追跡情報**：1つの注文に、複数の配送の追跡情報を追加できます
- **組み込みの配送業者**：主要な配送業者（FedEx、UPS、USPS、DHL など）の追跡 URL が設定済みです
- **独自の配送業者**：独自の追跡 URL テンプレートを使って、配送業者を追加できます
- **メールとの連携**：WooCommerce の注文メールに、追跡情報を自動的に含めます
- **マイアカウントでの表示**：お客様の注文の詳細ページに、追跡情報を表示します
- **ご注文完了ページ**：お礼のページに追跡情報を表示します

### 管理機能 {#admin-features}

- **注文のパネル**：注文の編集画面の配送先住所の下に、「配送の追跡」パネルを表示します（HPOS 対応）
- **管理画面のページ**：4つのタブを備えた、一元管理の画面です
  - **概要**：統計と、最近の追跡の動き
  - **配送業者**：標準と独自の配送業者を管理します
  - **設定**：メールと表示の設定を行います
  - **診断**：状態の確認とメンテナンスの操作

## ファイル構成 {#file-structure}

```
includes/Modules/ShipmentTracking/
├── ShipmentTrackingModule.php          # Main module entry point
├── Schema/
│   └── DatabaseSchema.php              # Database table schema
├── DTO/
│   └── TrackingEntry.php               # Tracking entry data structure
├── Repository/
│   └── TrackingRepository.php          # CRUD operations for tracking entries
├── Service/
│   ├── ProviderRegistry.php            # Provider management and URL building
│   ├── TrackingService.php             # Business logic
│   └── DiagnosticsService.php          # Health checks
├── Frontend/
│   ├── EmailHandler.php                # Email injection
│   └── AccountHandler.php              # My Account display
├── Admin/
│   └── OrderMetaBox.php                # Order edit screen panel
├── Jobs/
│   └── TrackingCleanupJob.php          # Cleanup orphaned entries
└── Rest/
    └── ShipmentTrackingRest.php        # REST API endpoints
```

## データベーススキーマ {#database-schema}

### テーブル：`{prefix}aiowc_shipment_tracking_entries` {#table-prefixaiowc_shipment_tracking_entries}

| カラム | 型 | 説明 |
| --- | --- | --- |
| `id` | BIGINT PK | 自動採番 |
| `order_id` | BIGINT | WC の注文 ID（インデックス付き） |
| `provider_key` | VARCHAR(50) | 配送業者のスラッグ（例：'fedex'） |
| `provider_name` | VARCHAR(100) | 表示名 |
| `tracking_number` | VARCHAR(100) | 追跡番号 |
| `tracking_url` | VARCHAR(500) NULL | 独自の URL（配送業者の既定の URL より優先されます） |
| `shipped_at` | DATETIME NULL | 発送日 |
| `created_at` | DATETIME | 追加した日時 |
| `updated_at` | DATETIME | 最終更新日時 |

## 標準の配送業者 {#default-shipping-providers}

| 配送業者 | キー | 追跡 URL |
| --- | --- | --- |
| FedEx          | `fedex`          | `https://www.fedex.com/fedextrack/?trknbr={tracking_number}`                                              |
| UPS            | `ups`            | `https://www.ups.com/track?tracknum={tracking_number}`                                                    |
| USPS           | `usps`           | `https://tools.usps.com/go/TrackConfirmAction?tLabels={tracking_number}`                                  |
| DHL            | `dhl`            | `https://www.dhl.com/en/express/tracking.html?AWB={tracking_number}`                                      |
| DHL eCommerce  | `dhl_ecommerce`  | `https://webtrack.dhlecs.com/orders?trackingNumber={tracking_number}`                                     |
| Royal Mail     | `royal_mail`     | `https://www.royalmail.com/track-your-item#/tracking-results/{tracking_number}`                           |
| Australia Post | `australia_post` | `https://auspost.com.au/mypost/track/#/details/{tracking_number}`                                         |
| Canada Post    | `canada_post`    | `https://www.canadapost-postescanada.ca/track-reperage/en#/search?searchFor={tracking_number}`            |
| Deutsche Post  | `deutsche_post`  | `https://www.deutschepost.de/sendung/simpleQuery.html?locale=en_GB&form.sendungsnummer={tracking_number}` |
| Aramex         | `aramex`         | `https://www.aramex.com/track/shipments?ShipmentNumber={tracking_number}`                                 |

## REST API エンドポイント {#rest-api-endpoints}

すべてのエンドポイントに `manage_woocommerce` 権限が必要です。

### 設定 {#settings}

| メソッド | エンドポイント | 説明 |
| --- | --- | --- |
| GET | `/aiowc/v1/shipment-tracking/settings` | モジュールの設定を取得します |
| PUT | `/aiowc/v1/shipment-tracking/settings` | 設定を更新します |

### 配送業者 {#providers}

| メソッド | エンドポイント | 説明 |
| --- | --- | --- |
| GET | `/aiowc/v1/shipment-tracking/providers` | すべての配送業者の一覧を取得します |
| POST | `/aiowc/v1/shipment-tracking/providers` | 独自の配送業者を追加します |
| PUT | `/aiowc/v1/shipment-tracking/providers/{key}` | 配送業者を更新します |
| DELETE | `/aiowc/v1/shipment-tracking/providers/{key}` | 独自の配送業者を削除します |
| POST | `/aiowc/v1/shipment-tracking/providers/{key}/toggle` | 配送業者の有効と無効を切り替えます |

### 統計と診断 {#statistics--diagnostics}

| メソッド | エンドポイント | 説明 |
| --- | --- | --- |
| GET | `/aiowc/v1/shipment-tracking/statistics` | 概要の統計 |
| GET | `/aiowc/v1/shipment-tracking/diagnostics` | 状態の確認 |
| POST | `/aiowc/v1/shipment-tracking/cleanup` | クリーンアップジョブを実行します |

### 追跡情報 {#tracking-entries}

| メソッド | エンドポイント | 説明 |
| --- | --- | --- |
| GET | `/aiowc/v1/shipment-tracking/orders/{orderId}/entries` | 注文の追跡情報を取得します |
| POST | `/aiowc/v1/shipment-tracking/orders/{orderId}/entries` | 追跡情報を追加します |
| GET | `/aiowc/v1/shipment-tracking/entries/{id}` | 1つの追跡情報を取得します |
| PUT | `/aiowc/v1/shipment-tracking/entries/{id}` | 追跡情報を更新します |
| DELETE | `/aiowc/v1/shipment-tracking/entries/{id}` | 追跡情報を削除します |
| GET | `/aiowc/v1/shipment-tracking/entries/recent` | 最近の追跡情報を取得します |

## 設定項目 {#settings-1}

### メールの設定 {#email-settings}

- **注文完了メール**：注文完了のメールに追跡情報を含めます
- **注文発送メール**：注文発送のメールに追跡情報を含めます（発送済みの状態を使っている場合）
- **注文処理中メール**：注文処理中のメールに追跡情報を含めます

### 表示の設定 {#display-settings}

- **注文の画面に表示する**：マイアカウントの注文の詳細に、追跡情報を表示します
- **注文メールに表示する**：メールに追跡情報を表示します
- **配送業者のロゴを表示する**：ロゴがある場合に、配送業者のロゴを表示します
- **日付の形式**：発送日の表示形式です

## 使い方 {#usage}

### 管理画面で追跡情報を追加する {#adding-tracking-from-admin}

1. WooCommerce > 注文 を開きます
2. 注文を編集します
3. 配送先住所の下にある「配送の追跡」パネルを探します
4. 配送業者を選び、追跡番号を入力し、必要に応じて発送日を設定します
5. 「追跡情報を追加」をクリックします

### お客様が追跡情報を見る {#viewing-tracking-as-customer}

お客様は、次の場所で追跡情報を確認できます。

- 注文の確認メールと完了メール
- 購入手続き後のお礼のページ
- マイアカウント > 注文 > 注文の詳細

## WooCommerce のフック {#woocommerce-hooks}

### メールとの連携 {#email-integration}

```php
// Add tracking to order emails
add_action('woocommerce_email_after_order_table', [$this, 'displayTrackingInEmail']);
```

### アカウントページとの連携 {#account-page-integration}

```php
// Display on order view page
add_action('woocommerce_order_details_after_order_table', [$this, 'displayTrackingOnOrderView']);

// Display on thank you page
add_action('woocommerce_thankyou', [$this, 'displayTrackingOnThankYou']);
```

## HPOS への対応 {#hpos-compatibility}

このモジュールは、WooCommerce の High-Performance Order Storage（HPOS）に完全に対応しています。

- 投稿メタの関数の代わりに、`$order->get_meta()` と `$order->update_meta_data()` を使います
- 注文の編集画面では、`add_meta_box()` の代わりにアクションフックを使います

## バックグラウンドジョブ {#background-jobs}

### 追跡情報のクリーンアップジョブ {#tracking-cleanup-job}

- **フック**：`aiowc_shipment_tracking_cleanup`
- **スケジュール**：毎日
- **用途**：注文が削除されて残った追跡情報を取り除きます

## 監視用のイベント {#observability-events}

| イベント | 説明 |
| --- | --- |
| `shipment_tracking_page_viewed` | 管理者が追跡のページを表示した |
| `shipment_tracking_settings_saved` | 設定が更新された |
| `shipment_tracking_entry_added` | 追跡情報が追加された |
| `shipment_tracking_entry_updated` | 追跡情報が更新された |
| `shipment_tracking_entry_deleted` | 追跡情報が削除された |
| `shipment_tracking_provider_added` | 独自の配送業者が追加された |
| `shipment_tracking_provider_deleted` | 独自の配送業者が削除された |
| `shipment_tracking_provider_toggled` | 配送業者の有効と無効が切り替えられた |
| `shipment_tracking_cleanup_run` | クリーンアップジョブが実行された |
| `shipment_tracking_diagnostics_run` | 診断が実行された |

## 関連ドキュメント {#related-documentation}

- [モジュールのアーキテクチャ](/reference/architecture)

---
id: shipment-tracking
title: "物流跟踪"
description: "为 WooCommerce 订单添加承运商的运单号，并在订单邮件、感谢页面和“我的账户”中向顾客显示跟踪链接。"
keywords:
  - woocommerce shipment tracking
  - tracking number
  - carrier tracking
  - order tracking
format: md
---
## 概述 {#overview}

物流跟踪模块让店主为 WooCommerce 订单添加物流跟踪信息，并通过邮件和“我的账户”页面自动向顾客显示跟踪链接。

## 功能 {#features}

### 核心功能 {#core-features}

- **多条跟踪记录**：每个订单可以添加多条物流跟踪记录
- **内置物流商**：为主要承运商（FedEx、UPS、USPS、DHL 等）预先配置了跟踪 URL
- **自定义物流商**：添加自定义物流商，并使用自定义的跟踪 URL 模板
- **邮件集成**：自动在 WooCommerce 订单邮件中包含跟踪信息
- **在“我的账户”中显示**：在顾客的订单查看页面显示跟踪信息
- **订单已收到页面**：在感谢页面显示跟踪信息

### 管理功能 {#admin-features}

- **订单面板**：订单编辑界面上位于收货地址下方的物流跟踪面板（兼容 HPOS）
- **管理仪表盘页面**：集中管理的界面，包含 4 个标签页：
  - **概览**：统计数据和近期的跟踪动态
  - **物流商**：管理默认物流商和自定义物流商
  - **设置**：配置邮件和显示设置
  - **诊断**：健康检查和维护操作

## 文件结构 {#file-structure}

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

## 数据库结构 {#database-schema}

### 表：`{prefix}aiowc_shipment_tracking_entries` {#table-prefixaiowc_shipment_tracking_entries}

| 列 | 类型 | 说明 |
| --- | --- | --- |
| `id` | BIGINT PK | 自增 |
| `order_id` | BIGINT | WC 订单 ID（已建索引） |
| `provider_key` | VARCHAR(50) | 物流商标识（例如 'fedex'） |
| `provider_name` | VARCHAR(100) | 显示名称 |
| `tracking_number` | VARCHAR(100) | 物流单号 |
| `tracking_url` | VARCHAR(500) NULL | 自定义 URL（覆盖物流商的默认 URL） |
| `shipped_at` | DATETIME NULL | 发货日期 |
| `created_at` | DATETIME | 记录创建时间 |
| `updated_at` | DATETIME | 最后修改时间 |

## 默认物流商 {#default-shipping-providers}

| 物流商 | 键 | 跟踪 URL |
| --- | --- | --- |
| FedEx | `fedex` | `https://www.fedex.com/fedextrack/?trknbr={tracking_number}` |
| UPS | `ups` | `https://www.ups.com/track?tracknum={tracking_number}` |
| USPS | `usps` | `https://tools.usps.com/go/TrackConfirmAction?tLabels={tracking_number}` |
| DHL | `dhl` | `https://www.dhl.com/en/express/tracking.html?AWB={tracking_number}` |
| DHL eCommerce | `dhl_ecommerce` | `https://webtrack.dhlecs.com/orders?trackingNumber={tracking_number}` |
| Royal Mail | `royal_mail` | `https://www.royalmail.com/track-your-item#/tracking-results/{tracking_number}` |
| Australia Post | `australia_post` | `https://auspost.com.au/mypost/track/#/details/{tracking_number}` |
| Canada Post | `canada_post` | `https://www.canadapost-postescanada.ca/track-reperage/en#/search?searchFor={tracking_number}` |
| Deutsche Post | `deutsche_post` | `https://www.deutschepost.de/sendung/simpleQuery.html?locale=en_GB&form.sendungsnummer={tracking_number}` |
| Aramex | `aramex` | `https://www.aramex.com/track/shipments?ShipmentNumber={tracking_number}` |

## REST API 端点 {#rest-api-endpoints}

所有端点都需要 `manage_woocommerce` 权限。

### 设置 {#settings}

| 方法 | 端点 | 说明 |
| --- | --- | --- |
| GET | `/aiowc/v1/shipment-tracking/settings` | 获取模块设置 |
| PUT | `/aiowc/v1/shipment-tracking/settings` | 更新设置 |

### 物流商 {#providers}

| 方法 | 端点 | 说明 |
| --- | --- | --- |
| GET | `/aiowc/v1/shipment-tracking/providers` | 列出所有物流商 |
| POST | `/aiowc/v1/shipment-tracking/providers` | 添加自定义物流商 |
| PUT | `/aiowc/v1/shipment-tracking/providers/{key}` | 更新物流商 |
| DELETE | `/aiowc/v1/shipment-tracking/providers/{key}` | 删除自定义物流商 |
| POST | `/aiowc/v1/shipment-tracking/providers/{key}/toggle` | 切换物流商的启用状态 |

### 统计与诊断 {#statistics--diagnostics}

| 方法 | 端点 | 说明 |
| --- | --- | --- |
| GET | `/aiowc/v1/shipment-tracking/statistics` | 概览统计数据 |
| GET | `/aiowc/v1/shipment-tracking/diagnostics` | 健康检查 |
| POST | `/aiowc/v1/shipment-tracking/cleanup` | 触发清理任务 |

### 跟踪记录 {#tracking-entries}

| 方法 | 端点 | 说明 |
| --- | --- | --- |
| GET | `/aiowc/v1/shipment-tracking/orders/{orderId}/entries` | 获取订单的跟踪记录 |
| POST | `/aiowc/v1/shipment-tracking/orders/{orderId}/entries` | 添加一条跟踪记录 |
| GET | `/aiowc/v1/shipment-tracking/entries/{id}` | 获取单条记录 |
| PUT | `/aiowc/v1/shipment-tracking/entries/{id}` | 更新记录 |
| DELETE | `/aiowc/v1/shipment-tracking/entries/{id}` | 删除记录 |
| GET | `/aiowc/v1/shipment-tracking/entries/recent` | 获取近期的记录 |

## 设置 {#settings-1}

### 邮件设置 {#email-settings}

- **已完成订单邮件**：在订单完成邮件中包含跟踪信息
- **已发货订单邮件**：在已发货订单邮件中包含跟踪信息（如果使用已发货状态）
- **处理中订单邮件**：在处理中订单邮件中包含跟踪信息

### 显示设置 {#display-settings}

- **在订单查看页显示**：在“我的账户”的订单查看页面显示跟踪信息
- **在订单邮件中显示**：在邮件中显示跟踪信息
- **显示物流商徽标**：在有徽标时显示物流商的徽标
- **日期格式**：显示发货日期所用的格式

## 使用方法 {#usage}

### 在后台添加跟踪信息 {#adding-tracking-from-admin}

1. 进入 WooCommerce > 订单
2. 编辑一个订单
3. 找到收货地址下方的“物流跟踪”面板
4. 选择物流商，输入物流单号，并视需要设置发货日期
5. 点击“添加跟踪信息”

### 顾客查看跟踪信息 {#viewing-tracking-as-customer}

顾客可以在以下位置查看跟踪信息：

- 订单确认/完成邮件中
- 结账后的感谢页面上
- “我的账户 > 订单 > 查看订单”中

## WooCommerce 钩子 {#woocommerce-hooks}

### 邮件集成 {#email-integration}

```php
// Add tracking to order emails
add_action('woocommerce_email_after_order_table', [$this, 'displayTrackingInEmail']);
```

### 账户页面集成 {#account-page-integration}

```php
// Display on order view page
add_action('woocommerce_order_details_after_order_table', [$this, 'displayTrackingOnOrderView']);

// Display on thank you page
add_action('woocommerce_thankyou', [$this, 'displayTrackingOnThankYou']);
```

## HPOS 兼容性 {#hpos-compatibility}

本模块完全兼容 WooCommerce 高性能订单存储（HPOS）：

- 使用 `$order->get_meta()` 和 `$order->update_meta_data()`，而不是文章元数据函数
- 在订单编辑界面上使用动作钩子，而不是 `add_meta_box()`

## 后台任务 {#background-jobs}

### 跟踪记录清理任务 {#tracking-cleanup-job}

- **钩子**：`aiowc_shipment_tracking_cleanup`
- **计划**：每天
- **用途**：删除孤立的跟踪记录（属于已删除订单的记录）

## 可观测性事件 {#observability-events}

| 事件 | 说明 |
| --- | --- |
| `shipment_tracking_page_viewed` | 管理员查看了跟踪页面 |
| `shipment_tracking_settings_saved` | 设置已更新 |
| `shipment_tracking_entry_added` | 已添加跟踪记录 |
| `shipment_tracking_entry_updated` | 已更新跟踪记录 |
| `shipment_tracking_entry_deleted` | 已删除跟踪记录 |
| `shipment_tracking_provider_added` | 已添加自定义物流商 |
| `shipment_tracking_provider_deleted` | 已删除自定义物流商 |
| `shipment_tracking_provider_toggled` | 物流商已启用/停用 |
| `shipment_tracking_cleanup_run` | 已执行清理任务 |
| `shipment_tracking_diagnostics_run` | 已运行诊断检查 |

## 相关文档 {#related-documentation}

- [模块架构](/reference/architecture)

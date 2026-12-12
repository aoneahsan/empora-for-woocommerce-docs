---
id: reporting
title: "高级报表与分析"
description: "提供超出 WooCommerce 默认范围的销售、顾客和库存报表，定期保存快照，导出报表，并按计划通过邮件发送。"
keywords:
  - woocommerce reports
  - sales analytics
  - scheduled report email
  - inventory report
format: md
---
## 目标 {#goal}

提供 WooCommerce 默认显示范围之外的销售、顾客和库存报表，定期保存快照，让趋势不会丢失，导出报表，并按计划通过邮件发送报表。

## 层级与权益 {#tier-and-entitlement}

| 字段 | 值 |
| --- | --- |
| 层级 | 高级 |
| 权益键 | `reporting` |
| 管理标签页 | `reporting` |
| 模块键 | `reporting` |
| 设置前缀 | `aiowc_rep_` |

只有当 `aiowc_module_enabled_reporting` 为 true，并且许可证允许 `reporting` 权益时，钩子才会注册。

## 报表 {#reports}

三个服务负责生成数据：`SalesReportService`、`CustomerReportService` 和 `InventoryReportService`。导出层识别十一种报表类型：

| 分组 | 报表类型 |
| --- | --- |
| 销售 | `sales_overview`、`revenue_by_period`、`top_products`、`top_categories` |
| 顾客 | `new_customers`、`customer_ltv`、`customer_segments` |
| 库存 | `low_stock`、`out_of_stock`、`stock_value`、`stock_movement` |

销售和顾客端点接受 `start_date`、`end_date` 和 `group_by`；库存端点接受一个库存 `threshold`。

## 导出格式：实际发生的情况 {#export-formats--what-actually-happens}

`Service/ExportService.php` 为所选报表生成一个 HTML 表格，然后：

- 如果 `TCPDF` 类可用，就用这段 HTML 渲染出一份横向 A4 PDF。
- 如果不可用，就直接返回 HTML，由客户端打印为 PDF。

**TCPDF 不是本插件的依赖项**。`composer.json` 和 vendor 目录中都没有它，模块清单把这个缺口记为 `missing classes: TCPDF`。因此在默认安装上，PDF 导出返回的是可打印的 HTML，而不是 PDF 文件。自行安装了 TCPDF 的网站才会走 PDF 路径。

## 设置 {#settings}

通过 `ModuleSettings` 以 `aiowc_rep_` 前缀读取；默认值为 `ReportingModule::DEFAULTS`。

| 设置 | 默认值 | 含义 |
| --- | --- | --- |
| `snapshot_frequency` | `daily` | 多久保存一次快照 |
| `email_reports` | `false` | 是否发送按计划生成的报表邮件 |
| `default_date_range` | `30` | 未指定范围时报表涵盖的天数 |
| `currency_display` | `symbol` | 金额显示货币符号还是货币代码 |
| `cleanup_days` | `90` | 报表工作数据存在多少天后被清理 |
| `snapshot_retention` | `365` | 快照保留的天数 |

## 管理界面 {#admin-screen}

管理标签页为 `reporting`。它按所选日期范围显示销售、顾客和库存报表，管理邮件发送计划，并提供设置表单。

模块还会向 WordPress 仪表盘添加一张**商店概览**卡片，通过插件共用的 `DashboardCardRegistry` 注册。`wp_dashboard_setup` 钩子和权限检查都由注册表负责；模块只提供卡片本身。

## 数据库结构 {#database-schema}

由 `Schema/DatabaseSchema.php` 创建，结构版本为 `1.0.0`。

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_report_snapshots` | 报表数据的定期快照 |
| `{prefix}aiowc_report_schedules` | 按计划发送的报表邮件：类型、频率、收件人和格式 |

## REST 端点 {#rest-endpoints}

命名空间为 `aiowc/v1`。所有响应都使用共用的封装格式。

### 报表 {#reports-1}

权限：查看。

| 方法 | 路径 | 用途 | 必需参数 |
| --- | --- | --- | --- |
| GET | `/reporting/sales` | `start_date` 至 `end_date` 期间的销售数据，按 `group_by` 分组 | — |
| GET | `/reporting/customers` | 使用相同参数的顾客数据 | — |
| GET | `/reporting/inventory` | 按库存 `threshold` 统计的库存数据 | — |

### 导出与发送计划 {#export-and-schedules}

权限：管理。

| 方法 | 路径 | 用途 | 必需参数 |
| --- | --- | --- | --- |
| GET | `/reporting/export` | 以某种 `format` 导出一个 `report_type`，日期范围可选 | `report_type` |
| GET | `/reporting/schedules` | 列出邮件发送计划 | — |
| POST | `/reporting/schedules` | 创建一个发送计划；还接受 `frequency` 和 `format` | `report_type`、`recipients` |
| DELETE | `/reporting/schedules/{id}` | 删除一个发送计划 | — |
| GET | `/reporting/settings` | 读取设置 | — |
| PUT / PATCH / POST | `/reporting/settings` | 更新设置 | — |

没有用于更新现有发送计划的端点；要修改，只能删除后重新创建。

## WooCommerce 与 WordPress 集成 {#woocommerce-and-wordpress-integration}

模块不注册店面钩子、短代码或区块。它通过报表服务读取 WooCommerce 的订单和商品数据，并提供上文所述的仪表盘卡片。

## 后台任务 {#background-jobs}

三个任务都通过 Action Scheduler 在 `aiowc` 组中运行，间隔固定，以常量形式定义在任务中，而不是作为设置。

| 钩子 | 间隔 | 用途 |
| --- | --- | --- |
| `aiowc_report_snapshot` | 6 小时（21,600 秒） | 写入一行快照 |
| `aiowc_report_email` | 1 小时（3,600 秒） | 发送到期的计划报表 |
| `aiowc_report_cleanup` | 24 小时（86,400 秒） | 清理超过保留期限的快照和工作数据 |

`snapshot_frequency` 设置描述的是预期的频率；快照任务实际的重复间隔是上文固定的 6 小时。

## 权益限制 {#entitlement-limits}

`reporting` 权益控制整个模块。模块代码没有对报表运行次数、发送计划或快照行实施任何上限；保留期限由 `cleanup_days` 和 `snapshot_retention` 决定。

## 相关文档 {#related-documentation}

- [模块架构](/reference/architecture)

---
id: bulk-edit
title: "批量编辑商品"
description: "一次性修改大量商品的价格、库存、尺寸、可见性和分类法，并可通过历史记录表撤销某次运行。"
keywords:
  - woocommerce bulk edit
  - bulk price change
  - batch product update
  - revert bulk edit
format: md
---
## 概述 {#overview}

批量编辑模块一次操作就能修改大量商品：价格、库存、尺寸、可见性、分类法和税费设置。每次运行都会连同修改前的值记入历史记录表，因此在保留期内可以撤销某次运行；它还可以把一组修改保存为可重复使用的预设。

它适合需要修改整个商品目录的商店，比如季节性调价、重置库存、更正配送类别，否则这些都得逐个商品去改。

## 可用性 {#availability}

| 项目 | 值 |
| --- | --- |
| 模块键 | `bulk_edit` |
| 层级 | 高级 |
| 权益键 | `bulk_edit` |
| 管理标签页 | `bulk-edit`，位于**运营**下 |
| 启用选项 | `aiowc_module_enabled_bulk_edit`（开启前为关闭） |
| REST 命名空间 | `aiowc/v1` |

启用模块会创建下文的两张表，并写入设置行。

## 设置 {#settings}

保存在一个选项行 `aiowc_be_settings` 中；如果该行尚不存在，会在启用时写入一次。这个模块直接写入该行，而不是通过共享的设置辅助程序，因此没有需要迁移的旧版按键选项。

| 键 | 默认值 | 含义 |
| --- | --- | --- |
| `max_products_per_edit` | `500` | 商品 ID 数量超过这个值的运行会以 `too_many_products` 拒绝。 |
| `enable_undo` | `true` | 运行之前是否记录修改前的值，以及是否允许撤销。 |
| `undo_retention_days` | `30` | 已应用的运行超过多少天后，就不能再撤销。 |
| `editable_fields` | 下文的 20 个字段 | 设置路由报告为可编辑的字段。 |

## 可编辑字段 {#editable-fields}

`regular_price`、`sale_price`、`stock_quantity`、`stock_status`、`manage_stock`、`weight`、`length`、`width`、`height`、`status`、`catalog_visibility`、`featured`、`categories`、`tags`、`sku`、`backorders`、`sold_individually`、`tax_status`、`tax_class`、`shipping_class`。

数值字段除了接受具体数值，还接受运算。价格支持 `set`、`increase_fixed`、`decrease_fixed`、`increase_percent` 和 `decrease_percent`；库存数量支持 `set`、`increase` 和 `decrease`。

## 管理界面 {#admin-screen}

**批量编辑**标签页只是一个占位页面。它显示一个标题、一个“应用批量更改”按钮，以及一个只有一行的示例表格。页面上没有任何控件连接到请求，页面也不调用任何端点，因此下文的路由只能直接调用 API 来访问。

## 一次运行的过程 {#how-a-run-behaves}

`POST /bulk-edit/apply` 在请求内同步运行。它依次执行：拒绝空的商品列表或空的修改集；验证修改内容；拒绝长度超过 `max_products_per_edit` 的列表；如果开启了撤销，记录每个商品每个待修改字段的当前值；写入一条 `pending` 历史记录行，其中包含字段、商品 ID 和记录下来的值；然后逐个商品应用修改，某个商品出错时收集错误，而不是中止运行。

撤销时会读取历史记录行。如果撤销功能已关闭、该行的状态不是 `applied`，或该行早于 `undo_retention_days`，就会拒绝撤销；否则把记录下来的值写回去。

## REST API 端点 {#rest-api-endpoints}

所有路由都位于 `aiowc/v1` 下，并且需要 `manage_woocommerce` 权限；通过 cookie 进行身份验证的请求还需要 REST nonce。与这里的大多数模块不同，这些路由直接返回数据，而不是包装在共享的响应封装格式中。

| 方法 | 路径 | 用途 | 必需参数 |
| --- | --- | --- | --- |
| POST | `/bulk-edit/apply` | 应用一个修改集。请求体包含 `productIds`、`changes` 和可选的 `presetId`。 | – |
| POST | `/bulk-edit/products` | 列出符合一组筛选条件的商品。请求体包含 `filters`、`limit`（默认 50）和 `offset`。 | – |
| GET | `/bulk-edit/filter-options` | 可用于构建筛选条件的值。 | – |
| GET | `/bulk-edit/editable-fields` | 一次运行可以修改的字段。 | – |
| GET | `/bulk-edit/history` | 以往的运行；接受 `limit`、`offset`、`status`。 | – |
| POST | `/bulk-edit/undo/{id}` | 撤销一次已应用的运行。 | `id` |
| GET | `/bulk-edit/presets` | 列出已保存的预设；接受 `search`。 | – |
| POST | `/bulk-edit/presets` | 创建预设。 | – |
| GET | `/bulk-edit/presets/{id}` | 读取预设。 | `id` |
| PATCH | `/bulk-edit/presets/{id}` | 更新预设。 | `id` |
| DELETE | `/bulk-edit/presets/{id}` | 删除预设。 | `id` |
| GET | `/bulk-edit/settings` | 读取上述设置。 | – |
| POST | `/bulk-edit/settings` | 更新上述设置。 | – |

## WooCommerce 集成 {#woocommerce-integration}

模块不注册任何店面钩子、短代码或区块。每次写入商品都通过 `WC_Product` API（`wc_get_product()` 和商品的 setter 方法）完成，因此修改会遵循 WooCommerce 自己的数据层。

## 数据库结构 {#database-schema}

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_bulk_edit_presets` | 已保存的修改集。 |
| `{prefix}aiowc_bulk_edit_history` | 每次运行一行：预设、用户、商品数量、修改的字段、商品 ID、记录下来的修改前的值，以及运行状态。 |

## 后台任务 {#background-jobs}

`BulkApplyJob` 确实存在，并监听 `aiowc_be_bulk_apply`（批量大小 50），但没有任何地方安排它：`BulkApplyJob::schedule()` 没有调用方，应用路由会直接在请求中完成工作。在这个版本中，每次批量编辑都在发起它的请求中运行，`max_products_per_edit` 防范的正是这一点。

## 权益限制 {#entitlement-limits}

`bulk_edit` 是开关式的授权，许可证方面没有配额。每次运行的规模由商店设置 `max_products_per_edit` 限制。

## 健康检查 {#health-check}

当模块的数据表缺失时，模块会报告警告；否则报告运行正常。

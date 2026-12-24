---
id: inventory
title: "高级库存管理"
description: "按地点而不是按商品统计 WooCommerce 库存，用有记录的调拨在地点之间移动库存，并为每次变动保留审计日志。"
keywords:
  - woocommerce multi location stock
  - inventory transfers
  - stock audit log
  - low stock alerts
format: md
---
## 概述 {#overview}

高级库存管理按地点统计库存，而不只是按商品统计。在不止一个地方存放库存的商店（例如一家门店和一个仓库，或者几家分店）可以得到每个地点各自的库存数字；可以通过调拨在地点之间移动库存，每笔调拨都有自己的生命周期；审计日志会记录每一次变动及其原因；每天还会发出一封低库存提醒邮件。

这是一个高级模块。许可证包含 `inventory` 后，在 **Empora → 模块**中启用它；启用时会创建模块的三张表，并写入默认设置。

要通过扫描包装盒找到商品，请添加[条形码与 SKU 管理](/modules/reference/barcode)。它为每个商品或变体保存一个条码，并根据扫描结果查找商品。

## 可用性 {#availability}

| 项目 | 值 |
| --- | --- |
| 模块键 | `inventory` |
| 层级 | 高级 |
| 权益键 | `inventory` |
| 管理标签页 | `inventory`，位于**运营**下 |
| 启用选项 | `aiowc_module_enabled_inventory`（启用前为关闭） |
| REST 命名空间 | `aiowc/v1` |

## 设置 {#settings}

保存在合并的选项行 `aiowc_iv_settings` 中。这个前缀由一个旧前缀改名而来，旧前缀与 PDF 发票与装箱单模块的存储冲突；已有的安装会在升级后的第一次请求时，把按键存储的旧选项复制过来。

| 存储键 | 默认值 | 含义 |
| --- | --- | --- |
| `enable_multi_location` | `true` | 按地点统计库存。 |
| `enable_transfers` | `true` | 允许在地点之间调拨库存。 |
| `enable_audit_log` | `true` | 记录每一次库存变动。 |
| `enable_low_stock_alerts` | `true` | 发送低库存邮件。 |
| `low_stock_threshold` | `5` | 商品数量等于或低于这个值时，视为库存不足。 |
| `alert_email` | 网站管理员邮箱 | 低库存邮件的收件地址。 |
| `show_location_stock` | `false` | 在商品页面显示各地点的库存。 |
| `show_stock_status_label` | `true` | 在商店的商品列表中显示库存徽章。 |
| `enable_auto_sync` | `true` | 允许同步任务运行。 |
| `sync_interval` | `hourly` | `hourly`、`twicedaily` 或 `daily`；其他任何值都会回退为每小时。 |

## 管理界面 {#admin-screen}

**库存**标签页包含五个子标签页，当前打开的子标签页记录在 URL 中：**概览**、**地点**、**审计日志**、**调拨**和**设置**。五个子标签页都会调用下文的路由。

## REST API 端点 {#rest-api-endpoints}

由 `InventoryRest` 在 `rest_api_init` 上注册，并列在 REST 契约文件中。每个路由都要通过共用的 `manage_woocommerce` 权限检查；对于通过 cookie 进行身份验证的请求，这项检查还会验证 REST nonce。与插件的大部分路由不同，这些路由直接返回数据，而不是包装在共用的响应封装格式中，详见[已知不足](#known-gaps)。

| 方法 | 路径 | 用途 | 必需参数 |
| --- | --- | --- | --- |
| GET | `/inventory/summary` | 概览数据。 | – |
| GET | `/inventory/locations` | 列出地点；接受 `active_only`。 | – |
| POST | `/inventory/locations` | 创建地点；接受地址、联系方式、`is_default`、`is_active`、`priority`。 | `name` |
| GET | `/inventory/locations/{id}` | 读取一个地点。 | `id` |
| PUT | `/inventory/locations/{id}` | 更新一个地点。 | `id` |
| DELETE | `/inventory/locations/{id}` | 删除一个地点。 | `id` |
| GET | `/inventory/logs` | 审计日志；接受 `product_id`、`location_id`、`change_type`、`start_date`、`end_date`、`limit`、`offset`。 | – |
| POST | `/inventory/sync` | 立即运行库存同步。 | – |
| GET | `/inventory/low-stock` | 库存等于或低于某个阈值的商品；接受 `threshold`、`limit`。 | – |
| POST | `/inventory/products/{product_id}/adjust` | 调整库存；接受 `reason` 和 `location_id`。 | `product_id`、`quantity` |
| GET | `/inventory/products/{product_id}/history` | 单个商品的库存历史；接受 `limit`。 | `product_id` |
| GET | `/inventory/transfers` | 列出调拨；接受 `status`、`limit`、`offset`。 | – |
| POST | `/inventory/transfers` | 创建一笔调拨；接受 `notes`。 | `from_location_id`、`to_location_id`、`product_id`、`quantity` |
| GET | `/inventory/transfers/{id}` | 读取一笔调拨。 | `id` |
| POST | `/inventory/transfers/{id}/ship` | 把调拨转为运输中。 | `id` |
| POST | `/inventory/transfers/{id}/complete` | 完成一笔调拨。 | `id` |
| POST | `/inventory/transfers/{id}/cancel` | 取消一笔调拨；接受 `reason`。 | `id` |
| GET | `/inventory/settings` | 读取上述设置。 | – |
| POST | `/inventory/settings` | 更新上述设置。 | – |

调拨的状态有 `pending`、`in_transit`、`completed` 和 `cancelled`；只有待处理或运输中的调拨才能取消。

## WooCommerce 集成 {#woocommerce-integration}

模块已启用、且许可证授予该权益时，由 `registerHooks()` 挂载。

| 钩子 | 用途 |
| --- | --- |
| `woocommerce_product_set_stock` | 记录库存变动。 |
| `woocommerce_variation_set_stock` | 记录变体的库存变动。 |
| `woocommerce_order_status_changed` | 记录订单状态变化引起的库存变动。 |
| `admin_init` | 注册设置。 |
| `woocommerce_get_stock_html` | 替换库存提示信息。 |
| `woocommerce_after_add_to_cart_form` | 显示各地点的库存。 |
| `woocommerce_before_shop_loop_item_title` | 在商品列表中显示库存徽章。 |
| `manage_product_posts_columns` 和 `manage_product_posts_custom_column` | 在后台商品列表中添加库存列。 |
| `wp_enqueue_scripts` | 加载库存显示所需的资源文件。 |

## 数据库结构 {#database-schema}

模块启用时由 `Schema/DatabaseSchema.php` 创建。

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_inventory_locations` | 地点：名称、代码、地址、联系方式、默认标志、启用标志、优先级。 |
| `{prefix}aiowc_inventory_logs` | 库存变动记录，包括商品、地点、变动类型和原因。 |
| `{prefix}aiowc_inventory_transfers` | 地点之间的调拨及其状态。 |

## 后台任务 {#background-jobs}

在模块启用时注册，停用时取消安排。

| 钩子 | 计划 | 用途 |
| --- | --- | --- |
| `aiowc_inventory_low_stock_alerts` | 每天 | 把最多 100 个低库存商品通过邮件发送到 `alert_email`。`enable_low_stock_alerts` 关闭时立即返回。 |
| `aiowc_inventory_stock_sync` | 按 `sync_interval` | 核对库存水平，并处理停滞的调拨。`enable_auto_sync` 关闭时立即返回。 |
| `aiowc_inventory_cleanup` | 每天 | 删除超过 90 天的日志行，以及超过 180 天的已完成或已取消调拨。这两个期限都固定写在任务里。 |

## 权益限制 {#entitlement-limits}

该权益只是一个开关式的授权：没有 `inventory`，模块就保持锁定，上述内容都不会加载。代码中没有任何地方对地点、调拨或日志行施加许可证一方的配额。

## 已知不足 {#known-gaps}

模块的 REST 路由只返回数据本身，而插件的其余部分会把响应包装在共用的封装格式中。读取这些端点的客户端应当预期收到未经包装的响应体。

停用模块会取消其任务的安排，但三张表及其中的行都会保留，因此模块关闭后再开启，库存历史依然完好。

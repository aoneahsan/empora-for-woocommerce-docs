---
id: dropshipping
title: "代发货自动化"
description: "供应商管理：把商品对应到供应商，通过邮件、API 或 Webhook 自动转发订单，回写物流跟踪信息，并计算每个订单的利润。"
keywords:
  - woocommerce dropshipping
  - supplier management
  - order forwarding
  - dropship tracking
format: md
---
## 概述 {#overview}

代发货自动化模块管理为商店履行订单的供应商。每个商品都对应到一个供应商，并记录成本；有订单进来时，相关的商品行会转发给对应的供应商，一路跟踪到送达，物流单号也会回写到 WooCommerce 订单上。

由于每条对应关系都带有供应商的**成本**，模块可以报告每个订单的**利润**，也就是顾客付的钱减去供应商收的钱。代发货商店真正赖以经营的，正是这个数字。

供应商是通用的，不绑定任何一个平台。每个供应商都有一种通知方式：**邮件**、**API** 调用、**Webhook**，或者对只需打个电话的供应商使用**手动**方式。

它适合库存由别人保管和发货的商店。

## 可用性 {#availability}

| 项目 | 值 |
| --- | --- |
| 模块键 | `dropshipping` |
| 层级 | 高级 |
| 权益键 | `dropshipping` |
| 管理标签页 | `dropshipping` |
| 启用选项 | `aiowc_module_enabled_dropshipping`（开启前为关闭） |
| REST 命名空间 | `aiowc/v1` |

启用模块会创建下文的三张表，并安排它的任务。

`registerHooks()` 自己不检查许可证；权益检查由模块注册表集中进行。

## 设置 {#settings}

以 `aiowc_ds_` 前缀存储；除了 REST 设置路由之外，还会在 `admin_init` 时通过 WordPress 自己的设置 API 注册。

| 存储键 | 默认值 | 含义 |
| --- | --- | --- |
| `auto_forward` | `true` | 是否自动把订单转发给供应商。 |
| `auto_forward_statuses` | `['processing']` | 哪些订单状态会触发转发。 |
| `notify_supplier` | `true` | 是否通知供应商。 |
| `notification_method` | `email` | 供应商没有指定通知方式时使用的默认方式。 |
| `enable_inventory_sync` | `true` | 是否同步供应商库存。 |
| `sync_interval` | `hourly` | 同步的运行频率。 |
| `low_stock_threshold` | `5` | 供应商库存降到这个数量时即视为偏低。 |
| `default_margin_type` | `percentage` | 默认利润加成的表示方式：百分比或固定金额。 |
| `default_margin_value` | `20` | 默认利润加成，即在供应商成本之上加价 20%，除非商品另有设置。 |
| `order_email_template` | `''` | 通知供应商有新订单时使用的模板。**默认为空**。 |
| `tracking_email_template` | `''` | 发送物流跟踪更新时使用的模板。**默认为空**。 |

利润加成也可以按商品设置，覆盖 `default_margin_value`；除了这些默认值之外，商品的对应关系上也保存着加成类型和数值。

## 供应商 {#suppliers}

| 字段 | 含义 |
| --- | --- |
| `name`、`email`、`phone`、`website` | 供应商是谁，以及如何联系。 |
| `api_url`、`api_key`、`api_secret` | 通过 API 通知的供应商的凭据。**见下文的限制**。 |
| `notification_method` | `email`、`api`、`webhook` 或 `manual`。默认为邮件。 |
| `webhook_url` | Webhook 通知的发送地址。 |
| `default_shipping_method` | 供应商通常使用的发货方式。 |
| `processing_time_days` | 供应商需要多长时间处理，送达时间的估算就是据此得出的。 |
| 地址字段 | 供应商从哪里发货。 |
| `notes`、`is_active` | 内部备注，以及是否启用。 |

提供包括 `manual` 在内的四种通知方式，是一种实事求是的设计：并不是每个供应商都有 API，如果模块默认供应商都有 API，大多数真实的供应商就用不上它。

## 订单转发 {#order-forwarding}

订单状态改变时，模块会检查订单的商品行，并为每个供应商创建一个代发货订单，其中带有供应商的成本和数量。它的状态会依次经过 `pending`、`sent`、`confirmed`、`processing`、`shipped`、`delivered`，也可能变为 `cancelled` 或 `failed`。

转发也会作为后台任务运行，还可以用 `POST /dropshipping/orders/{wc_order_id}/forward` 为单个订单手动触发；供应商漏掉通知时，管理员用的就是这个方法。

## 物流跟踪 {#tracking}

代发货订单会记录物流单号、跟踪 URL、承运商和发货时间。跟踪信息通过 `POST /dropshipping/orders/{id}/tracking` 回写，因此供应商的回复会到达 WooCommerce 订单，再经由订单到达顾客。

## 利润 {#profit}

`GET /dropshipping/orders/{wc_order_id}/profit` 计算订单赚了多少：顾客的付款减去供应商的成本。成本保存在对应关系上，并会复制到代发货订单中，因此这个数字反映的是供应商**下单时**收取的价格，而不是现在的价格。

## 管理界面 {#admin-screen}

**代发货**标签页用于管理供应商和商品对应关系，列出代发货订单及其状态，转发订单，记录物流跟踪信息，并显示订单的利润。模块还会添加一个商品元框，用于把商品对应到供应商；在 WooCommerce 订单列表中添加一列；并在订单详情界面添加一个面板。

## REST API 端点 {#rest-api-endpoints}

所有路由都位于 `aiowc/v1` 下，以 `{ success, data, message }` 封装格式返回响应，并且需要管理员权限。

| 方法 | 路径 | 用途 | 必需参数 |
| --- | --- | --- | --- |
| GET | `/dropshipping/orders` | 所有代发货订单。 | – |
| POST | `/dropshipping/orders/{wc_order_id}/forward` | 把订单转发给它的供应商。 | `wc_order_id` |
| POST / PUT | `/dropshipping/orders/{id}/tracking` | 为代发货订单记录物流跟踪信息。 | `id`、`tracking_number` |
| GET | `/dropshipping/orders/{wc_order_id}/profit` | 订单的利润。 | `wc_order_id` |
| GET | `/dropshipping/stats` | 管理概览的汇总数据。 | – |
| POST | `/dropshipping/sync-inventory` | 立即运行库存同步。 | – |
| GET / PATCH / PUT / DELETE | `/dropshipping/suppliers/{id}` | 管理一个供应商。 | `id` |
| GET / POST | `/dropshipping/suppliers` | 列出和添加供应商。 | `name` |
| GET | `/dropshipping/products/{product_id}/mapping` | 商品的供应商对应关系。 | `product_id` |
| POST / PUT | `/dropshipping/products/{product_id}/mapping` | 把商品对应到供应商。 | `product_id`、`supplier_id` |
| DELETE | `/dropshipping/products/{product_id}/mapping` | 移除对应关系。 | `product_id` |
| GET | `/dropshipping/settings` | 读取设置。 | – |

## WooCommerce 集成 {#woocommerce-integration}

| 钩子 | 模块的作用 |
| --- | --- |
| `woocommerce_order_status_changed` | 把订单的商品行转发给对应的供应商。 |
| `add_meta_boxes` | 在商品界面添加供应商对应关系框。 |
| `woocommerce_process_product_meta` | 保存该对应关系。 |
| `woocommerce_admin_order_data_after_order_details` | 在订单界面显示代发货状态。 |
| `manage_shop_order_posts_custom_column` | 在订单列表中添加代发货列。 |
| `admin_init` | 注册设置。 |
| `admin_notices` | 在后台显示问题提示。 |

模块不注册任何短代码，也不在店面上显示任何内容：顾客永远看不出自己的订单是代发货的，而这正是目的所在。

## 数据库结构 {#database-schema}

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_dropship_suppliers` | 供应商：联系方式、API 凭据、通知方式和 Webhook URL、默认配送方式、处理时间、地址、备注、启用标记。 |
| `{prefix}aiowc_dropship_orders` | 每个订单的每个供应商一行：WooCommerce 订单和订单项、供应商及其订单 ID、商品和变体、数量、成本和总额、状态、物流单号、跟踪 URL 和承运商、发货时间。 |
| `{prefix}aiowc_dropship_products` | 商品与供应商的对应关系及其成本。 |

## 后台任务 {#background-jobs}

| 钩子 | 执行的工作 |
| --- | --- |
| 订单转发任务 | 把待处理的代发货订单发送给对应的供应商。 |
| `aiowc_dropshipping_sync_inventory` | 刷新供应商的库存水平。 |

两个任务都运行在 Action Scheduler 上，属于模块自己的组；同步任务在模块启用十分钟后才开始，以免与启用过程争抢资源。

## 供集成方使用的动作钩子 {#action-hooks-for-integrators}

| 钩子 | 触发时机 |
| --- | --- |
| `aiowc_track_event` | 模块被启用或停用时。 |

模块不触发任何供应商或订单事件，因此集成方无法对订单被转发或物流单号到达作出响应。

## 权益限制 {#entitlement-limits}

`dropshipping` 是开关式的授权，不限制供应商、对应关系或代发货订单的数量。

## 健康检查 {#health-check}

当模块的数据表缺失或 WooCommerce 未启用时，模块会报告警告；否则报告运行正常。

## 已知不足 {#known-gaps}

- 供应商的 API 密钥和私密密钥都**加密保存**（AES-256-GCM，密钥由网站的 `AUTH_KEY` 派生）。REST API 从不返回它们，读取供应商时只会得到 `api_key_set` / `api_secret_set` 两个布尔值；提交空值会保留已保存的值，而不会把它清除。如果凭据因网站更换了密钥或记录被篡改而无法解密，它会被拒绝使用，供应商也会显示为没有 API 集成。
- 🔴 加密密钥由 `AUTH_KEY` 派生。**更改这个常量会让所有已保存的供应商凭据都无法读取**，必须重新输入。许可证凭据本来就做了同样的取舍；这也是为什么网站的盐值应当作为备份的一部分妥善保管，而不是随意更换。
- **不附带任何平台集成**。这个模块是通用的供应商管理：没有 AliExpress、Spocket 或 CJ 导入器，也完全没有商品导入功能。商品照常在 WooCommerce 中创建，然后对应到供应商。
- 转发订单时，**顾客数据会发送给供应商**，至少包括收货地址，因为包裹由供应商寄出。这属于向第三方传输个人数据，应当写进商店的隐私声明。
- 模块不触发任何生命周期钩子，因此集成方只有轮询数据表，才能得知转发或物流跟踪的情况。
- 利润按订单计算，没有全店范围的利润报表。
- **两个邮件模板默认为空**，因此依赖邮件通知的商店应当先设置好模板，再开启自动转发。
- 利润加成设置描述的是在供应商成本之上预期的加价，但模块并不据此为商品定价：商品的售价照常在 WooCommerce 中设置，利润加成只用于报表，而不用于计算向顾客收取的金额。

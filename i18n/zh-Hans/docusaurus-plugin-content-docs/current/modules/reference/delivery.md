---
id: delivery
title: "配送日期与时段"
description: "让顾客在结账时选择配送日期和时间段，支持每周时段模板、按时段设置的容量和费用、不配送日期以及提醒。"
keywords:
  - woocommerce delivery date
  - delivery time slots
  - checkout delivery picker
  - delivery scheduling
format: md
---
## 概述 {#overview}

配送日期与时段模块让顾客选择订单的送达时间。顾客在结账时选择一个日期；如果配置了时段，还要再选一个时间段。所选内容会经过验证；时段带有费用时会计入费用；最后记录到订单上，因此会显示在订单界面、顾客的账户和订单邮件中。

时段是每周的模板，而不是带日期的记录行：一个时段表示的是“每周二，09:00 到 11:00，最多十个订单，两英镑”。某个日期要可供选择，必须满足以下条件：它所在的星期几设有时段，距今足够远、满足提前天数要求，在可预订范围之内，并且没有被设为不配送日期。

它适合自行配送、需要掌控送达时间的商店。

配送日期记录的是订单应在何时送达，而不是包裹在哪里。要在订单邮件和顾客账户中显示承运商和运单号，请添加[物流跟踪](/modules/reference/shipment-tracking)。

## 可用性 {#availability}

| 项目 | 值 |
| --- | --- |
| 模块键 | `delivery` |
| 层级 | 高级 |
| 权益键 | `delivery` |
| 管理标签页 | `delivery` |
| 启用选项 | `aiowc_module_enabled_delivery`（开启前为关闭） |
| REST 命名空间 | `aiowc/v1` |

启用模块会创建下文的三张表，写入默认值，并安排清理、提醒和时段生成任务。

`registerHooks()` 自己不检查许可证，也不读取任何启用设置：它会无条件注册 REST 路由、结账和订单处理程序以及任务监听器。权益检查是集中进行的：模块注册表只会为已启用且已授权的模块调用 `registerHooks()`。因此模块仍然受到正确的限制，只是没有第二道按设置控制的开关，无法在模块保持开启的情况下单独关闭结账字段。

## 设置 {#settings}

保存在合并的选项行 `aiowc_del_settings` 中。

| 存储键 | 默认值 | 含义 |
| --- | --- | --- |
| `enable_date_picker` | `true` | 是否在结账时显示日期字段。 |
| `enable_time_slots` | `true` | 是否在日期之外再提供时段选择。 |
| `lead_days` | `1` | 最早可选日期距今多少天。 |
| `max_days_ahead` | `30` | 顾客最多可以提前多久预订。 |
| `delivery_days` | `[1,2,3,4,5]` | 进行配送的星期几，以 JSON 字符串存储。星期一为 1。 |
| `slot_duration_minutes` | `120` | 自动生成的时段的时长。 |
| `max_orders_per_slot` | `10` | 自动生成的时段的容量。 |
| `cleanup_days` | `90` | 配送记录的保留时长。 |
| `reminder_hours_before` | `24` | 提醒在配送前多久发送。 |
| `enable_reminders` | `true` | 是否发送提醒。 |

`delivery_days` 以字面 JSON 字符串 `[1,2,3,4,5]` 存储，而不是数组，读取方会对它进行解码。向这个键写入真正的数组，结果将与存储的默认值不同。

## 选择配送时间 {#choosing-a-delivery}

结账处理程序会在订单备注之后添加日期和时段字段。提交时，`woocommerce_checkout_process` 验证所选内容，`woocommerce_cart_calculate_fees` 把时段的费用加入购物车，因此顾客在付款前就能在合计中看到配送费。`woocommerce_checkout_order_processed` 把所选日期和时段记录到订单上。

只有同时满足以下条件，某个日期才可供选择：它的星期几列在 `delivery_days` 中，距今至少 `lead_days` 天，距今不超过 `max_days_ahead` 天，并且不是不配送日期。某个时段在某一天接满 `max_orders` 个订单后，就不再为那一天提供。

这四项检查在**生成日历**时进行。对**提交的**选择所做的检查要求日期能够解析且不在过去，时段在那个星期几存在、没有被设为不配送，并且仍有容量；这时也会重新检查 `lead_days` 和 `max_days_ahead`，日期按商店的时区确定（见下文记录的变更）。

## 不配送日期 {#blackout-dates}

不配送日期会把某一天从日历中移除，并记录原因。标记为 `recurring_yearly` 的不配送日期每年在同一天生效，公共假日就是这样处理的。已经过去的非重复不配送日期由时段生成器删除。

## 管理界面 {#admin-screen}

**配送时段**标签页用于管理每周时段模板、不配送日期和模块设置，并列出订单及其分配的配送时间。时段按星期几创建，包括开始时间、结束时间、容量和费用。

## REST API 端点 {#rest-api-endpoints}

所有路由都位于 `aiowc/v1` 下，并以 `{ success, data, message }` 封装格式返回响应。

| 方法 | 路径 | 用途 | 权限 | 必需参数 |
| --- | --- | --- | --- | --- |
| GET | `/delivery/slots` | 所有时段模板。 | `manage_woocommerce` | – |
| POST | `/delivery/slots` | 创建时段模板。 | `manage_woocommerce` | `day_of_week`、`start_time`、`end_time` |
| PATCH / PUT / POST | `/delivery/slots/{id}` | 更新时段模板。 | `manage_woocommerce` | – |
| DELETE | `/delivery/slots/{id}` | 删除时段模板。 | `manage_woocommerce` | – |
| GET | `/delivery/shipping-methods` | 时段可以关联的配送方式。 | `manage_woocommerce` | – |
| GET | `/delivery/slots/{date}` | 某一天可用的时段及其剩余容量。 | 公开，有速率限制 | – |
| GET | `/delivery/available-dates` | 顾客可以选择的日期。 | 公开，有速率限制 | – |
| GET | `/delivery/blackout-dates` | 所有不配送日期。 | `manage_woocommerce` | – |
| POST | `/delivery/blackout-dates` | 添加不配送日期。 | `manage_woocommerce` | `date` |
| DELETE | `/delivery/blackout-dates/{id}` | 移除不配送日期。 | `manage_woocommerce` | – |
| POST | `/delivery/orders/{order_id}` | 为订单分配配送日期和时段。 | 需要 nonce，有速率限制 | `delivery_date`、`slot_id` |
| PATCH / PUT | `/delivery/orders/{order_id}` | 更改订单的配送日期和时段。 | `manage_woocommerce` | `delivery_date`、`slot_id` |
| GET | `/delivery/settings` | 读取模块设置。 | `manage_woocommerce` | – |
| PATCH / PUT / POST | `/delivery/settings` | 更新模块设置。 | `manage_woocommerce` | – |

两个公开读取路由有速率限制，因为结账页面会为未登录的访客调用它们。`POST /delivery/orders/{order_id}` 是店面自己的写入操作，需要有效的 REST nonce，并限制为每分钟 30 次请求；同一路径的 `PATCH` 和 `PUT` 形式则供管理员使用，需要 `manage_woocommerce`。

## WooCommerce 集成 {#woocommerce-integration}

| 钩子 | 模块的作用 |
| --- | --- |
| `woocommerce_after_order_notes` | 在结账页面绘制配送日期和时段字段。 |
| `woocommerce_checkout_process` | 验证所选日期和时段，拒绝无效的选择。 |
| `woocommerce_cart_calculate_fees` | 把时段的费用加入购物车合计。 |
| `woocommerce_checkout_order_processed` | 把配送安排记录到订单上。 |
| `woocommerce_thankyou` | 在已收到订单页面显示配送安排。 |
| `woocommerce_order_details_after_order_table` | 在订单详情页面显示配送安排，商品表格中也会显示。 |
| `woocommerce_email_after_order_table` | 把配送安排加入订单邮件。 |
| `woocommerce_view_order` | 在顾客的账户中显示配送安排。 |
| `woocommerce_my_account_my_orders_columns` | 在账户的订单列表中添加配送列。 |
| `woocommerce_admin_order_data_after_shipping_address` | 在后台订单界面的收货地址下方显示配送安排。 |
| `wp_enqueue_scripts` | 在结账页面加载日期选择器的资源。 |

## 数据库结构 {#database-schema}

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_delivery_slots` | 每周时段模板：星期几、开始和结束时间、容量、费用、适用的配送方式、启用标记。 |
| `{prefix}aiowc_delivery_orders` | 每个带配送安排的订单一行：日期、时段、预订时的时间段、收取的费用、顾客备注、状态。 |
| `{prefix}aiowc_delivery_blackout_dates` | 不配送的日期：日期、原因，以及是否每年重复。 |

配送记录在保存时段 ID 的同时也保存时间段，因此之后编辑时段模板，不会改写过去订单已经承诺的送达时间。

## 后台任务 {#background-jobs}

| 钩子 | 间隔 | 执行的工作 |
| --- | --- | --- |
| `aiowc_delivery_slot_cleanup` | 每天 | 删除早于 `cleanup_days` 的配送记录。 |
| `aiowc_delivery_reminder` | 每小时 | 给距离配送还有 `reminder_hours_before` 小时的顾客发送邮件。 |
| `aiowc_delivery_generate_slots` | 每天 | 为每个配送日创建默认时段模板，并删除已过去的不配送日期。 |

这些任务运行在 Action Scheduler 上，属于 `aiowc` 组。Action Scheduler 不可用时，安排任务的调用会直接返回，不做任何事。

## 供集成方使用的动作钩子 {#action-hooks-for-integrators}

| 钩子 | 触发时机 |
| --- | --- |
| `aiowc_track_event` | 模块被启用或停用时。 |

## 权益限制 {#entitlement-limits}

`delivery` 是开关式的授权，不限制时段、订单或不配送日期的数量。数量上的限制来自商店设置，即提前天数、可预订范围和每个时段的容量，另外还有公开读取路由的速率限制。

## 健康检查 {#health-check}

当模块的数据表缺失或 WooCommerce 未启用时，模块会报告警告；否则报告运行正常。模块被停用时，会报告它已停用。

## 已知不足 {#known-gaps}

- `enable_date_picker` 和 `enable_time_slots` 只控制结账字段；无论这两项如何设置，REST 路由都会响应。
- 管理员改期路由（`PUT`/`PATCH /delivery/orders/{id}`）有意**不**执行 `lead_days` 或 `max_days_ahead` 的限制。把订单改到提前天数以内，是商店经理正当的运营操作，因此这个范围只在顾客提交时执行，而不在员工更正时执行。

## 2026年9月13日的变更 {#changed-on-2026-09-13}

本页此前列出的五项不足现已解决。这里逐一写明，而不是悄悄删掉，因为本页曾经发布过它们，这些更正也应当能被找到：

- **时段生成器现在会运行**。`SlotGeneratorJob` 与清理任务和提醒任务一样，在模块启用时安排，在停用时取消安排。`slot_duration_minutes` 和 `max_orders_per_slot` 现在会用于生成时段，而不再只是手动输入的数值。已过去的不配送日期也由同一个任务清理，因此这些记录不会再不断累积。
- **提交日期时会重新检查 `lead_days` 和 `max_days_ahead`**，日期太近和太远会分别给出不同的提示。分配时段时也会执行这项检查，经典结账的 POST 请求正是在这里到达。日期选择器上的范围只是方便操作的提示，并不是真正的边界。
- **`GET /delivery/slots/{date}` 现在会参考 `delivery_days`**，与日历和下一个可用日期的查询保持一致，因此两者不会再对某一天能否配送得出不同结论。这项设置以前有四个各自独立的解码器，还有一条路径从不读取它；现在只有一个读取方。
- **配送日期按商店的时区确定**，而不是 UTC。存储的 `created_at` / `updated_at` 列仍然是 UTC，这一点没有变化，也是正确的：转换发生在确定日历日期的地方。
- 还有一项值得一提的行为变化：`getNextAvailableDate()` 现在会一直扫描到 `max_days_ahead`，而不是差一天就停下，这正是公布的范围一直以来所声称的。

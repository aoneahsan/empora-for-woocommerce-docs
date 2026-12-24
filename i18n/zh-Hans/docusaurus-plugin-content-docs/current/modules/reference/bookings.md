---
id: bookings
title: "预订与租赁"
description: "可预订商品：自动计算的可预订时间、员工/房间/设备等资源、按预订保存的时区、受控的状态机，以及可选的日历同步。"
keywords:
  - woocommerce bookings
  - appointment booking
  - booking resources
  - availability rules
format: md
---
## 概述 {#overview}

预订与租赁模块添加一种**可预订商品类型**：按时间段出售，而不是按库存件数出售。比如一次预约、一张餐桌、一个房间，或者一件租用一个周末的设备。

可预订时间是计算出来的，而不是存成一张列表。规则规定商品何时可以预订（全局、按商品或按资源设置），时段生成器再把这些规则转换成顾客实际看到的时段，并扣除已被占用的部分。预订的那一刻，冲突检测器还会再检查一次，因此两位顾客同时抢最后一个时段时，不会都抢到。

**资源**是一次预订要占用的东西：员工、房间、设备、车辆。每个资源都有容量，并且可以调整价格，因此预订资深发型师或大房间会更贵。

每个预订都带有**时区**，价格也按基础价、资源价和按人计价分别保存，因此日后仍能说清当时为什么收了这些钱。

它适用于预约、订位和租用。

带押金、归还和逾期费的租赁由[商品租赁](/modules/reference/rentals)负责；本模块出售的是时段。

## 可用性 {#availability}

| 项目 | 值 |
| --- | --- |
| 模块键 | `bookings` |
| 层级 | 高级 |
| 权益键 | `bookings` |
| 管理标签页 | `bookings` |
| 启用选项 | `aiowc_module_enabled_bookings`（开启前为关闭） |
| REST 命名空间 | `aiowc/v1` |
| 商品类型 | 可预订商品 |

启用模块会创建下文的表，并安排各项[后台任务](#background-jobs)。

`registerHooks()` 本身不检查许可证；权益关卡由模块注册表统一执行。它会注册商品类型、前台功能、任务、WooCommerce 邮件类、日历提供方以及邮件自动化触发器。

## 设置 {#settings}

四项模块级设置保存在选项 `aiowc_bkg_settings` 的一个设置包中。首次加载时，设置包按默认值写入，并导入商店此前手动写进旧选项 `aiowc_booking_settings` 的任何值。

| 键 | 默认值 | 作用 |
| --- | --- | --- |
| `expire_pending_after_minutes` | `30` | 未付款的待处理预订在过期任务释放时段之前保留多久，范围为 0–1440。`0` 表示关闭过期处理。 |
| `send_expiry_notification` | `false` | 待处理预订过期时，是否给顾客发邮件。 |
| `reminder_hours_before` | `[24, 2]` | 提醒邮件在预订开始前多少小时发出，最多三个值，每个值为 1–168。 |
| `log_retention_days` | `365` | 状态变更日志行保留多久，范围为 0–3650。`0` 表示关闭日志清理。 |

这些设置在管理界面的**设置**标签页中编辑，也可以通过 `/bookings/settings` 修改。其余配置都按商品、按资源和按可预订规则分别设置。Google Calendar 的密钥不在设置包中，见“日历同步”。

## 预订 {#the-booking}

| 字段 | 含义 |
| --- | --- |
| `start_datetime`、`end_datetime`、`all_day` | 预订的时间。 |
| `timezone` | 预订时所在的时区：每个预订单独保存，而不是默认推定。 |
| `duration_value`、`duration_unit` | 时长，以分钟、小时、天或周计。 |
| `persons` | 预订人数。 |
| `status` | `pending`、`confirmed`、`complete`、`cancelled`、`expired` 或 `no_show`。 |
| `payment_status` | `unpaid`、`paid`、`refunded` 或 `partial`。 |
| `base_price`、`resource_price`、`person_price`、`total_price` | 拆分成各部分的价格。 |
| `customer_*` | 邮箱、姓名和电话，访客预订也会记录。 |
| `notes`、`internal_notes` | 顾客的留言，以及员工的记录。**分开保存。** |
| `custom_fields` | 商店收集的其他任何信息，以 JSON 保存。 |
| `external_calendar_id`、`external_event_id`、`calendar_synced_at` | 关联的日历事件。 |
| `confirmed_at`、`cancelled_at`、`cancelled_by`、`cancellation_reason` | 发生了什么、由谁操作的审计记录。 |

为每个预订单独保存时区，而不是统一换算成商店的时区，才能让预订在夏令时切换之后依然保持原意。

## 资源 {#resources}

| 字段 | 含义 |
| --- | --- |
| `type` | `staff`、`room`、`equipment`、`vehicle` 或 `custom`。 |
| `capacity` | 同一时间能服务多少个预订。 |
| `price_modifier_type`、`price_modifier` | `none`、`fixed`、`percent` 或 `multiply`，以及相应的数额。 |
| `availability_override` | 该资源专属的规则，以 JSON 保存。 |
| `display_order`、`is_active` | 显示方式，以及是否提供。 |

预订通过关联表与资源相连，因此一个预订可以占用多个资源。

## 可预订规则 {#availability-rules}

每条规则都有一个**范围**：`global`、`product` 或 `resource`。这样商店只需设置一次通用的营业时间，再在某个商品或某位员工有所不同时单独覆盖。

## 状态机 {#status-machine}

状态变更要经过状态机，而不能随意设置，每次状态转换都会写入日志，可以在 `/bookings/{id}/logs` 读取。顾客能否取消由 `aiowc_booking_cancellation_allowed` 过滤器决定，因此商店可以设定自己的取消期限。

## 日历同步 {#calendar-sync}

**设置**标签页中有一张 **Google 日历**卡片。填入您自己的 Google Cloud 项目中 OAuth 客户端的 ID 和密钥，连接 Google 账户，再选择一个日历。密钥和令牌加密保存在选项 `aiowc_booking_calendar` 中。

已付款的预订一经确认就会出现在该日历中，改期时随之移动，取消或过期时随之移除。每小时运行的任务会重试失败的更新。

开启**此日历的忙碌时段不接受预订**后，顾客无法预订与该日历中其他活动冲突的时间。忙碌时段每小时重新读取一次。断开连接后，这些时段会重新开放，日历中已有的活动保持不变。

## 管理界面 {#admin-screen}

**预订**标签页列出所有预订，可以逐个或批量确认、取消、完成、改期，或标记为未到场；管理资源和可预订规则；显示统计数据；导出预订；以及查看预订的状态变更日志。它的**设置**标签页用于编辑上述四项设置。它的**租赁**标签页已不再管理租赁：页面上说明，租赁库存、押金、归还和逾期费用都属于[商品租赁](/modules/reference/rentals)，并链接到那里。一项**诊断**服务为模块自身配置的检查提供支持。

## REST API 端点 {#rest-api-endpoints}

所有路由都位于 `aiowc/v1` 下，并以 `{ success, data, message }` 封装格式返回响应。

### 管理员路由：`manage_woocommerce` {#administrator-routes--manage_woocommerce}

| 方法 | 路径 | 用途 |
| --- | --- | --- |
| GET / POST | `/bookings` | 列出和创建预订。 |
| GET / PATCH / DELETE | `/bookings/{id}` | 管理一个预订。 |
| POST | `/bookings/{id}/confirm` | 确认预订。 |
| POST | `/bookings/{id}/cancel` | 取消预订。 |
| POST | `/bookings/{id}/complete` | 标记为已完成。 |
| POST | `/bookings/{id}/no-show` | 标记顾客未到场。 |
| POST | `/bookings/{id}/reschedule` | 改期。 |
| GET | `/bookings/{id}/logs` | 状态变更历史。 |
| GET | `/bookings/diagnostics` | 模块自身的健康详情。 |
| POST | `/bookings/bulk/confirm` / `/bulk/cancel` | 同时处理多个预订。 |
| GET | `/bookings/export` | 导出预订。 |
| GET / POST / PUT / PATCH | `/bookings/settings` | 读取设置包；只写入请求中发送的键。 |
| GET | `/bookings/statistics` | 计数和合计。 |
| GET / PATCH | `/bookings/calendar` | 读取或更改日历连接。 |
| GET | `/bookings/calendar/calendars` | 已连接账户可以使用的日历。 |
| POST | `/bookings/calendar/connect` / `/sync` / `/disconnect` | 连接账户、立即同步或断开连接。 |
| GET / POST | `/bookings/resources` | 列出和创建资源。 |
| GET / PATCH / DELETE | `/bookings/resources/{id}` | 管理一个资源。 |
| POST | `/bookings/resources/reorder` | 更改资源的显示顺序。 |
| GET / POST | `/bookings/rules` | 列出和创建可预订规则。 |
| GET / PATCH / DELETE | `/bookings/rules/{id}` | 管理一条规则。 |

### 顾客路由 {#customer-routes}

| 方法 | 路径 | 用途 | 权限 | 必需参数 |
| --- | --- | --- | --- | --- |
| GET | `/public/bookings/slots` | 某个商品在一段日期范围内的可预订时段。 | 公开，有速率限制 | `productId`、`startDate`、`endDate` |
| GET | `/public/bookings/resources` | 某个商品提供的资源。 | 公开，有速率限制 | `productId` |
| POST | `/public/bookings/price` | 为拟定的预订计算价格。 | 公开，有速率限制 | – |
| GET | `/public/bookings/my-bookings` | 调用方自己的预订。 | 顾客检查 | – |
| GET | `/public/bookings/{id}` | 调用方的某一个预订。 | 顾客检查 | `id` |
| POST | `/public/bookings/{id}/cancel` | 取消自己的预订。 | 顾客检查 | `id` |
| POST | `/public/bookings/{id}/reschedule` | 为自己的预订改期。 | 顾客检查 | `id`、`startDatetime`、`endDatetime` |

三个带有预订 ID 的顾客路由都会执行**顾客权限检查**，因此顾客无法通过猜测 ID 来读取或修改不属于自己的预订。

## WooCommerce 集成 {#woocommerce-integration}

| 方面 | 钩子 |
| --- | --- |
| 商品类型 | `product_type_selector`、`product_type_options`、`woocommerce_product_class`、`woocommerce_product_data_tabs` / `_panels`、`woocommerce_process_product_meta` |
| 商品页面 | `woocommerce_before_add_to_cart_button`、`woocommerce_product_single_add_to_cart_text`、`woocommerce_quantity_input_args` / `_classes` |
| 购物车 | `woocommerce_add_to_cart_validation`、`_add_cart_item_data`、`_cart_id`、`_get_item_data`、`_before_calculate_totals`、`_check_cart_items` |
| 结账 | `woocommerce_checkout_process`、`woocommerce_checkout_create_order_line_item` |
| 订单状态 | `woocommerce_order_status_processing`、`_completed`、`_cancelled`、`_failed`、`_refunded` |
| 账户 | `woocommerce_account_menu_items`、`woocommerce_account_bookings_endpoint` |
| 邮件 | `woocommerce_email_classes`：模块以真正的 WooCommerce 邮件类提供确认、取消和提醒邮件，因此可以在 WooCommerce 自己的邮件设置中编辑 |
| 订单显示 | `woocommerce_order_item_meta_end` |

**短代码**：`[aiowc_booking_calendar]`、`[aiowc_booking_search]` 和 `[aiowc_my_bookings]`。

`woocommerce_cart_id` 值得注意：它让每个预订都成为购物车中单独的一行，因此同一商品的两个不同时段不会合并成数量为 2 的一行。

## 数据库结构 {#database-schema}

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_bookings` | 预订本身，如上文所述。 |
| `{prefix}aiowc_booking_resources` | 资源：类型、容量、价格调整、可预订时间覆盖。 |
| `{prefix}aiowc_booking_resource_assignments` | 每个预订占用哪些资源。 |
| `{prefix}aiowc_booking_availability_rules` | 何时可以预订，范围为全局、按商品或按资源。 |
| `{prefix}aiowc_booking_logs` | 每一次状态转换，包括操作人和原因。 |
| `{prefix}aiowc_rental_inventory` | 由本模块保存的租赁库存。 |
| `{prefix}aiowc_rental_reservations` | 由本模块保存的租赁预留。 |

最后两张是旧表。**租赁由[商品租赁](/modules/reference/rentals)负责**：本模块不再读写它们，商品租赁模块会把其中的预留一次性复制到自己的表中（见该页面）。这两张表会保留，永远不会被修改或删除。

## 后台任务 {#background-jobs}

| 钩子 | 间隔 | 执行的工作 |
| --- | --- | --- |
| `aiowc_booking_expiry` | 每 15 分钟 | 让从未付款的待处理预订过期。 |
| `aiowc_booking_reminder` | 每 15 分钟 | 为即将到来的预订发送提醒。 |
| `aiowc_booking_calendar_sync` | 每小时 | 连接日历期间，重试失败的日历更新，并重新读取忙碌时段。 |
| `aiowc_booking_cleanup` | 每天 | 清理旧的日志行。 |

每 15 分钟运行的过期任务负责释放被放弃的结账所占用的时段，所以它的运行频率远高于其他任务。

## 供集成方使用的动作钩子 {#action-hooks-for-integrators}

生命周期：`aiowc_booking_created`、`_confirmed`、`_cancelled`、`_completed`、`_rescheduled`、`_no_show`、`_expired`、`_reminder_sent`。

过滤器：`aiowc_booking_cancellation_allowed`、`aiowc_booking_max_cart_age`、`aiowc_customer_booking_actions`，以及三个分别用于提醒邮件数据、内容和邮件头的过滤器。

此外还有 `aiowc_booking_cleanup_complete`、`aiowc_booking_calendar_sync_complete` 和 `aiowc_email_automation_trigger`。

## 权益限制 {#entitlement-limits}

`bookings` 是开关式的授权，不限制预订、资源或规则的数量。

## 健康检查 {#health-check}

当模块的数据表缺失或 WooCommerce 未启用时，模块会报告警告；否则报告运行正常。诊断服务提供更详细的信息。

## 已知不足 {#known-gaps}

- 默认的取消期限不是一项设置，而是按规则、按商品，或通过 `aiowc_booking_cancellation_allowed` 来设定。
- 预订直接在预订行中保存顾客的姓名、邮箱和电话，访客预订也不例外。这些顾客个人数据位于 WooCommerce 自己的订单表之外，应当纳入数据保留政策。

---
id: rentals
title: "商品租赁：取货、归还与费用"
sidebar_label: "商品租赁"
description: "按天、按周或按月出租商品：结账时收取押金，预留日期并带有整备时间，归还时计算逾期费和损坏费。"
keywords:
  - woocommerce rentals
  - equipment hire
  - rental deposit
  - rental calendar
format: md
---
## 概述 {#overview}

商品租赁模块按时段出租商品，而不是直接卖断。顾客选择开始和结束日期，模块根据商品的租期设置计算租金，收取押金，并跟踪这件物品直到归还。

它与预订的区别在于租期**结束之后**发生的事。一次租赁有预计归还日期和实际归还日期；登记归还时，模块根据超出的天数计算逾期费用。还可以为这次租赁登记损坏赔偿费，押金也有自己的状态，可以标为在押、已退还或已扣留。

可租情况以每个商品的已预留日期日历来表示；管理员为维护而封锁日期，用的也是这个日历：同一个机制，只是封锁类型不同。

它适合租赁业务：设备、服装、车辆、派对用品。

## 可用性 {#availability}

| 项目 | 值 |
| --- | --- |
| 模块键 | `rentals` |
| 层级 | 高级 |
| 权益键 | `rentals` |
| 管理标签页 | `rentals` |
| 启用选项 | `aiowc_module_enabled_rentals`（开启前为关闭） |
| REST 命名空间 | `aiowc/v1` |

启用模块会创建下文的三张表，写入默认设置，并安排两个任务。

`registerHooks()` 本身不检查许可证；模块注册表会在调用它之前统一执行权益关卡检查。

## 设置 {#settings}

保存在合并的选项行 `aiowc_rt_settings` 中。

| 存储键 | 默认值 | 含义 |
| --- | --- | --- |
| `enable_daily_rentals` | `true` | 是否提供按天租用。 |
| `enable_weekly_rentals` | `true` | 是否提供按周租用。 |
| `enable_monthly_rentals` | `true` | 是否提供按月租用。 |
| `default_rental_period` | `daily` | 商品最初使用哪种租期。 |
| `min_rental_days` | `1` | 接受的最短租用天数。 |
| `max_rental_days` | `30` | 接受的最长租用天数。 |
| `require_deposit` | `true` | 是否收取押金。 |
| `default_deposit_percent` | `20` | 押金占租金的百分比。 |
| `enable_late_fees` | `true` | 逾期归还是否收费。 |
| `late_fee_daily_percent` | `5` | 每天的逾期费用，按百分比计。 |
| `reminder_days_before` | `2` | 在归还日期之前多少天发出提醒。 |
| `buffer_days_between` | `1` | 两次租用之间空出的天数，用于清洁和周转。 |
| `allow_same_day_pickup` | `false` | 是否允许当天开始租用。**默认关闭。** |
| `show_availability_calendar` | `true` | 是否在商品页面显示日历。 |
| `auto_mark_overdue_days` | `1` | 超过归还日期多少天后，把租赁标记为逾期。 |

`buffer_days_between` 是让它有别于简单日历的那项设置：没有它，一位顾客的归还日期和下一位顾客的取货日期可能是同一天。

## 租期 {#rental-periods}

每个商品都有自己的租期记录行，因此定价按商品设置，而不是全局统一：

| 字段 | 含义 |
| --- | --- |
| `period_type` | `daily`、`weekly` 或 `monthly`。 |
| `price` | 一个租期的价格。 |
| `min_duration`、`max_duration` | 可以租用多少个租期。 |
| `deposit_percent`、`deposit_fixed` | 押金，按百分比或固定金额计。 |
| `late_fee_percent`、`late_fee_fixed` | 逾期费用，同样按百分比或固定金额计。 |
| `is_active` | 是否提供这个租期。 |

按商品设置的值会覆盖模块默认值，因此贵重物品可以收取比目录中其他商品更高的押金。

## 租赁记录 {#the-rental}

| 字段 | 含义 |
| --- | --- |
| `rental_start`、`rental_end` | 预订时的租用时段。 |
| `actual_return_date` | 物品实际归还的时间。租出期间为空。 |
| `status` | 租赁处于生命周期的哪个阶段。创建时为 `pending`。 |
| `rental_price` | 租金。 |
| `deposit_amount`、`deposit_status` | 押金金额，以及押金处于在押、已退还还是已扣留状态。 |
| `late_fee`、`damage_fee` | 事后加收的费用。 |
| `late_fee_order_id`、`damage_fee_order_id` | 收取每项费用的 WooCommerce 订单，创建之后才有。 |
| `legacy_reservation_id` | 这一行复制自的预订模块预留记录（如有），值唯一。 |
| `pickup_location`、`return_location` | 取货和归还的地点，两者可以不同。 |
| `notes` | 为这次租用记录的任何备注。 |

## 收取逾期费用和损坏赔偿费 {#charging-late-and-damage-fees}

通过 `/rentals/{id}/return` 登记归还时，每项不为零的费用都会成为**一个单独的新 WooCommerce 订单**，并与这次租赁以及租赁所来自的订单关联：

- 一条以该费用命名的费用行，顾客、地址和币种都从原订单复制；
- 订单元数据 `_aiowc_rental_id`、`_aiowc_rental_original_order_id` 和 `_aiowc_rental_fee_kind`，并在两个订单上各添加一条订单备注；
- 状态为**待付款**，并发送 WooCommerce 自带的顾客发票邮件，邮件中带有订单付款链接。

原订单的总额不会改变。每项费用在每次租赁中最多创建一次：写入订单之前，会先占用租赁的 `late_fee_order_id` / `damage_fee_order_id` 列，因此即使一次归还被处理两次，或者两个请求同时到达，每项费用也只会产生一个订单。没有关联订单或顾客的租赁，只会把费用记在租赁记录行上，路由的响应也会说明这一点。归还路由以 `feeOrders` 响应，给出每种费用的处理结果。

这些费用**默认不计税**。需要为其计税的商店，可以通过 `aiowc_rental_fee_tax_status` 过滤器返回一个税费状态（默认为 `'none'`；过滤器会收到费用种类和这次租赁）。

模块只通过 WooCommerce 订单收费。它没有注册自己的支付网关，[Square](/modules/reference/square) 模块也没有。

## 从预订模块复制过来的租赁 {#rentals-copied-from-bookings}

租赁由商品租赁模块负责。[预订与租赁](/modules/reference/bookings)模块记录在 `aiowc_rental_reservations` 中的租赁预留会被复制过来：每加载一次管理页面复制一批有上限的数据，直到整个过程完成：

- 每条预留成为一行 `aiowc_rentals`，商品取自预留对应的库存物品，订单和顾客取自预订；仍处于已预留或已租出状态的预留，还会在日历中占用它的日期；
- `aiowc_rental_inventory` 的行不会被复制（本模块从商品自身的库存读取可租数量），但它们的数量会记录在运行摘要（选项 `aiowc_rentals_legacy_migration`）中，方便商店核对库存；
- 旧表只会被读取，永远不会被修改、删除或清空；`legacy_reservation_id` 保证再次运行时不会复制任何内容。

## 可租日历 {#the-availability-calendar}

每个已预留的日期是一行记录，写明商品、预留数量和**封锁类型**，封锁类型默认为 `rental`。管理员封锁日期时，写入的是另一种封锁类型的行，因此维护和租用共用一个日历，同时仍能区分开来。

## 管理界面 {#admin-screen}

**租赁**标签页列出租赁并显示概览，可以登记归还、取消租赁、管理每个商品的租期、封锁和解除封锁日期，以及编辑十五项设置。

## REST API 端点 {#rest-api-endpoints}

所有路由都位于 `aiowc/v1` 下，并以 `{ success, data, message }` 封装格式响应。

| 方法 | 路径 | 用途 | 权限 | 必需参数 |
| --- | --- | --- | --- | --- |
| GET | `/rentals` | 所有租赁。 | `manage_woocommerce` | – |
| GET | `/rentals/{id}` | 单个租赁。 | `manage_woocommerce` | `id` |
| PATCH / PUT / POST | `/rentals/{id}` | 更新一个租赁。 | `manage_woocommerce` | `id` |
| POST | `/rentals/{id}/return` | 登记归还。 | `manage_woocommerce` | `id`、`return_date` |
| POST | `/rentals/{id}/cancel` | 取消一个租赁。 | `manage_woocommerce` | `id` |
| POST | `/rentals/quote` | 计算所选日期的租赁价格；公开，有频率限制。 | 公开，有频率限制 | `product_id`, `start`, `end`, `period` |
| GET | `/rentals/overview` | 数量和总额。 | `manage_woocommerce` | – |
| GET / POST | `/rentals/products/{product_id}/periods` | 读取和设置商品的租期。 | `manage_woocommerce` | `product_id`，写入时还需要 `periods` |
| POST / DELETE | `/rentals/products/{product_id}/block-dates` | 封锁和解除封锁日期。 | `manage_woocommerce` | `product_id`、`start_date`、`end_date` |
| GET / PATCH / PUT / POST | `/rentals/settings` | 读取和写入设置。 | `manage_woocommerce` | – |
| GET | `/rentals/my-rentals` | 调用者自己的租赁。 | 已登录用户 | – |
| GET | `/rentals/products/{product_id}/calendar` | 商品某个月的可租情况。 | 公开，有速率限制 | `product_id`、`month` |
| GET | `/rentals/products/{product_id}/options` | 商品的租赁选项。 | 公开，有速率限制 | `product_id` |
| POST | `/rentals/check-availability` | 某个时段是否空闲。 | 公开，有速率限制 | `product_id`、`start_date`、`end_date` |
| POST | `/rentals/calculate-price` | 为拟定的租用计算价格。 | 公开，有速率限制 | `product_id`、`period_type`、`duration` |

没有创建路由：租赁由顾客购买时产生，而不是由管理员提交创建。

## WooCommerce 集成 {#woocommerce-integration}

| 钩子 | 模块的作用 |
| --- | --- |
| `woocommerce_before_add_to_cart_button` | 显示日期选择器和可租日历。 |
| `woocommerce_add_to_cart_validation` | 拒绝日期不可租或超出范围的租用。 |
| `woocommerce_add_cart_item_data` | 把所选日期存入购物车项目。 |
| `woocommerce_get_item_data` | 在购物车和结账页面显示租用时段。 |
| `woocommerce_checkout_create_order_line_item` | 把租用信息写入订单行。 |
| `woocommerce_order_status_processing` / `_completed` | 创建租赁并预留日期。 |
| `wp_enqueue_scripts` | 加载日历的资源文件。 |

模块**没有注册短代码**，也不添加商品类型：任何商品只要设置了租期，就可以出租。

## 数据库结构 {#database-schema}

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_rentals` | 各次租用：订单和订单项、商品、顾客、数量、预订时的时段和实际归还时的时段、状态、价格、押金及其状态、逾期费用和损坏赔偿费以及收取它们的订单、取货和归还地点、备注，以及旧版预留 ID。 |
| `{prefix}aiowc_rental_periods` | 按商品设置的定价：租期类型、价格、时长上下限，以及按百分比或固定金额计的押金和逾期费用。 |
| `{prefix}aiowc_rental_calendar` | 每个已预留的日期一行：商品、租赁、日期、预留数量和封锁类型。 |

## 后台任务 {#background-jobs}

| 钩子 | 间隔 | 执行的工作 |
| --- | --- | --- |
| `aiowc_rentals_return_reminders` | 每小时 | 提醒距离归还日期还有 `reminder_days_before` 天的顾客。 |
| `aiowc_rentals_process_overdue` | 每天 | 把超过归还日期 `auto_mark_overdue_days` 天的租赁状态设为 `overdue`，并为每一条触发 `aiowc_rental_overdue`。它不计算任何费用。 |

两个任务都运行在 WP-Cron 上。逾期任务的首次运行比模块启用时间晚三小时，提醒任务晚一小时，因此两者不会同时运行。

## 供集成方使用的动作钩子 {#action-hooks-for-integrators}

| 钩子 | 触发时机 |
| --- | --- |
| `aiowc_rental_overdue` | 租赁超过归还日期时。 |
| `aiowc_rental_return_reminder` | 需要发送归还提醒时。 |
| `aiowc_rental_fee_tax_status` | 过滤器：费用行的税费状态。默认为 `none`。 |
| `aiowc_track_event` | 模块被启用或停用时。 |

## 权益限制 {#entitlement-limits}

`rentals` 是开关式的授权，不限制租赁、租期或日历行的数量。时长上下限和各项费用都是商店自己的设置。

## 健康检查 {#health-check}

当模块的数据表缺失或 WooCommerce 未启用时，模块会报告警告；否则报告运行正常。模块被停用时，会报告它已停用。

## 已知不足 {#known-gaps}

- 逾期费用在登记归还时计算：依据商品的租期设置；如果租期没有设置，则依据 `late_fee_daily_percent`。费用订单要等顾客付款；模块本身不会收款。
- 同样，`deposit_status` 记录的是押金应当如何处理（在押、退还或扣留），但模块不会为此实际转移资金。
- 由于费用在归还时才计算，已经逾期但**尚未归还**的租赁，其 `late_fee` 显示为零。顾客累计欠下的金额，要等物品归还后才能看到。
- 可租日历每个已预留的日期占一行，因此热门商品的长期租用会产生大量行，而且没有归档过去日期的任务。
- 没有创建路由，因此通过电话接下的租赁，必须作为 WooCommerce 订单录入，而不能直接登记。

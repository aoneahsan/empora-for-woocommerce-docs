---
id: subscriptions
title: "订阅：WooCommerce 定期扣款"
sidebar_label: "订阅"
description: "定期扣款：支持试用期、开通费、定期续订、有记录的重试计划、受保护的状态机，以及顾客自助管理。"
keywords:
  - woocommerce subscriptions
  - recurring payments
  - subscription renewals
  - payment retries
format: md
---
## 概述 {#overview}

订阅模块添加一种订阅商品类型，以及让定期付款持续运转的整套机制：计费周期和间隔、可选的免费试用、可选的开通费，以及续订任务据以工作的下次扣款日期。

每次续订都会创建一个新的 WooCommerce 订单，并使用已保存的支付网关令牌扣款。扣款失败时，订阅不会就此停止：**重试计划**会继续尝试，每次尝试都连同结果和支付网关的响应一起记录下来，因此一次失败留下的是完整的历史，而不只是一个结果。

每次状态变更都会连同原因和操作者写入专门的日志，而且状态转换必须经过一道检查，不能随意设置。

顾客可以在自己的账户中管理订阅：取消、暂停、恢复，以及更新进行中订阅的账单地址或收货地址。

它适合按周期销售任何商品的商店。

## 可用性 {#availability}

| 项目 | 值 |
| --- | --- |
| 模块键 | `subscriptions` |
| 层级 | 高级 |
| 权益键 | `subscriptions` |
| 管理标签页 | `subscriptions` |
| 启用选项 | `aiowc_module_enabled_subscriptions`（开启前为关闭） |
| REST 命名空间 | `aiowc/v1` |
| 商品类型 | 订阅 |

启用模块会创建下文的四张表，并安排它的任务。

`registerHooks()` 本身不检查许可证；权益关卡由模块注册表统一执行。它会注册商品类型、前台功能、任务以及邮件自动化触发器。

## 设置 {#settings}

这个模块没有声明 `DEFAULTS` 常量。它的设置通过 `GET`/`PUT /subscriptions/settings` 读取和写入。

## 订阅记录 {#the-subscription}

| 字段 | 含义 |
| --- | --- |
| `status` | 订阅当前所处的生命周期阶段。创建时为 `pending`。 |
| `parent_order_id`、`last_order_id` | 创建订阅的订单，以及最近一次续订的订单。 |
| `start_date`、`trial_end_date`、`next_payment_date`、`end_date` | 时间安排。 |
| `billing_period`、`billing_interval` | 默认是每 `1` 个 `month`，因此“每 3 个月”就是周期加上间隔的组合。 |
| `recurring_total`、`recurring_tax`、`recurring_shipping` | 周期性收取的金额，与开通费分开保存。 |
| `signup_fee` | 只在开始时收取一次。 |
| `payment_method`、`payment_token` | 支付网关及**其令牌**，而不是卡片信息。 |
| `billing_address`、`shipping_address` | 保存在订阅上，因此修改地址会作用于以后的续订，而不影响过去的订单。 |
| `requires_manual_renewal` | 在支付网关无法自动扣款时设置。 |
| `retry_count` | 已经进行了多少次挽回尝试。 |

保存 `payment_token` 而不是卡片数据，是正确的做法：令牌由支付网关签发，插件本身从不持有支付工具。

## 续订与重试 {#renewals-and-retries}

续订任务创建续订订单并扣款。扣款失败时，由重试表接手：每次尝试都会记录尝试次数、计划时间和实际尝试时间、结果，以及支付网关的响应。

`requires_manual_renewal` 是一个坦诚的兜底方案：不支持基于令牌扣款的支付网关无法自动扣款，订阅会明确标出这一点，而不是每个周期都悄无声息地失败。

管理员也可以在后台通过 `POST /subscriptions/{id}/force-renewal` 强制续订，这正是管理员手动挽回订阅时使用的方法。

## 状态处理 {#status-handling}

状态转换由 `aiowc_subscription_can_transition` 过滤器把关，因此商店可以拒绝自己的规则不允许的转换。每次变更都会在状态日志中写入一行，记录原状态和新状态、原因以及操作者。

可以通过 `aiowc_subscription_filter_payment_gateways` 按订阅筛选支付网关，模块还会过滤 `woocommerce_available_payment_gateways`，因此不支持定期付款的支付网关不会出现在订阅购买的选项中。

## 报表 {#reporting}

`GET /subscriptions/overview` 根据全部订阅计算**月度经常性收入**和**流失率**（即取消数占取消数与有效订阅数之和的比例），同时给出按状态统计的数量。这是从数据中推导出的真正报表，而不只是行数统计。

## 管理界面 {#admin-screen}

**订阅**标签页列出所有订阅，并显示包含 MRR 和流失率的概览；可以对单个订阅执行取消、暂停、恢复、改期和强制续订；可以查看它的订单、状态历史和重试历史；还可以编辑设置。另有一个**诊断**路由，报告模块自身的配置状态。

## REST API 端点 {#rest-api-endpoints}

所有路由都位于 `aiowc/v1` 下，并以 `{ success, data, message }` 封装格式响应。

### 管理员路由：`manage_woocommerce` {#administrator-routes--manage_woocommerce}

| 方法 | 路径 | 用途 | 必需参数 |
| --- | --- | --- | --- |
| GET | `/subscriptions` | 所有订阅。 | – |
| GET | `/subscriptions/{id}` | 单个订阅。 | `id` |
| POST | `/subscriptions/{id}/cancel` | 取消订阅。 | `id` |
| POST | `/subscriptions/{id}/pause` | 暂停订阅。 | `id` |
| POST | `/subscriptions/{id}/resume` | 恢复订阅。 | `id` |
| POST | `/subscriptions/{id}/reschedule` | 调整下次扣款日期。 | `id`、`next_payment_date` |
| POST | `/subscriptions/{id}/force-renewal` | 立即续订。 | `id` |
| GET | `/subscriptions/{id}/orders` | 它的订单。 | `id` |
| GET | `/subscriptions/{id}/status-history` | 它的状态日志。 | `id` |
| GET | `/subscriptions/{id}/retry-history` | 它的扣款尝试记录。 | `id` |
| POST | `/subscriptions/cleanup` | 立即运行清理。 | – |
| GET | `/subscriptions/overview` | MRR、流失率和各状态数量。 | – |
| GET | `/subscriptions/diagnostics` | 模块自身的健康详情。 | – |
| GET / PATCH / PUT / POST | `/subscriptions/settings` | 读取和写入设置。 | – |

### 顾客路由：顾客权限检查 {#customer-routes--customer-permission-check}

| 方法 | 路径 | 用途 |
| --- | --- | --- |
| GET | `/subscriptions/me` | 调用者的订阅。 |
| GET | `/subscriptions/me/{id}` | 调用者的某个订阅。 |
| POST | `/subscriptions/me/{id}/cancel` | 取消自己的订阅。 |
| POST | `/subscriptions/me/{id}/pause` | 暂停自己的订阅。 |
| POST | `/subscriptions/me/{id}/resume` | 恢复自己的订阅。 |
| PATCH / PUT / POST | `/subscriptions/me/{id}/billing-address` | 更新账单地址。 |
| PATCH / PUT / POST | `/subscriptions/me/{id}/shipping-address` | 更新收货地址。 |

顾客路由是单独的 `/me/` 分支，受顾客权限检查保护，而不是放宽了权限的管理员路由。正是这种分离，防止了顾客通过猜测 ID 读取别人的订阅。

## WooCommerce 集成 {#woocommerce-integration}

| 方面 | 钩子 |
| --- | --- |
| 商品类型 | `product_type_selector`、`woocommerce_product_class`、`woocommerce_product_data_tabs` / `_panels`、`woocommerce_product_options_general_product_data`、`woocommerce_process_product_meta_subscription` |
| 商品页面 | `woocommerce_subscription_add_to_cart` |
| 购物车 | `woocommerce_add_cart_item_data`、`_get_cart_item_from_session`、`_add_to_cart_validation`、`_get_item_data`、`_cart_item_price`、`_cart_item_subtotal`、`_cart_calculate_fees`、`_cart_totals_after_order_total` |
| 结账 | `woocommerce_checkout_process`、`_checkout_create_order_line_item`、`_checkout_order_created`、`woocommerce_checkout_registration_required`、`woocommerce_review_order_before_submit`、`_review_order_after_order_total` |
| 支付网关 | `woocommerce_available_payment_gateways`、`woocommerce_before_pay_action` |
| 付款 | `woocommerce_payment_complete`、`woocommerce_order_status_pending_to_processing` |
| 订单状态 | `woocommerce_order_status_processing`、`_completed`、`_cancelled`、`_failed` |
| 账户 | `woocommerce_account_menu_items` 以及模块自己的账户端点 |

`woocommerce_checkout_registration_required` 值得注意：订阅日后需要通过账户来管理，因此只要购物车中有订阅商品，模块就会强制要求注册。

模块**不注册任何短代码**。

## 数据库结构 {#database-schema}

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_subscriptions` | 订阅本身，如上文所述。 |
| `{prefix}aiowc_subscription_items` | 订阅的内容：商品、变体、名称、数量和周期性金额。 |
| `{prefix}aiowc_subscription_status_log` | 每次状态变更：原状态和新状态、原因、操作者。 |
| `{prefix}aiowc_subscription_retry_log` | 每次挽回尝试：尝试次数、计划时间和实际尝试时间、结果和支付网关响应。 |

订阅项保存自己的 `name` 和周期性金额，因此即使商品之后改名或调价，订阅仍能准确说明当初按约定价格购买的是什么。

## 后台任务 {#background-jobs}

| 钩子 | 执行的工作 |
| --- | --- |
| `aiowc_subscription_renewal` | 创建到期的续订订单并扣款。 |
| `aiowc_subscription_retry` | 按重试计划再次尝试失败的续订。 |
| `aiowc_subscription_renewal_reminder` | 提醒顾客即将续订。 |
| `aiowc_subscription_cleanup` | 清理旧的记录行。 |

## 供集成方使用的动作钩子 {#action-hooks-for-integrators}

生命周期：`aiowc_subscription_created`、`_activated`、`_cancelled`、`_pending_cancel`、`_paused`、`_resumed`、`_reactivated`、`_on_hold`、`_expired`、`_rescheduled`、`_status_changed`。

付款：`aiowc_subscription_payment_failed`、`_renewal_order_created`、`_renewal_payment_complete`、`_payment_method_updated`、`_manual_renewal_required`，以及 `aiowc_process_subscription_payment`。

过滤器：`aiowc_subscription_can_transition`、`_filter_payment_gateways`、`_allow_cart_mixing`、`_price_html`、`_add_to_cart_text`、`_single_add_to_cart_text`、`_add_to_cart_url`、`_customer_action`。

`aiowc_subscription_allow_cart_mixing` 决定订阅商品和一次性购买的商品能否放在同一个购物车中。这属于商店的经营策略，而不是技术限制，所以它是一个过滤器。

## 权益限制 {#entitlement-limits}

`subscriptions` 是开关式的授权，不限制订阅、订阅项或续订的数量。

## 健康检查 {#health-check}

当模块的数据表缺失或 WooCommerce 未启用时，模块会报告警告；否则报告运行正常。诊断路由提供更详细的信息。

## 已知不足 {#known-gaps}

- **没有可变订阅商品类型**。订阅是单一的商品类型；有多种计费选项的方案，只能建成几个独立的商品，而不能作为同一商品的多个变体。
- **顾客无法通过模块自己的路由更换付款方式**。他们可以取消、暂停、恢复订阅和更新地址；更新已保存的支付令牌要依靠支付网关自己的流程，`aiowc_subscription_payment_method_updated` 则留给其他代码去触发。
- 自动续订要求支付网关支持基于令牌的扣款。不支持时，会设置 `requires_manual_renewal`，顾客每次续订都必须手动付款。这种兜底方式很坦诚，但在选择支付网关之前就应该了解清楚。
- 模块没有设置常量，因此代码中没有一个集中说明默认值的地方。
- MRR 和流失率是基于全部订阅计算的，而不是针对选定的时间段，因此它们回答的是“现在整体情况如何”，而不是“和上个月相比如何”。

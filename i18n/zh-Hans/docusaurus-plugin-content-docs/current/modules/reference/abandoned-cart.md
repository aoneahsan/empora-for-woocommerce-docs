---
id: abandoned-cart
title: "弃购挽回"
description: "记录顾客没有结账就离开的购物车，按您设定的时间表通过邮件给顾客发送恢复购物车的链接，还可以附上一张一次性优惠券。"
keywords:
  - woocommerce abandoned cart
  - cart recovery email
  - recovery coupon
  - empora abandoned cart
format: md
---
## 概述 {#overview}

弃购挽回模块会记录顾客没有结账就离开的购物车，并通过邮件向这些顾客发送一个恢复购物车的链接，还可以附上一张一次性的 WooCommerce 优惠券。后续跟进按店主设定的时间表进行。

它适合想跟进未完成的结账、又不想额外接入外部服务的商店。采集、排程、发送和清理都在商店自己的 WordPress 安装中运行，邮件通过 `wp_mail` 发出。

它只发送购物车提醒，不做别的。要在其他事件之后给顾客写信，例如首次下单、退款或商品到货，请在[邮件与自动化](/modules/reference/email-automation)中建立流程。

## 可用性 {#availability}

| 项目 | 值 |
| --- | --- |
| 模块键 | `abandoned_cart` |
| 层级 | 高级 |
| 权益键 | `abandoned_cart` |
| 管理标签页 | `abandoned-cart`，位于**营销与邮件**下 |
| 启用选项 | `aiowc_module_enabled_abandoned_cart`（开启前为关闭） |
| REST 命名空间 | `aiowc/v1` |

模块类在启动时就会构造，但在您从“模块”界面开启它之前，它不会注册任何钩子、REST 路由或任务；而且只有当许可证授予 `abandoned_cart` 权益时，才能开启它。启用模块会创建下文列出的三张表，写入默认设置，并安排三个后台任务。停用模块会取消这些任务的安排；表和表中的行都会保留。

## 设置 {#settings}

设置保存在一个选项行 `aiowc_ac_settings` 中，存储时使用 `autoload=false`。早于这种合并选项行的安装会为每个键保留单独的选项，名为 `aiowc_ac_<key>`；升级后第一次读取时，这些选项会被迁移过来。

| API 名称 | 存储键 | 默认值 | 含义 |
| --- | --- | --- | --- |
| `abandonTimeout` | `abandon_timeout` | `60` | 已采集的购物车在多少分钟无操作后被视为弃购。 |
| `enableGuestCapture` | `enable_guest_capture` | `true` | 结账脚本是否采集未登录访客的邮箱地址。 |
| `emailSequence` | `email_sequence` | `[1, 3, 7]` | 弃购后每封挽回邮件的发送延迟，**以小时计**。 |
| `autoCoupon` | `auto_coupon` | `true` | 是否创建挽回优惠券并附在邮件中。 |
| `couponDiscountType` | `coupon_discount_type` | `percent` | `percent` 会创建百分比优惠券；其他任何值都会创建固定金额的购物车折扣。 |
| `couponValue` | `coupon_value` | `10` | 折扣数额，按上一行的类型解读。 |
| `couponExpiry` | `coupon_expiry` | `7` | 生成的优惠券在多少天后过期。 |
| `cleanupDays` | `cleanup_days` | `30` | 未挽回的购物车行存在多少天后，由清理任务删除。 |
| `emailFromName` | `email_from_name` | 网站标题 | 挽回邮件的发件人名称。 |
| `emailFromAddress` | `email_from_address` | 网站管理员邮箱 | 挽回邮件的发件人地址。 |

`emailSequence` 以 JSON 数组的形式写入选项，读回时也是数组。每个值都会作为小时数传给 `strtotime()`，因此按出厂默认值，邮件会在购物车被标记为弃购后大约 1、3、7 小时发出，而不是 1、3、7 天。

模块自带三个邮件主题（“您有东西忘在购物车里了。”、“您的购物车在等您”、“完成购买的最后机会”）。它们按位置分配；如果序列超过三项，之后的每封邮件都会重复使用第一个主题。这些主题不可配置。

## 管理界面 {#admin-screen}

**弃购挽回**标签页显示挽回统计数据和已采集的购物车：

- 从 `GET /abandoned-carts/stats` 读取的汇总数据。
- 分页的购物车表格，列出顾客、商品数量、购物车金额、弃购至今的时长和状态，并提供状态筛选：全部购物车、已弃购、已挽回、已转化和已过期。
- 一个刷新控件；请求失败时，还有一个重试控件。

这个界面是只读的。下文的设置端点确实存在，但界面上没有任何控件会写入它们，因此除非直接调用设置路由，否则始终使用出厂默认值。

## REST API 端点 {#rest-api-endpoints}

所有路由都位于 `aiowc/v1` 命名空间下。下文的“管理”表示调用方需要 `manage_woocommerce` 权限；如果请求通过 cookie 进行身份验证，还需要有效的 REST nonce。

| 方法 | 路径 | 用途 | 必需参数 |
| --- | --- | --- | --- |
| GET | `/abandoned-carts` | 列出购物车；接受 `page`、`per_page`、`status`。 | – |
| GET | `/abandoned-carts/{id}` | 读取一个购物车。 | `id` |
| POST | `/abandoned-carts/capture` | 从结账页面采集购物车及其邮箱地址。 | `email` |
| GET | `/abandoned-carts/overview` | 管理概览中的各项计数。 | – |
| GET / POST | `/abandoned-carts/unsubscribe` | 停止向签名邮件链接中的地址发送提醒；公开，有频率限制。 | `e`, `t` |
| GET | `/abandoned-carts/stats` | 挽回统计数据。 | – |
| GET | `/abandoned-carts/settings` | 读取上述设置。 | – |
| PUT / PATCH / POST | `/abandoned-carts/settings` | 更新上述设置。 | – |
| GET | `/abandoned-carts/track/open/{email_id}` | 记录一次邮件打开。 | `email_id` |
| GET | `/abandoned-carts/track/click/{email_id}` | 记录一次链接点击。 | `email_id` |

各路由的权限不同：

| 路由组 | 权限 |
| --- | --- |
| 除采集和跟踪之外的所有路由 | 管理（`manage_woocommerce`）。 |
| `/abandoned-carts/capture` | 对访客开放，但需要 REST nonce，并限制为每分钟 10 次请求。 |
| 两个 `/abandoned-carts/track/...` 路由 | 公开读取，每个调用方限制为每分钟 120 次请求。 |

## WooCommerce 集成 {#woocommerce-integration}

| 钩子 | 模块的作用 |
| --- | --- |
| `wp_enqueue_scripts` | 仅在结账页面加载 `assets/js/cart-capture.js`，并向它传入采集 URL、REST nonce、访客采集设置，以及访客是否已登录。 |
| `woocommerce_checkout_order_processed` | 记录该购物车已生成订单。 |
| `woocommerce_order_status_completed` | 把对应的购物车标记为已转化。 |
| `woocommerce_payment_complete` | 把对应的购物车标记为已转化。 |
| `template_redirect` | 处理传入的挽回链接。 |
| `woocommerce_applied_coupon` | 记录挽回优惠券的使用情况。 |

### 挽回链接 {#recovery-links}

挽回链接带有 `aiowc_recover`（购物车 ID）和 `aiowc_t`（对购物车 ID 和邮件 ID 的签名），还可以带有 `email_id` 和 `coupon`。模块在加载任何记录之前都会先验证签名，因为购物车 ID 是连续编号的，而恢复流程会把原顾客的邮箱地址写入当前访客的 WooCommerce 会话。没有签名或被改动过的链接会直接返回，不产生任何副作用。

### 优惠券 {#coupons}

当 `autoCoupon` 开启时，模块会创建一张真实的 `WC_Coupon`，优惠码格式为 `AIOWC-XXXXXXXX`，设为仅限单独使用、使用次数上限为 1，并按 `couponExpiry` 设置过期时间。同一个购物车的优惠券只要还没被使用，就会一直沿用。

## 数据库结构 {#database-schema}

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_abandoned_carts` | 已采集的购物车，包括内容、金额、顾客邮箱地址和状态。 |
| `{prefix}aiowc_recovery_emails` | 已安排和已发送的挽回邮件及其状态。 |
| `{prefix}aiowc_recovery_coupons` | 为购物车生成的优惠券，包括类型、数额、过期时间和使用情况。 |

## 后台任务 {#background-jobs}

三个任务都是 `aiowc` 组中的 Action Scheduler 周期性操作，在模块启用时安排，在模块停用时取消。

| 钩子 | 间隔 | 执行的工作 |
| --- | --- | --- |
| `aiowc_ac_detect_abandoned` | 15 分钟 | 超过 `abandonTimeout` 后，把已采集的购物车标记为弃购，并安排邮件序列。 |
| `aiowc_ac_send_recovery_email` | 5 分钟 | 发送到期的邮件。如果某个购物车已不再处于弃购状态，它待发送的邮件会被取消。 |
| `aiowc_ac_cleanup` | 24 小时 | 删除早于 `cleanupDays` 的购物车行、已过期的跟踪行，以及优惠码以 `AIOWC-` 开头的已过期 WooCommerce 优惠券。 |

## 权益限制 {#entitlement-limits}

该权益只是一个开关式的授权：没有 `abandoned_cart`，模块就保持锁定，上述内容都不会加载。许可证对这个模块没有按记录计算的配额，购物车、邮件和优惠券的数量只受上述设置限制。

## 健康检查 {#health-check}

当模块的数据表缺失或 WooCommerce 未启用时，模块会报告警告；否则报告运行正常。

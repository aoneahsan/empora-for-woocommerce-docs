---
id: auctions
title: "拍卖：自动出价、密封出价与保留价"
sidebar_label: "拍卖"
description: "标准、代理和密封三种拍卖，支持保留价和一口价、分级加价幅度、防狙击延时、中标者付款期限以及重新上架。"
keywords:
  - woocommerce auctions
  - proxy bidding
  - sealed bid auction
  - anti sniping
format: md
---
## 概述 {#overview}

拍卖模块添加一种拍卖商品类型，提供三种出价模式。**标准**拍卖以最高出价成交。**代理**拍卖接受顾客设定的最高价，并代表顾客自动出价，直到这个上限，因此顾客只需比下一位出价人高出最小加价幅度即可中标，而不必按自己的上限成交。**密封**拍卖在结束之前隐藏所有出价。

围绕这些，模块还提供真实拍卖所需的机制：必须达到的保留价、可选的一口价、可以固定或按金额分级的加价幅度，以及**防狙击**：在最后几分钟内出价会延长拍卖时间（有次数上限），这样就没有人能仅凭最后一个出价、而不是最高出价赢得拍卖。

拍卖结束时，系统会确定中标者，给出付款期限并发送提醒；如果中标者没有付款，可以给第二高的出价人一次补位机会，拍卖也可以重新上架。

它适合以竞价方式销售的商店。

## 新出价如何出现在已打开的页面上 {#how-a-new-bid-reaches-an-open-page}

连接推送服务后（**拍卖 → 设置 → 实时更新**，与[在线客服](/modules/reference/livechat)共用），出价会在大约一秒内出现在该拍卖的每个已打开页面上。推送服务只知道拍卖有了变化，绝不会收到出价内容或出价人。没有连接服务时，页面会在顾客打开、返回或出价时读取拍卖数据。

## 可用性 {#availability}

| 项目 | 值 |
| --- | --- |
| 模块键 | `auctions` |
| 层级 | 高级 |
| 权益键 | `auctions` |
| 管理标签页 | `auctions` |
| 启用选项 | `aiowc_module_enabled_auctions`（开启前为关闭） |
| REST 命名空间 | `aiowc/v1` |
| 商品类型 | 拍卖 |

启用模块会创建下文的四张表，并安排五个任务。

`registerHooks()` 本身不检查许可证；权益关卡由模块注册表统一执行。它会注册商品类型、前台功能、任务以及 WooCommerce 邮件类。

## 设置 {#settings}

这个模块没有声明 `DEFAULTS` 常量。设置通过 `GET`/`PUT /auctions/settings` 读写，而决定一场拍卖如何运行的大部分内容，都保存在该拍卖自己的行中。

## 拍卖 {#the-auction}

| 字段 | 含义 |
| --- | --- |
| `auction_type` | `standard`、`proxy` 或 `sealed`。 |
| `status` | `draft`、`scheduled`、`active`、`ended`、`closed` 或 `cancelled`。 |
| `start_datetime`、`end_datetime`、`original_end_datetime` | 拍卖的进行时间，以及延时之前**原定**的结束时间。 |
| `timezone` | 每场拍卖单独保存，而不是默认推定。 |
| `starting_price` | 起拍价。 |
| `reserve_price`、`reserve_met` | 保留价（低于此价格不出售），以及是否已经达到。 |
| `buy_now_price`、`buy_now_enabled` | 立即购买的价格（一口价）。 |
| `current_bid`、`bid_count` | 当前的进行状态。 |
| `increment_type`、`increment_value`、`increment_tiers` | `fixed` 或 `tiered`；分级可以让加价幅度随价格增长。 |
| `anti_sniping_enabled`、`_minutes`、`_extension`、`extension_count`、`max_extensions` | 防狙击保护，以及它已经触发的次数。 |
| `winner_user_id`、`winner_bid_id`、`winning_price` | 拍卖结果。 |
| `payment_due_hours` | 中标者的付款期限。默认为 48。 |
| `pay_now_token`、`pay_now_expires` | 让中标者付款的一次性链接，有自己的过期时间。 |
| `allow_auto_relist` | 未售出的拍卖是否自动重新上架。 |
| `featured` | 是否在列表中推荐展示。 |

在 `end_datetime` 之外另存 `original_end_datetime`，让延时过的拍卖可以审计：您能看出它被延长过，以及延长了多久。

## 出价 {#bids}

| 字段 | 含义 |
| --- | --- |
| `bid_amount`、`max_bid` | 出价金额，以及代理出价的上限。 |
| `is_proxy`、`is_sealed`、`is_winning` | 出价的类型，以及它当前是否领先。 |
| `user_id`、`user_email`、`user_name` | 出价人。 |
| `ip_address`、`user_agent` | **每次出价都会记录。** 见下文的限制。 |
| `triggered_extension` | 这次出价是否触发了防狙击延时。 |

出价有速率限制，通过 `aiowc_auction_max_bids_per_minute` 过滤器设置。

## 拍卖结束 {#ending-an-auction}

结束任务**每分钟**运行一次，所以拍卖会在标明的时间结束，而不是等到下一个整点。它会确定中标者、设定成交价，并签发立即付款令牌。

如果没有任何出价达到保留价，拍卖结束时没有中标者；如果设置了 `allow_auto_relist`，拍卖会自动重新上架。如果中标者没有在 `payment_due_hours` 内付款，系统会按可配置的时间节点发送提醒，商店也可以把这件拍品转给下一位出价人。

## 管理界面 {#admin-screen}

**拍卖**标签页用于列出和管理拍卖：开始、结束、取消、重新上架，可以批量操作，也可以逐个操作；它还显示统计数据和中标者列表，可以提供第二次机会或发送付款提醒，按拍卖或按用户浏览出价，导出拍卖，以及查看拍卖日志。

它还提供**带修复操作的诊断**：`GET /auctions/diagnostics` 报告不一致之处，`POST /auctions/diagnostics/repair` 修复指定的问题。这在本插件中并不常见，但对一个状态由定时任务驱动的模块非常有用。

## REST API 端点 {#rest-api-endpoints}

所有路由都位于 `aiowc/v1` 下，并以 `{ success, data, message }` 封装格式返回响应。所有管理员路由都需要 `manage_woocommerce` 权限。

| 方法 | 路径 | 用途 | 必需参数 |
| --- | --- | --- | --- |
| GET / POST | `/auctions` | 列出和创建拍卖。 | 创建时需要 `product_id`、`end_datetime`、`starting_price` |
| GET / PATCH / PUT / POST / DELETE | `/auctions/{id}` | 管理一场拍卖。 | `id` |
| POST | `/auctions/{id}/start` / `/end` | 立即开始或结束拍卖。 | `id` |
| POST | `/auctions/{id}/cancel` | 取消拍卖，并注明原因。 | `id`、`reason` |
| POST | `/auctions/{id}/relist` | 以新的结束时间重新上架。 | `id`、`end_datetime` |
| GET | `/auctions/{id}/logs` | 拍卖的历史记录。 | `id` |
| GET | `/auctions/bids` | 所有拍卖的出价。 | – |
| GET | `/auctions/export` | 导出拍卖。 | – |
| POST | `/auctions/bulk/end` / `/bulk/cancel` | 同时处理多场拍卖。 | `ids` |
| GET | `/auctions/{auction_id}/bids` | 某场拍卖的出价。 | `auction_id` |
| DELETE | `/auctions/{auction_id}/bids/{bid_id}` | 撤回一次出价，**必须注明原因。** | `auction_id`、`bid_id`、`reason` |
| GET | `/auctions/winners` | 已有中标者的拍卖。 | – |
| POST | `/auctions/winners/{id}/remind` | 提醒中标者付款。 | `id` |
| POST | `/auctions/winners/{id}/offer-second` | 把拍品转给下一位出价人。 | `id` |
| GET | `/auctions/statistics` / `/export` | 统计报告和导出。 | – |
| GET | `/auctions/diagnostics` | 检测到的不一致之处。 | – |
| POST | `/auctions/diagnostics/repair` | 修复指定的不一致之处。 | `repairs` |
| GET / PATCH / PUT / POST | `/auctions/settings` | 读写设置。 | – |
| GET | `/bids`、`/bids/{id}`、`/bids/recent`、`/bids/statistics`、`/bids/user/{user_id}` | 跨拍卖浏览出价。 | – |
| GET | `/public/auctions` | 公开的拍卖列表。 | 公开，有速率限制 |

撤回出价或取消拍卖都必须提供 `reason`，这是有意为之：两者都是对竞价过程的干预，原因会被记录下来。

## WooCommerce 集成 {#woocommerce-integration}

| 方面 | 钩子 |
| --- | --- |
| 商品类型 | `product_type_selector`、`woocommerce_product_class`、`woocommerce_product_data_tabs` / `_panels`、`woocommerce_process_product_meta_auction` |
| 商品页面 | `woocommerce_single_product_summary`、`woocommerce_product_tabs`、`woocommerce_get_price_html` |
| 购物车 | `woocommerce_add_to_cart_validation`、`woocommerce_cart_item_class`、`_cart_item_name`、`_cart_item_quantity`、`woocommerce_before_calculate_totals` |
| 结账 | `woocommerce_checkout_process`、`_checkout_create_order_line_item`、`_checkout_order_processed` |
| 订单状态 | `woocommerce_order_status_processing`、`_completed`、`_cancelled`、`_refunded` |
| 订单显示 | `woocommerce_order_item_meta_start`、`woocommerce_admin_order_item_headers` / `_values` |
| 账户 | `woocommerce_account_menu_items` |
| 邮件 | `woocommerce_email_classes`：七封拍卖邮件以真正的 WooCommerce 邮件类提供 |
| 管理列表 | `manage_product_posts_custom_column` |
| 其他 | `query_vars`、`template_redirect`、`body_class` |

**短代码**：`[aiowc_active_auctions]`、`[aiowc_auction_search]`、`[aiowc_my_auction_bids]` 和 `[aiowc_my_watchlist]`。

购物车钩子之所以重要，是因为拍卖中标不同于普通的加入购物车：数量固定为一件，价格就是成交价，顾客两者都不能更改。

## 数据库结构 {#database-schema}

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_auctions` | 拍卖本身，如上文所述。 |
| `{prefix}aiowc_auction_bids` | 每一次出价：金额、代理上限、各项标记、出价人身份、IP 地址和用户代理，以及是否触发了延时。 |
| `{prefix}aiowc_auction_watchlist` | 哪些顾客在关注哪些拍卖。 |
| `{prefix}aiowc_auction_logs` | 拍卖的历史记录，按保留期过滤器清理。 |

## 后台任务 {#background-jobs}

| 钩子 | 间隔 | 执行的工作 |
| --- | --- | --- |
| `aiowc_auction_closing` | 每分钟 | 在标明的时间结束拍卖，并确定中标者。 |
| `aiowc_auction_start` | 每 15 分钟 | 开始已排期的拍卖。 |
| `aiowc_auction_ending_soon` | 每 15 分钟 | 通知关注者和出价人：拍卖即将结束。 |
| `aiowc_auction_payment_reminder` | 每小时 | 催促尚未付款的中标者。 |
| `aiowc_auction_cleanup` | 每天 | 清理超出保留期的日志。 |

如果拍卖没有按时结束，首先应检查这个每分钟运行的结束任务：它依赖 WP-Cron 真正触发，而在访问量低的网站上，这意味着需要真正的系统 cron，而不是靠页面访问触发的 cron。

## 供集成方使用的动作钩子 {#action-hooks-for-integrators}

生命周期：`aiowc_auction_created`、`_updated`、`_deleted`、`_status_changed`、`_extended`、`_bid_placed`、`_user_outbid`、`_buy_now`、`_auto_relist`、`aiowc_sealed_bids_revealed`。

通知：`aiowc_auction_started_notification`、`_ended_notification`、`_ended_seller_notification`、`_no_winner_notification`、`_winner_notification`、`_second_chance_notification`、`_cancelled_notify`、`_payment_reminder`、`_payment_overdue`、`_payment_confirmation`，以及两个密封拍卖通知。

过滤器：`aiowc_auction_max_bids_per_minute`、`aiowc_auction_log_retention_days`、`aiowc_ending_soon_notification_windows`、`aiowc_payment_reminder_thresholds`。

## 权益限制 {#entitlement-limits}

`auctions` 是开关式的授权，不限制拍卖、出价或关注列表条目的数量。出价速率限制由过滤器设置。

## 健康检查 {#health-check}

当模块的数据表缺失或 WooCommerce 未启用时，模块会报告警告；否则报告运行正常。诊断路由提供的信息要详细得多，包括它可以修复的不一致之处。

## 已知不足 {#known-gaps}

- **每次出价都会保存出价人的 IP 地址和用户代理。** 对拍卖来说这是有道理的：有了这份记录，虚假抬价和纠纷才能被调查。但它必须写进商店的隐私声明。自 2026年9月13日起，这项保存有了期限：清理任务会把早于 `aiowc_auction_bid_retention_days` 的出价中的 `ip_address` 和 `user_agent` 置空；这个值默认等于 `aiowc_auction_log_retention_days` 的结果，因此除非商店有意分开设置，否则只需管理一个保留期。
- 🔴 **出价行本身会保留，只清除两个身份识别列。** 这一行是拍卖已完成交易的记录；删除它就等于改写已经确定的结果。
- 🔴 **结束任务每分钟运行一次，而 WP-Cron 只有在页面请求时才会触发。** 在访客稀少的商店里，这项检查要等下一位访客到来时才会运行，因此拍卖可能在结束时间之后仍接受出价。以拍卖方式销售的商店需要真正的系统 cron，并设置 `DISABLE_WP_CRON`；这是部署要求，而不是一项设置。
- 模块没有设置常量，因此新拍卖的默认值没有集中写在代码的某一处。
- 密封拍卖的出价对顾客隐藏，但在拍卖进行期间，任何管理员都可以通过出价路由读取它们。
- 第二次机会和重新上架都是手动操作，除非拍卖设置了 `allow_auto_relist`。

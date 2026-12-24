---
id: gift-cards-advanced
title: "礼品卡与代金券"
description: "Empora 两个礼品卡模块中较小的一个：带品牌设计的礼品卡，可立即或在指定日期发送，可分次使用，金额限制由您设定。"
keywords:
  - woocommerce gift vouchers
  - gift card designs
  - scheduled gift card
  - gift card balance check
format: md
---
## 概述 {#overview}

礼品卡与代金券是插件两个礼品卡模块中较小的那个。它添加一种礼品卡商品类型，发放带卡码和余额的礼品卡，在购物车中使用它，并把它发送给收卡人：可以立即发送，也可以在预定日期发送。

它的特色是**卡面设计**：每张礼品卡都按一个已保存的设计发放，设计包含一张图片和一个 HTML 模板，因此送出的礼品卡可以按不同场合打上品牌样式。

较大的[礼品卡与抵用金](/modules/reference/gift-cards)模块提供多币种、PDF 代金券、转赠和完整的交易流水账；这个模块只保留基本功能，并把金额限制作为设置列出。

它适合只想要礼品卡、不需要周边那一整套机制的商店。

## 可用性 {#availability}

| 项目 | 值 |
| --- | --- |
| 模块键 | `gift-cards-advanced` |
| 层级 | 高级 |
| 权益键 | `gift-cards-advanced` |
| 管理标签页 | `gift-cards-advanced` |
| 启用选项 | `aiowc_module_enabled_gift-cards-advanced`（开启前为关闭） |
| REST 命名空间 | `aiowc/v1` |

启用模块会创建下文的三张表，并写入默认值。

许可证没有授予 `gift-cards-advanced` 时，`registerHooks()` 会提前返回；`enable_gift_cards` 关闭时也会提前返回，但那是在注册 REST 路由**之后**，因此即使商店关闭了店面功能，管理界面仍能正常使用。

## 设置 {#settings}

保存在合并的选项行 `aiowc_gc_settings` 中。

| 存储键 | 默认值 | 含义 |
| --- | --- | --- |
| `enable_gift_cards` | `true` | 店面开关。关闭后路由仍然可用，但不注册任何钩子。 |
| `allow_partial_redemption` | `true` | 一张礼品卡能否分多个订单使用。 |
| `expiry_months` | `12` | 新礼品卡的有效期。 |
| `min_amount` | `10.0` | 顾客可以购买的最小面额。 |
| `max_amount` | `500.0` | 顾客可以购买的最大面额。 |
| `allow_scheduled_delivery` | `true` | 购买者能否选择将来的发送日期。 |

这些设置在模块启动时读取一次，并传给各个服务，因此限制由实际执行工作的对象来应用，而不是在每个调用处重新读取。

## 礼品卡 {#the-card}

| 字段 | 含义 |
| --- | --- |
| `code` | 兑换卡码。 |
| `initial_balance`、`current_balance` | 礼品卡的初始面值和剩余余额。 |
| `recipient_email` | 收卡人。 |
| `sender_email`、`sender_name` | 赠送人。 |
| `message` | 购买者的留言。 |
| `design_id` | 渲染礼品卡所用的设计。 |
| `scheduled_for`、`sent_at` | 预定发送时间，以及实际发送时间。 |
| `expires_at` | 失效时间，在发放时根据 `expiry_months` 设定。 |
| `status` | 默认为 `active`。 |

每一笔变动都会写入一行交易记录，包括金额、类型、变动后的余额和说明，因此可以还原一张礼品卡的完整历史。

## 卡面设计 {#designs}

一个设计由名称、图片 URL、HTML 模板、启用标记和排序组成。卡面设计可以**公开**读取（`GET /gift-cards-advanced/designs` 是有速率限制的公开路由），因此店面可以在购买者付款之前，向他们展示礼品卡的样子。

## 管理界面 {#admin-screen}

**礼品卡与代金券**标签页列出已发放的礼品卡，可以直接发放礼品卡，并管理卡面设计。

## REST API 端点 {#rest-api-endpoints}

所有路由都位于 `aiowc/v1` 下，并以 `{ success, data, message }` 封装格式返回响应。

| 方法 | 路径 | 用途 | 权限 | 必需参数 |
| --- | --- | --- | --- | --- |
| GET | `/gift-cards-advanced/list` | 所有已发放的礼品卡。 | `manage_woocommerce` | – |
| POST | `/gift-cards-advanced` | 发放礼品卡。 | `manage_woocommerce` | `amount` |
| POST | `/gift-cards-advanced/send` | 把礼品卡发送给收卡人。 | 发送权限检查 | `card_id` |
| GET | `/gift-cards-advanced/designs` | 可用的卡面设计。 | 公开，有速率限制 | – |
| POST | `/gift-cards-advanced/designs` | 创建卡面设计。 | `manage_woocommerce` | `name` |
| GET / PATCH / PUT / POST | `/gift-cards-advanced/settings` | 读取和写入模块设置。 | `manage_woocommerce` | – |
| GET | `/gift-cards-advanced/{code}/balance` | 查询卡码的余额。 | 公开，有速率限制 | – |
| POST | `/gift-cards-advanced/{code}/apply` | 在购物车中使用卡码。 | 需要 nonce，有速率限制 | – |

在余额查询和使用这两个路由上，卡码出现在**路径**中，而不是查询字符串中。查看服务器日志时值得注意这一点：与查询字符串相比，路径通常会被技术栈中更多的环节记录下来。

礼品卡没有更新或删除路由。不该发放的礼品卡，要在管理界面中调整余额来纠正，而不是把它删除。

## WooCommerce 集成 {#woocommerce-integration}

| 钩子 | 模块的作用 |
| --- | --- |
| `product_type_selector`、`woocommerce_product_class` | 注册礼品卡商品类型。 |
| `woocommerce_product_options_general_product_data` | 在商品编辑界面添加礼品卡字段。 |
| `woocommerce_process_product_meta` | 保存这些字段。 |
| `woocommerce_before_calculate_totals` | 把已使用的礼品卡金额应用到购物车。 |
| `woocommerce_checkout_order_processed` | 下单时发放礼品卡。 |
| `cron_schedules` | 注册定时发送任务所用的自定义间隔。 |

**短代码** `[aiowc_gift_card_balance]` 会输出一个余额查询框。

## 数据库结构 {#database-schema}

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_gc_gift_cards` | 礼品卡：卡码、余额、收卡人和赠送人、留言、设计、发送计划、有效期、状态。 |
| `{prefix}aiowc_gc_gift_card_transactions` | 每一笔变动：礼品卡、订单、金额、类型、变动后的余额和说明。 |
| `{prefix}aiowc_gift_card_designs` | 卡面设计：名称、图片、HTML 模板、启用标记、排序。 |

前两张表带有 `gc_` 前缀，因为更简单的表名属于另一个独立的[礼品卡与抵用金](/modules/reference/gift-cards)模块。两个模块从不共用任何一行。

## 后台任务 {#background-jobs}

| 钩子 | 间隔 | 执行的工作 |
| --- | --- | --- |
| `aiowc_gift_cards_send_scheduled` | 自定义间隔 | 发送预定日期已到的礼品卡。 |
| `aiowc_gift_cards_expire` | 每天 | 让已过期限的礼品卡失效。 |
| `aiowc_gift_cards_reminders` | 每小时 | 提醒礼品卡即将失效的顾客。 |

三个任务都运行在 WP-Cron 上。定时发送任务通过 `cron_schedules` 注册自己的间隔，而不是使用 WordPress 内置的计划。

## 供集成方使用的动作钩子 {#action-hooks-for-integrators}

| 钩子 | 触发时机 |
| --- | --- |
| `aiowc_track_event` | 模块被启用或停用时。 |

**这个模块不触发任何礼品卡生命周期事件**。礼品卡发放、发送、兑换或过期时都不会派发任何事件，因此集成方无法对这些情况作出响应。较大的[礼品卡与抵用金](/modules/reference/gift-cards)模块会触发全部这些事件。

## 权益限制 {#entitlement-limits}

`gift-cards-advanced` 是开关式的授权，不限制礼品卡、交易或卡面设计的数量。金额限制是商店设置。

## 健康检查 {#health-check}

当模块的数据表缺失或 WooCommerce 未启用时，模块会报告警告；否则报告运行正常。模块被停用时，会报告它已停用。

## 已知不足 {#known-gaps}

- **插件附带两个礼品卡模块，而且两者都注册了礼品卡商品类型**：本模块和[礼品卡与抵用金](/modules/reference/gift-cards)。同时运行两者，就会有两种商品类型、两本账和两套互不通用的礼品卡。商店应当二选一，而另一个模块的实现更完整。
- **不触发任何生命周期钩子**，因此模块之外的任何东西都无法对礼品卡的发放、发送、兑换或过期作出响应。
- 礼品卡没有更新或删除路由，也没有列出交易的路由，因此礼品卡的历史只能在管理界面中查看。
- 有两个路由的 URL 路径中带有卡码，这会让卡码进入普通的请求日志。
- 卡面设计可以公开读取，包括其 HTML 模板。店面预览正是靠这一点实现的，但这也意味着卡面设计不是私密资产。

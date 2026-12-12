---
id: smart-coupons-advanced
title: "智能优惠券（高级版）"
description: "基于 WooCommerce 自带优惠券的自动应用优惠券、链接优惠券和买一送一（BOGO），另外为每位顾客提供抵用金余额。"
keywords:
  - woocommerce auto apply coupon
  - url coupon
  - bogo coupon
  - store credit balance
format: md
---
## 概述 {#overview}

智能优惠券（高级版）模块扩展 WooCommerce 自带的优惠券，而不是取而代之。一张 WooCommerce 优惠券会在本模块的表中多出一行，说明它应当如何运作：购物车符合条件时自动应用、通过链接应用，或者作为买一送一优惠。

它还为每位顾客保存一份**抵用金**余额，可以在结账时使用，也会过期；另有一个可配置的奖励百分比，把已完成的订单转换为抵用金。

由于它建立在 WooCommerce 优惠券之上，商店已经熟悉的折扣逻辑、使用限额和使用限制都照常有效；本模块决定的是优惠券在何时、以何种方式进入购物车。

它适合不希望顾客必须知道优惠码才能享受促销的商店。

## 可用性 {#availability}

| 项目 | 值 |
| --- | --- |
| 模块键 | `smart-coupons-advanced` |
| 层级 | 高级 |
| 权益键 | `smart-coupons-advanced` |
| 管理标签页 | `smart-coupons` |
| 启用选项 | `aiowc_module_enabled_smart-coupons-advanced`（开启前为关闭） |
| REST 命名空间 | `aiowc/v1` |

启用模块会创建下文的四张表，写入默认设置，并安排三个任务。

许可证没有授予 `smart-coupons-advanced` 时，`registerHooks()` 会提前返回。之后每项功能在构造时都会传入对应的设置，因此关闭的功能在服务内部就不起作用，而不只是被隐藏。

## 设置 {#settings}

保存在合并的选项行 `aiowc_sc_settings` 中。

| 存储键 | 默认值 | 含义 |
| --- | --- | --- |
| `enable_auto_apply` | `true` | 符合条件的优惠券是否自动应用。 |
| `enable_url_coupons` | `true` | 能否通过访问链接应用优惠券。 |
| `enable_bogo` | `true` | 是否处理买一送一优惠券。 |
| `enable_store_credit` | `true` | 结账时是否提供抵用金余额。 |
| `allow_coupon_stacking` | `false` | 是否允许同时应用多张优惠券。**默认关闭。** |
| `show_coupon_notification` | `true` | 是否告诉顾客已为其自动应用了一张优惠券。 |
| `reminder_days_before` | `3` | 在优惠券过期前多少天发送提醒。 |
| `credit_expiry_days` | `365` | 发放的抵用金有效多少天。 |
| `reward_percent` | `0.0` | 已完成订单按多少百分比返还为抵用金。**默认为零：在商店设置之前，奖励功能处于关闭状态。** |

## 优惠券行为 {#coupon-behaviours}

| `coupon_type` / 标志 | 行为 |
| --- | --- |
| `auto_apply` | 购物车满足优惠券的限制条件时，优惠券自动应用。这是默认类型。 |
| `url_coupon` | 顾客通过带有优惠码的链接进入时，应用这张优惠券。 |
| BOGO | 在 `bogo_config` 中配置，购买符合条件的商品时赠送一件商品。 |

`restrictions` 保存模块自己的额外条件，`expires_at` 为智能优惠券设置独立于 WooCommerce 优惠券的过期时间。

两张优惠券能否同时应用，由 `allow_coupon_stacking` 决定，它默认**关闭**，因此如果不改动它，每次只会应用一张优惠券。

## 抵用金 {#store-credit}

一行抵用金记录包含余额、来源（默认为 `admin`）、来源订单和过期时间。使用抵用金时会写入一行交易记录，包含金额、类型、描述和订单。

当 `reward_percent` 大于零时，每个已完成的订单都会按这个百分比向顾客返还相应金额的抵用金，在 `credit_expiry_days` 天后过期。

🔴 **余额保存在抵用金与钱包模块的账本中**。抵用金归[抵用金与钱包](/modules/reference/store-credit)模块管理。该模块的账本就绪后（即已在当前版本中开启了抵用金与钱包模块），本模块读写的每一笔余额都会通过 `StoreCreditLedger` 处理，使用以 `smart_coupons:` 为前缀的幂等键，结账时使用的也是这同一份余额。

本模块自己的 `aiowc_store_credits` 行会一次性迁入账本：某位顾客的行在第一次读取其余额时迁移，其余的行在加载后台页面时每批 100 行迁移，直到全部完成（选项 `aiowc_sc_ledger_migration_version`）。迁移后的行保留原有 ID 和历史记录；它的余额通过一笔说明为“Moved to the Store Credit ledger”（已转入抵用金账本）的 `debit` 交易归零。不会删除任何内容。

如果从未开启过抵用金与钱包模块，本模块会继续使用自己的表，余额仍然可以使用，但不会与任何其他余额合并；Empora 界面和仪表盘上会有一条后台提示说明这一点。

## 管理界面 {#admin-screen}

**智能优惠券**标签页列出智能优惠券记录，可以创建、编辑和删除它们，显示每张优惠券的分析数据，并可编辑模块的九项设置。

## REST API 端点 {#rest-api-endpoints}

所有路由都位于 `aiowc/v1` 下，并以 `{ success, data, message }` 封装格式响应。

| 方法 | 路径 | 用途 | 权限 | 必需参数 |
| --- | --- | --- | --- | --- |
| GET | `/coupons/smart` | 所有智能优惠券记录。 | `manage_woocommerce` | – |
| POST | `/coupons/smart` | 为一张优惠券附加智能行为。 | `manage_woocommerce` | `coupon_type` |
| PATCH | `/coupons/smart/{id}` | 更新它。 | `manage_woocommerce` | `id` |
| DELETE | `/coupons/smart/{id}` | 移除它。 | `manage_woocommerce` | `id` |
| GET | `/coupons/{id}/analytics` | 这张优惠券被使用的次数和折扣金额。 | `manage_woocommerce` | `id` |
| GET / PATCH / PUT / POST | `/coupons/settings` | 读取和写入设置。 | `manage_woocommerce` | – |
| GET | `/coupons/auto-apply` | 会应用到当前购物车的优惠券。 | 公开，有速率限制 | – |
| POST | `/coupons/url-apply/{code}` | 通过链接中的优惠码应用优惠券。 | 需 nonce，有速率限制 | – |
| GET | `/store-credits/balance` | 已登录顾客的抵用金余额。 | 已登录用户 | – |
| POST | `/store-credits/apply` | 在当前购物车中使用抵用金。 | 已登录用户 | – |

两个抵用金路由都要求顾客已登录，因此读取的始终是调用者自己的余额，而不是某个指定用户 ID 的余额。

## WooCommerce 集成 {#woocommerce-integration}

| 钩子 | 模块的作用 |
| --- | --- |
| `init` | 注册链接优惠券处理程序，让顾客通过链接进入时自动应用其中的优惠券。 |
| `woocommerce_before_calculate_totals` | 把自动应用的优惠券、买一送一和抵用金应用到购物车。 |
| `woocommerce_applied_coupon` | 在优惠券被应用时（包括顾客自己应用时）作出响应。 |
| `woocommerce_checkout_order_processed` | 为优惠券记录使用情况。 |
| `woocommerce_order_status_completed` | 在设置了 `reward_percent` 时发放奖励抵用金。 |

**短代码**：`[aiowc_my_coupons]` 列出顾客可用的优惠券，`[aiowc_store_credit]` 显示顾客的抵用金余额。

## 数据库结构 {#database-schema}

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_smart_coupons` | 附加在 WooCommerce 优惠券上的行为：类型、自动应用和链接标志、买一送一配置、限制条件，以及独立的过期时间。 |
| `{prefix}aiowc_coupon_usage_log` | 每次使用一行：优惠券、顾客、订单和折扣金额。 |
| `{prefix}aiowc_store_credits` | 顾客的抵用金：余额、来源、来源订单、过期时间。 |
| `{prefix}aiowc_store_credit_transactions` | 抵用金的变动：金额、类型、描述、订单。 |

## 后台任务 {#background-jobs}

| 钩子 | 间隔 | 执行的工作 |
| --- | --- | --- |
| `aiowc_coupons_expire_check` | 每天 | 让过期的智能优惠券失效。 |
| `aiowc_coupons_send_reminders` | 每天 | 提醒顾客有优惠券将在 `reminder_days_before` 天后过期。 |
| `aiowc_store_credits_expire` | 每天 | 让超过 `credit_expiry_days` 的抵用金失效。 |

三个任务都运行在 WP-Cron 上，首次运行安排在模块启用一小时之后。

## 供集成方使用的动作钩子 {#action-hooks-for-integrators}

| 钩子 | 触发时机 |
| --- | --- |
| `aiowc_track_event` | 模块被启用或停用时。 |

模块不会触发任何优惠券或抵用金生命周期事件，因此集成方无法对优惠券自动应用、抵用金发放或使用作出响应。

## 权益限制 {#entitlement-limits}

`smart-coupons-advanced` 是开关式的授权，不限制智能优惠券、抵用金或交易记录的数量。

## 健康检查 {#health-check}

当模块的数据表缺失或 WooCommerce 未启用时，模块会报告警告；否则报告运行正常。模块被停用时，会报告它已停用。

## 已知不足 {#known-gaps}

- 在开启抵用金与钱包模块之前，本模块的余额独立于礼品卡与抵用金模块中的抵用金卡；唯一的提示就是那条后台通知。
- `reward_percent` 默认为 `0.0`，因此在商店注意到这项设置之前，订单奖励功能看起来毫无作用。
- 模块不触发生命周期钩子，因此集成方无法察觉优惠券自动应用或抵用金被发放。
- 分析数据按优惠券统计；没有全店范围的视图，看不到自动应用功能总共让出了多少折扣。
- 模块扩展的是 WooCommerce 优惠券，因此如果底层的 WooCommerce 优惠券被删除，对应的智能优惠券记录就会失去所属的优惠券。没有任何机制清理这些记录。

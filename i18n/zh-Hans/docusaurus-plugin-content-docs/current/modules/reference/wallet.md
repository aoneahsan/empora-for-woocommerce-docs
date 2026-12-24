---
id: wallet
title: "钱包：客户自己充值的余额"
sidebar_label: "钱包"
description: "顾客自己存入的钱：通过订单充值、结账时使用、可以设置有效期的余额，账本会记下每次变动后的余额。"
keywords:
  - woocommerce wallet
  - store credit balance
  - customer top-up
  - credit ledger
format: md
---
## 概述 {#overview}

钱包模块为每位顾客提供一笔余额：顾客可以充值，可以在结账时使用，也能看到它何时过期。资金都通过同一个服务流转，它把交易和变动后的余额一起写入，因此账本始终记有每笔变动产生的余额。

顾客充值时，需要支付一个由模块专门为此创建的 WooCommerce 订单；订单完成后，金额即记入钱包。结账时，顾客可以勾选一个复选框，用余额付款；退款也可以选择退回钱包余额，而不是原路退回。

它适合经营预付余额或预存款方案的商店。钱包存放顾客自己付进来的钱；另一个独立的[抵用金](/modules/reference/store-credit)模块存放商店发放的价值，例如善意补偿或退货抵用金。两个模块都随插件提供，各自记账，结账时显示一个合并的余额，并先使用商店发放的抵用金。

## 可用性 {#availability}

| 项目 | 值 |
| --- | --- |
| 模块键 | `wallet` |
| 层级 | 高级 |
| 权益键 | `wallet` |
| 管理标签页 | `wallet`，位于**忠诚度与顾客**下 |
| 启用选项 | `aiowc_module_enabled_wallet`（开启前为关闭） |
| REST 命名空间 | `aiowc/v1` |

启用模块会创建下文的两张表，写入默认值，并安排两个任务。`registerHooks()` 会在两处提前返回：一处是许可证没有授予 `wallet` 时，另一处是 `enable_wallet` 关闭时。因此，关闭这项设置会让 REST 路由和所有钩子完全退出请求。

每次请求时，模块还会在 `init` 上以优先级 5 运行 `WalletSchema::upgradeIfNeeded()`，把旧版账本升级到当前的结构版本，并回填参考键。

## 设置 {#settings}

保存在合并的选项行 `aiowc_wal_settings` 中。

| 存储键 | 默认值 | 含义 |
| --- | --- | --- |
| `enable_wallet` | `true` | 总开关。关闭后没有钩子、没有路由，也没有钱包界面。 |
| `min_top_up` | `5.0` | 可接受的最低充值金额；金额更小时不会生成订单。 |
| `refund_as_credit` | `false` | 把 WooCommerce 退款退回钱包，而不是交给支付网关处理。 |
| `credit_expiry_days` | `365` | 记入金额的有效期，在交易设置了到期日期时使用。 |

## 幂等性 {#idempotency}

每笔交易都可以带一个 `reference_key`，它在整张表中唯一。对于已经存在的键，`WalletService::credit()` 会拒绝写入第二笔交易，正是这一点防止了重复的 Webhook 或再次触发的订单钩子给顾客重复入账。

在这一列出现之前写入的旧账本，由结构升级进行回填：每个 `(type, source, source_ref)` 分组的第一行会获得它本应有的键；同一分组中后面的行（正是这个键要防止的重复记录）会被标记，而不是删除，因此它们在账本中仍然可见。

## 充值 {#top-ups}

`TopUpService::createTopUpOrder()` 会创建一个待付款的 WooCommerce 订单，其中只有一个对应充值金额的**费用**行，不含商品，也不含税费，并带有 `_aiowc_wallet_topup` 和 `_aiowc_wallet_topup_amount` 标记。顾客像支付其他订单一样支付它。在 `woocommerce_order_status_completed` 上，服务读取该标记并为钱包入账，使用的键为 `topup:order:{order_id}`，因此即使订单完成事件再次触发，也不会重复入账。

低于 `min_top_up` 的金额根本不会生成订单。

## 在结账时使用余额 {#spending-at-checkout}

余额为正的已登录顾客，可以在经典结账和结账区块上用余额支付订单的一部分或全部。结账时，抵用金和钱包里的钱合为一个余额：**先使用抵用金，再使用钱包**。余额足以支付整个订单时，无需选择付款方式。

- **经典结账**：**下单**按钮之前有一个 **Use my balance (… available)**（使用我的余额，可用……）复选框，用余额支付的金额会列在订单总额之前。
- **结账区块**：配送选项和付款选项之间有一个 **Pay with your balance**（使用余额支付）步骤，订单摘要中会增加一个 **Paid from balance**（已用余额支付）分组。如果只启用了抵用金模块，顾客需要输入金额，或点击“Use …”（使用……）快捷按钮，然后应用；超出订单允许金额的输入会在字段处被拒绝。

未登录的顾客会看到“Sign in to use your balance”（登录后即可使用余额）。如果顾客结账期间余额发生变化，可用金额只会向下重新计算，绝不会调高，并且这个步骤会在下单之前告知顾客。

扣款的账本记录和订单的收款记录会一起提交，因此重放或失败的结账都不会让余额被花两次。另一本账见[抵用金](/modules/reference/store-credit)。

### 多付的订单 {#overpaid-orders}

如果一个部分用余额支付的订单被编辑为收取更少的金额，订单界面的**已用余额支付**框会显示多付的金额及原因，并提供一个**将……退回顾客余额**按钮。确认对话框会说明先退回钱包部分、再退回抵用金，并显示结果。之后，该框会显示**已退回金额**，并添加一条订单备注。取消订单或全额退款时，其余部分会自动退回。如果无法退回（例如钱包模块已关闭），该框会说明原因，不做任何更改。

## 过期与提醒 {#expiry-and-reminders}

`ExpiryService` 遍历 `expires_at` 已过的入账并将其扣除，每次扣除以钱包的当前余额为上限，因此钱包不会变成负数，这笔变动记为 `expire` 类型。它会统计某个参考已经过期的金额，因此同一笔入账不会被过期两次。

`RemindersJob` 向前查看 30 天，为每位余额为正的顾客取一行，并发送邮件，提醒其余额即将过期。

## 管理界面 {#admin-screen}

**钱包**标签页用于调整某位顾客的余额：输入用户 ID、金额（**正负号决定操作**：正数入账，负数扣款）和原因。金额为零会被拒绝，用户 ID 为零也会被拒绝，错误代码都是 `adjust_invalid`。这次变更以 `admin:{id}` 记在执行操作的管理员名下，并立即生效；没有撤销路由，因此出错时需要提交一笔相反的调整来更正。

**查询余额**会通过 `GET /wallet/admin/balance` 读取该顾客的当前余额和分页历史记录，随后的确认框会写明调整前后的余额。如果无法读取余额，界面会如实说明，而不会装作知道调整后的结果。

## REST API 端点 {#rest-api-endpoints}

所有路由都位于 `aiowc/v1` 下，并以 `{ success, data, message }` 封装格式响应。

| 方法 | 路径 | 用途 | 权限 | 必需参数 |
| --- | --- | --- | --- | --- |
| GET | `/wallet/balance` | 已登录顾客的余额。 | 已登录用户 | – |
| GET | `/wallet/history` | 已登录顾客的账本记录；参数为 `page`、`per_page`、`type`。 | 已登录用户 | – |
| POST | `/wallet/add` | 为已登录顾客创建充值订单，并返回其结账 URL。 | 已登录用户 | `amount` |
| POST | `/wallet/spend` | 从已登录顾客的钱包扣款，可关联某个 `order_id`。 | 已登录用户 | `amount` |
| GET | `/wallet/admin/balance` | 指定顾客的余额和分页历史记录。`per_page` 上限为 50。 | `manage_woocommerce` | `user_id` |
| POST | `/wallet/{user_id}/adjust` | 为顾客入账或扣款。`amount` 的正负号决定操作。 | `manage_woocommerce` | `user_id`、`amount` |
| GET / PATCH / PUT / POST | `/wallet/settings` | 读取和写入模块设置。 | `manage_woocommerce` | – |

两个面向顾客的读取路由通过 `get_current_user_id()` 确定用户，因此返回的始终是调用者自己的数据，绝不会是其他顾客的。

## WooCommerce 集成 {#woocommerce-integration}

| 钩子 | 模块的作用 |
| --- | --- |
| `woocommerce_review_order_after_payment` | 余额为正时，显示“Use my balance (%s available)”（使用我的余额，可用 %s）复选框。 |
| `woocommerce_checkout_order_processed` | 勾选了该复选框时，从钱包扣款。 |
| `woocommerce_order_refunded` | `refund_as_credit` 开启时，把退款退回钱包。 |
| `woocommerce_order_status_completed` | 为已完成的充值订单入账。 |
| `woocommerce_account_menu_items` | 在“我的账户”中仪表盘项之后添加 **Wallet**（钱包）。 |
| `woocommerce_account_wallet_endpoint` | 显示钱包页面：余额、历史记录和充值表单。 |
| `template_redirect` | 处理充值表单的提交，并验证 nonce。 |
| `init` | 注册 `wallet` 账户端点并运行结构升级。 |

**短代码**：`[aiowc_wallet_balance]` 输出已登录顾客的余额。

## 数据库结构 {#database-schema}

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_wallets` | 每位顾客一行：余额、累计入账和扣款、锁定标记。用户 ID 唯一。 |
| `{prefix}aiowc_wallet_transactions` | 每一笔变动：金额、变动后的余额、类型、来源和来源参考、唯一的参考键、描述、到期时间。 |

## 后台任务 {#background-jobs}

| 钩子 | 间隔 | 执行的工作 |
| --- | --- | --- |
| `aiowc_wallet_expire_credits` | 每天 | 让过期的入账失效，扣除金额以当前余额为上限。 |
| `aiowc_wallet_reminders` | 每周 | 给 30 天内有余额将过期的顾客发邮件，每位顾客一封。 |

## 供集成方使用的动作钩子 {#action-hooks-for-integrators}

| 钩子 | 触发时机 |
| --- | --- |
| `aiowc_wallet_credited` | 钱包入账时，附带用户、金额、新余额和类型。 |
| `aiowc_wallet_debited` | 钱包扣款时，参数相同。 |

## 权益限制 {#entitlement-limits}

`wallet` 是开关式的授权，不限制余额或交易的数量。数值上的限制来自商店设置（最低充值金额和有效期），以及两个分页读取路由每页 50 行的上限。

## 健康检查 {#health-check}

当模块的数据表缺失或 WooCommerce 未启用时，模块会报告警告；否则报告运行正常。

## 已知不足 {#known-gaps}

- **充值不涉及 WooCommerce 之外的任何支付服务商**。模块创建一个带费用行的订单，由商店现有的支付网关收款。
- 没有钱包的管理列表：管理员只能按用户 ID 逐个查询顾客，因此要找出谁有余额，必须事先知道用户 ID。
- 调整没有撤销路由；更正只能通过提交相反的金额来完成。
- 无论是金额为零还是用户 ID 为零，被拒绝的调整都返回 `adjust_invalid`，因此调用方无法分辨是哪一项出了错。

---
id: store-credit
title: "抵用金：商店发放的余额"
sidebar_label: "抵用金"
description: "由商店给予的余额，例如补偿或退货抵用金，有自己的账本，结账时先于顾客自己充值的钱使用。"
keywords:
  - woocommerce store credit
  - customer balance
  - credit ledger
  - goodwill credit
format: md
---
## 概述 {#overview}

抵用金模块为每位顾客保存一笔由**商店**发放的余额：善意补偿、赔偿、促销，或者退货的价值。与余额并存的是一本只追加、不改写的交易账本。抵用金的增减都通过同一个服务进行，它把交易和变动后的余额一起写入，因此每一笔变动都记有它产生的余额。

顾客自己充值的钱属于[钱包](/modules/reference/wallet)，单独记账；结账时先使用这里的余额。

这是一个高级模块。许可证包含 `store_credit` 后，即可在 **Empora → 模块**中启用它；启用时会创建它的两张表，写入默认设置，并安排过期任务。

## 可用性 {#availability}

| 项目 | 值 |
| --- | --- |
| 模块键 | `store_credit` |
| 层级 | 高级 |
| 权益键 | `store_credit` |
| 管理标签页 | `store-credit`，位于**定价与促销**下 |
| 启用选项 | `aiowc_module_enabled_store_credit`（启用前为关闭） |
| REST 命名空间 | `aiowc/v1` |

## 抵用金和钱包是两本账 {#store-credit-and-wallet-are-two-ledgers}

两个模块都随插件提供，商店可以只用其中一个，也可以两个都用。

- **钱包**存放**顾客**自己付进来的钱，也就是顾客自己充值的金额。
- **抵用金**存放**商店**发放的价值。顾客从未为它付过钱。

两者各有自己的数据表和账本，因为这不是同一种钱，会计需要把它们区分开。它们共用的是消费的那一刻：结账时，顾客看到的是**一个合并的余额**，订单也只需要对钱的来源做一次决定。

:::note 先使用商店发放的抵用金
顾客用余额付款时，先扣抵用金，再扣钱包。商店发放的抵用金是商店自己的负债，而且往往有有效期；钱包里的钱属于顾客，没有有效期。如果在抵用金快要过期时却先花掉顾客自己的钱，顺序就反了。
:::

部分抵扣是正常结果，而不是失败：顾客有 5.00 的抵用金，订单金额为 30.00，余下的 25.00 用常规方式支付。两本账都不会变成负数：每次扣减都以该账本自己的余额为上限。

由于两个模块都可能被关闭，每次读取余额都要经过两道检查：模块必须存在，**并且**已经启用。缺失的账本按零计算，而不会导致出错。另一半见[钱包](/modules/reference/wallet)。

## 模块的功能 {#what-the-module-does}

`StoreCreditService` 实现了以下功能：读取钱包、读取余额、增加抵用金、扣减抵用金、把抵用金用于订单、针对订单退回抵用金、管理员调整（会记录执行调整的管理员 ID）、过期处理、交易历史，以及一项结账计算，用于算出顾客的抵用金最多可以支付订单总额中的多少。

## 唯一的抵用金账本 {#the-one-store-credit-ledger}

在整个插件中，抵用金统一由抵用金模块管理。[智能优惠券（高级版）](/modules/reference/smart-coupons-advanced)和[礼品卡与抵用金](/modules/reference/gift-cards)过去各自保存自己的抵用金余额；现在它们都通过 `StoreCreditLedger` 读写这本账本：

| 操作 | 作用 |
| --- | --- |
| `credit(user, amount, key, …)` | 增加价值。用同一个键重试时不会写入任何内容。 |
| `debit(user, amount, key, …)` | 消费价值。规则相同。 |
| `balance(user)` | 顾客当前持有的余额。 |

**幂等键**来自引起这次写入的事件（例如 `smart_coupons:redeem:order:123`）。写入之前会先检查它，并由唯一索引强制保证，因此触发两次的钩子、重试的任务或运行了两次的迁移，都只会把这笔钱记录一次。

当本模块已在当前版本中开启、且它的数据表带有键列时，账本即为**就绪**。从那以后，即使之后关闭了抵用金模块，另外两个模块也会继续使用这本账，因此已经迁入这里的余额永远不会被重复消费。它们原有的余额只迁移一次：某位顾客的余额在第一次读取时迁移，其余的在加载后台页面时分批迁移，每批数量有上限。旧的行通过一笔有记录的扣减归零，而不会被删除；币种与商店不同的礼品卡不会迁移，仍是一张可以消费的卡。

:::note 如果从未开启过抵用金模块
智能优惠券（高级版）和礼品卡与抵用金模块会继续保留各自的记录。余额仍然可以消费，但不会合并；每个模块都会在 Empora 界面和仪表盘上显示一条后台提示说明这一点。开启抵用金模块后，这些余额会迁入这本账本。
:::

## 设置 {#settings}

保存在合并的选项行 `aiowc_storecredit_settings` 中，在启用模块时写入：一个结账开关、可使用的最低金额、抵用金最多可支付订单的百分比、账户页面和页眉的显示开关、以天为单位的有效期、部分付款、余额邮件，以及是否允许负余额。

## REST API 端点 {#rest-api-endpoints}

由 `StoreCreditRest::register_routes()` 在 `rest_api_init` 上注册。顾客路由读取的是已登录顾客自己的余额；其余路由需要管理员权限。

| 方法 | 路径 | 用途 |
| --- | --- | --- |
| GET | `/store-credit/wallet` | 已登录顾客的余额。 |
| GET | `/store-credit/transactions` | 已登录顾客的账本记录。 |
| GET | `/store-credit/checkout-info` | 对于给定的订单总额，最多可以使用多少抵用金。 |
| POST | `/store-credit/apply` | 把抵用金用于订单。 |
| GET | `/store-credit/overview` | 供管理员概览使用的总计数据。 |
| GET | `/store-credit/users` | 有余额的顾客。 |
| GET | `/store-credit/users/{user_id}` | 由管理员读取的某位顾客的钱包。 |
| POST | `/store-credit/adjust` | 调整某位顾客的余额。 |
| POST | `/store-credit/bulk-adjust` | 一次调整多位顾客的余额。 |
| GET | `/store-credit/reconciliation` | 与流水不一致的余额。 |
| POST | `/store-credit/orders/{id}/return-overpayment` | 退还超出订单总额扣除的抵用金。 |
| GET | `/store-credit/recent-transactions` | 所有顾客最近的账本记录。 |
| GET | `/store-credit/settings` | 读取设置。 |
| PUT / PATCH / POST | `/store-credit/settings` | 更新设置。 |

## 数据库结构 {#database-schema}

由 `Schema/DatabaseSchema.php` 在启用模块时创建。

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_store_credit` | 每位顾客一行：余额、累计入账和扣减、币种、启用标记。 |
| `{prefix}aiowc_credit_transactions` | 每一笔变动：金额、类型、参考信息、变动后的余额、描述、管理员 ID、过期时间、幂等键（唯一）。 |

## WooCommerce 集成 {#woocommerce-integration}

`CreditDisplayHandler` 会在购物车和结账页面添加余额横幅，在“我的账户”中添加 **Store Credit**（抵用金）页面，在结账页的订单核对区域添加使用抵用金的选项，并在订单邮件和订单详情页中显示已使用的抵用金。每组显示内容都由各自的显示设置控制。

| 钩子 | 添加的内容 |
| --- | --- |
| `woocommerce_before_cart` | 购物车页面的余额横幅 |
| `woocommerce_before_checkout_form` | 结账页面的余额横幅 |
| `woocommerce_account_menu_items` | “我的账户”中的 **Store Credit**（抵用金）菜单项 |
| `woocommerce_account_store-credit_endpoint` | “我的账户”中的抵用金页面 |
| `woocommerce_review_order_before_payment` | 订单核对区域中的抵用金选项 |
| `woocommerce_email_order_meta` | 订单邮件中显示的已用抵用金 |
| `woocommerce_order_details_after_order_table` | 订单详情页显示的已用抵用金 |

### 在结账时用抵用金付款 {#paying-from-store-credit-at-checkout}

在经典结账和结账区块上，抵用金都可以支付订单的一部分或全部；两个模块都启用时，还可以与钱包一起使用（先使用抵用金）。结账步骤、余额变化时重新计算可用金额的方式，以及多付金额如何退回，见[钱包 → 在结账时使用余额](/modules/reference/wallet#spending-at-checkout)。

**抵用金**管理页面保留了“有些订单需要查看”提示，现在以列表形式显示，每一行带有数量和一个**查看这些订单**链接，分别对应：仍欠顾客的退货款、尚未处理的多付款项，以及来自早期版本、保持原样不动的订单。

## 后台任务 {#background-jobs}

`CreditExpiryJob`（`aiowc_store_credit_expiry`）按计划让抵用金过期；停用模块时，这个任务会被取消安排。

## 权益限制 {#entitlement-limits}

该权益只是一个开关式的授权：没有 `store_credit`，模块就保持锁定，上述内容都不会加载。许可证不设按顾客或按余额计算的配额。

---
id: gift-cards
title: "礼品卡与抵用金"
description: "一种礼品卡商品类型，带余额流水账、部分兑换、多币种、定时发送、PDF 代金券，以及由管理员发放的抵用金。"
keywords:
  - woocommerce gift cards
  - gift card balance
  - store credit
  - gift voucher pdf
format: md
---
## 概述 {#overview}

礼品卡与抵用金模块为 WooCommerce 添加一种**礼品卡商品类型**。购买后会发放一张礼品卡，带有卡码、余额、收卡人和可选的个人留言，通过邮件送达：可以立即发送，也可以在购买者选择的日期发送。

礼品卡是一本真正的账，而不是一张优惠券：每次兑换都会写入一条交易记录，记下金额、兑换前后的余额，以及所属的订单。部分兑换后，余下的金额留在卡上；礼品卡有自己的币种，汇率在发放时锁定，因此用一种货币购买的礼品卡，换用另一种货币消费时仍能保持价值。

同一张表还可以存放**抵用金**，即类型为 `store_credit`、由管理员发放而不是购买得来的卡。抵用金归[抵用金](/modules/reference/store-credit)模块管理，因此这种做法只在该模块的账本尚未就绪时适用；见下文的“抵用金与账本”。

它适合销售礼品卡、并向顾客账户发放抵用金的商店。

这是两个礼品卡模块中较大的一个；[礼品卡与代金券](/modules/reference/gift-cards-advanced)较小，围绕品牌设计而做。

## 抵用金与账本 {#store-credit-and-the-ledger}

抵用金模块的账本就绪后（即已在当前版本中开启了抵用金模块），本模块的抵用金会通过 `StoreCreditLedger` 处理，使用以 `gift_cards:` 为前缀的幂等键：

- **新的抵用金**，无论来自 `/store-credit/issue` 路由，还是以抵用金形式退款，都会记为账本中的一笔入账，而不是一张新卡。
- **已有的 `store_credit` 卡**会在以下任一时刻迁入账本：第一次读取持卡人的余额时，第一次在结账时尝试使用其卡码时，或者在加载后台页面时由一个有数量上限的批处理迁移（选项 `aiowc_gc_ledger_migration_version`）。账本获得一笔带键的入账；卡上则记录一笔 `adjustment` 扣减，因此卡自己的历史也能显示这笔钱去了哪里。卡、卡码及其交易记录都会保留。
- 币种与商店不同的卡**不会**迁移，它仍是一张可以消费的卡。

如果从未开启过抵用金模块，本模块会照旧发放和兑换抵用金卡，余额也不会与任何其他模块的余额合并；Empora 界面和仪表盘上会有一条后台提示说明这一点。

## 可用性 {#availability}

| 项目 | 值 |
| --- | --- |
| 模块键 | `gift_cards` |
| 层级 | 高级 |
| 权益键 | 🔴 **`vouchers`**，而不是 `gift_cards` |
| 管理标签页 | `gift-cards` |
| 启用选项 | `aiowc_module_enabled_gift_cards`（开启前为关闭） |
| REST 命名空间 | `aiowc/v1` |
| 商品类型 | `gift_card` |

**权益键是 `vouchers`，而不是模块键**。授予 `vouchers` 的许可证可以解锁这个模块；写着 `gift_cards` 的许可证则不行。阅读许可证数据，或排查模块为什么无法启用时，这一点值得了解。

`registerHooks()` 自己不检查许可证；模块注册表会在调用它之前集中进行权益检查。

## 设置 {#settings}

这个模块没有 `DEFAULTS` 常量。它的设置通过 `GET`/`PUT /gift-cards/settings` 读写，由模块自己的设置处理逻辑保存，而不是在模块类中声明为常量。

## 礼品卡 {#the-card}

| 字段 | 含义 |
| --- | --- |
| `code` | 兑换卡码，由模块生成。 |
| `type` | 默认为 `purchased`；管理员发放的卡为 `store_credit`。 |
| `status` | `active` 以及其他生命周期状态。 |
| `initial_balance`、`current_balance` | 礼品卡的初始面值和剩余余额，精确到小数点后四位。 |
| `currency_code`、`locked_exchange_rate` | 礼品卡自己的币种，以及发放时锁定的汇率。 |
| `purchaser_*`、`recipient_*` | 购买者和收卡人，按用户 ID 和邮箱地址记录。 |
| `personal_message`、`sender_name` | 购买者写下的内容。 |
| `delivery_date`、`delivered_at` | 预定发送时间，以及实际发送时间。 |
| `expires_at`、`reminder_sent_at` | 失效时间，以及是否已提醒顾客。 |
| `is_transferable` | 收卡人能否转赠。默认开启，但抵用金**除外**，抵用金永远不能转赠。 |
| `is_physical` | 礼品卡是否为实体卡，而不是电子邮件。 |
| `template_id` | 生成 PDF 所用的代金券设计。 |

## 兑换 {#redeeming}

顾客在购物车或结账页面输入卡码使用。支持部分兑换：消费金额少于余额时，余下的部分保留在卡上；每一笔变动都会写入一行交易记录，带有变动前后的余额，因此账本可以自行还原。

退款也能处理：模块挂接了 `woocommerce_order_refunded` 和 `woocommerce_create_refund`，因此退款订单可以把金额退回卡上，而不会让这笔钱落空。

## 代金券、PDF 和二维码 {#vouchers-pdfs-and-qr-codes}

礼品卡可以按已保存的设计渲染成 PDF 代金券。PDF 由 **Dompdf** 生成，它随插件一起提供；如果网站恰好装有 TCPDF，则改用 TCPDF。

代金券上的二维码按以下顺序，由第一个可用的库生成：先是 `chillerlan/php-qrcode`，然后是 `endroid/qr-code`；两者都未安装时，会退而使用 **Google Charts 图片 URL**。

🔴 **插件不附带这两个二维码库中的任何一个**，因此在默认安装中，实际运行的就是这个后备方案。由此带来两个后果，而且都很重要：

- 代金券的二维码图片从**第三方 Google 端点**加载，而兑换 URL（其中包含礼品卡卡码）会放在该请求的查询字符串中。把礼品卡卡码当作持有者令牌看待的人，应当考虑到这一点。
- 这个端点是 Google 的旧版 Image Charts 服务。需要二维码稳定可靠的商店，应当安装两个二维码库中的一个，这样模块就会在本地生成图片。

## 多币种 {#multi-currency}

模块自带货币服务，并通过 `aiowc_get_enabled_currencies` 和 `aiowc_get_exchange_rate` 过滤器读取商店的货币配置，这正是[多币种](/modules/reference/multi-currency)模块提供的过滤器。礼品卡会记录自己的币种和发放时锁定的汇率；交易记录则同时保存原始金额和币种，以及换算后的金额。

## 管理界面 {#admin-screen}

**礼品卡**标签页列出所有礼品卡，可以发放、编辑和删除礼品卡，调整余额，重新发送礼品卡，并查看礼品卡的交易记录。它还可以管理代金券**模板**并预览，显示所有礼品卡的统计数据，并提供一个**诊断**端点，用于检查模块在某个商店上的配置。

## REST API 端点 {#rest-api-endpoints}

所有路由都位于 `aiowc/v1` 下，并以 `{ success, data, message }` 封装格式返回响应。

### 管理员路由：`manage_woocommerce` {#administrator-routes--manage_woocommerce}

| 方法 | 路径 | 用途 |
| --- | --- | --- |
| GET / POST | `/gift-cards` | 列出礼品卡；发放礼品卡（`amount`、`recipient_email`）。 |
| GET | `/gift-cards/{id}` | 单张礼品卡。 |
| PATCH / PUT / POST | `/gift-cards/{id}` | 更新礼品卡。 |
| DELETE | `/gift-cards/{id}` | 删除礼品卡。 |
| POST | `/gift-cards/{id}/adjust` | 调整余额（`amount`）。 |
| POST | `/gift-cards/{id}/resend` | 重新发送礼品卡。 |
| GET | `/gift-cards/{id}/transactions` | 这张礼品卡的流水账。 |
| GET | `/gift-cards/statistics` | 所有礼品卡的汇总数据。 |
| GET | `/gift-cards/diagnostics` | 模块自身的健康详情。 |
| GET / PATCH / PUT / POST | `/gift-cards/settings` | 读写设置。 |
| GET / POST | `/gift-cards/templates` | 列出和创建代金券设计。 |
| GET / PATCH / PUT / POST / DELETE | `/gift-cards/templates/{id}` | 管理单个设计。 |
| GET | `/gift-cards/templates/{id}/preview` | 渲染设计以供查看。 |
| GET | `/store-credit/customer/{user_id}` | 某位顾客的抵用金。 |
| POST | `/store-credit/issue` | 发放抵用金（`user_id`、`amount`）。 |

### 顾客路由 {#customer-routes}

| 方法 | 路径 | 用途 | 权限 |
| --- | --- | --- | --- |
| GET | `/public/gift-cards/check` | 查询卡码的余额（`code`）。 | 公开，有速率限制 |
| POST | `/public/gift-cards/apply` | 在购物车中使用卡码（`code`）。 | 需要 nonce，有速率限制 |
| DELETE | `/public/gift-cards/remove` | 移除已使用的卡码（`code`）。 | 需要 nonce，有速率限制 |
| GET | `/public/gift-cards/applied` | 当前购物车中已使用的卡码。 | 公开，有速率限制 |
| GET | `/public/gift-cards/my-cards` | 已登录顾客的礼品卡。 | 已登录用户 |
| POST | `/public/gift-cards/transfer` | 把礼品卡转赠给他人。 | 已登录用户 |

转赠要求顾客已登录，这样每次转赠都能对应到一个可追溯的身份。

## WooCommerce 集成 {#woocommerce-integration}

| 领域 | 钩子 |
| --- | --- |
| 商品类型 | `product_type_selector`、`woocommerce_product_class`、`woocommerce_product_data_tabs` / `_panels`、`woocommerce_product_options_general_product_data`、`woocommerce_process_product_meta_gift_card` |
| 购物车 | `woocommerce_add_cart_item_data`、`_get_cart_item_from_session`、`_get_item_data`、`_add_to_cart_validation`、`_after_cart_item_quantity_update`、`_cart_item_removed`、`_cart_emptied` |
| 合计 | `woocommerce_before_calculate_totals`、`_cart_calculate_fees`、`_cart_totals_before_order_total`、`_review_order_before_order_total` |
| 优惠券 | `woocommerce_applied_coupon`、`_removed_coupon`、`_cart_coupon` |
| 订单 | `woocommerce_checkout_create_order_line_item`、`_order_status_processing`、`_order_status_completed`，在订单付款后发放礼品卡 |
| 退款 | `woocommerce_create_refund`、`woocommerce_order_refunded` |
| 账户 | `woocommerce_account_menu_items`、`woocommerce_account_dashboard`，以及模块自己的账户端点 |
| 订单显示 | `woocommerce_order_details_after_order_table`、`woocommerce_admin_order_totals_after_total` |
| AJAX | `wp_ajax_aiowc_apply_gift_card` / `_remove_gift_card`，以及供未登录顾客使用的那对 `nopriv` 钩子 |

模块还会通过 `aiowc_ea_register_triggers` 注册**邮件自动化触发器**，让礼品卡事件可以驱动邮件与自动化模块的邮件序列。

## 数据库结构 {#database-schema}

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_gift_cards` | 礼品卡（包括抵用金），以及余额、币种、收卡人、发送和有效期信息。 |
| `{prefix}aiowc_gift_card_transactions` | 每一笔变动：类型、金额、变动前后的余额、币种和原始金额、订单、转赠时关联的另一张卡，以及备注。 |
| `{prefix}aiowc_gift_card_templates` | 代金券设计：名称、别名、是否为默认设计、以 JSON 存储的设计配置、预览 URL。 |

这些表名属于本模块。独立的[礼品卡与代金券](/modules/reference/gift-cards-advanced)模块用 `gc_` 前缀保存自己的表，因此两者从不共用任何一行。

## 后台任务 {#background-jobs}

| 钩子 | 间隔 | 执行的工作 |
| --- | --- | --- |
| `aiowc_gc_scheduled_delivery` | 每 15 分钟 | 发送发送日期已到的礼品卡。 |
| `aiowc_gc_expiration_check` | 每天午夜 | 让已过期限的礼品卡失效。 |
| `aiowc_gc_expiration_reminder` | 每天上午 9 点 | 提醒礼品卡即将失效的顾客。 |
| `aiowc_gc_log_cleanup` | 每周 | 清理旧的日志行。 |

四个任务都运行在 WP-Cron 上，时间是特意选定的，而不是取决于模块碰巧被启用的时刻。

## 供集成方使用的动作钩子 {#action-hooks-for-integrators}

在整个插件中，这个模块为集成方提供的接口最多。生命周期事件有 `aiowc_gift_card_created`、`_delivered`、`_redeemed`、`_expiring`、`_expired`、`_transferred`、`_applied_to_cart`、`_removed_from_cart`、`_balance_adjusted`、`_code_generated`，以及 `aiowc_store_credit_issued`。

过滤器有 `aiowc_gift_card_validation`、`_pdf_template`、`_email`、`_delivery_email`、`_reminder_email`、`_redemption_base_url`，另外还有用于货币的 `aiowc_get_enabled_currencies` 和 `aiowc_get_exchange_rate`，以及用于邮件自动化的 `aiowc_ea_fire_trigger`。

## 权益限制 {#entitlement-limits}

`vouchers` 权益是开关式的授权，不限制礼品卡、交易或模板的数量。金额限制是商店设置。

## 健康检查 {#health-check}

当模块的数据表缺失或 WooCommerce 未启用时，模块会报告警告；否则报告运行正常。`/gift-cards/diagnostics` 路由提供的详情比单纯的健康检查更多。

## 已知不足 {#known-gaps}

- **二维码的后备方案会调用第三方 Google 端点，并把兑换 URL 放在查询字符串中**，因为插件不附带任何二维码库。请安装 `chillerlan/php-qrcode` 或 `endroid/qr-code`，在本地生成图片。
- **权益键是 `vouchers`，而模块键是 `gift_cards`**，阅读许可证或接入集成时，这是一个实实在在的陷阱。
- 在开启抵用金模块之前，这里的抵用金卡与[智能优惠券（高级版）](/modules/reference/smart-coupons-advanced)的余额保持分离；后台提示是唯一的信号。
- 设置没有在模块中声明为默认值，因此代码中没有一个统一的地方说明模块有哪些设置、默认值是什么。

---
id: affiliates-advanced
title: "联盟推广（高级版）"
description: "在您自己的商店中运营推广计划：推广员注册、推荐码、点击跟踪、按已完成订单计算的佣金，以及提现。"
keywords:
  - woocommerce affiliates
  - affiliate commission
  - affiliate payouts
  - referral tracking
format: md
---
## 概述 {#overview}

联盟推广模块让已登录的顾客注册成为推广员，为每位推广员分配推荐码，记录推广链接的点击，并在推荐来的订单完成时记入佣金。商店员工在管理界面中审核推广员、发布推广素材，并把提现申请标记为已支付。

它适合自己运营推荐计划或合作伙伴计划的商店。系统不会自动向推广员付款：模块只记录应付多少、申请了多少，实际结算由人工在插件之外完成。

## 可用性 {#availability}

| 项目 | 值 |
| --- | --- |
| 模块键 | `affiliates-advanced` |
| 层级 | 高级 |
| 权益键 | `affiliates-advanced` |
| 管理标签页 | `affiliates`，位于**营销与邮件**下 |
| 启用选项 | `aiowc_module_enabled_affiliates-advanced`（开启前为关闭） |
| REST 命名空间 | `aiowc/v1` |

`registerHooks()` 会再次检查许可证权益，没有权益时立即返回，因此只有在模块既已启用、又获得授权时，跟踪、短代码、任务和 REST 路由才会存在。启用模块会创建下文的五张表，并安排三个任务；停用模块会取消这些任务的安排。卸载时会删除这些表。

## 设置 {#settings}

保存在合并的选项行 `aiowc_aff_settings` 中；旧版按键存储的选项 `aiowc_aff_<key>` 会在首次读取时迁移过来。

| 存储键 | 默认值 | 含义 |
| --- | --- | --- |
| `require_approval` | `true` | 新推广员的初始状态是否为 `pending`，而不是 `approved`。 |
| `default_commission_rate` | `10.0` | 推广员没有单独设置佣金比例时，按订单总额计算的百分比。 |
| `cookie_duration` | `30` | 推荐 cookie 的有效天数。 |
| `min_payout_amount` | `50.0` | 推广员的余额达到多少时，提现申请才会被接受。 |
| `exclude_coupon_orders` | `false` | 开启后，使用了任何优惠券的订单都不产生佣金。 |
| `two_tier_enabled` | `false` | 开启后，推荐订单的推广员的上级也能获得下级佣金的一半。 |
| `commission_on_refund` | `deduct` | 为退款订单保存的处理策略。 |
| `click_retention_days` | `180` | 点击记录行存在多少天后，由清理任务删除。 |

有两项设置不会传到 REST 路径上。`AffiliatesController` 自行创建不带参数的 `AffiliateService` 和 `PayoutService`，因此 `POST /affiliates/register` 的行为始终等同于 `require_approval` 为 `true`，而 `POST /affiliates/request-payout` 始终使用服务自身默认的最低金额 50。`commission_on_refund` 会被读入佣金服务，并通过 `commissionOnRefundPolicy()` 公开，但模块没有注册任何退款钩子，`markRefunded()` 也没有调用方，所以这项设置目前不起任何作用。

## 管理界面 {#admin-screen}

**联盟推广**标签页是一份合作伙伴名录：

- 状态筛选（有效、待审核、已暂停、已拒绝），对应 `GET /affiliates/admin/affiliates?status=…`。
- 推广员表格，列出合作伙伴、推荐码、佣金比例、已批准的收入和状态。
- 每行都有批准、暂停和拒绝操作，每个操作都是对该推广员的一次 `PATCH` 请求。
- 已批准佣金的汇总数字。

推广素材和提现有管理用的 REST 路由，但没有对应的界面，只能直接调用 API 来访问。

## REST API 端点 {#rest-api-endpoints}

所有路由都位于 `aiowc/v1` 下。“管理”表示需要 `manage_woocommerce` 权限；通过 cookie 进行身份验证的请求还需要 REST nonce。

### 面向推广员 {#affiliate-facing}

| 方法 | 路径 | 用途 | 必需参数 | 权限 |
| --- | --- | --- | --- | --- |
| POST | `/affiliates/register` | 把当前用户注册为推广员；接受 `payment_email` 和 `tax_info`。 | – | 已登录 |
| GET | `/affiliates/dashboard` | 当前用户推广员账户的汇总数据。 | – | 已登录 |
| GET | `/affiliates/commissions` | 当前用户的佣金记录行。 | – | 已登录 |
| POST | `/affiliates/generate-link` | 生成推荐 URL；`target_url` 默认为网站首页。 | – | 已登录 |
| POST | `/affiliates/request-payout` | 申请提现。`payment_method` 只是保存在申请上的一个标签，默认为 `paypal`；插件本身不会收取或发送任何款项。 | – | 已登录 |
| GET | `/affiliates/materials` | 列出有效的推广素材（最多 100 条）。 | – | 公开，有速率限制 |

如果推广员的状态不是 `approved`，或者余额低于最低金额，`request-payout` 都会拒绝申请。

### 管理 {#administration}

| 方法 | 路径 | 用途 | 必需参数 |
| --- | --- | --- | --- |
| GET | `/affiliates/admin/affiliates` | 列出推广员；读取 `status` 筛选条件，默认为 `pending`。 | – |
| PUT / PATCH / POST | `/affiliates/admin/affiliates/{id}` | 更改推广员的状态。 | `status` |
| GET | `/affiliates/admin/materials` | 列出推广素材。 | – |
| POST | `/affiliates/admin/materials` | 创建一条素材记录。 | – |
| PUT / PATCH / POST | `/affiliates/admin/materials/{id}` | 更新一条素材记录。 | – |
| DELETE | `/affiliates/admin/materials/{id}` | 删除一条素材记录。 | – |
| GET | `/affiliates/admin/payouts` | 列出提现申请。 | – |
| PUT / PATCH / POST | `/affiliates/admin/payouts/{id}` | 更改提现申请的状态；接受 `note`。 | `status` |

## WooCommerce 集成 {#woocommerce-integration}

| 钩子 | 模块的作用 |
| --- | --- |
| `init`（优先级 5） | 从查询字符串中读取 `ref` 或 `aff`，记录一条点击，并写入一个 `aiowc_aff` cookie，在 `cookie_duration` 天内保存推荐码和点击 ID。 |
| `woocommerce_order_status_completed` | 读取 cookie，确认推广员已获批准，把这次转化记到对应的点击上，并创建佣金记录行。 |
| `cron_schedules` | 为提现任务注册一个每周执行的间隔。 |

佣金按订单总额计算。如果 `exclude_coupon_orders` 已开启，而订单使用了任何优惠券，则不记入佣金。如果 `two_tier_enabled` 已开启，并且推广员有上级，上级会获得下级金额的一半。不过，现有的路由都不会设置上级，因此通过 API 无法走到这条路径。

### 短代码 {#shortcodes}

| 短代码 | 显示内容 |
| --- | --- |
| `[aiowc_affiliate_dashboard]` | 已登录推广员自己的仪表盘。 |
| `[aiowc_affiliate_register]` | 推广员注册表单。 |

## 数据库结构 {#database-schema}

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_affiliates` | 推广员账户：用户、推荐码、状态、收款邮箱、税务信息、可选的上级。 |
| `{prefix}aiowc_affiliate_commissions` | 每个订单的佣金记录行，包括层级和状态。 |
| `{prefix}aiowc_affiliate_clicks` | 推荐点击，包括 IP、用户代理、来源页面和落地页 URL。 |
| `{prefix}aiowc_affiliate_payouts` | 提现申请及其状态。 |
| `{prefix}aiowc_affiliate_materials` | 推广素材记录。 |

## 后台任务 {#background-jobs}

这些都是 WP-Cron 事件，在启用时安排，在停用时移除。

| 钩子 | 计划 | 执行的工作 |
| --- | --- | --- |
| `aiowc_affiliate_process_commissions` | 每天 | 每批 500 条，批准订单已完成的待处理佣金。`require_approval` 开启期间完全跳过。 |
| `aiowc_affiliate_payouts` | 每周 | 统计已申请的提现，并触发 `aiowc_affiliate_payouts_pending_notice`。它不会转移资金，也不会改变提现申请的状态。 |
| `aiowc_affiliate_cleanup_clicks` | 每天 | 删除早于 `click_retention_days` 的点击记录行。 |

## 权益限制 {#entitlement-limits}

`affiliates-advanced` 是开关式的授权，会检查两次：一次在模块可以启用之前，另一次在 `registerHooks()` 内部。许可证没有按推广员、点击或佣金计算的配额。模块中仅有的数值限制是它自己的设置和上述批量大小（每次运行处理 500 条佣金、读取 500 条提现申请、列出 100 条素材、每次管理列表调用返回 200 位推广员）。

## 健康检查 {#health-check}

当模块的数据表缺失或 WooCommerce 未启用时，模块会报告警告；否则报告运行正常。

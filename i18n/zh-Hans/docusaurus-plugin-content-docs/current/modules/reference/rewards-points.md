---
id: rewards-points
title: "奖励与积分"
description: "会员积分账本：购物、注册、评价和推荐均可获得积分，更高等级有倍数，积分会过期，也可在结账时使用。"
keywords:
  - woocommerce loyalty points
  - rewards program
  - points redemption
  - loyalty tiers
format: md
---
## 概述 {#overview}

奖励与积分模块根据顾客的行为给予积分（购买、注册、留下评价、推荐他人），并让顾客在结账时把这些积分当作折扣使用。

积分是一本账。每一次变动都会写入一行，记录类型、积分数量、变动前后的余额、来源以及过期时间。另外还为每位顾客保存一行余额，作为实时累计的总数，这样购物车无需把整本账加总一遍，就能知道顾客有多少积分。

在此之上还有**等级**：每个等级是一个带倍数的积分门槛，因此已经赚取更多积分的顾客，赚积分也更快。在等级之间升降会触发专门的事件。

它适合运营忠诚度计划的商店。

## 可用性 {#availability}

| 项目 | 值 |
| --- | --- |
| 模块键 | `rewards_points` |
| 层级 | 高级 |
| 权益键 | `rewards_points` |
| 管理标签页 | `rewards-points` |
| 启用选项 | `aiowc_module_enabled_rewards_points`（开启前为关闭） |
| REST 命名空间 | `aiowc/v1` |

启用模块会创建下文的四张表，并安排三个任务。

`registerHooks()` 本身不检查许可证；模块注册表会在调用它之前统一执行权益关卡检查。它还会注册模块的**邮件自动化触发器**，让积分事件可以驱动邮件与自动化模块的邮件序列。

## 设置 {#settings}

默认值在 `Service/RewardsSettings.php` 中声明，例如：每一单位货币获得一个积分，积分在 365 天后过期。管理界面通过 `GET`/`PUT /rewards/settings` 读写这些值。

## 获取积分 {#earning}

积分获取规则决定顾客能得到多少积分：

| 字段 | 含义 |
| --- | --- |
| `rule_type` | 规则奖励的行为：购买、注册、评价、推荐。 |
| `points_per_currency` | 每单位订单金额奖励的积分，精确到小数点后四位。 |
| `bonus_points` | 固定奖励，用于与消费金额不成比例的规则。 |
| `multiplier` | 在基础奖励之上再乘的倍数。 |
| `target_type`、`target_ids` | 把规则限定到特定的商品或分类。 |
| `min_order_value` | 订单金额的下限，低于它规则不会触发。 |
| `valid_from`、`valid_until` | 规则生效的时间段。 |
| `priority`、`is_active` | 排序，以及规则是否运行。 |

奖励由真实发生的事件驱动：购买对应 `woocommerce_order_status_completed`，注册对应 `user_register`，评价对应 `comment_post` 加上 `wp_set_comment_status`，因此评价积分在评价**通过审核**后才发放，而不是一提交就发放。

订单失效时，积分会被收回：模块挂接 `woocommerce_order_status_cancelled`、`_failed` 和 `woocommerce_order_refunded`，收回时触发 `aiowc_rp_order_points_reversed`。

## 等级 {#tiers}

| 字段 | 含义 |
| --- | --- |
| `tier_id`、`name` | 等级的键和显示名称。 |
| `min_points`、`max_points` | 它覆盖的累计积分区间。 |
| `multiplier` | 这个等级赚积分快多少。 |
| `benefits` | 这个等级提供的权益，以文字描述。 |
| `color`、`icon` | 等级的展示方式。 |

越过等级边界会触发 `aiowc_rp_tier_upgraded` 或 `aiowc_rp_tier_downgraded`，降级也包括在内，因此除非商店的门槛设置让等级保持不变，否则等级并不是永久的。

## 兑换积分 {#redeeming}

已登录的顾客在购物车中使用积分，模块在 `woocommerce_cart_calculate_fees` 上把积分换算成折扣。`/public/rewards/max-redeemable` 告诉控件当前购物车最多可以使用多少积分，因此控件可以事先限定上限，而不是事后报错。

## 积分过期 {#expiry}

积分带有 `expires_at`。每天运行的任务让过了日期的积分失效，每周运行的任务重新计算余额，正是它让每位顾客的总数与账本保持一致。顾客会先收到提醒：余额行带有 `expiring_soon` 和 `next_expiry_date`，提醒任务会给他们发邮件。

## 管理界面 {#admin-screen}

**奖励与积分**标签页显示概览、带余额的顾客列表、积分最多的顾客以及各等级的人数分布；管理积分获取规则和等级；调整单个顾客的积分，并留下审计记录；显示近期动态和某位顾客自己的交易记录；还提供一个**诊断**端点，用于检查模块在某个商店上的配置。

## REST API 端点 {#rest-api-endpoints}

所有路由都位于 `aiowc/v1` 下，并以 `{ success, data, message }` 封装格式响应。

### 管理员路由：`manage_woocommerce` {#administrator-routes--manage_woocommerce}

| 方法 | 路径 | 用途 |
| --- | --- | --- |
| GET | `/rewards/overview` | 积分计划的总体数据。 |
| GET | `/rewards/customers` | 顾客及其余额。 |
| GET | `/rewards/customers/{id}` | 单个顾客。 |
| GET | `/rewards/customers/{id}/transactions` | 该顾客的账本记录。 |
| POST | `/rewards/customers/{id}/recalculate` | 立即重新计算一位顾客的余额。 |
| POST | `/rewards/customers/{id}/adjust` | 增加或扣除积分（`points`）。 |
| GET | `/rewards/top-earners` | 余额最高的顾客。 |
| GET | `/rewards/activity` | 所有顾客的近期积分变动。 |
| GET / POST | `/rewards/earning-rules` | 列出和创建积分获取规则。 |
| GET / PATCH / PUT / POST / DELETE | `/rewards/earning-rules/{id}` | 管理单条规则。 |
| GET / POST | `/rewards/tiers` | 列出和创建等级。 |
| GET / PATCH / PUT / POST / DELETE | `/rewards/tiers/{id}` | 管理单个等级。 |
| GET | `/rewards/tiers/distribution` | 顾客在各等级中的分布。 |
| GET | `/rewards/diagnostics` | 模块自身的健康详情。 |
| POST | `/rewards/diagnostics/recalculate` | 立即重新计算所有余额。 |
| POST | `/rewards/diagnostics/expire` | 让已到期的积分失效。 |
| GET / PATCH / PUT / POST | `/rewards/settings` | 读取和写入设置。 |

### 顾客路由 {#customer-routes}

| 方法 | 路径 | 用途 | 权限 |
| --- | --- | --- | --- |
| GET | `/public/rewards/balance` | 调用者的余额。 | 已登录顾客 |
| GET | `/public/rewards/transactions` | 调用者的账本记录。 | 已登录顾客 |
| GET | `/public/rewards/tier` | 调用者的等级。 | 已登录顾客 |
| GET | `/public/rewards/expiring` | 即将失效的积分。 | 已登录顾客 |
| GET | `/public/rewards/max-redeemable` | 当前购物车最多可使用的积分。 | 已登录顾客 |
| POST | `/public/rewards/apply` | 在购物车中使用积分（`points`）。 | 已登录顾客 |
| DELETE | `/public/rewards/remove` | 从购物车中撤下已使用的积分。 | 已登录顾客 |
| GET | `/public/rewards/applied` | 当前购物车已使用的积分。 | 已登录顾客 |
| GET | `/public/rewards/calculate` | 一个订单能赚多少积分，未登录也可以使用。 | 公开，有速率限制 |

凡是涉及余额的路由，都会从会话中确定顾客身份，因此一位顾客调用的路由永远不会返回另一位顾客的信息。`/calculate` 是唯一的例外，它不读取任何个人信息，只回答“这能赚多少积分”，商品页面正是靠它向未登录的访客展示可获得的积分。

## WooCommerce 集成 {#woocommerce-integration}

| 环节 | 钩子 |
| --- | --- |
| 获取积分 | `woocommerce_order_status_completed`、`_processing`、`user_register`、`comment_post`、`wp_set_comment_status` |
| 收回积分 | `woocommerce_order_status_cancelled`、`_failed`、`woocommerce_order_refunded` |
| 购物车 | `woocommerce_cart_calculate_fees`、`_before_cart_totals`、`_cart_totals_before_order_total`、`_cart_emptied` |
| 结账 | `woocommerce_checkout_order_processed` |
| 展示 | `woocommerce_single_product_summary`、`_after_shop_loop_item_title`、`woocommerce_thankyou` |
| 账户 | `woocommerce_account_menu_items`、`woocommerce_account_dashboard` |
| 订单展示 | `woocommerce_order_details_after_order_table`、`woocommerce_email_after_order_table` |
| AJAX | `wp_ajax_aiowc_rp_apply_points`、`wp_ajax_aiowc_rp_remove_points` |

这些 AJAX 处理程序**没有对应的 `nopriv` 版本**，这与模块的设计一致：积分属于账户，未登录的访客没有积分可用。

## 数据库结构 {#database-schema}

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_points_ledger` | 每一次变动：顾客、类型、积分、变动前后的余额、来源和来源 ID、描述、过期时间、操作人。 |
| `{prefix}aiowc_points_earning_rules` | 规则：类型、名称、每单位货币积分、目标范围、倍数、最低订单金额、奖励积分、有效时间段。 |
| `{prefix}aiowc_points_user_balance` | 每位顾客一行：累计获得、已兑换和已过期的积分总数，当前余额，即将过期的积分及其过期时间，所属等级，最近一次活动。 |
| `{prefix}aiowc_points_tiers` | 等级：键、名称、积分区间、倍数、权益、颜色和图标。 |

余额行是**与账本并存的实时累计总数**，而不是权威数据来源。每周的重新计算任务，就是为了在两者出现偏差时，让余额重新与账本对齐。

## 后台任务 {#background-jobs}

| 钩子 | 间隔 | 执行的工作 |
| --- | --- | --- |
| `aiowc_rp_expire_points` | 每天 | 让过了日期的积分失效，并为此写入账本记录行。 |
| `aiowc_rp_expiration_reminder` | 每天 | 给积分即将失效的顾客发邮件。 |
| `aiowc_rp_balance_recalc` | 每周 | 根据账本重建每一行余额。 |

每个任务都会触发自己的完成事件（`aiowc_rp_expiration_job_completed`、`_reminder_job_completed`、`_recalc_job_completed`），商店可以借此确认它们确实运行过。

## 供集成方使用的动作钩子 {#action-hooks-for-integrators}

积分事件：`aiowc_rp_points_added`、`_subtracted`、`_redeemed`、`_refunded`、`_expiring`、`_expired`、`_balance_adjusted`、`_applied_to_cart`、`_removed_from_cart`。

奖励事件：`aiowc_rp_order_points_awarded`、`_order_points_reversed`、`_signup_bonus_awarded`、`_review_bonus_awarded`、`_referral_bonus_awarded`。

等级事件：`aiowc_rp_tier_upgraded`、`aiowc_rp_tier_downgraded`。

此外还有 `aiowc_rp_earning_rule_created`、`aiowc_rp_settings_updated`、上文的三个任务完成事件，以及用于邮件自动化的 `aiowc_ea_fire_trigger`。

## 权益限制 {#entitlement-limits}

`rewards_points` 是开关式的授权，不限制规则、等级、顾客或账本行的数量。积分数值和门槛都是商店自己的设置。

## 健康检查 {#health-check}

当模块的数据表缺失或 WooCommerce 未启用时，模块会报告警告；否则报告运行正常。`/rewards/diagnostics` 路由提供的信息比健康检查本身更详细。

## 已知不足 {#known-gaps}

- **每位顾客的余额是一个每周核对一次的缓存总数**。在两次核对之间，购物车和顾客看到的都是它。管理员可以随时重新计算某位顾客或所有顾客的余额。
- **模块会触发推荐奖励事件，但它本身没有推荐机制**：`aiowc_rp_referral_bonus_awarded` 是留给其他代码调用的，因此推荐积分取决于另一个模块或自定义代码提供推荐信息。
- 等级归属保存在余额行上，因此它与余额按同样的节奏刷新，而不是在越过门槛的那一刻立即更新。
- 积分只能作为购物车折扣使用；无法用于指定商品，也无法转换为抵用金。

---
id: referral-program
title: "推荐计划"
description: "为每位顾客提供推荐码，把他们带来的注册和订单归到其名下，记录每次获得的奖励，并在排行榜上排名。"
keywords:
  - woocommerce referral program
  - referral codes
  - customer rewards
  - referral leaderboard
format: md
---
## 目标 {#goal}

为每位顾客生成一个推荐码，把注册和订单归到介绍他们来的人名下，并为推荐人记录一笔奖励。它适合希望老顾客带来新顾客的商店，带有排行榜和可选的等级。

如果要付费给宣传商店的合作伙伴，而不是奖励带来朋友的顾客，请使用[联盟推广](/modules/reference/affiliates-advanced)。它记录每位合作伙伴的佣金余额和提现申请。

## 层级与权益 {#tier-and-entitlement}

| 字段 | 值 |
| --- | --- |
| 层级 | 高级 |
| 权益键 | `referral-program` |
| 管理标签页 | `referrals` |
| 模块键 | `referral-program` |
| 设置前缀 | `aiowc_ref_` |

只有当 `aiowc_module_enabled_referral-program` 为 true，并且许可证允许 `referral-program` 权益时，钩子才会注册。

## 推荐的归因方式 {#how-attribution-works}

1. 访客带着 `?ref=CODE` 进入网站。在优先级为 5 的 `init` 上，模块记录这次点击，并把推荐码写入 `aiowc_ref` cookie，保存 `cookie_duration` 天。
2. 在 `user_register` 上，这次注册会记到 cookie 中的推荐码名下。除非开启了 `allow_self_referral`，否则自我推荐会被拒绝。
3. 在 `woocommerce_checkout_order_processed` 上，推荐码被解析为对应的推荐人，并为该订单创建一条推荐记录行。如果同一订单、同一推荐人已经有一条待处理的推荐，不会重复创建。
4. 在 `woocommerce_order_status_completed` 上，这条推荐就具备了获得奖励的资格。
5. 每天运行的奖励任务为符合条件的推荐发放奖励，同时受 `min_order_total` 和 `require_approval` 约束。

## 奖励：如何发放到位 {#rewards--how-a-payout-is-delivered}

`Service/RewardService.php` 写入一条奖励记录行并尝试发放，**只有在监听器确认奖励确实到位之后**，才会把奖励改为 `issued`、把推荐改为 `paid`。每种奖励类型都会为第三方监听器触发一个动作，然后读取一个过滤器，由它报告发放是否成功：

| `reward_type` | 触发的动作 | 发放过滤器 | 由谁响应 |
| --- | --- | --- | --- |
| `store_credit` | `aiowc_award_store_credit` | `aiowc_referral_store_credit_delivered` | **钱包**模块（启用时） |
| `coupon` | `aiowc_create_coupon_for_user` | `aiowc_referral_coupon_delivered` | 推荐计划模块本身 |
| `cash` | 不触发任何动作 | — | 没有，见下文 |

`store_credit` 奖励会记入顾客的钱包，因此需要启用钱包模块。钱包模块关闭时，没有任何代码响应这个过滤器，发放得不到确认，奖励会停留在 `pending`，而不会被标记为已支付。网站可以为这两个过滤器中的任何一个提供自己的监听器。

`cash` 是有意没有接入的：系统没有自动付款，因此在有人手动记录这笔付款之前，奖励会停留在 `pending`，推荐也保持原来的状态。

`redeemReward()` 只会把奖励记录行从 `issued` 改为 `redeemed`。

## 设置 {#settings}

通过 `ModuleSettings` 以 `aiowc_ref_` 前缀读取；默认值为 `ReferralProgramModule::DEFAULTS`。十项设置都会被读取。

| 设置 | 默认值 | 含义 |
| --- | --- | --- |
| `enable_referrals` | `true` | 总开关 |
| `commission_type` | `percentage` | `commission_rate` 的解读方式 |
| `commission_rate` | `10.0` | 奖励的大小，按百分比或固定金额计 |
| `reward_type` | `store_credit` | `store_credit`、`coupon` 或 `cash` 之一 |
| `min_order_total` | `0.0` | 推荐获得奖励所需达到的订单金额 |
| `cookie_duration` | `30` | `aiowc_ref` cookie 保留的天数 |
| `require_approval` | `false` | 发放奖励之前，推荐是否必须先经过批准 |
| `allow_self_referral` | `false` | 用户能否使用自己的推荐码 |
| `enable_tiers` | `true` | 是否启用等级体系 |
| `show_leaderboard` | `true` | 是否提供公开排行榜 |

## 管理界面 {#admin-screen}

管理标签页为 `referrals`。它按状态列出推荐，显示推荐计划的统计数据，并提供设置表单。

## 数据库结构 {#database-schema}

由 `Schema/ReferralsSchema.php` 创建，结构版本为 `1.0.0`。

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_referral_codes` | 每位参与的用户一个推荐码 |
| `{prefix}aiowc_referrals` | 已归因的注册和订单，带状态 |
| `{prefix}aiowc_referral_rewards` | 奖励记录行；`reward_type` 默认为 `store_credit`，状态为 `issued` 或 `redeemed` |
| `{prefix}aiowc_referral_tiers` | 等级定义；用户当前的等级保存在用户元数据 `_aiowc_referral_tier_id` 中 |

## REST 端点 {#rest-endpoints}

命名空间为 `aiowc/v1`。所有响应都使用共用的封装格式。

### 参与者 {#participant}

| 方法 | 路径 | 用途 | 必需参数 | 权限 |
| --- | --- | --- | --- | --- |
| GET | `/referrals/my-code` | 已登录用户的推荐码 | — | 已登录 |
| GET | `/referrals/stats` | 已登录用户自己的数据 | — | 已登录 |
| GET | `/referrals/rewards` | 已登录用户的奖励 | — | 已登录 |
| POST | `/referrals/redeem` | 兑换一项奖励 | `reward_id` | 已登录 |

### 公开 {#public}

| 方法 | 路径 | 用途 | 必需参数 | 权限 |
| --- | --- | --- | --- | --- |
| GET | `/referrals/leaderboard` | 推荐成绩最好的推荐人，最多 `limit` 位 | — | 公开读取，有速率限制 |
| POST | `/referrals/track-click` | 记录一次推荐码点击 | `code` | 公开写入检查 |

### 商店 {#shop}

权限：管理。

| 方法 | 路径 | 用途 | 必需参数 |
| --- | --- | --- | --- |
| GET | `/referrals/admin/referrals` | 列出推荐，可按 `status` 筛选，支持分页 | — |
| GET | `/referrals/admin/stats` | 推荐计划的统计数据 | — |
| GET | `/referrals/settings` | 读取设置 | — |
| PUT / PATCH / POST | `/referrals/settings` | 更新设置 | — |

## WooCommerce 与 WordPress 集成 {#woocommerce-and-wordpress-integration}

| 钩子 | 优先级 | 效果 |
| --- | --- | --- |
| `init` | 5 | 从请求中读取 `?ref=`，记录点击，并设置 `aiowc_ref` cookie |
| `user_register` | 10 | 把注册归到 cookie 中的推荐码名下 |
| `woocommerce_checkout_order_processed` | 10 | 为订单创建推荐记录行 |
| `woocommerce_order_status_completed` | 10 | 让推荐可以获得奖励 |

### 短代码 {#shortcode}

| 短代码 | 用途 |
| --- | --- |
| `[aiowc_referral_dashboard]` | 参与者自己的推荐码、统计数据和奖励 |

没有注册区块。

### 发出的动作 {#emitted-actions}

| 动作 | 触发时机 |
| --- | --- |
| `aiowc_award_store_credit` | 发放 `store_credit` 奖励时；由钱包模块处理（启用时） |
| `aiowc_create_coupon_for_user` | 发放 `coupon` 奖励时；由推荐计划模块本身处理 |
| `aiowc_track_event`，事件为 `referral_reward_issued` | 写入一条奖励记录行时 |
| `aiowc_track_event`，事件为 `referral_reward_redeemed` | 一项奖励被兑换时 |

## 后台任务 {#background-jobs}

三个任务都使用 WordPress 的 cron 调度器，每天运行一次。

| 钩子 | 用途 |
| --- | --- |
| `aiowc_referral_process_rewards` | 为符合条件的推荐发放奖励 |
| `aiowc_referral_tier_updates` | 重新计算每位参与者的等级，并写入 `_aiowc_referral_tier_id` |
| `aiowc_referral_cleanup` | 清理超出保留期限的推荐数据 |

## 权益限制 {#entitlement-limits}

`referral-program` 权益控制整个模块。`min_order_total` 和 `commission_rate` 是推荐计划的设置，而不是许可证限制；也没有对推荐码、推荐或奖励实施任何数量上限。

## 相关文档 {#related-documentation}

- [模块架构](/reference/architecture)

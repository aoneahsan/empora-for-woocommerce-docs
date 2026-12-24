---
id: membership
title: "会员与访问控制"
description: "为 WordPress 用户授予固定期限的会员等级，让只有该等级的会员才能阅读指定文章、摘要，或购买指定的 WooCommerce 商品。"
keywords:
  - woocommerce membership
  - content restriction
  - membership tiers
  - member access
format: md
---
## 目标 {#goal}

只向某个等级的会员开放内容和商品。一条会员资格会在一段时间内把 WordPress 用户与某个等级关联起来；模块随后根据这条会员资格过滤文章内容、摘要，并决定 WooCommerce 商品能否购买。它适合按等级出售访问权限的商店，例如会员专区、会员专属商品，或按计划逐步发布的内容。

如果要限制的是已购文件的下载次数，而不是谁能阅读某个页面，请使用[数字下载](/modules/reference/digital-downloads)。

## 层级与权益 {#tier-and-entitlement}

| 字段 | 值 |
| --- | --- |
| 层级 | 高级 |
| 权益键 | `membership` |
| 管理标签页 | `membership` |
| 模块键 | `membership` |
| 设置前缀 | `aiowc_mb_` |

和所有模块一样，只有当 `aiowc_module_enabled_membership` 为 true **并且**许可证允许 `membership` 权益时，它才会注册自己的钩子。

## 代码的实际作用 {#what-the-code-does}

- 带有生命周期的会员资格记录：创建、激活、暂停、恢复、取消、续期和更换等级。
- 会员等级保存在独立的表中，提供一个公开的列表端点和一组用于管理的增删改查端点。
- 按内容类型和内容 ID 存储的访问规则，依据用户当前有效的会员资格来判定。
- 在 `the_content` 和 `the_excerpt` 上以优先级 99 过滤内容，可以选择在限制提示之前先显示前 N 个字符作为预览。
- 通过 `woocommerce_is_purchasable` 限制商品购买，同时过滤“加入购物车”按钮文字和商品列表中的链接，让受限商品显示为会员专属，而不是看起来可以购买。
- 在单个商品的摘要区显示会员专属提示。
- 续期提醒邮件和到期通知邮件，由两个定时任务发送。
- 按计划逐步开放的内容，由一项设置控制。

### 尚未接通的部分 {#what-is-not-wired}

`MembershipService::processOrder()` 确实存在，也接受订单 ID，但没有任何地方调用它：模块没有挂载任何 WooCommerce 订单或付款动作。在这个版本中，会员资格是通过管理用的 REST 端点创建的，不会因为一次购买而自动创建。`createMembership()`、`renewMembership()` 和 `changeTier()` 都接受订单 ID，因此记录可以引用订单，但这种关联必须由调用方建立。

## 设置 {#settings}

通过共用的 `ModuleSettings` 辅助类以 `aiowc_mb_` 前缀读取。默认值来自 `MembershipModule::defaults()`。

| 设置 | 默认值 | 含义 |
| --- | --- | --- |
| `restrict_message` | "This content is restricted to members only…" | 代替受限的文章内容显示 |
| `restrict_product_message` | "This product is available to members only." | 显示在受限商品上 |
| `renewal_reminder_days` | `7` | 在到期前多少天发送续期提醒邮件 |
| `send_renewal_emails` | `true` | 是否发送续期提醒 |
| `send_expiry_emails` | `true` | 是否发送到期通知 |
| `grace_period_days` | `3` | 会员资格过了结束日期后，在正式到期前仍保留访问权限的天数 |
| `allow_content_preview` | `true` | 受限内容是否在提示之前先显示一段摘录 |
| `preview_length` | `200` | 允许预览时显示的预览字符数 |
| `drip_content_enabled` | `true` | 是否启用按计划发布内容 |
| `default_tier_id` | `0` | 未指定等级时分配的等级；`0` 表示不分配 |

## 管理界面 {#admin-screen}

管理标签页为 `membership`。共有三个标签页，当前打开的标签页保存在 URL 哈希的 `mbTab` 中：

- **会员**：会员资格列表及其生命周期操作。
- **会员等级**：等级的增删改查。
- **设置**：上述选项。

## 数据库结构 {#database-schema}

由 `Schema/DatabaseSchema.php` 创建，结构版本为 `1.0.0`。

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_memberships` | 每条用户会员资格一行，包括状态和有效期 |
| `{prefix}aiowc_membership_tiers` | 等级定义 |
| `{prefix}aiowc_member_access` | 把内容对应到等级的访问规则 |

## REST 端点 {#rest-endpoints}

命名空间为 `aiowc/v1`。所有响应都使用共用的封装格式。几个方法共用同一个回调时，会列在一起。

### 会员资格 {#memberships}

| 方法 | 路径 | 用途 | 必需参数 |
| --- | --- | --- | --- |
| GET | `/memberships` | 列出会员资格，可按状态和用户筛选，支持分页 | — |
| POST | `/memberships` | 创建一条会员资格 | `user_id`、`tier_id` |
| GET | `/memberships/{id}` | 读取一条会员资格 | — |
| PUT / PATCH / POST | `/memberships/{id}` | 更新一条会员资格 | — |
| DELETE | `/memberships/{id}` | 删除一条会员资格 | — |
| POST | `/memberships/{id}/{action}` | 生命周期操作；`action` 为 `activate`、`pause`、`resume`、`cancel` 之一 | — |
| GET | `/memberships/overview` | 管理概览的汇总数据 | — |

权限：管理。

### 等级与访问规则 {#tiers-and-access-rules}

| 方法 | 路径 | 用途 | 必需参数 |
| --- | --- | --- | --- |
| GET | `/memberships/admin/tiers` | 列出所有等级 | — |
| POST | `/memberships/admin/tiers` | 创建一个等级 | — |
| GET | `/memberships/admin/tiers/{id}` | 读取一个等级 | — |
| PUT / PATCH / POST | `/memberships/admin/tiers/{id}` | 更新一个等级 | — |
| DELETE | `/memberships/admin/tiers/{id}` | 删除一个等级 | — |
| GET | `/memberships/access-rules` | 列出访问规则，可按内容类型、内容 ID 和等级筛选 | — |
| POST | `/memberships/access-rules` | 创建一条访问规则 | — |
| PUT / PATCH / POST | `/memberships/access-rules/{id}` | 更新一条访问规则 | — |
| DELETE | `/memberships/access-rules/{id}` | 删除一条访问规则 | — |
| POST | `/memberships/access-rules/bulk` | 一次调用更新多条访问规则 | — |

权限：管理。

### 设置 {#settings-1}

| 方法 | 路径 | 用途 | 必需参数 |
| --- | --- | --- | --- |
| GET | `/memberships/settings` | 读取设置 | — |
| PUT / PATCH / POST | `/memberships/settings` | 更新设置 | — |

权限：管理。

### 面向顾客 {#customer-facing}

| 方法 | 路径 | 用途 | 必需参数 | 权限 |
| --- | --- | --- | --- | --- |
| GET | `/memberships/tiers` | 列出可以购买或加入的等级 | — | 公开读取，有速率限制 |
| GET | `/memberships/my` | 已登录用户的会员资格 | — | 已登录 |
| POST | `/memberships/access-check` | 查询已登录用户能否查看某一项内容 | `content_type`、`content_id` | 已登录 |

## WooCommerce 与 WordPress 集成 {#woocommerce-and-wordpress-integration}

### 过滤器 {#filters}

| 钩子 | 优先级 | 效果 |
| --- | --- | --- |
| `the_content` | 99 | 用限制提示替换受限内容，可以先显示一段预览 |
| `the_excerpt` | 99 | 对摘要做同样的处理 |
| `woocommerce_is_purchasable` | 10 | 让受限商品无法购买 |
| `woocommerce_product_add_to_cart_text` | 10 | 替换受限商品上的按钮文字 |
| `woocommerce_loop_add_to_cart_link` | 10 | 替换商品列表中受限商品的“加入购物车”链接 |

### 动作 {#actions}

| 钩子 | 优先级 | 效果 |
| --- | --- | --- |
| `woocommerce_single_product_summary` | 6 | 在价格上方输出会员专属提示 |
| `wp_enqueue_scripts` | 默认 | 加载模块的前端资源文件 |

### 短代码 {#shortcodes}

| 短代码 | 用途 |
| --- | --- |
| `[aiowc_restricted_content]` | 包裹只向某个等级的会员显示的内容 |
| `[aiowc_member_content]` | 包裹会员可见的内容 |
| `[aiowc_membership_info]` | 输出当前用户的会员资格详情 |

没有注册任何区块。

## 后台任务 {#background-jobs}

两个任务都使用 WordPress 的 cron 调度器。

| 钩子 | 计划 | 用途 |
| --- | --- | --- |
| `aiowc_membership_expire` | 每小时 | 让已过结束日期和宽限期的会员资格到期 |
| `aiowc_membership_renewal_reminders` | 每天 | 在到期前 `renewal_reminder_days` 天发送续期提醒 |

## 权益限制 {#entitlement-limits}

`membership` 权益控制整个模块；模块代码对等级、会员资格或访问规则的数量都没有上限。

## 相关文档 {#related-documentation}

- [模块架构](/reference/architecture)

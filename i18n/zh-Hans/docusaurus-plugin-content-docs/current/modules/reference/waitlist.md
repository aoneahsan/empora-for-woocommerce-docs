---
id: waitlist
title: "商品候补名单"
description: "更简单的候补名单：一个同意复选框，按商品或变体显示的登记表单，以及到货邮件，可自动发送，也可由您决定何时发送。"
keywords:
  - woocommerce waitlist
  - out of stock
  - back in stock email
  - product interest
format: md
---
## 概述 {#overview}

商品候补名单模块让顾客登记自己想买的缺货商品，并在商品重新到货时收到邮件。商品页面上会显示一个加入表单，登记记录按商品或变体保存，邮件可以在到货时自动发出，也可以在管理界面中按需发送。

它适合希望为缺货商品排起候补队列、并想自己掌握“到货了”邮件发送时机的商店。延迟设置正是为此而设：可以在通知成百上千位顾客之前，先核实补货情况。

它与[到货通知](/modules/reference/stock-alerts)有重叠，后者做同样的事，但带有双重确认、需求分析和通知日志。本模块是两者中较简单的一个：同意只需勾选一个必填的复选框，没有订阅确认步骤。

## 可用性 {#availability}

| 项目 | 值 |
| --- | --- |
| 模块键 | `waitlist` |
| 层级 | 高级 |
| 权益键 | `waitlist` |
| 管理标签页 | `waitlist`，位于**商品体验**下 |
| 启用选项 | `aiowc_module_enabled_waitlist`（开启前为关闭） |
| REST 命名空间 | `aiowc/v1` |

启用模块会创建下文的两张表，写入默认值，并安排两个任务。停用模块会取消这两个任务的安排。

## 设置 {#settings}

保存在选项行 `aiowc_wl_settings` 中，写入时关闭自动加载。只有该行为空时，才会写入默认值。

| 存储键 | 默认值 | 含义 |
| --- | --- | --- |
| `enable_waitlist` | `true` | 接受新的登记。关闭后，每次加入都会以 `waitlist_disabled` 失败。 |
| `require_login` | `false` | 以 `login_required` 拒绝访客加入。 |
| `auto_notify` | `true` | 到货时自动发送。关闭后，只有管理界面中的控件会发送。 |
| `notification_delay` | `0` | 补货后等待多少分钟再发送。大于零时，会安排一个单次事件，而不是立即发送。 |
| `max_waitlist_size` | `0` | 每个商品的上限；`0` 表示不设上限。名单已满时以 `waitlist_full` 拒绝。 |
| `priority_window_hours` | `24` | 写入了默认值，但没有任何地方读取，见[已知不足](#known-gaps)。 |

> 设置前缀 `aiowc_wl_` 与[心愿单](/modules/reference/wishlist)模块共用，因此两个模块写入同一个 `aiowc_wl_settings` 行。见[已知不足](#known-gaps)。

## 加入候补名单 {#joining}

`WaitlistService::joinWaitlist()` 按以下顺序拒绝请求，每种情况都有自己的错误代码：邮箱地址无效、未勾选同意、模块已停用、`require_login` 开启时的访客、未知商品、商品**已经有货**、该邮箱地址已在这个商品的名单上，以及名单已达到 `max_waitlist_size`。只有全部通过，才会写入登记记录，状态为 `active`，并记录同意。

## 管理界面 {#admin-screen}

**商品候补名单**标签页用于发送到货邮件。您输入一个商品 ID 和一个可选的变体 ID，然后点击**查看等待的顾客**（它会为该商品读取 `GET /waitlist/entries`），或者点击**通知所有等待的顾客**，确认后邮件即会发出。界面会明确提示：真实的邮件会发给真实的顾客，而且无法撤销；发送后还会报告成功和失败的数量。

## REST API 端点 {#rest-api-endpoints}

所有路由都位于 `aiowc/v1` 下，并以 `{ success, data, message }` 封装格式响应。

| 方法 | 路径 | 用途 | 权限 | 必需参数 |
| --- | --- | --- | --- | --- |
| POST | `/waitlist/join` | 加入某个商品或变体的候补名单。 | 访客可用，需要 REST nonce，每分钟 30 次请求 | `product_id`、`email`、`consent` |
| DELETE | `/waitlist/{id}/leave` | 退出一条登记。会核对该登记是否属于已登录用户。 | 已登录用户 | `id` |
| GET | `/waitlist/my-items` | 已登录用户自己的登记。 | 已登录用户 | – |
| GET | `/waitlist/entries` | 一页登记记录，可按 `product_id` 缩小范围。`per_page` 上限为 50，默认为 20。 | `manage_woocommerce` | – |
| POST | `/waitlist/notify-all` | 给某个商品的所有等待者发邮件。立即发送；返回 `sent` 和 `failed`。 | `manage_woocommerce` | `product_id` |
| GET | `/waitlist/settings` | 读取设置。 | `manage_woocommerce` | – |
| PUT / PATCH / POST | `/waitlist/settings` | 更新设置。 | `manage_woocommerce` | – |

运行 `notify-all` 时如果商品没有库存，它什么也不做，并报告数量为零。

## WooCommerce 集成 {#woocommerce-integration}

| 钩子 | 优先级 | 模块的作用 |
| --- | --- | --- |
| `woocommerce_single_product_summary` | 32 | 显示加入表单。 |
| `woocommerce_product_set_stock_status` | 10 | 状态变为 `instock` 时，为该商品触发通知。 |
| `woocommerce_variation_set_stock_status` | 10 | 状态变为 `instock` 时，为该变体的父商品和变体触发通知。 |

两个库存钩子都遵循 `auto_notify`。`notification_delay` 大于零时，它们会安排一个单次的 `aiowc_waitlist_check_stock` 事件，而不是立即发送。

**短代码**：`[aiowc_waitlist_form]` 可以在商品页面之外显示加入表单。

邮件通过 `wp_mail()` 发送。

## 数据库结构 {#database-schema}

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_waitlists` | 每位等待的顾客一行：商品、变体、用户 ID、邮箱、状态、同意记录、通知日期。 |
| `{prefix}aiowc_waitlist_notifications` | 每发送一封通知一行，带有 `opened_at` 列。 |

## 后台任务 {#background-jobs}

| 钩子 | 间隔 | 执行的工作 |
| --- | --- | --- |
| `aiowc_waitlist_check_stock` | 每小时 | 遍历有有效登记的商品，通知其中已重新到货的商品的等待者。`auto_notify` 关闭时立即返回。 |
| `aiowc_waitlist_cleanup` | 每天 | 删除过期的登记。 |

## 权益限制 {#entitlement-limits}

`waitlist` 是开关式的授权，没有数量上限。数值限制有两项：商店设置 `max_waitlist_size`，以及登记路由每页 50 行的上限。

## 健康检查 {#health-check}

当模块的数据表缺失或 WooCommerce 未启用时，模块会报告警告；否则报告运行正常。

## 已知不足 {#known-gaps}

- **设置前缀与心愿单模块冲突**。两个模块都声明了 `SETTINGS_PREFIX = 'aiowc_wl_'`，也都保存到 `aiowc_wl_settings`。商品候补名单模块只在该行为空时写入默认值，因此如果先启用了心愿单模块，该行已经存在，商品候补名单的键就永远不会被写入；它的服务随后会回退到自己写死的默认值，管理员也无法修改。
- ~~没有设置路由，也没有设置界面。~~**2026年9月14日已修复**：现在可以在**设置**标签页中通过 `GET`/`PATCH /waitlist/settings` 编辑这些设置。🔴 上面的前缀冲突仍然存在：如果值要写入的那一行属于心愿单模块，表单也无济于事。
- `priority_window_hours` 会写入默认值，但从未被读取。
- 通知表有一个 `opened_at` 列，但没有任何代码写入它：模块没有邮件打开跟踪功能。
- 延迟发送的路径把每小时任务的钩子安排为一次性事件，因此它会为所有已重新到货的商品发送通知，而不只是触发它的那一个。

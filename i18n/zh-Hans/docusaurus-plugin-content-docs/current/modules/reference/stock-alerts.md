---
id: stock-alerts
title: "到货通知"
description: "功能更完整的到货通知模块：双重确认的登记表单、到货时发送的邮件、每次通知的记录，以及顾客在等什么的报表。"
keywords:
  - woocommerce back in stock
  - notify me
  - stock alerts
  - restock email
format: md
---
## 概述 {#overview}

到货通知模块在缺货商品上放置一个“notify me”（到货通知我）表单，保存等待到货的顾客名单，并在商品重新到货时给他们发邮件。它适用于简单商品，也适用于可变商品中的单个变体。

它适合因缺货页面而流失销售、又想知道顾客究竟在等哪些商品的商店。模块还会汇总这些需求，因此等待名单同时也是一个补货信号。

[商品候补名单](/modules/reference/waitlist)用更简单的方式做同样的事：一个同意复选框，没有双重确认，也没有需求报表。

订阅可以要求顾客先点击确认，之后才算数（即双重确认，默认开启）；每封通知邮件都带有一个退订链接，无需登录即可使用。

## 可用性 {#availability}

| 项目 | 值 |
| --- | --- |
| 模块键 | `stock_alerts` |
| 层级 | 高级 |
| 权益键 | `stock_alerts` |
| 管理标签页 | `stock-alerts`，位于**商品体验**下 |
| 启用选项 | `aiowc_module_enabled_stock_alerts`（开启前为关闭） |
| REST 命名空间 | `aiowc/v1` |

启用模块会创建下文的两张表，写入默认值，并通过 Action Scheduler 在 `aiowc` 组中安排两个任务。停用模块会取消这两个任务。

## 设置 {#settings}

保存在合并的选项行 `aiowc_bis_settings` 中，写入时关闭自动加载。

| 存储键 | 默认值 | 含义 |
| --- | --- | --- |
| `enable_guest_subscriptions` | `true` | 接受未登录顾客的订阅。 |
| `require_double_optin` | `true` | 顾客点击邮件中的确认链接之后，订阅才算数。 |
| `notification_email_template` | `default` | 通知邮件使用哪个模板。 |
| `batch_size` | `50` | 每次处理中，单个商品最多发送多少封通知。 |
| `auto_unsubscribe_after_days` | `90` | 订阅存在多少天后，清理任务会将其作为过期订阅删除。 |
| `show_waitlist_count` | `false` | 在商品页面上显示已有多少人在等待。 |

## 管理界面 {#admin-screen}

**到货提醒**标签页只有一个界面：一张分页显示的到货订阅表格，带有一个按邮箱地址搜索的搜索框，以及一个状态筛选器，可选“等待补货”、“已通知”、“已退订”和“全部”。每一行显示订阅时间、商品（有变体时还会显示变体 ID）、顾客邮箱、状态和通知日期。

它调用 `GET /stock-alerts/subscriptions`，传入 `page`、`per_page`、`status` 和 `search`。下文的需求分析和通知历史路由没有对应的界面。

## 订阅状态 {#subscription-states}

| 状态 | 含义 |
| --- | --- |
| `active` | 正在等待商品到货。 |
| `notified` | 到货邮件已经发送。 |
| `unsubscribed` | 顾客自己退订，或在超过过期期限后由清理任务移除。 |

开启双重确认后，新写入的行带有一个 `optin_token`，在 `optin_confirmed_at` 被设置之前不会收到通知。要求双重确认时，`NotificationService` 只读取已确认的订阅。

## 退订链接与确认链接 {#unsubscribe-and-confirmation-links}

退订链接是从邮件客户端中打开的，因此无法携带 WordPress nonce：nonce 与会话绑定，并且一天之内就会过期。模块转而使用 `nonce` 方案的 `wp_hash()`，根据邮箱地址、商品 ID 和变体 ID 派生出一个令牌。这个令牌就是凭据：没有它，处理程序就会直接接受查询字符串中的邮箱地址和商品 ID，任何人都能替别人退订。

计算哈希之前，两端都会用 `sanitize_email()` 规范化邮箱地址，并把各个 ID 转换为整数，因为处理程序收到的是经过 URL 解码的地址，而生成链接的一端拿到的是存储时的原样地址。

## REST API 端点 {#rest-api-endpoints}

所有路由都位于 `aiowc/v1` 下，并以 `{ success, data, message }` 封装格式响应。管理员路由需要 `manage_woocommerce` 权限；通过 cookie 进行身份验证的请求还需要 REST nonce。

| 方法 | 路径 | 用途 | 权限 | 必需参数 |
| --- | --- | --- | --- | --- |
| GET | `/stock-alerts/subscriptions` | 分页列出订阅；可按 `status`、`product_id`、`search` 筛选。 | `manage_woocommerce` | – |
| GET | `/stock-alerts/subscriptions/{id}` | 读取一条订阅。 | `manage_woocommerce` | – |
| DELETE | `/stock-alerts/subscriptions/{id}` | 删除一条订阅。 | `manage_woocommerce` | – |
| GET | `/stock-alerts/demand` | 所有商品的需求：热门商品、总数和通知统计。 | `manage_woocommerce` | – |
| GET | `/stock-alerts/demand/{product_id}` | 单个商品的需求：等待人数、库存状态、转化情况和趋势。 | `manage_woocommerce` | – |
| GET | `/stock-alerts/notifications` | 通知历史；可按 `status`、`product_id`、`search` 筛选。 | `manage_woocommerce` | – |
| GET | `/stock-alerts/settings` | 读取上述设置。 | `manage_woocommerce` | – |
| PUT / PATCH / POST | `/stock-alerts/settings` | 更新上述设置。 | `manage_woocommerce` | – |
| POST | `/stock-alerts/subscribe` | 为某个邮箱地址订阅某个商品或变体的到货通知。返回 `201`。 | 访客可用，需要 REST nonce，每分钟 30 次请求 | `product_id`、`email` |
| POST | `/stock-alerts/unsubscribe` | 为某个邮箱地址退订某个商品。 | 公开读取，每分钟 120 次请求 | `email`、`product_id` |
| POST | `/stock-alerts/confirm` | 根据令牌确认一条双重确认订阅。 | 公开读取，每分钟 120 次请求 | `token` |

## WooCommerce 集成 {#woocommerce-integration}

| 钩子 | 优先级 | 模块的作用 |
| --- | --- | --- |
| `woocommerce_single_product_summary` | 31 | 显示到货提醒表单，但仅限缺货的简单商品。 |
| `woocommerce_after_variations_form` | 10 | 在可变商品上显示变体的到货提醒表单。 |
| `wp_enqueue_scripts` | 10 | 加载前台资源。 |
| `wp_loaded` | 10 | 处理不依赖 JavaScript 的表单提交。 |
| `wp_ajax_aiowc_bis_subscribe` / `wp_ajax_nopriv_aiowc_bis_subscribe` | 10 | 处理已登录顾客和访客通过 AJAX 发起的订阅。 |
| `init` | 10 | 处理邮件中的退订链接和确认链接。 |

通知邮件通过 `wp_mail()` 发送，因此会经由商店现有的邮件发送方式发出。

## 数据库结构 {#database-schema}

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_stock_subscriptions` | 每位等待的顾客一行：商品、变体、邮箱、用户 ID、状态、确认令牌和确认时间、通知日期。 |
| `{prefix}aiowc_stock_notification_log` | 每一次通知尝试，及其状态和错误信息。 |

## 后台任务 {#background-jobs}

| 钩子 | 间隔 | 组 | 执行的工作 |
| --- | --- | --- | --- |
| `aiowc_bis_stock_check` | 30 分钟 | `aiowc` | 查找已重新到货、且有顾客在等待的商品，并分批发送通知。 |
| `aiowc_bis_cleanup` | 每天 | `aiowc` | 删除早于 `auto_unsubscribe_after_days` 的订阅。 |

## 权益限制 {#entitlement-limits}

`stock_alerts` 是开关式的授权，没有数量上限。唯一的数值限制是 `batch_size`，它是商店设置，而不是许可证限制，用于限定一次处理中为同一商品发送多少封邮件。

## 健康检查 {#health-check}

当模块的数据表缺失或 WooCommerce 未启用时，模块会报告警告；否则报告运行正常。

## 已知不足 {#known-gaps}

- 管理界面只列出订阅。需求分析和通知历史可以通过 REST 获取，但没有对应的界面。
- `notification_email_template` 可以保存一个值，但通知邮件是在 `NotificationService` 中拼装的，并不是从一组模板中选出来的。
- `StockCheckJob` 还带有自己的 `schedule()` 辅助方法，它会注册一个每小时执行的 `wp_schedule_event`。模块并不调用它（任务通过任务队列每 30 分钟安排一次），因此这个辅助方法没有被使用。

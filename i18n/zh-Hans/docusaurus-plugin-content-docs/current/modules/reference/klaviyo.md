---
id: klaviyo
title: "Klaviyo 集成"
description: "把商店事件、顾客档案和商品目录发送到 Klaviyo，采用幂等的队列投递，记录每一次重试，并分别记录邮件和短信的营销同意。"
keywords:
  - klaviyo woocommerce
  - email marketing integration
  - customer profile sync
  - catalog sync
format: md
---
## 概述 {#overview}

Klaviyo 集成模块会把商店里发生的活动发送到 Klaviyo，供它的邮件和短信自动化流程据此行动。同步的内容有三类：**事件**（浏览商品、加入购物车、下单、订单被取消或退款）、**档案**（顾客记录，连同同意状态）和**商品目录**（商品，以便 Klaviyo 在邮件中展示它们）。

这个模块与简单的 webhook 不同之处在于，它默认投递是不可靠的。每个事件都会进入本地表中的队列，带有一个**幂等键**、一个状态、一个尝试次数和下一次重试的时间，并由一个重试任务处理失败的事件。Klaviyo 的响应会与事件一起保存，因此出了问题可以有据可查地诊断，而不必靠猜。

同意状态是明确建模的：档案对应关系会分别记录邮件营销同意和短信营销同意。

它适合在 Klaviyo 中开展营销的商店。

## 可用性 {#availability}

| 项目 | 值 |
| --- | --- |
| 模块键 | `klaviyo` |
| 层级 | 高级 |
| 权益键 | `klaviyo` |
| 管理标签页 | `klaviyo` |
| 启用选项 | `aiowc_module_enabled_klaviyo`（开启前为关闭） |
| REST 命名空间 | `aiowc/v1` |

`registerHooks()` 会注册 REST 路由和任务，然后**只在商店已连接时**注册 WooCommerce 事件监听器。这样设计是对的：没有凭据时，不会采集任何商店事件，也不会为一个并不存在的连接积压队列。

## 设置 {#settings}

设置通过 `GET`/`POST /klaviyo/settings` 读取和写入。凭据保存在专门的凭据存储库中，而不是与普通设置放在一起。

## 事件 {#events}

监听器会采集以下 WooCommerce 和 WordPress 事件：

| 钩子 | 对 Klaviyo 的含义 |
| --- | --- |
| `woocommerce_add_to_cart` | 有商品被加入购物车。 |
| `woocommerce_checkout_init` | 有人开始结账。 |
| `woocommerce_checkout_order_processed` | 有人下了一笔订单。 |
| `woocommerce_order_status_completed` | 订单已完成。 |
| `woocommerce_order_status_cancelled` | 订单被取消。 |
| `woocommerce_order_status_refunded` | 订单已退款。 |
| `woocommerce_created_customer` | 创建了顾客账户。 |
| `woocommerce_customer_save_address`、`profile_update` | 顾客的资料发生了变化。 |

每个事件都会成为一行记录，包含事件类型和名称、顾客的邮箱地址和 ID、JSON 格式的负载，以及一个**幂等键**。正是这个键，让重复触发的钩子或重试的任务不会在 Klaviyo 中把同一事件记录两次。

## 投递与重试 {#delivery-and-retries}

事件的状态为 `pending`、`sent`、`failed` 或 `retrying`，并带有尝试次数、上一次尝试的时间和下一次尝试的时间。发送任务负责清空队列，重试任务处理失败的事件，并把错误信息和 Klaviyo 自己的响应记在该行上。

也可以手动重试：`/klaviyo/events/retry` 重试单个事件，`/klaviyo/events/retry-all` 重试所有尚未完成的事件。管理员修好凭据或等故障恢复之后，用的就是它们。

## 档案与同意 {#profiles-and-consent}

档案对应关系把 WooCommerce 顾客与 Klaviyo 档案 ID 关联起来，记录邮箱地址、电话，**并分别记录邮件营销同意和短信营销同意**，另外还保存上一次发送的属性的哈希值，这样没有变化的档案就不会重复发送。

分开记录同意标志很重要：同意接收邮件并不等于同意接收短信；如果模块把两者混为一谈，商店就会在这条界线上站错一边。

## 商品目录 {#catalogue}

商品目录条目把 WooCommerce 商品对应到 Klaviyo 条目 ID，带有同步哈希值和状态（`pending`、`synced` 或 `failed`），失败时还会记录错误。

## 管理界面 {#admin-screen}

**Klaviyo** 标签页可以连接和断开账户，显示连接状态和概览，列出 Klaviyo 列表和已对应的档案，运行档案同步或商品目录同步并显示商品目录状态，查看和清空事件日志，逐个或批量重试失败的事件，编辑设置，还可以运行诊断并执行修复操作。

## REST API 端点 {#rest-api-endpoints}

所有路由都位于 `aiowc/v1` 下，以 `{ success, data, message }` 封装格式响应，并且需要管理员权限。

| 方法 | 路径 | 用途 |
| --- | --- | --- |
| POST | `/klaviyo/connect` | 连接账户。 |
| POST | `/klaviyo/disconnect` | 断开账户。 |
| GET | `/klaviyo/connection` | 商店是否已连接。 |
| GET | `/klaviyo/overview` | 事件、档案和商品目录状态的汇总。 |
| GET | `/klaviyo/lists` | 已连接账户中的列表。 |
| GET | `/klaviyo/profiles` | 已对应的顾客档案。 |
| POST | `/klaviyo/profiles/sync` | 立即同步档案。 |
| GET | `/klaviyo/catalog/status` | 商品目录的同步状态。 |
| POST | `/klaviyo/catalog/sync` | 立即同步商品目录。 |
| GET | `/klaviyo/events/logs` | 事件队列及其历史。 |
| POST | `/klaviyo/events/retry` | 重试一个事件。 |
| POST | `/klaviyo/events/retry-all` | 重试所有尚未完成的事件。 |
| POST | `/klaviyo/events/logs/clear` | 清空日志。 |
| GET / POST | `/klaviyo/settings` | 读取和写入设置。 |
| GET | `/klaviyo/diagnostics` | 检测到的问题。 |
| POST | `/klaviyo/diagnostics/repair` | 修复这些问题。 |

## WooCommerce 集成 {#woocommerce-integration}

除了上面列出的事件钩子之外，模块还会通过 `cron_schedules` 添加同步任务所用的时间间隔。它不在店面上显示任何内容，也不改变 WooCommerce 的任何行为，只负责观察和上报。

## 数据库结构 {#database-schema}

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_klaviyo_event_logs` | 事件队列：类型和名称、顾客邮箱地址和 ID、负载、幂等键、状态、尝试次数、上一次尝试和下一次重试的时间、错误信息以及 Klaviyo 的响应。 |
| `{prefix}aiowc_klaviyo_profile_mappings` | 顾客与 Klaviyo 档案的对应关系：档案 ID、邮箱地址、电话、邮件营销同意和短信营销同意、属性哈希值、上一次同步时间。 |
| `{prefix}aiowc_klaviyo_catalog_items` | 商品与 Klaviyo 条目的对应关系：条目 ID、同步哈希值、状态、上一次同步时间以及任何错误。 |

## 后台任务 {#background-jobs}

| 钩子 | 执行的工作 |
| --- | --- |
| `aiowc_klaviyo_send_event` | 清空待发送的事件队列。 |
| `aiowc_klaviyo_retry_failed` | 按重试计划重新尝试失败的事件。 |
| `aiowc_klaviyo_profile_sync` | 同步顾客档案。 |
| `aiowc_klaviyo_catalog_sync` | 同步商品目录。 |
| `aiowc_klaviyo_log_cleanup` | 清理旧的事件行。 |

## 供集成方使用的动作钩子 {#action-hooks-for-integrators}

| 钩子 | 触发时机 |
| --- | --- |
| `aiowc_klaviyo_event_log_created` / `_updated` | 事件进入队列或其状态发生变化时。 |
| `aiowc_track_event` | 模块被启用或停用时。 |

## 权益限制 {#entitlement-limits}

`klaviyo` 是开关式的授权，不限制事件、档案或商品目录条目的数量。Klaviyo 自己的账户限制在它那一方生效。

## 健康检查 {#health-check}

诊断路由会报告模块自身的状态，修复操作会修复它能修复的问题。

## 已知不足 {#known-gaps}

- **需要 Klaviyo 账户和 API 凭据**，而插件不附带任何凭据。在商店连接账户之前，模块完全不会采集任何事件。这是正确的行为，但也意味着在连接之前，“什么都没发生”正是预期的状态。
- 🔴 **顾客的个人数据会离开商店**。事件带有顾客的邮箱地址和一份 JSON 负载；档案带有邮箱地址和电话。这正是这项集成的全部用途，但它属于向第三方传输可识别身份的顾客数据，必须写进商店的隐私声明，要有合法依据，并在适用时与 Klaviyo 签订数据处理协议。
- 模块会在档案上记录邮件营销同意和短信营销同意，但这些同意必须在别处征得；本模块中没有任何地方会向顾客征求同意。
- 事件负载会完整地保存在本地，因此事件日志本身就是一份顾客数据，只有清理任务会删减它。
- 模块没有提供任何过滤器，用于在事件进入队列之前修改或屏蔽它，因此要排除某种事件类型，只能在代码中禁用对应的钩子。

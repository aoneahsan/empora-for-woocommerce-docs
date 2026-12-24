---
id: whatsapp-advanced
title: "WhatsApp Cloud 消息"
description: "把 WooCommerce 连接到 WhatsApp Business Cloud API：联系人名单、排队发送的消息、模板同步、签名 Webhook 和聊天按钮。"
keywords:
  - woocommerce whatsapp
  - whatsapp business api
  - order notifications
  - chat button
format: md
---
## 概述 {#overview}

WhatsApp Cloud 消息模块把商店连接到 WhatsApp Business Cloud API。它维护一份联系人名单，把要发出的消息排入队列并按计划发送，从企业账户同步已获批准的消息模板，通过带签名验证的 Webhook 接收传入事件，还可以在店面上放置一个浮动的“chat on WhatsApp”（通过 WhatsApp 聊天）按钮。

它适合已经拥有 WhatsApp Business 账户、电话号码 ID 和 Meta 永久访问令牌的商店。在填写这些信息之前，不会发送任何消息。

订单状态消息以**模板**发送，而不是自由文本，因为 WhatsApp 只允许企业用已获批准的模板发起对话。

## 可用性 {#availability}

| 项目 | 值 |
| --- | --- |
| 模块键 | `whatsapp-advanced` |
| 层级 | 高级 |
| 权益键 | `whatsapp-advanced` |
| 管理标签页 | `whatsapp`，位于**营销与邮件**下 |
| 启用选项 | `aiowc_module_enabled_whatsapp-advanced`（开启前为关闭） |
| REST 命名空间 | `aiowc/v1` |

启用模块会创建下文的三张表，写入默认值，并安排两个任务。许可证没有授予 `whatsapp-advanced` 时，`registerHooks()` 会立即返回，因此没有该权益时，钩子和路由都不存在。

## 设置 {#settings}

保存在合并的选项行 `aiowc_wa_settings` 中。三项密钥通过 REST 只能写入、不能读取：发送空值会保留已存储的值，读取时返回的是一个 `*_set` 布尔值，而不是密钥本身。

| 存储键 | 默认值 | 含义 |
| --- | --- | --- |
| `enable_whatsapp` | `true` | 发送功能的总开关。 |
| `phone_number_id` | `''` | 用于发送消息的 Cloud API 电话号码 ID。 |
| `access_token` | `''` | Meta 访问令牌。只写。 |
| `business_account_id` | `''` | WhatsApp Business 账户 ID，供模板同步使用。 |
| `business_phone` | `''` | 聊天按钮和 `wa.me` 链接背后的公开号码。 |
| `webhook_verify_token` | `''` | 只用于保护一次性的 `GET` 订阅握手。只写。 |
| `app_secret` | `''` | Meta 应用密钥，用于验证每个传入事件的签名。只写。 |
| `enable_chat_button` | `true` | 显示浮动聊天按钮。 |
| `chat_button_label` | `''` | 按钮文字；为空时回退为“Chat on WhatsApp”（通过 WhatsApp 聊天）。 |
| `notify_order_status` | `true` | 订单状态变化时发送模板消息。 |
| `status_templates` | `processing → order_confirmed`、`completed → order_delivered`、`shipped → order_shipped` | 每种订单状态发送哪个模板。 |

`webhook_verify_token` 和 `app_secret` 是用于不同检查的两种凭据，两者都需要：前者是首次订阅 Webhook 时 Meta 回传的内容，后者用于证明之后的每个事件确实来自 Meta。

## 管理界面 {#admin-screen}

**WhatsApp** 标签页有三个子标签页。

**连接**显示模块是否已连接（电话号码 ID 和访问令牌都已填写），以及企业账户和电话、`wa.me` 聊天 URL、需要在 Meta 中登记的 Webhook URL、验证令牌和应用密钥是否已设置、按状态统计的模板数量、模板上次同步的时间，以及按状态统计的联系人数量。

**模板**列出已同步的模板，并可以触发重新同步。

**自动化**包含上述各项字段。

## 消息与联系人 {#messages-and-contacts}

一个联系人就是一个电话号码，带有状态（变为有效之前为 `pending`）、可选的 WhatsApp ID、姓名和可选的关联用户。

要发出的消息从不在页面请求中直接发送。它们以 `queued` 状态写入消息表，由发送任务分批处理。每条消息都会记录自己的 WhatsApp 消息 ID，以及 Webhook 报告的发送、送达和已读时间。

只有当账单电话号码与一个**有效**联系人匹配时，订单状态消息才会排入队列；从未同意接收消息的顾客不会收到消息。

## Webhook {#webhook}

两个路由共用一个路径，并且都是公开的，因为 Meta 调用它们时不带身份验证：

- `GET /whatsapp/webhook` 响应 Meta 的订阅握手：当 `hub_verify_token` 与 `webhook_verify_token` 匹配时，原样返回 challenge。
- `POST /whatsapp/webhook` 在请求内容到达任何处理程序之前，先验证 Meta 的 `X-Hub-Signature-256`：这是以 `app_secret` 为密钥、对原始请求正文计算的 HMAC-SHA256，并以恒定时间进行比较。**未配置应用密钥时，检查一律按失败处理**，事件会以 `403 whatsapp_app_secret_missing` 被拒绝，因此商店必须设置这个密钥，传入事件才能正常工作。

## REST API 端点 {#rest-api-endpoints}

所有路由都位于 `aiowc/v1` 下。除两个 Webhook 路由外，其余路由都需要 `manage_woocommerce` 权限（通过 cookie 进行身份验证的请求还需要 REST nonce），并以 `{ success, data, message }` 封装格式响应。

| 方法 | 路径 | 用途 | 必需参数 |
| --- | --- | --- | --- |
| GET | `/whatsapp/status` | 连接状态、Webhook URL、凭据标记、模板和联系人数量。 | – |
| GET | `/whatsapp/settings` | 设置，其中每项密钥都只显示为一个 `*_set` 标记。 | – |
| PUT / PATCH / POST | `/whatsapp/settings` | 更新设置；密钥为空时保留已存储的值。 | – |
| POST | `/whatsapp/send` | 把一条纯文本消息排入队列，发往某个号码。 | `to`、`body` |
| POST | `/whatsapp/template/send` | 把一条模板消息排入队列，可附带 `variables` 和 `lang`。 | `to`、`template` |
| GET | `/whatsapp/templates` | 本地保存的模板。 | – |
| POST | `/whatsapp/templates/sync` | 从企业账户拉取模板。 | – |
| GET | `/whatsapp/webhook` | Meta 的订阅握手。返回原始的 challenge，而不是封装格式。 | – |
| POST | `/whatsapp/webhook` | 传入事件，通过签名进行身份验证。 | – |

## WooCommerce 集成 {#woocommerce-integration}

| 钩子 | 模块的作用 |
| --- | --- |
| `woocommerce_order_status_changed` | 把新状态对应的模板消息排入队列，仅发给有效联系人。 |
| `wp_footer` | 显示链接到 `wa.me/{number}` 的浮动聊天按钮。 |

`notify_order_status` 关闭或状态与模板的对应表为空时，订单处理程序根本不会注册；聊天按钮被关闭或没有设置企业电话时，也不会注册。

**短代码**：`[aiowc_whatsapp_button]` 可以在内容中放置同样的聊天链接。

## 数据库结构 {#database-schema}

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_whatsapp_contacts` | 每个电话号码一行：WhatsApp ID、姓名、关联用户、同意时间、最后一条消息、状态。号码唯一。 |
| `{prefix}aiowc_whatsapp_messages` | 每条排队、已发送和传入的消息，及其模板、变量、WhatsApp ID、错误，以及发送、送达和已读时间。 |
| `{prefix}aiowc_whatsapp_templates` | 已同步的模板：名称（唯一）、语言、类别、正文、变量、状态和上次同步时间。 |

## 后台任务 {#background-jobs}

| 钩子 | 间隔 | 执行的工作 |
| --- | --- | --- |
| `aiowc_whatsapp_send_queue` | 5 分钟（`aiowc_every_5_minutes`，由任务添加） | 每次最多发送 50 条排队中的消息。 |
| `aiowc_whatsapp_sync_templates` | 每天 | 从企业账户拉取已获批准的模板。 |

## 权益限制 {#entitlement-limits}

`whatsapp-advanced` 是开关式的授权，没有消息配额。真正的上限来自 Meta 自己的会话计费和速率限制，以及它的模板审核流程：模块只能发送企业账户中已获批准的模板。

## 已知不足 {#known-gaps}

- 没有联系人管理界面：联系人由传入事件和发送路由创建，也没有让某人订阅或退订的界面。
- 消息日志同样没有界面；送达时间和已读时间虽然有记录，但只能从数据库中读取。
- 不支持**创建**模板：模板只会从 Meta 拉取，从不推送到 Meta。

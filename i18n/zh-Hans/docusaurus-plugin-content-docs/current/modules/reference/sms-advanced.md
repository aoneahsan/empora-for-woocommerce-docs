---
id: sms-advanced
title: "短信营销与通知"
description: "用您自己的 Twilio 账户给顾客发短信：经过同意的订阅者名单、立即或定时发送的群发，以及订单变化时的自动消息。"
keywords:
  - woocommerce sms
  - twilio integration
  - sms campaigns
  - order notifications
format: md
---
## 概述 {#overview}

短信模块通过 Twilio 从商店发送短信。它涵盖三项内容：根据结账时的订阅勾选和收到的关键词建立的订阅者名单；可以立即发送或定时发送的营销活动；以及发给已订阅顾客的自动订单状态短信。

它适合已经拥有 Twilio 账户的商店。模块本身不带任何凭据，在填入 Account SID、auth token 和发送号码之前，不会发送任何短信。

模块也会处理收到的短信：顾客向发送号码发送已登记的关键词，可以订阅、退订，或者收到一个优惠码或一条固定回复。

如果顾客更愿意在 WhatsApp 上接收订单动态，那是一个单独的模块，有自己的账号和消息模板：[WhatsApp Cloud 消息](/modules/reference/whatsapp-advanced)。

巴基斯坦的商店如果更想用自己的 Android 手机和 SIM 卡发短信，而不使用 Twilio 账户，可以使用 [SMS App](/ecosystem/smsapp)，这是 Zaions 的另一款应用，不属于本模块。

## 可用性 {#availability}

| 项目 | 值 |
| --- | --- |
| 模块键 | `sms-advanced` |
| 层级 | 高级 |
| 权益键 | `sms-advanced` |
| 管理标签页 | `sms`，位于**营销与邮件**下 |
| 启用选项 | `aiowc_module_enabled_sms-advanced`（开启前为关闭） |
| REST 命名空间 | `aiowc/v1` |

启用模块会创建下文的四张表，写入默认设置，并安排两个后台任务。停用模块会取消这些任务的安排。卸载时会删除这些表和设置行。

每个钩子和每个 REST 路由都受权益控制：许可证没有授予 `sms-advanced` 时，`registerHooks()` 会立即返回，因此在没有该权益的商店上，这些路由根本不会注册。

## 设置 {#settings}

保存在合并的选项行 `aiowc_sms_settings` 中，写入时关闭自动加载；旧版按键存储的选项 `aiowc_sms_<key>` 会在首次读取时迁移过来。

| 存储键 | 默认值 | 含义 |
| --- | --- | --- |
| `enable_sms` | `true` | 发送短信的总开关。 |
| `twilio_account_sid` | `''` | Twilio Account SID。 |
| `twilio_auth_token` | `''` | Twilio auth token。通过 REST 只能写入、不能读取；传入空值会保留已存储的值。 |
| `from_number` | `''` | 发送号码，采用 E.164 格式。 |
| `opt_in_required` | `true` | 只给通过商店或关键词订阅的号码发送短信。 |
| `message_retention` | `180` | 短信记录保留多少天后由清理任务删除。保存时会限制在 1 到 3650 之间。 |

只要 SID、token 或发送号码中缺少任何一项，`SMSGatewayService::send()` 就会以 `no_credentials` 拒绝发送，健康检查也会报告警告。

## 管理界面 {#admin-screen}

**短信**标签页是一个单独的界面，没有子标签页：

- **连接**：是否已连接、服务商、发送号码，以及发送功能关闭时的一条提示。
- **账户余额**：Twilio 报告的余额，或者无法读取余额的原因。
- **服务商配置**：针对上述六项设置的表单，提交前会在浏览器中进行验证。
- **发送测试短信**：一个对话框，向您输入的号码发送一条短信，用来确认凭据有效。

这个界面调用四个路由：`GET /sms/status`、`GET /sms/settings`、`PUT /sms/settings` 和 `POST /sms/send-test`。营销活动、关键词、订阅者和分析数据都没有界面，见[已知不足](#known-gaps)。

## 关键词动作 {#keyword-actions}

每行关键词记录带有一个动作，收信处理程序会匹配短信正文中找到的第一个关键词，不区分大小写：

| 动作 | 效果 |
| --- | --- |
| `opt_in` | 为发来这条短信的号码办理订阅。 |
| `opt_out` | 为发来这条短信的号码办理退订。 |
| `coupon` | 回复该关键词对应的优惠码。 |
| `info` / `custom` | 用该关键词的回复模板作答。 |

## REST API 端点 {#rest-api-endpoints}

所有路由都位于 `aiowc/v1` 下。除非另有说明，它们都需要 `manage_woocommerce` 权限（通过 cookie 进行身份验证的请求还需要 REST nonce），并以 `{ success, data, message }` 封装格式响应。

| 方法 | 路径 | 用途 | 必需参数 |
| --- | --- | --- | --- |
| GET | `/sms/settings` | 读取上述设置。 | – |
| PUT / PATCH / POST | `/sms/settings` | 更新上述设置；只写入请求中发送的字段。 | – |
| GET | `/sms/status` | 连接状态、发送号码和 Twilio 余额。 | – |
| POST | `/sms/send-test` | 立即发送一条短信。 | `phone`、`message` |
| GET | `/sms/campaigns` | 列出营销活动。 | – |
| POST | `/sms/campaigns` | 创建一个营销活动。 | – |
| POST | `/sms/campaigns/{id}/send` | 立即把营销活动排入队列，发给它的目标人群。 | `id` |
| POST | `/sms/campaigns/{id}/schedule` | 把营销活动安排在将来的某个时间发送。 | `id`、`scheduled_for` |
| GET | `/sms/analytics` | `days` 天内的短信统计（默认为 30）。 | – |
| GET | `/sms/keywords` | 列出收信关键词。 | – |
| POST | `/sms/keywords` | 创建一个关键词。 | – |
| DELETE | `/sms/keywords/{id}` | 删除一个关键词。 | `id` |
| POST | `/sms/subscribe` | 为一个号码办理订阅。访客也可以调用；需要 REST nonce，每分钟 30 次请求。 | `phone` |
| POST | `/sms/opt-out` | 为一个号码办理退订。防护措施与订阅相同。 | `phone` |
| POST | `/sms/webhook` | Twilio 的收信 webhook。以 TwiML 响应，而不是封装格式。 | – |

webhook 路由接受未经身份验证的请求，因为这些请求是 Twilio 发来的；它会用已存储的 auth token 重新计算 `X-Twilio-Signature` HMAC，并以恒定时间比较，以此验证每个请求。未通过这项检查的请求会以 `403 invalid_signature` 被拒绝。

## WooCommerce 集成 {#woocommerce-integration}

| 钩子 | 模块的作用 |
| --- | --- |
| `woocommerce_checkout_after_terms_and_conditions` | 在结账表单上显示短信订阅复选框。 |
| `woocommerce_checkout_create_order` | 如果顾客勾选了复选框，就为账单电话办理订阅，并在订单上记录 `_aiowc_sms_opt_in`。 |
| `woocommerce_order_status_changed` | 账单号码是有效订阅者时，为它排入一条状态短信。 |

订单短信会在 `processing`、`completed`、`on-hold`、`cancelled` 和 `refunded` 状态下生成。其他状态不会生成短信。短信不会在请求过程中当场发送，而是先排入队列，再由 cron 依次发出。

**短代码**：`[aiowc_sms_subscribe]` 显示一个订阅表单；表单的 POST 请求在 `init` 上处理。

## 数据库结构 {#database-schema}

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_sms_subscribers` | 每个电话号码一行：状态、订阅和退订的时间戳、可选的用户 ID。 |
| `{prefix}aiowc_sms_campaigns` | 营销活动的文字、目标人群、发送计划、状态，以及已发送、已送达和失败的数量。 |
| `{prefix}aiowc_sms_messages` | 每一条已排队、已发送和收到的短信，以及它的 Twilio SID 和错误信息。 |
| `{prefix}aiowc_sms_keywords` | 关键词、动作、回复模板和可选的优惠码。 |

## 后台任务 {#background-jobs}

| 钩子 | 间隔 | 执行的工作 |
| --- | --- | --- |
| `aiowc_sms_send_queue` | 5 分钟（`aiowc_every_5_minutes`，由任务自己添加） | 每轮最多发送 50 条排队中的短信，并更新营销活动的计数。 |
| `aiowc_sms_cleanup` | 每天 | 删除超过 `message_retention` 天的已送达短信；营销活动处于发送中或已安排状态、且计数显示已经发完时，把它标记为已完成。 |

## 权益限制 {#entitlement-limits}

`sms-advanced` 是开关式的授权。它本身没有短信配额：真正的上限是 Twilio 的账户余额和价格，这也是管理界面要读取余额的原因。许可证中套餐级别的限制（商品、订单、顾客、导出）不由本模块执行。

## 健康检查 {#health-check}

当模块的数据表缺失、WooCommerce 未启用，或者 SID、auth token 和发送号码中任何一项为空时，模块会报告警告；否则报告运行正常。

## 已知不足 {#known-gaps}

- 管理界面只涵盖连接、设置和测试发送。营销活动、关键词、订阅者和短信记录都可以通过 REST 访问，但没有界面。
- 营销活动的目标人群以自由格式的 JSON 保存在营销活动行上；没有用来构建目标人群的工具。
- Twilio 是唯一的网关。`SMSGatewayService` 直接向 Twilio 的 API 发送请求，没有服务商抽象层。

---
id: livechat
title: "在线客服与顾客支持"
description: "在 WordPress 内回复顾客：店面上的聊天小部件、客服名单、可分配和转接的对话，不需要任何外部聊天服务。"
keywords:
  - woocommerce live chat
  - customer support
  - support conversations
  - chat agents
format: md
---
## 概述 {#overview}

在线客服模块在 WordPress 内部处理顾客支持对话，而不是借助第三方聊天服务。访客从店面上的小部件发起聊天，员工在插件的管理界面中回复。对话保存在您自己网站的数据库中。唯一的例外是离线表单：它的消息会通过邮件发送到 `offline_email`；该项为空时，则发送到网站的管理员邮箱。

这是一个高级模块。许可证包含 `livechat` 后，在 **Empora → 模块**中启用它；启用时会创建模块的三张表，并写入默认设置。

这里的聊天在您的网站上开始，也留在您的网站上。要用您自己的企业账号在 WhatsApp 上联系顾客，请使用 [WhatsApp Cloud 消息](/modules/reference/whatsapp-advanced)。

## 新消息如何送达 {#how-a-new-message-arrives}

- **连接了推送服务时**（Pusher Channels、Ably 或您自己的 Soketi 服务器，位于**在线客服 → 设置 → 实时更新**），消息会在大约一秒内出现在对方那里。推送服务只知道某个聊天有了变化，绝不会收到消息内容、姓名或地址。
- **没有连接时**，双方会在发送消息、打开聊天或返回页面时看到新消息。访客如果留下了邮箱，回复也会通过邮件发给他。

[拍卖](/modules/reference/auctions)使用同一个连接。

## 可用性 {#availability}

| 项目 | 值 |
| --- | --- |
| 模块键 | `livechat` |
| 层级 | 高级 |
| 权益键 | `livechat` |
| 管理标签页 | `livechat`，位于**运营**下 |
| 启用选项 | `aiowc_module_enabled_livechat`（启用前为关闭） |
| REST 命名空间 | `aiowc/v1` |

## 模块的功能 {#what-it-does}

以下内容取自模块类及其服务：

- 由访客发起的聊天会话，可以选择在第一条消息之前采集姓名和邮箱地址。
- 保存在独立表中的客服人员名单，每位客服人员都有显示名称、最大同时聊天数和在线/离线状态。
- 会话分配：客服人员认领一个待处理的会话，还可以把它转给另一位客服人员。
- 没有客服人员可以接待时，用离线表单收集留言。
- 会话中的文件附件，大小上限可以配置。
- 访客结束会话时采集的聊天后评分和反馈。
- 会话和消息的保留期限，以及定时清理。
- 用户的 WordPress 账户被删除时，删除其聊天数据（`delete_user` → `ChatService::deleteUserData()`）。

## 设置 {#settings}

设置是一个个独立的选项，都以 `aiowc_lc_` 为前缀，注册在 `aiowc_livechat` 组中。默认值来自 `LiveChatModule::getDefaultSettings()`，只有当选项尚不存在时，才会在激活时写入。

| 选项（`aiowc_lc_` + 键） | 默认值 | 含义 |
| --- | --- | --- |
| `enable_widget` | `true` | 店面聊天小部件是否显示 |
| `widget_position` | `bottom-right` | 小部件固定在哪个角落 |
| `widget_color` | `#7f54b3` | 小部件的强调色 |
| `welcome_message` | "Hello. How can we help you today?" | 小部件打开时显示的第一条消息 |
| `enable_offline_form` | `true` | 没有客服人员在线时，访客能否留言 |
| `offline_message` | "We are currently offline. Please leave a message." | 显示在离线表单上方的文字 |
| `offline_email` | 空 | 接收离线留言的地址 |
| `auto_popup_delay` | `0` | 小部件自动打开之前等待的秒数；`0` 表示不自动打开 |
| `require_email` | `false` | 访客是否必须提供邮箱地址才能开始聊天 |
| `enable_file_upload` | `true` | 会话中是否接受附件 |
| `max_file_size` | `5` | 附件大小上限，单位为 MB |
| `session_retention_days` | `90` | 已关闭的会话存在多少天后可以被清理 |
| `inactive_timeout_minutes` | `30` | 会话空闲多少分钟后被超时任务关闭 |

模块是否启用与这些设置无关：和所有模块一样，在线客服模块读取 `aiowc_module_enabled_livechat`，其默认值为 `false`。

## 管理界面 {#admin-screen}

管理标签页为 `livechat`。界面有四个标签页：用于处理待认领和已认领会话的实时控制台、历史记录、客服人员和设置，并调用下文的端点。

## 数据库结构 {#database-schema}

由 `Schema/DatabaseSchema.php` 创建，结构版本为 `1.0.0`，模块会把这个版本记在自己的版本选项中。共三张表，每张都带有 WordPress 表前缀：

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_chat_sessions` | 每个对话一行，以公开的会话键为键 |
| `{prefix}aiowc_chat_messages` | 单条消息，包括发送方类型、附件字段和已读状态 |
| `{prefix}aiowc_chat_agents` | 客服人员名单，以 WordPress 用户 ID 为键 |

## REST 端点 {#rest-endpoints}

命名空间为 `aiowc/v1`。以下内容取自插件的 REST 契约文件。这些端点都返回未经包装的响应体，而不是共用的封装格式，因此读取它们的客户端应当预期只收到数据本身。

### 访客端点 {#visitor-endpoints}

| 方法 | 路径 | 用途 | 必需参数 |
| --- | --- | --- | --- |
| GET | `/livechat/availability` | 报告是否有客服人员在线 | — |
| POST | `/livechat/sessions` | 开始一个聊天会话 | — |
| GET | `/livechat/sessions/{session_key}` | 读取一个会话 | `session_key` |
| POST | `/livechat/sessions/{session_key}/messages` | 发送一条访客消息 | `session_key`、`message` |
| GET | `/livechat/sessions/{session_key}/poll` | 获取比 `last_message_id` 更新的消息 | `session_key` |
| POST | `/livechat/sessions/{session_key}/upload` | 为会话附加一个文件 | `session_key` |
| POST | `/livechat/sessions/{session_key}/end` | 结束会话，可附带评分和反馈 | `session_key` |
| POST | `/livechat/offline` | 提交离线表单 | `name`、`email`、`message` |

这里的读取端点使用带速率限制的公开权限检查；写入端点使用公开写入检查。

### 客服端点 {#agent-endpoints}

权限检查：客服人员。

| 方法 | 路径 | 用途 | 必需参数 |
| --- | --- | --- | --- |
| GET | `/livechat/agent/pending` | 列出等待认领的会话 | — |
| GET | `/livechat/agent/sessions` | 列出发出请求的客服人员自己的会话 | — |
| POST | `/livechat/agent/sessions/{id}/accept` | 认领一个待处理的会话 | `id` |
| POST | `/livechat/agent/sessions/{id}/messages` | 发送一条客服消息 | `id`、`message` |
| POST | `/livechat/agent/sessions/{id}/transfer` | 把会话转给另一位客服人员 | `id`、`agent_id` |
| POST | `/livechat/agent/status` | 设置发出请求的客服人员的在线状态 | `status` |
| GET | `/livechat/agents/online` | 列出当前在线的客服人员 | — |

### 管理端点 {#administrative-endpoints}

权限检查：管理员。

| 方法 | 路径 | 用途 | 必需参数 |
| --- | --- | --- | --- |
| GET | `/livechat/agents` | 列出所有客服人员 | — |
| POST | `/livechat/agents` | 添加一位客服人员 | `user_id` |
| PUT | `/livechat/agents/{user_id}` | 更新一位客服人员 | `user_id` |
| DELETE | `/livechat/agents/{user_id}` | 移除一位客服人员 | `user_id` |
| GET | `/livechat/history` | 分页的会话历史 | — |
| GET | `/livechat/statistics` | 某个日期范围内的会话统计 | — |
| GET | `/livechat/settings` | 读取模块设置 | — |
| POST | `/livechat/settings` | 更新模块设置 | — |

## WordPress 与 WooCommerce 集成 {#wordpress-and-woocommerce-integration}

- `wp_footer`：在店面上显示聊天小部件。
- `wp_enqueue_scripts`：加载小部件的资源文件。
- `delete_user`：删除该用户的聊天数据。
- `admin_init`：注册 `aiowc_lc_*` 设置。

模块不挂载任何 WooCommerce 订单、商品、购物车或邮件动作。它不注册任何短代码，也不注册任何区块。

## 后台任务 {#background-jobs}

两个任务都通过 Action Scheduler 在 `aiowc-livechat` 组中运行。

| 钩子 | 计划 | 用途 |
| --- | --- | --- |
| `aiowc_livechat_cleanup` | 每天，首次运行在 03:00 | 删除超过保留期的会话 |
| `aiowc_livechat_timeout_check` | 每 5 分钟 | 关闭空闲时间超过超时设置的会话 |

两个任务完成时都会发出 `aiowc_track_event` 可观测性事件（`livechat_cleanup_completed`、`livechat_sessions_timed_out`）。

## 权益限制 {#entitlement-limits}

这个权益是一道关卡，而不是配额。`ModuleRegistry::initializeModules()` 只会为既已启用、又获得许可证允许的模块调用 `registerHooks()`，因此没有 `livechat` 权益时，模块在运行时不起任何作用。模块的代码中没有实现任何按席位、按会话或按消息计算的限制。

## 相关文档 {#related-documentation}

- [模块架构](/reference/architecture)

---
id: qa
title: "商品问答"
description: "顾客在 WooCommerce 商品页面上提问，由商店或其他顾客回答，保存在专用数据表中，而不是当作评论。"
keywords:
  - woocommerce product questions
  - product q and a
  - customer answers
  - question moderation
format: md
---
## 目标 {#goal}

让顾客在商品页面上提问，并由商店（或其他顾客）作答。问题和回答保存在插件自己的表中，而不是作为 WordPress 评论保存；它们要经过审核队列，并且可以投票。

## 层级与权益 {#tier-and-entitlement}

| 字段 | 值 |
| --- | --- |
| 层级 | 高级 |
| 权益键 | `qa` |
| 管理标签页 | `product-qa` |
| 模块键 | `qa` |
| 设置前缀 | `aiowc_qa_` |

只有当 `aiowc_module_enabled_qa` 为 true，并且许可证允许 `qa` 权益时，钩子才会注册。

## 代码的实际作用 {#what-the-code-does}

- 提问表单和问题列表显示在单个商品页面的商品摘要下方；同样的列表也可以通过短代码放在任何地方。
- `allow_guest_questions` 开启时，访客可以提问，但需要提供姓名和邮箱地址。已登录用户通过其账户识别身份。
- `require_approval` 开启时，新的问题和回答会以 `pending` 状态进入，审核通过后才会显示。
- 审核会把一个条目改为 `approved`、`rejected` 或 `spam`。问题和回答都有这三种状态转换，用 `type` 参数区分。
- 投票记录在专门的表中，对象可以是问题，也可以是回答。
- 每日任务会提醒商店还有哪些问题尚未回答。
- 通过 REST API 提交回答需要已登录的用户；提问则不需要。

## 设置 {#settings}

通过 `ModuleSettings` 以 `aiowc_qa_` 前缀读取；默认值为 `QaModule::DEFAULTS`。

| 设置 | 默认值 | 含义 | 是否被读取 |
| --- | --- | --- | --- |
| `allow_guest_questions` | `true` | 未登录的访客能否提问 | 是：商品表单和提问服务 |
| `require_approval` | `true` | 新的问题和回答是否以待审核状态开始 | 是：问题服务和回答服务 |
| `notify_admin` | `true` | 有新动态时是否给商店发邮件 | 是：通知服务 |
| `enable_shortcode` | `true` | 是否注册 `[aiowc_qa]` | 是：在 `add_shortcode` 之前检查 |
| `enable_voting` | `true` | 本意是用于关闭投票功能 | **否**：这个键已声明但从未被读取，因此投票功能始终可用 |

这些设置可以在“商品问答”界面的**设置**标签页中编辑，对应 `/qa/settings` 上的 `GET` 和 `PATCH`/`POST`/`PUT`（仅限管理员）。⚠️ 本页的早期版本曾说没有这个端点，只能通过选项行修改这些值；这个路由是在 2026年9月14日添加的。

🔴 **有路由不等于有效果**。上面的 `enable_voting` 仍然只是声明而从未被读取，因此在新表单中关闭它，只会改变保存的值，而不会改变行为。这个问题另行跟踪。

## 管理界面 {#admin-screen}

管理标签页为 `product-qa`。共有三个标签页：**待审核的问题**和**待审核的回答**，各自显示对应的审核队列，并提供批准、拒绝和标记为垃圾内容的操作，由下文的审核端点提供支持；另外还有**设置**。

## 数据库结构 {#database-schema}

由 `Schema/QaSchema.php` 创建，结构版本为 `1.0.0`。

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_qa_questions` | 问题，包括商品、作者、状态和时间戳 |
| `{prefix}aiowc_qa_answers` | 属于某个问题的回答 |
| `{prefix}aiowc_qa_votes` | 针对问题或回答的投票 |

## REST 端点 {#rest-endpoints}

命名空间为 `aiowc/v1`。所有响应都使用共用的封装格式。

### 公开与顾客 {#public-and-customer}

| 方法 | 路径 | 用途 | 必需参数 | 权限 |
| --- | --- | --- | --- | --- |
| GET | `/qa/product/{id}` | 某个商品的问题和回答，可按 `status` 筛选，支持分页 | `id` | 公开读取，有速率限制 |
| POST | `/qa/ask` | 提出一个问题；还接受 `author_name` 和 `author_email` | `product_id`、`question` | 公开写入检查 |
| POST | `/qa/{id}/answer` | 回答一个问题 | `id`、`answer` | 已登录 |
| POST | `/qa/{id}/vote` | 对问题或回答投票；由 `target` 选择对象 | `id`、`value` | 公开写入检查 |

### 审核 {#moderation}

权限：管理。每个端点都接受一个 `type` 参数，用于选择问题或回答。

| 方法 | 路径 | 用途 | 必需参数 |
| --- | --- | --- | --- |
| GET | `/qa/moderation/queue` | 待审核的条目，可按 `type` 筛选，支持分页 | — |
| POST | `/qa/moderation/{id}/approve` | 批准一个条目 | `id` |
| POST | `/qa/moderation/{id}/reject` | 拒绝一个条目 | `id` |
| POST | `/qa/moderation/{id}/spam` | 把一个条目标记为垃圾内容 | `id` |

## WooCommerce 与 WordPress 集成 {#woocommerce-and-wordpress-integration}

| 钩子 | 优先级 | 效果 |
| --- | --- | --- |
| `woocommerce_after_single_product_summary` | 60 | 在商品摘要下方显示问答区块 |
| `init` | 默认 | 处理不依赖 JavaScript 的表单提交 |

### 短代码 {#shortcode}

| 短代码 | 用途 |
| --- | --- |
| `[aiowc_qa]` | 显示问答列表。只有 `enable_shortcode` 开启时才会注册 |

没有注册任何区块，模块也不挂载任何 WooCommerce 订单或邮件动作。

## 后台任务 {#background-jobs}

| 钩子 | 计划 | 用途 |
| --- | --- | --- |
| `aiowc_qa_notify_unanswered` | 每天，使用 WordPress 的 cron 调度器 | 提醒商店有尚未回答的问题 |

## 权益限制 {#entitlement-limits}

`qa` 权益控制整个模块。模块的代码对问题、回答或投票的数量都没有上限。

## 相关文档 {#related-documentation}

- [模块架构](/reference/architecture)

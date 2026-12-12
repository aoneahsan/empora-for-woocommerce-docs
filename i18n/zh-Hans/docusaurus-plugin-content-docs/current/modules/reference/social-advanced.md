---
id: social-advanced
title: "社交媒体集成（高级版）"
description: "带计数的分享按钮、Facebook 和 Google 登录、经审核的顾客照片，以及把商品目录推送到 Facebook、Instagram 和 Pinterest。"
keywords:
  - woocommerce social sharing
  - social login
  - user generated content
  - product catalogue feed
format: md
---
## 概述 {#overview}

社交模块做四件各自独立的事：在商品页面上显示分享按钮，并统计分享次数；在 WooCommerce 的登录和注册表单上提供 Facebook 和 Google 登录按钮；接受顾客针对某个商品提交的照片或视频，并留待审核；以及把商品目录推送到 Facebook、Instagram 和 Pinterest。

它适合希望商品页面显示分享次数和顾客照片、并且已经拥有 Meta 和 Pinterest 开发者凭据的商店。没有这些凭据，就不会与外部发生任何交互：商品目录同步会返回同步数量为零，而不是报错。

这是一个免费层级的模块：它包含在默认权益中，因此无需许可证即可使用。

## 可用性 {#availability}

| 项目 | 值 |
| --- | --- |
| 模块键 | `social-advanced` |
| 层级 | 免费 |
| 权益键 | `social-advanced` |
| 管理标签页 | `social-advanced`，位于**营销与邮件**下 |
| 启用选项 | `aiowc_module_enabled_social-advanced`（开启前为关闭） |
| REST 命名空间 | `aiowc/v1` |

启用模块会创建下文的三张表，写入默认设置，并安排两个任务。停用模块会取消这些任务的安排。

## 设置 {#settings}

保存在合并的选项行 `aiowc_soc_settings` 中；旧版按键存储的选项 `aiowc_soc_<key>` 会在首次读取时迁移过来。

| 存储键 | 默认值 | 含义 |
| --- | --- | --- |
| `enable_share_buttons` | `true` | 在商品页面显示分享按钮和分享次数。 |
| `enable_social_login` | `true` | 在登录和注册表单上显示 Facebook 和 Google 按钮。 |
| `enable_user_content` | `true` | 已声明，但模块中没有任何地方读取它，见[已知不足](#known-gaps)。 |
| `facebook_app_id` | `''` | 用于生成 Facebook 登录 URL 的 Meta 应用 ID。 |
| `facebook_access_token` | `''` | 商品目录同步使用的 Graph API 令牌。 |
| `facebook_catalog_id` | `''` | Facebook 和 Instagram 同步的目标商品目录。 |
| `google_client_id` | `''` | 用于生成 Google 登录 URL 的 Google OAuth 客户端 ID。 |
| `pinterest_feed_key` | `''` | 写入 Pinterest 数据源文件的前提条件；为空表示跳过数据源。 |
| `oauth_callback_url` | `''` | 放入各服务商登录 URL 中的重定向 URI。 |

分享按钮和社交登录这两项设置只在注册钩子时读取一次：关闭其中任何一项，对应的处理程序在那次请求中就根本不会被构造。

**有设置路由，但还没有设置表单**。对 `/social/settings` 的 `GET` 和 `PATCH`/`POST`/`PUT` 请求可以读取和写入上述每一个值，仅限管理员。🔴 **读取时会隐去凭据**：`facebook_access_token` 和 `pinterest_feed_key` 在写入时会被接受，但读取时永远不会返回。缺少的是一个调用该路由的管理界面，因此目前这些值要通过代码设置，而不是在表单中填写。

⚠️ 本页的早期版本说根本没有设置路由，这些值只能在数据库中修改。添加路由之后，这种说法就不再成立，但页面当时没有及时更新。

## 管理界面 {#admin-screen}

**社交媒体**标签页有两个子标签页。

**内容审核**有两张卡片。**投稿**是审核队列，从 `GET /social/content/queue` 读取：一张分页表格，列出 ID、商品、类型、内容、说明文字和提交日期，可以按投稿处于待审核、已批准还是已拒绝来筛选，每一行都有批准和拒绝操作。两种决定都会立即生效，而且无法撤销。下方的第二张卡片按商品 ID 读取该商品已经批准的内容，这样就能以顾客看到的样子确认批准结果。

**商品目录同步**把商品目录推送到某一个平台或全部平台，并按平台报告结果。响应中没有出现的平台表示没有运行，界面会把这种情况与运行了但没有同步任何内容的平台区分开来。

## 分享统计 {#share-tracking}

模块识别六个平台：`facebook`、`twitter`、`pinterest`、`linkedin`、`whatsapp`、`email`。其他平台一律拒绝。每次分享都按商品和平台计入同一行，这一对组合上有唯一键，因此计数会累加，而不会产生重复的行。

`ShareTrackingService::fetchExternalShareCount()` 可以把外部报告的计数合并到已存储的计数中；每小时运行的任务用它来刷新分享最多的商品。

## 商品目录同步 {#catalogue-sync}

| 平台 | 实际发生的情况 |
| --- | --- |
| Facebook | 把商品发布到 `graph.facebook.com/v18.0/{catalog_id}/products`。需要同时提供令牌和商品目录 ID；缺少它们时，返回同步数量为零，且不报错。 |
| Instagram | 交给 Facebook 同步处理：它们是同一个商品目录，而不是一项单独的集成。 |
| Pinterest | 把一个 XML 数据源文件写入上传目录。需要设置 `pinterest_feed_key`。 |

## REST API 端点 {#rest-api-endpoints}

所有路由都位于 `aiowc/v1` 下，并以 `{ success, data, message }` 封装格式响应。

| 方法 | 路径 | 用途 | 权限 | 必需参数 |
| --- | --- | --- | --- | --- |
| POST | `/social/share` | 记录某个商品在某个平台上的一次分享，并返回新的计数。 | 访客可用，需要 REST nonce，每分钟 30 次请求 | `product_id`、`platform` |
| POST | `/social/login` | 用服务商的访问令牌换取已关联的 WordPress 用户 ID。 | 访客可用，需要 REST nonce，每分钟 30 次请求 | `provider`、`token` |
| GET | `/social/content/{product_id}` | 列出某个商品上**已批准**的内容，最多 50 行。 | 公开读取，每分钟 120 次请求 | `product_id` |
| GET | `/social/content/queue` | 审核队列：按 `status`（默认为 `pending`）列出投稿，用 `page` 和 `per_page`（最大 50）分页。 | `manage_woocommerce` | – |
| POST | `/social/content` | 针对某个商品提交内容；内容以 `pending` 状态保存。 | 已登录用户 | `product_id`、`content_url` |
| POST | `/social/content/{id}/approve` | 批准一条投稿。 | `manage_woocommerce` | `id` |
| POST | `/social/content/{id}/reject` | 拒绝一条投稿。 | `manage_woocommerce` | `id` |
| POST | `/social/sync-catalog` | 为 `facebook`、`instagram`、`pinterest` 或 `all` 运行商品目录同步。 | `manage_woocommerce` | – |

## 社交登录 {#social-login}

`SocialLoginService` 只接受 `facebook` 和 `google`。拿到访问令牌后，它会获取服务商的个人资料，然后按固定顺序确定用户：先找该服务商 ID 已有的关联；没有的话，找当前已登录的用户（并把服务商关联到这个账户）；再没有的话，找邮箱地址相同的现有 WordPress 用户；都没有时，新建一个用户。

第二步是本模块特有的：如果已经有人登录，无论服务商返回的邮箱是什么，服务商账户都会关联到这个会话的用户。另一个独立的[社交账号登录](/modules/reference/social-login)模块没有这一步：它在“没有现有关联”之后直接按邮箱匹配。

## WooCommerce 集成 {#woocommerce-integration}

| 钩子 | 优先级 | 模块的作用 |
| --- | --- | --- |
| `woocommerce_single_product_summary` | 38 | 显示六个分享按钮（仅在 `enable_share_buttons` 开启时）。 |
| `woocommerce_product_meta_end` | 10 | 在商品元信息下方显示分享次数。 |
| `woocommerce_login_form` | 10 | 在登录表单上显示 Facebook 和 Google 按钮。 |
| `woocommerce_register_form` | 10 | 在注册表单上显示同样的按钮。 |

**短代码**

| 短代码 | 显示内容 |
| --- | --- |
| `[aiowc_social_login]` | 在网站任意位置显示各服务商的登录按钮。 |
| `[aiowc_social_share product_id="123"]` | 指定商品的分享按钮。 |
| `[aiowc_social_gallery product_id="123" limit="12"]` | 某个商品已批准的顾客内容。 |

## 数据库结构 {#database-schema}

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_social_shares` | 每个商品和平台的组合一行，包括分享次数和最后更新时间。 |
| `{prefix}aiowc_social_logins` | 服务商关联：用户 ID、服务商、服务商用户 ID、邮箱、显示名称。 |
| `{prefix}aiowc_user_content` | 顾客投稿：商品、用户、类型、URL、说明文字和状态。 |

## 后台任务 {#background-jobs}

| 钩子 | 间隔 | 执行的工作 |
| --- | --- | --- |
| `aiowc_social_sync_catalog` | 每天 | 运行 Facebook、Instagram 和 Pinterest 同步，并记录数量。 |
| `aiowc_social_update_shares` | 每小时 | 为最多 50 个商品刷新外部分享计数。 |

## 权益限制 {#entitlement-limits}

`social-advanced` 在免费层级即已授予，因此权益本身不施加任何限制。实际的限制来自模块自身：每次读取商品内容最多返回 50 条已批准的内容，Pinterest 数据源最多包含 2,000 个商品，每轮分享计数刷新最多处理 50 个商品。

## 已知不足 {#known-gaps}

- **公开的商品内容读取只返回已批准的内容**。`listContent` 把状态写死为 `approved`，也不接受状态参数，这对商店页面来说是正确的。其他内容（待审核或已拒绝的）只能通过管理员的队列路由访问。
- **`enable_user_content` 不起任何作用**。它在 `DEFAULTS` 中定义，但没有任何地方读取它。
- Instagram 不是一项单独的集成：它复用的是 Facebook 的商品目录调用。

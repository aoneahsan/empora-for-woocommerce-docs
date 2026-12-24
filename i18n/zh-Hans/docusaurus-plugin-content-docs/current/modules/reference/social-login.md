---
id: social-login
title: "社交账号登录：Google、Facebook、Apple、X"
sidebar_label: "社交账号登录"
description: "顾客通过完整的 OAuth 2.0 流程用 Google、Facebook、Apple 或 X 登录或注册，服务商账号会关联到其 WordPress 用户。"
keywords:
  - woocommerce social login
  - oauth sign in
  - google login
  - one-click registration
format: md
---
## 概述 {#overview}

社交账号登录模块让顾客用 Google、Facebook、Apple 或 X（Twitter）登录或注册，而不必使用密码。它执行完整的 OAuth 2.0 授权码流程，把由此得到的服务商关联保存到某个 WordPress 用户上，并在后台持续刷新访问令牌。

它适合希望减少结账时注册中途放弃的商店。每个服务商都必须先在该服务商自己的开发者控制台中完成设置：模块需要为每个要提供的服务商准备客户端 ID 和密钥。

按钮会出现在 WooCommerce 的登录和注册表单上、WordPress 登录界面上以及结账表单上方；“我的账户”中还会添加一个 **Social Accounts**（社交账号）页面，顾客可以在那里查看并解除已连接的账号。

## 可用性 {#availability}

| 项目 | 值 |
| --- | --- |
| 模块键 | `social_login` |
| 层级 | 高级 |
| 权益键 | `social_login` |
| 管理标签页 | `social-login`，位于**忠诚度与顾客**下 |
| 启用选项 | `aiowc_module_enabled_social_login`（开启前为关闭） |
| REST 命名空间 | `aiowc/v1` |

启用模块会创建账号表，写入默认设置，并通过插件的任务队列安排两个任务。停用模块会取消这些任务。

## 设置 {#settings}

保存在合并的选项行 `aiowc_sl_settings` 中，写入时关闭自动加载。每个服务商默认都是关闭的，每项凭据也都为空，因此刚启用的模块不会显示任何按钮。

| 存储键 | 默认值 | 含义 |
| --- | --- | --- |
| `enable_google` | `false` | 提供 Google 按钮。 |
| `google_client_id` | `''` | Google OAuth 2.0 Web 客户端 ID。 |
| `google_client_secret` | `''` | Google 客户端密钥。加密存储。 |
| `enable_facebook` | `false` | 提供 Facebook 按钮。 |
| `facebook_app_id` | `''` | Meta 应用 ID。 |
| `facebook_app_secret` | `''` | Meta 应用密钥。加密存储。 |
| `enable_apple` | `false` | 提供 Apple 按钮。 |
| `apple_client_id` | `''` | Apple 服务 ID。 |
| `apple_team_id` | `''` | Apple 团队 ID。加密存储。 |
| `enable_twitter` | `false` | 提供 X（Twitter）按钮。 |
| `twitter_api_key` | `''` | X 的 API Key。 |
| `twitter_api_secret` | `''` | X 的 API Secret。加密存储。 |
| `button_style` | `icon_text` | `icon_text`、`icon_only` 或 `text_only`。 |
| `login_redirect_url` | `''` | 登录成功后把顾客带到哪里。 |
| `register_redirect_url` | `''` | 新账户创建后把顾客带到哪里。 |

四个密钥字段在写入前会先加密，`GET /social-login/settings` 在返回时也会把它们隐去。

## 服务商 {#providers}

| 服务商 | 授权端点 | 请求的作用域 |
| --- | --- | --- |
| Google | `accounts.google.com/o/oauth2/v2/auth` | `openid email profile` |
| Facebook | `facebook.com/v18.0/dialog/oauth` | `email,public_profile` |
| Apple | `appleid.apple.com/auth/authorize` | `name email` |
| X | `twitter.com/i/oauth2/authorize` | `tweet.read users.read` |

Apple 没有个人资料端点；个人资料从返回的 `id_token` 中解析出来。X 使用 PKCE，code verifier 保存在一个以 state 值为键、有效期十分钟的 transient 中。

每个流程都会生成一个 32 个字符的 `state`，把它连同对应的服务商一起存入 transient；如果 state 缺失、已过期或属于另一个服务商，回调就会被拒绝。

## 登录如何对应到用户 {#how-a-login-resolves-to-a-user}

`AccountService::processLogin()` 按固定顺序处理：

1. **该服务商和服务商用户 ID 已有的关联**：更新已存储的令牌，并让对应的 WordPress 用户登录。
2. **邮箱地址相同的 WordPress 用户**：把服务商关联到这个账户，并让该用户登录。这是按邮箱匹配自动建立的关联。
3. **否则新建一个 WordPress 用户**，并把服务商关联到这个用户。如果关联失败，新建的用户会被再次删除。

除非顾客已经设置了密码，否则解除关联时不会允许移除其最后一个社交账号，这样顾客就不会把自己锁在账户之外。

## 管理界面 {#admin-screen}

**社交账号登录**标签页只有一个界面：

- **OAuth 回调**：要粘贴到各服务商控制台中的回调 URL，带一个复制按钮，并显示已关联账号的数量。
- **按钮与重定向**：按钮样式，以及登录后和注册后的重定向地址。
- **每个服务商一张卡片**：Google、Facebook、Apple 和 X，每张都有启用开关和凭据字段。

它调用 `GET /social-login/settings` 和 `PUT /social-login/settings`。

## REST API 端点 {#rest-api-endpoints}

所有路由都位于 `aiowc/v1` 下，并以 `{ success, data, message }` 封装格式响应。

| 方法 | 路径 | 用途 | 权限 | 必需参数 |
| --- | --- | --- | --- | --- |
| GET | `/social-login/providers` | 已启用的服务商和按钮样式，供显示使用。 | 公开读取，有速率限制 | – |
| GET | `/social-login/authorize/{provider}` | 生成服务商的授权 URL，并签发 state。 | 公开读取，有速率限制 | `provider` |
| GET | `/social-login/callback` | 服务商重定向的目标地址。 | 公开读取，有速率限制 | – |
| POST | `/social-login/callback` | 完成流程：交换授权码、确定用户、登录。 | 公开读取，有速率限制 | `code`、`state`、`provider` |
| POST | `/social-login/link` | 把一个服务商关联到已登录的账户。 | 已登录用户 | `provider`、`code`、`state` |
| DELETE | `/social-login/unlink/{provider}` | 从已登录的账户解除一个服务商的关联。 | 已登录用户 | `provider` |
| GET | `/social-login/accounts` | 已登录用户已关联的账号。 | 已登录用户 | – |
| GET | `/social-login/settings` | 隐去密钥后的设置、各服务商的数量、回调 URL。 | `manage_woocommerce` | – |
| PUT / PATCH / POST | `/social-login/settings` | 更新设置；密钥在存储前会先加密。 | `manage_woocommerce` | – |

## WooCommerce 集成 {#woocommerce-integration}

| 钩子 | 模块的作用 |
| --- | --- |
| `woocommerce_login_form_end` | 在账户登录表单上显示服务商按钮。 |
| `woocommerce_register_form_end` | 在注册表单上显示服务商按钮。 |
| `login_form` / `register_form` | 在 WordPress 登录和注册界面上显示同样的按钮。 |
| `woocommerce_before_checkout_form` (5) | 在结账表单上方显示按钮。 |
| `woocommerce_account_menu_items` (20) | 在“我的账户”菜单中添加 **Social Accounts**（社交账号）。 |
| `woocommerce_account_social-accounts_endpoint` | 显示已关联账号页面。 |
| `woocommerce_account_dashboard` | 在账户仪表盘上显示一个已关联账号小部件。 |
| `init` | 注册 `social-accounts` 账户端点。 |

`AvatarService` 过滤 `get_avatar_url` 和 `pre_get_avatar_data`，使已关联服务商的头像图片可以用作用户的头像。

## 数据库结构 {#database-schema}

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_social_accounts` | 每个服务商关联一行：用户 ID、服务商、服务商用户 ID、邮箱、显示名称、头像 URL、加密的访问令牌和刷新令牌，以及令牌过期时间。服务商加服务商用户 ID 的组合唯一。 |

## 后台任务 {#background-jobs}

两个任务都通过插件的任务队列运行，而不是直接使用 `wp_schedule_event`。

| 钩子 | 间隔 | 执行的工作 |
| --- | --- | --- |
| `aiowc_sl_token_refresh` | 6 小时 | 刷新将在两小时内过期的访问令牌。 |
| `aiowc_sl_cleanup` | 每天 | 删除没有刷新令牌的过期账号、孤立的行，以及过时的 transient。 |

## 权益限制 {#entitlement-limits}

`social_login` 是开关式的授权，没有数量上限。就插件而言，已关联账号的数量不受限制；真正的约束来自各服务商自己的应用审核和速率限制。

## 健康检查 {#health-check}

当模块的数据表缺失，或者四个服务商都没有启用时，模块会报告警告；否则报告运行正常。

## 已知不足 {#known-gaps}

- **Apple 的令牌交换发送了错误的凭据**。`OAuthService::getClientSecret()` 把 Apple 对应到 `apple_team_id`，并把它作为 `client_secret` 提交。Apple 要求的是一个用 `.p8` 私钥、其密钥 ID 和团队 ID 生成的签名 JWT，模块既没有用于这个值的字段，也不会生成它，因此按现有写法，Apple 的令牌交换不可能成功（`includes/Modules/SocialLogin/Service/OAuthService.php`，`getClientSecret()`）。
- 没有可以查看谁关联了哪些账号的管理视图。`GET /social-login/accounts` 只返回调用者自己的数据，设置响应中也只有各服务商的数量。
- 四个服务商密钥都以加密形式存储。`GET /social-login/settings` 会把每一个都置空，并在旁边加上一个 `<field>_set` 布尔值，这样界面无需接收密钥本身，就能显示密钥是否已设置。读取已关联账号时，也会以同样的方式去掉已存储的访问令牌和刷新令牌。

---
id: rest-api
title: "内部 REST 路由：控制面板与插件"
sidebar_label: "REST API"
description: "Empora 控制面板的账户路由和插件内部的 aiowc/v1 REST 命名空间，仅供参考，并说明供脚本使用的公开 API 在哪里。"
keywords:
  - empora rest api
  - woocommerce plugin rest
  - laravel api
  - empora public api
sidebar_position: 3
---

# REST API

Empora 提供两套 REST 接口：**后端账户/账单 API**（Laravel）和**插件内部的 REST 命名空间**（WordPress）。

:::note 适用读者
这些是供开发者和集成方参考的说明。日常的商店管理不需要直接调用这些接口，管理界面和控制面板会替您完成。
:::

## 后端账户 API（Laravel） {#backend-account-api-laravel}

基础 URL：`https://empora-api.aoneahsan.com/api`。所有路由都位于 `v1` 版本下。

:::tip 在您自己的脚本中，请使用公开 API
本节的路由为 Empora 控制面板服务，需要控制面板自身的登录。如果要通过脚本、助手或您自己的服务器读取您的许可证、网站、套餐和商店连接，请使用[公开 API](../developers/api.md)，并配合[访问密钥](../developers/access-keys.md)。公开 API 的每个路由都有文档，并以 OpenAPI 描述，只能访问密钥被授予的内容。
:::

### 身份验证 {#auth}

您使用 Google 登录控制面板；不提供邮箱和密码登录。

| 方法 | 路径 | 用途 |
|---|---|---|
| `POST` | `/v1/auth/google` | 使用 Google 登录。 |
| `POST` | `/v1/auth/logout` | 结束本次登录。 |
| `GET` | `/v1/auth/user` | 当前用户的个人资料。 |
| `PATCH` | `/v1/auth/user` | 更新个人资料。 |

### 许可证（账户范围，需要令牌） {#licenses-account-scoped-token-required}

| 方法 | 路径 | 用途 |
|---|---|---|
| `GET` | `/v1/user/licenses` | 列出您的许可证。 |
| `GET` | `/v1/user/licenses/{id}` | 单个许可证及其已连接的网站。 |
| `POST` | `/v1/user/licenses/{id}/deactivate-site` | 释放一个已连接的网站。 |

### 订阅（需要令牌） {#subscription-token-required}

| 方法 | 路径 | 用途 |
|---|---|---|
| `GET` | `/v1/user/subscription` | 当前订阅状态：套餐、状态和续订日期。 |

:::note 结账在 Empora 账户网站上进行
这个插件 REST 命名空间不收取付款。请通过 [Empora 价格页面](/pricing)购买套餐，该页面会打开 Polar 托管的结账页面。上面的订阅端点会报告您账户最终的套餐和状态，方便您核对许可证享有哪些权益。
:::

### 更新与健康检查 {#updates--health}

| 方法 | 路径 | 用途 |
|---|---|---|
| `GET` | `/v1/updates/check` | 高级版插件的更新检查。 |
| `GET` | `/health` | 存活检查。 |
| `GET` | `/health/detailed` | 详细健康状态（有速率限制）。 |

**面向插件的许可证端点**（`/v1/licenses/activate`、`/validate`、`/deactivate`）在[许可证 API 参考](/reference/license-api)中单独说明。

## 插件内部 REST（WordPress） {#plugin-internal-rest-wordpress}

在 WordPress 中，插件把路由注册在 **`aiowc/v1`** 命名空间下。每个已启用的模块都会提供自己的端点，供 React 管理界面使用。例如，邮件自动化模块提供以下路由：

```
GET    /wp-json/aiowc/v1/email-automation/overview
GET    /wp-json/aiowc/v1/email-automation/templates
POST   /wp-json/aiowc/v1/email-automation/templates
GET    /wp-json/aiowc/v1/email-automation/workflows
POST   /wp-json/aiowc/v1/email-automation/workflows/{id}/toggle
POST   /wp-json/aiowc/v1/email-automation/send-test
GET    /wp-json/aiowc/v1/email-automation/diagnostics
```

这些内部路由使用 WordPress 的 nonce/cookie 身份验证，并检查 `manage_woocommerce` 权限。它们的存在是为了服务管理界面；具体有哪些路由，取决于启用了哪些模块。

## 相关页面 {#related}

- [面向开发者的 Empora](../developers/index.md)：公开 API、助手、Webhook 和双重验证登录
- [许可证 API](/reference/license-api)
- [架构](/reference/architecture)

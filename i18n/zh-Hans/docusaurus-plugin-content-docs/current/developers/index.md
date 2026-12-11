---
id: index
title: 面向开发者的 Empora
sidebar_label: 概览
description: 通过脚本、Claude 或 ChatGPT，或者您自己的服务器，访问您的 Empora 许可证、网站激活记录、套餐和商店连接，并由双重验证登录保护账户。
slug: /developers
sidebar_position: 1
keywords:
  - empora api
  - empora mcp server
  - empora webhooks
  - woocommerce licence api
  - empora access key
last_update:
  date: 2026-11-21
---

# 面向开发者的 Empora

**您自己连接的工具可以访问您的 Empora 账户**：使用访问密钥的脚本或电子表格、Claude 或 ChatGPT 等助手，或者通过 Webhook 获知每次变更的自有服务器。这三种方式都在账户的**设置** → [**其他应用**](https://empora.aoneahsan.com/dashboard/settings?tab=apps)中配置，所有套餐都可以使用，Free 套餐也不例外。

每一种方式都只能访问您勾选的部分，而且只能访问您自己的账户。它们都接触不到您的商店本身：您的顾客、订单和商品都留在您自己的 WordPress 数据库中，这里的任何设置都不会改变这一点。

## 三种接入方式 {#three-ways-in}

| 您想要 | 使用 | 页面 |
|---|---|---|
| 让脚本、电子表格或报表读取您的许可证和商店连接 | 访问密钥和 API | [访问密钥](./access-keys.md)、[API](./api.md) |
| 让 Claude、ChatGPT、Claude Code 或 Cursor 替您打理许可证和连接 | 供助手使用的 Empora 地址 | [助手](./assistants.md) |
| 让您自己的系统在许可证、网站、套餐或连接发生变化时收到通知 | Webhook 地址 | [Webhook](./webhooks.md) |

这三种方式都以您的身份操作。密钥或助手能做的，永远不会超过您自己在账户中能做的，而且通常更少，因为它只能获得您勾选的内容。

## 外部应用可以访问的内容 {#what-an-outside-app-can-reach}

它们可以完整读取您账户中的四个部分，可以做两项小修改，另有一项删除操作始终要等您同意。

| 部分 | 读取 | 修改 |
|---|---|---|
| **许可证** | 套餐、状态、到期日期，以及每个许可证允许的网站数量 | 无 |
| **网站** | 每个许可证在哪些网站上激活，以及这些网站的 WordPress、WooCommerce 和 Empora 版本 | 停用网站，从而空出它在许可证上的名额 |
| **套餐与账单** | 您的套餐、状态和下一次续订日期 | 无 |
| **商店连接** | 连接到您控制面板的商店：名称、地址、上次同步时间和显示的合计数据 | 重命名连接。申请断开某个连接 |

无论是哪个应用提出，断开商店连接都必须在 10 分钟内由您在 Empora 上同意。应用只会拿到一个链接，用来发给您。[删除操作如何等待您同意](./api.md#removals-wait-for-you)。

### 永远无法访问的内容 {#what-it-never-reaches}

无论您勾选什么，以下内容都绝不会通过密钥、助手或 Webhook 离开 Empora 的服务器：

- 您的许可证密钥，也就是您粘贴到插件中的那些；
- Empora 为商店连接保存的 WooCommerce 密钥；
- 您的顾客、订单和地址，这些都保留在您自己的商店中；
- 由 Polar 保存的银行卡信息，以及您的 Google 登录；
- 其他任何人的账户。

服务器只会发送该部分固定清单上列出的字段。日后数据表中新增的列，在被有意加入这份清单之前，任何人都拿不到。

## 地址 {#the-addresses}

| 内容 | 地址 |
|---|---|
| API | `https://empora-api.aoneahsan.com/api/v1` |
| API 的 OpenAPI 描述 | [`/api/v1/openapi.json`](https://empora-api.aoneahsan.com/api/v1/openapi.json)，也提供 [Markdown](https://empora-api.aoneahsan.com/api/v1/openapi.md) 版本 |
| 供助手使用的地址（MCP） | `https://empora-api.aoneahsan.com/mcp` |
| 在哪里完成设置 | [设置 → 其他应用](https://empora.aoneahsan.com/dashboard/settings?tab=apps)和[设置 → 安全](https://empora.aoneahsan.com/dashboard/settings?tab=security) |

OpenAPI 文件与服务器注册路由时使用的是同一份清单，因此两者不可能不一致。读取它不需要密钥。

## 各套餐的限额 {#limits-on-each-plan}

| 套餐 | 访问密钥 | 每日请求数 | Webhook 地址 | 助手连接 |
|---|---|---|---|---|
| Free | 5 | 5,000 | 3 | 3 |
| Starter | 25 | 50,000 | 20 | 10 |
| Professional | 25 | 50,000 | 20 | 10 |
| Business | 25 | 50,000 | 20 | 10 |
| Enterprise | 50 | 100,000 | 40 | 25 |

来自密钥或助手的每次调用都计为一次请求，每天 UTC 零点重新计数。超出限额的调用会收到 `429` 响应，并附上恢复的时间；不会产生任何费用。“其他应用”顶部的**按套餐计算的用量**显示的是您自己账户的数字，Empora 执行的也正是这些数字。

## 确认是您本人之前，密钥始终隐藏 {#keys-and-secrets-stay-hidden}

只有在您通过 Google 登录不超过 10 分钟时，Empora 才会创建或显示访问密钥或 Webhook 签名密钥。开启[双重验证登录](./two-factor.md)后，还需要在本次登录中输入过手机上的验证码；已记住的浏览器不能代替验证码。缺少其中任何一项时，Empora 都会先请您确认，然后再继续。

## 这不是插件的 REST API {#not-the-plugin-api}

本节的所有内容都与您位于 `empora-api.aoneahsan.com` 的 **Empora 账户**通信。您商店上的 WordPress 插件有自己的内部路由，位于 `/wp-json/aiowc/v1` 下，它们为插件的管理界面服务，不供外部使用。这些路由在 [REST API](../reference/rest-api.md) 中有说明。

## 本节内容 {#in-this-section}

- [访问密钥](./access-keys.md)：创建、再次显示、替换和移除密钥，以及从旧密钥迁移。
- [API](./api.md)：每个路由，附 `curl` 示例及其返回的响应。
- [助手](./assistants.md)：连接 Claude、ChatGPT、Claude Code 或 Cursor，以及它们各自可以做什么。
- [Webhook](./webhooks.md)：每个事件、投递示例，以及在 Node 或 PHP 中核验签名。
- [双重验证登录](./two-factor.md)：设置方法、恢复码、已记住的浏览器，以及手机丢失时怎么办。
- [开发者更新日志](./changelog.md)：这里有哪些变化，以及变化的时间。

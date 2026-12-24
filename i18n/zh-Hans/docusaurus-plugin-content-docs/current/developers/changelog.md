---
id: changelog
title: 开发者更新日志
description: Empora API、供助手使用的地址、Webhook 和双重验证登录的变更，按从新到旧排列，并注明每项变更上线到您账户的日期。
sidebar_position: 7
keywords:
  - empora api changelog
  - empora webhooks changes
last_update:
  date: 2026-12-24
---

# 开发者更新日志

**API、供助手使用的地址、Webhook 和双重验证登录的变更，按从新到旧排列**。每条记录都注明了它上线到您账户的日期。插件的版本发布有单独的[更新日志](/changelog)。

## 2026-12-24 {#2026-12-24}

API 已迁移到 `https://api.emporacommerce.com`，助手的连接地址为 `https://api.emporacommerce.com/mcp`。旧地址仍会响应每个请求。[需要更改什么，以及何时更改](./move-to-the-new-api-address.md)。

## 2026-11-21 {#2026-11-21}

您的 Empora 账户向您自己连接的工具开放，所有套餐均可使用。

- **[访问密钥](./access-keys.md)**。以 `em_pat_` 开头的密钥，每个都只能访问您勾选的内容，有效期为 30、90 或 365 天，只读密钥也可以永不过期。在此之前创建的密钥列在**旧密钥**下，在您替换或移除之前会继续有效。
- **[API](./api.md)**，地址为 `https://api.emporacommerce.com/api/v1`：读取您的许可证、网站、套餐和商店连接，停用网站，重命名连接，以及申请断开商店连接，这项操作要等您同意。以 OpenAPI 3.1 描述，见 `/api/v1/openapi.json`。
- **[助手](./assistants.md)**。Claude、ChatGPT、Claude Code 和 Cursor 通过 `https://api.emporacommerce.com/mcp` 连接，提供十一个工具，勾选项与密钥相同。
- **[Webhook](./webhooks.md)**。十六个关于许可证、网站、套餐和商店连接的事件，按 Standard Webhooks 格式签名，失败后会在约一天内重试，投递记录保留 30 天。
- **[双重验证登录](./two-factor.md)**。通过 Google 之后再输入手机上的验证码，另有十个恢复码；还可以选择在您信任的浏览器上 7 天内免输验证码。
- **各套餐的限额**，涵盖密钥、每日请求数、Webhook 地址和助手连接，列在[概览](./index.md#limits-on-each-plan)中。

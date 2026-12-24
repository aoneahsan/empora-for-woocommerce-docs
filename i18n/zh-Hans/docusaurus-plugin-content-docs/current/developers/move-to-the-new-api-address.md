---
id: move-to-the-new-api-address
title: "迁移到新的 API 地址"
sidebar_label: "新的 API 地址"
description: "Empora API 现已位于 api.emporacommerce.com，旧地址仍会响应。本页说明商店、脚本和助手各需更改什么，以及何时更改。"
sidebar_position: 8
keywords:
  - empora api address
  - empora-api.aoneahsan.com
  - api.emporacommerce.com
last_update:
  date: 2026-12-24
---

# 迁移到新的 API 地址

**2026 年 12 月 24 日，Empora API 迁移到了 `https://api.emporacommerce.com`。** 之前的地址 `https://empora-api.aoneahsan.com` 仍会响应每个请求，因此您上个月设置的商店，今天依然保有许可证和更新。

我们打算将来停用旧地址，但前提是整整一个月无人使用它。在那之前，如果您还有内容在使用旧地址，控制面板会告诉您。

## 哪些会改变 {#what-changes}

| 使用位置 | 旧地址 | 新地址 |
|---|---|---|
| API | `https://empora-api.aoneahsan.com/api/v1` | `https://api.emporacommerce.com/api/v1` |
| 助手（MCP） | `https://empora-api.aoneahsan.com/mcp` | `https://api.emporacommerce.com/mcp` |
| 插件的许可证和更新检查 | `https://empora-api.aoneahsan.com/api` | `https://api.emporacommerce.com/api` |

许可证密钥、访问密钥和 Webhook 签名密钥都保持不变。Webhook 也不受影响：是 Empora 调用您，每条消息的签名方式也相同。

## 您的商店 {#stores}

请更新 Empora 插件。1.0.0 之后的版本会自行使用新地址，您无需输入任何内容。如果您的 `wp-config.php` 设置了 `AIOWC_LICENSE_API_URL`，请将其改为 `https://api.emporacommerce.com/api`。

如果防火墙使用地址允许列表，请添加 `api.emporacommerce.com`。在所有商店都更新之前，请保留旧地址。

## 您的脚本 {#scripts}

只改地址，密钥不变：

```bash
curl https://api.emporacommerce.com/api/v1/licences \
  -H "Authorization: Bearer $EMPORA_KEY"
```

## 您的助手 {#assistants}

在 Claude、ChatGPT、Claude Code 或 Cursor 中断开 Empora，然后用 `https://api.emporacommerce.com/mcp` 重新连接。各助手的步骤见[助手](./assistants.md#connecting)。

## 如何确认已经生效？ {#check}

旧地址的每个响应都带有 `Deprecation` 标头，以及一个指向新地址相同路径的 `Link` 标头。新地址不会发送这两个标头。最后一次请求旧地址的 30 天后，控制面板中的通知会消失。

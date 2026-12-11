---
title: 其他应用与双重验证登录
description: 现在可以通过访问密钥、Claude 和 ChatGPT 以及 Webhook 访问您的 Empora 账户，每一项都只能访问您勾选的内容；登录时，账户也可以要求输入手机上的验证码。
slug: other-apps-and-two-factor-2026-11-21
authors:
  - name: The Empora team
    url: https://empora.aoneahsan.com
categories: [release]
date: 2026-11-21
---

您 Empora 账户的“设置”中新增了一个标签页：**其他应用**；**安全**中现在可以设置双重验证登录。

<!-- truncate -->

**其他应用**让您自己的脚本、助手或您自己的服务器可以使用您的许可证、网站激活记录、套餐和商店连接。每一项都只能获得您勾选的内容，而且只能来自您自己的账户。它们都无法接触您的顾客、订单或商品，这些都留在您的商店中。

- **访问密钥**：供您自己的脚本和电子表格调用 Empora API。
- **已连接的助手**：Claude、ChatGPT、Claude Code 和 Cursor。无论是哪个应用请求断开商店连接，都要先在 Empora 上得到您的同意。
- **Webhook**：当许可证、网站、套餐或连接发生变化时，向您的某个地址发送一条带签名的消息。

在**安全**中可以开启双重验证登录：通过 Google 之后，还需要输入手机上的验证码；另有十个恢复码，以防手机丢失。除非您开启，否则它保持关闭。

每个套餐都包含以上全部功能，Free 套餐也不例外，各套餐有不同的限制。详细说明见[面向开发者的 Empora](/developers)。

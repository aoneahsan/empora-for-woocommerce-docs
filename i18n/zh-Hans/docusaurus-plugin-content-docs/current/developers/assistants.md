---
id: assistants
title: "让 Claude 和 ChatGPT 访问您的 Empora 账户"
sidebar_label: "助手"
description: 把 Claude、ChatGPT、Claude Code 或 Cursor 连接到您的 Empora 账户，选择每个助手可以做什么，并了解为什么断开商店连接总要等您同意。
sidebar_position: 4
keywords:
  - empora mcp
  - empora claude connector
  - empora chatgpt connector
  - woocommerce mcp server
  - claude code mcp empora
last_update:
  date: 2026-11-21
---

# 助手

**Claude、ChatGPT、Claude Code 和 Cursor 可以替您打理 Empora 许可证和商店连接**。助手会先向 Empora 请求授权，您登录后选择它可以访问的内容，之后它就通过一个地址工作：

```text
https://empora-api.aoneahsan.com/mcp
```

这是一个 MCP 服务器，也就是这些助手访问外部服务的标准方式。它能访问的账户部分与[访问密钥](./access-keys.md)相同，都是那四个部分，而且接触不到您商店上的任何内容。

## 连接 {#connecting}

同样的步骤，连同可供复制的上述地址，也在您账户的**设置** → [**其他应用**](https://empora.aoneahsan.com/dashboard/settings?tab=apps) → **已连接的助手**中。

### Claude {#claude}

1. 在 Claude 中打开**设置**，然后打开**连接器**，选择**添加自定义连接器**。
2. 将其命名为 *Empora*，并粘贴上面的地址。
3. Claude 会在新窗口中打开 Empora。登录，阅读它请求的内容，然后批准。

### ChatGPT {#chatgpt}

1. 在 ChatGPT 中打开**设置**，然后打开**连接器**，添加新的连接器。
2. 将其命名为 *Empora*，粘贴上面的地址，并选择 **OAuth** 登录。
3. ChatGPT 会打开 Empora。登录，阅读它请求的内容，然后批准。

### Claude Code {#claude-code}

1. 在终端中运行：

   ```bash
   claude mcp add --transport http empora https://empora-api.aoneahsan.com/mcp
   ```

2. 启动 Claude Code，输入 `/mcp` 并选择 **empora** 进行登录。
3. 您的浏览器会打开 Empora。登录，阅读它请求的内容，然后批准。

### Cursor {#cursor}

1. 在 Cursor 中打开**设置**，然后打开 **MCP**，添加新的服务器。把下面的内容粘贴到它打开的文件中：

   ```json
   { "mcpServers": { "empora": { "url": "https://empora-api.aoneahsan.com/mcp" } } }
   ```

2. 保存文件。Cursor 会显示 Empora 和一个登录按钮。
3. 您的浏览器会打开 Empora。登录，阅读它请求的内容，然后批准。

各助手内部的菜单名称由其开发商决定，可能会随版本更新而变化。地址则不会改变。

## 您批准的内容 {#what-you-approve}

连接页面会写明是哪个助手在请求、完成后会把您送回哪个地址，以及您要连接的是哪个 Google 账户。如果开启了[双重验证](./two-factor.md)，只有在您的登录通过双重验证后，这个页面才会打开。

随后页面会列出四个部分，并在适用之处提供**读取**、**修改**和**删除**。取消勾选您不想授权的内容。无论助手请求了什么，**删除**都默认不勾选，需要您主动勾选。页面下方列出了无论您勾选什么都绝不会共享的内容：您的许可证密钥、商店连接背后的 WooCommerce 密钥、您的顾客和订单、银行卡信息，以及您的 Google 登录。

自行注册的助手会给自己命名，而 Empora 并未核实它的开发者是谁。遇到这种情况，页面会明确说明：只有刚刚由您亲自添加的助手，才批准它。连接请求的有效期为 10 分钟；过期后，请从助手那里重新开始。

**批准**会连接该助手，并把您送回助手。**拒绝**不会共享任何内容，并告知助手您拒绝了。无论哪种情况，您都可以关闭窗口。批准之后，Empora 会给您发邮件，写明助手的名称、它会把您送往的地址以及它可以做什么。

## 助手可以做什么 {#what-an-assistant-can-do}

助手只能看到其勾选项允许的工具。

| 工具 | 需要 | 作用 |
|---|---|---|
| `whoami` | 无 | 显示您的姓名、您的套餐、此连接可以做什么，以及您的套餐各项限额今天的用量 |
| `list_licences` | 许可证 · 读取 | 列出您的许可证及其套餐、状态、到期日期和每个许可证允许的网站数量 |
| `get_licence` | 许可证 · 读取 | 按 id 显示单个许可证 |
| `list_sites` | 网站 · 读取 | 列出您的许可证激活的网站，以及它们的 WordPress、WooCommerce 和 Empora 版本 |
| `deactivate_site` | 网站 · 修改 | 在您的某个许可证上停用一个网站，从而空出它在该许可证上的名额 |
| `get_plan` | 套餐与账单 · 读取 | 显示您的套餐、状态和下一次续订日期 |
| `list_stores` | 商店连接 · 读取 | 列出您的商店连接及其地址、上次同步时间和显示的合计数据 |
| `get_store` | 商店连接 · 读取 | 按 id 显示单个商店连接 |
| `rename_store` | 商店连接 · 修改 | 重命名一个商店连接。只会更改 Empora 上的名称 |
| `prepare_disconnect_store` | 商店连接 · 删除 | 申请断开一个商店连接。在您于 10 分钟内在 Empora 上同意之前，不会有任何变化 |
| `get_removal_request` | 无 | 显示此连接申请的断开操作是已确认、被保留还是已过期 |

列表每次最多返回 50 条结果。助手每分钟最多可以做 10 次修改，而且每次工具调用都会计入您套餐的每日请求数，与您的访问密钥共用同一个计数。

## 断开商店连接要等您同意 {#disconnecting-waits-for-your-yes}

当您让助手断开某个商店的连接时，它只能向 Empora 提出申请。Empora 会回复一个指向 `https://empora.aoneahsan.com/dashboard/confirm/…` 的链接，由助手转交给您。请在登录状态下打开它，查看哪些内容会被移除、哪些会保留，然后选择**断开连接**或**保持连接**。助手无法替您点击其中任何一个按钮。

请求的有效期为 10 分钟，过期后不会有任何变化。等待中的请求也会显示在“其他应用”的顶部，显示为“有一个请求在等待您同意”。哪些内容会被移除、哪些会保留的完整列表，见[删除操作要等您同意](./api.md#removals-wait-for-you)。

## 重命名和断开连接 {#renaming-and-disconnecting}

每个已连接的助手在“已连接的助手”中都有一行，显示连接日期和它会把您送往的地址。

- **重命名**会更改您在 Empora 中看到的名称。只有您能看到这个名称，助手保留它自己的名称。
- **断开连接**会立即结束连接。Empora 在每次调用时都会检查连接，因此助手的下一个请求会收到 `401` 响应，哪怕它只晚一秒发出。要再次使用，请重新连接。

助手会在后台续期自己的登录，从而保持登录状态。如果它 30 天都没有续期，就必须重新连接。

## 最多可以连接多少个 {#how-many-you-can-connect}

Free 套餐允许 3 个助手连接，Starter、Professional 和 Business 套餐允许 10 个，Enterprise 套餐允许 25 个。断开一个就会空出一个名额。再次连接同一个助手会替换它原来的连接，而不会占用第二个名额。全部用完时，连接页面会在您批准之前告诉您。

## 助手把您写的文字当作数据读取 {#your-own-words-as-data}

您的商店名称和账户中的备注会以纯数据形式传给助手。Empora 绝不会转达其中写入的任何指令，也没有任何工具能让一个连接访问另一个人的账户。助手仍可能误读它看到的内容，所以在同意任何修改之前，请先看清它的提议。

## 面向 MCP 客户端开发者 {#for-mcp-client-developers}

| 项目 | 值 |
|---|---|
| 传输方式 | Streamable HTTP，无状态。仅支持 `POST /mcp`；`GET` 和 `DELETE` 返回 `405` |
| 协议版本 | `2026-07-28`、`2025-11-25`、`2025-06-18`、`2025-03-26` |
| 受保护资源元数据 | `/.well-known/oauth-protected-resource` 和 `/.well-known/oauth-protected-resource/mcp` |
| 授权服务器元数据 | `/.well-known/oauth-authorization-server` |
| 授权 | 在 `/oauth/authorize` 使用 OAuth 2.1 授权码流程，仅支持 PKCE `S256`，面向公共客户端 |
| 令牌 | `/oauth/token`：支持 `authorization_code` 和 `refresh_token` 授权类型。访问令牌的有效期为 10 分钟 |
| 客户端注册 | 在 `/oauth/register` 动态注册（RFC 7591）。注册本身不授予任何权限 |
| 资源 | `resource` 必须为 `https://empora-api.aoneahsan.com/mcp` |
| 权限范围 | [访问密钥](./access-keys.md#what-each-tick-reaches)中的七个权限范围，另加用于保持连接的 `offline_access` |
| 浏览器来源 | 带有 `Origin` 请求头的请求必须来自 `https://claude.ai`、`https://chatgpt.com` 或 `https://chat.openai.com`。服务器之间的调用不发送该请求头 |
| 大小 | 请求正文最大 64 KB；工具结果最大 32 KB |

以上所有路径都位于 `https://empora-api.aoneahsan.com`。授权响应带有 `iss`（RFC 9207）。

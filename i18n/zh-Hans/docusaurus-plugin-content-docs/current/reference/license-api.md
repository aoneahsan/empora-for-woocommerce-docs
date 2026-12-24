---
id: license-api
title: "许可证 API：插件如何激活"
sidebar_label: "许可证 API"
description: "Empora 插件用来激活、检查和释放网站的许可证路由，密钥如何绑定到网站 URL，以及每种响应会解锁哪些模块。"
keywords:
  - empora license api
  - license activation endpoint
  - woocommerce license validation
sidebar_position: 4
---

# 许可证 API

**许可证 API** 是商店上的 Empora 插件与后端许可证服务器之间的接口约定。它规定许可证如何绑定到网站，以及该网站可以启用哪些高级模块。

插件会替您调用这些端点。本页记录这份约定，是为了保持透明，也供自行托管或进行审计的人参考。

基础 URL：`https://empora-api.aoneahsan.com/api`。这些面向插件的端点有速率限制，通过许可证密钥 + 网站 URL 识别（而不是用户令牌）。

## 端点 {#endpoints}

| 方法 | 路径 | 用途 |
|---|---|---|
| `POST` | `/v1/licenses/activate` | 把此许可证密钥绑定到此网站 URL。计入套餐的网站数量上限。返回套餐和权益列表。 |
| `POST` | `/v1/licenses/validate` | 重新检查许可证对此网站是否仍然有效，并刷新权益。按计划定期运行。 |
| `POST` | `/v1/licenses/deactivate` | 将此网站从许可证中释放，空出一个名额。 |

## 激活流程 {#activation-flow}

```mermaid
sequenceDiagram
  participant P as Empora 插件
  participant S as 许可证服务器
  P->>S: POST /v1/licenses/activate { key, siteUrl }
  S-->>P: { plan, maxSites, entitlements[] }
  Note over P: 保存权益并解锁高级模块
  loop 定期
    P->>S: POST /v1/licenses/validate { key, siteUrl }
    S-->>P: { valid, entitlements[] }
  end
  P->>S: POST /v1/licenses/deactivate { key, siteUrl }
  S-->>P: { released: true }
```

## 权益控制什么 {#what-entitlements-control}

响应中带有一份**权益列表**，即此许可证解锁的高级模块 ID 集合。插件用它来：

- 在**模块**网格中准确地显示并允许启用这些高级模块。
- 隐藏或禁用套餐不包含的模块。
- 在您升级或降级时保持最新（下一次 `validate` 会刷新列表）。

## 网站计数 {#site-counting}

激活会把许可证绑定到您的**网站 URL**。每个已激活的网站都计入套餐的 `maxSites`。要把许可证转移到新网站，请先停用一个旧网站（在插件的**套餐**界面或您账户的控制面板中），空出一个名额。

## 失败时的行为 {#failure-behaviour}

- 如果无法连接到服务器，插件会在一段宽限期内保留**最后一次已知的**权益，因此短暂的中断不会让您的高级功能在营业中途停用。
- 收到明确的 `invalid`/`deactivated` 响应后，高级模块会被关闭；免费核心版永远不受影响。

## 自行托管说明 {#self-hosting-note}

许可证服务器是 Empora 单体仓库中的 Laravel 后端。如果您自行托管它，请把插件的更新/许可证基础 URL 指向您的部署，并保持上面相同的端点约定。

## 相关页面 {#related}

- [激活许可证](/getting-started/activating-your-license)
- [REST API](/reference/rest-api)

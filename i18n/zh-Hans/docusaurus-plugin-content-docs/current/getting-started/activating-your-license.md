---
id: activating-your-license
title: 激活许可证
description: "在您的 WordPress 网站上输入并激活 Empora 许可证密钥，解锁套餐中的高级模块，之后再管理该密钥在哪些网站上处于激活状态。"
keywords:
  - empora license
  - activate woocommerce license
  - premium woocommerce modules
  - license key
sidebar_position: 3
---

import PlanTable from '@site/src/components/PlanTable';

# 激活许可证

**只有**启用高级模块时才需要许可证。免费核心版永远不需要。

## 许可证从哪里来 {#where-licenses-come-from}

在产品网站上购买套餐：[empora.aoneahsan.com/pricing](https://empora.aoneahsan.com/pricing)。价格页面列出了当前的套餐以及每个套餐包含的内容。购买之后，您的许可证密钥会显示在[您的账户](https://empora.aoneahsan.com/dashboard/license)中。

<PlanTable />

## 在 WordPress 中激活 {#activate-inside-wordpress}

1. 打开 **Empora → 套餐**。
2. 将您的许可证密钥粘贴到 **API 密钥**字段中。
3. 点击**激活许可证**。

插件会请求许可证服务器，为此网站激活该密钥。成功后，**套餐**界面上的**许可证**卡片会显示：

- 当前有效的**套餐名称**。
- 允许的**最大网站数**。
- 实时的**权益列表**：准确列出此许可证解锁了哪些高级模块。

激活后，就可以在 **Empora → 模块**中开启高级模块。

## 激活的工作原理（技术细节） {#how-activation-works-under-the-hood}

插件与后端的许可证 API 通信：

| 操作 | 端点（插件 → 服务器） |
|---|---|
| 为此网站激活 | `POST /api/v1/licenses/activate` |
| 定期重新验证 | `POST /api/v1/licenses/validate` |
| 释放此网站 | `POST /api/v1/licenses/deactivate` |

激活会把许可证绑定到您网站的 URL，并计入套餐的网站数量上限。验证按计划定期运行，因此您升级或降级之后，权益也会保持最新。

完整的接口约定见[许可证 API 参考](/reference/license-api)。

## 管理网站 {#managing-sites}

一个许可证可以连接多个网站，最多不超过套餐的上限。要空出一个名额：

- **在 WordPress 中**：在您要释放的网站上，点击 **Empora → 套餐 → 断开许可证**。
- **在您的账户中**：[empora.aoneahsan.com/dashboard/license](https://empora.aoneahsan.com/dashboard/license) → 在已连接网站列表中停用一个网站。

## 激活问题排查 {#troubleshooting-activation}

| 症状 | 可能的原因 | 解决方法 |
|---|---|---|
| “已达到许可证上限” | 所有网站名额都已占用 | 停用一个不再使用的网站，或升级套餐。 |
| “许可证密钥无效” | 输入有误，或密钥属于其他账户 | 从控制面板重新复制密钥。 |
| 高级模块仍然不显示 | 许可证已激活，但页面被缓存 | 重新加载 **Empora → 模块**；权益列表会在验证时刷新。 |
| 激活请求失败 | 网站无法连接到许可证服务器 | 确认您的服务器允许发出 HTTPS 请求。 |

更多内容见[问题排查](/troubleshooting)。

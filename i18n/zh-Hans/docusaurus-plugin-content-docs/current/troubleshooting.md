---
id: troubleshooting
title: "Empora for WooCommerce 问题排查"
sidebar_label: "问题排查"
description: "Empora 常见问题的解决办法：找不到 Empora 菜单、高级模块呈灰色、许可证无法激活、功能没有显示在店面上，以及缓存。"
keywords:
  - empora troubleshooting
  - woocommerce plugin not working
  - license not activating
sidebar_position: 90
---

import compatibility from '@site/src/data/compatibility.json';

# 问题排查

## 看不到 Empora 菜单 {#the-empora-menu-doesnt-appear}

- 确认 **WooCommerce 已安装并启用**。没有它，Empora 会保持休眠。
- 确认 PHP 为 **{compatibility.phpMinimum} 或更高版本**，WordPress 为 **{compatibility.wordpressMinimum} 或更高版本**（见[系统要求](/reference/requirements)）。
- 在服务器错误日志中检查是否有冲突插件引发的致命错误。

## 高级模块显示为灰色或不见了 {#a-premium-module-is-greyed-out--missing}

- 该模块不在您的套餐中。打开 **Empora → 套餐**查看权益列表：只有列出的模块才会解锁。
- 如果您刚刚升级，请等待下一次许可证验证，或重新加载 **Empora → 套餐**来刷新权益。

## 许可证无法激活 {#license-wont-activate}

| 消息 | 原因 | 解决方法 |
|---|---|---|
| 许可证密钥无效 | 输入有误或账户不对 | 从[您的控制面板](https://empora.aoneahsan.com/dashboard/license)重新复制。 |
| 已达到许可证上限 | 所有网站名额都已用完 | 停用一个不用的网站，或升级套餐。 |
| 请求失败/超时 | 服务器无法连接到许可证 API | 允许向 `empora-api.aoneahsan.com` 发出 HTTPS 请求。 |

另见[激活许可证](/getting-started/activating-your-license)。

## 仪表盘上一直显示 `todo` {#a-todo-keeps-showing-on-the-dashboard}

仪表盘的配置检查会标出必需的设置。打开被标出的项目，它会链接到完成该设置的页面（引导步骤、安全常量或集成密钥）。满足条件后，该项目会变为 `ok`。

## 店面功能没有显示 {#storefront-feature-doesnt-render}

- 确认模块已**启用**（“模块”网格）并已**配置**（“设置”标签页）。
- 您的主题可能覆盖了 WooCommerce 模板，请检查主题对 WooCommerce 模板的覆盖。
- **整页缓存**可能会输出过期的页面代码。请把 AJAX 端点（例如商品筛选请求）排除在缓存之外。

## 更改没有生效 {#changes-dont-take-effect}

- 更改设置后，清除所有对象缓存或页面缓存。
- 强制刷新管理后台（React 管理界面可能保留了缓存的视图），然后重新加载**设置**。

## 集成（Square、Klaviyo、SMS……）没有同步 {#integration-square-klaviyo-sms--not-syncing}

- 重新检查该模块“设置”标签页中的凭据。
- 确认服务器允许向该服务商的端点发出 HTTPS 请求（端点列表见[隐私与数据](/reference/privacy-and-data)）。
- 如果该模块有诊断或日志视图，请查看。

## 还是没解决？ {#still-stuck}

- 所有套餐（包括免费套餐）的支持：[支持与联系](/support)。
- 高级版支持与联系：[empora.aoneahsan.com/support](https://empora.aoneahsan.com/support)。

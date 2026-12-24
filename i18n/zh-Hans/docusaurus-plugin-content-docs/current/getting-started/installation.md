---
id: installation
title: "在 WordPress 上安装 Empora 插件"
sidebar_label: "安装"
description: 把插件 ZIP 上传到 WordPress，即可安装 Empora for WooCommerce。本页介绍系统要求、启用、插件会创建什么、更新和卸载。
keywords:
  - install empora
  - woocommerce plugin install
  - upload wordpress plugin zip
  - empora requirements
  - activate woocommerce plugin
sidebar_position: 1
---

import compatibility from '@site/src/data/compatibility.json';

# 安装

Empora 的安装方式和其他 WordPress 插件一样：上传 ZIP，启用它，管理后台就会出现新的 **Empora** 菜单。在已经运行 WooCommerce 的网站上，整个过程大约两分钟。

## 开始之前 {#before-you-start}

| 要求 | 最低版本 |
|---|---|
| WordPress | {compatibility.wordpressMinimum} 或更高版本 |
| WooCommerce | {compatibility.woocommerceMinimum} 或更高版本，已安装并启用 |
| PHP | {compatibility.phpMinimum} 或更高版本 |

启用 Empora **之前**，必须先安装并启用 WooCommerce。如果缺少 WooCommerce，Empora 不会启用自己的模块，而是保持休眠，并显示一条管理后台提示，因此缺少依赖时，您的商店也不会陷入半瘫痪状态。完整说明（包括 HPOS 和多站点的注意事项）见[系统要求与兼容性](/reference/requirements)。

:::info 尚未上架 WordPress.org
Empora 尚未在 WordPress.org 插件目录上架，所以在**插件 → 安装插件 → 搜索**中找不到它。请按下面的方法上传 ZIP 来安装。上架之后，本页会写明，[更新日志](/changelog)也会发布公告。
:::

## 安装插件 {#install-the-plugin}

1. 下载插件 ZIP。免费版可以从 [empora.aoneahsan.com](https://empora.aoneahsan.com) 获取；高级版是您开通套餐后收到的那个版本（见[套餐与价格](/pricing)）。
2. 在 WordPress 管理后台打开**插件 → 安装插件 → 上传插件**。
3. 选择 `empora-for-woocommerce-*.zip` 文件，然后点击**立即安装**。
4. 点击**启用**。
5. 在管理菜单中打开 **Empora**。免费核心版的模块可以立即使用。

如需开启高级模块，接下来请[激活许可证](/getting-started/activating-your-license)。

:::tip 免费版还是高级版
两个版本的安装方式完全相同，区别在于包含哪些模块。免费版包含八个免费核心模块。高级版另外包含高级模块和插件内置的更新程序，但其中哪些模块真正允许您启用，由您的许可证决定，而不是由 ZIP 决定。
:::

## 启用时会发生什么 {#what-activation-does}

Empora 启用时会：

- 注册顶级管理菜单 **Empora**，其中包含**首页**、**模块**、**设置**、**报表**和**套餐**。
- 向 WooCommerce 声明**兼容 HPOS**，因此在使用高性能订单存储的商店上也能安全运行。
- 创建已启用模块所需的数据库表，例如心愿单和商品比较的存储表。
- 让**所有高级模块保持关闭**。在您亲自开启某个模块之前，店面不会有任何变化。启用插件不等于开启某项功能，这是有意为之：运行什么由您决定。

## 如果出了问题 {#if-something-goes-wrong}

有两种失败情况值得提前了解：

- **插件无法启用**。几乎都是版本过低造成的：请对照上表检查 PHP 和 WordPress 的版本。WordPress 会拒绝启用，并说明原因。
- **Empora 已启用，但菜单中显示关于 WooCommerce 的提示**。说明 WooCommerce 未安装、未启用，或版本低于 8.0。安装或更新它之后，下次加载管理后台页面时，提示就会消失。

其他问题见[问题排查](/troubleshooting)。

## 更新 {#updating}

- **高级版**：内置的更新程序会检查许可证服务器，并就地提供更新，和其他插件的更新一样显示在**仪表盘 → 更新**中。需要有效的许可证才能看到这些更新。
- **免费版**：在 WordPress.org 上架之前，更新的方法是把较新的 ZIP 上传覆盖已安装的副本。您的设置和数据都会保留，WordPress 只替换插件文件。

新版本会在[更新日志](/changelog)中公布，更新日志也提供 [RSS 订阅源](https://empora-docs.aoneahsan.com/changelog/rss.xml)。

## 卸载 {#uninstalling}

停用插件会关闭它的模块，但不会动您的数据，所以为排查冲突而停用插件是安全的，也可以随时恢复。

默认情况下，**删除**插件会保留它的设置和模块数据。如果您在删除之前，在 **Empora → 仪表盘卡片**中开启了**卸载时删除所有 Empora 数据**，卸载程序就会删除这些数据。使用这个开关之前，请先导出您想保留的内容。

## 下一步 {#next}

- [快速入门](/getting-started/quick-start)：五分钟内配置好您的第一个模块。
- [激活许可证](/getting-started/activating-your-license)：解锁高级模块。
- [模块参考](/modules/reference)：全部 82 个模块，以及每个模块所需的套餐。

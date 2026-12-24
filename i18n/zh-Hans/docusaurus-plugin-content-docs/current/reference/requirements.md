---
id: requirements
title: 系统要求与兼容性
description: "Empora 需要的版本：WordPress 6.6、WooCommerce 8.0 和 PHP 8.1 或更高版本，以及对 HPOS、多站点、浏览器的支持和主机说明。"
keywords:
  - empora requirements
  - woocommerce hpos compatible
  - php 8.1 woocommerce
sidebar_position: 1
---

import compatibility from '@site/src/data/compatibility.json';

# 系统要求与兼容性

## 最低版本 {#minimum-versions}

| 组件 | 最低版本 | 说明 |
|---|---|---|
| WordPress | {compatibility.wordpressMinimum} | 最低版本请查看插件头信息。 |
| WooCommerce | {compatibility.woocommerceMinimum} | 必须已安装并启用。已测试的最高版本为 {compatibility.woocommerceTestedUpTo}。 |
| PHP | {compatibility.phpMinimum} | 推荐使用 8.2 或 8.3。 |

低于其中任何一项最低版本，插件都不会启用它的模块。WordPress 会先自行检查 WordPress 和 PHP 的要求，满足后才允许启用插件；WooCommerce 则由 Empora 在加载时检查，如果缺少 WooCommerce 或版本过低，Empora 会保持休眠并显示一条管理后台提示，而不会让网站出错。

## HPOS（高性能订单存储） {#hpos-high-performance-order-storage}

Empora 声明**完全兼容 HPOS**。您可以同时运行 WooCommerce 的高性能订单存储和 Empora；涉及订单数据时，插件使用 WooCommerce 的 CRUD/数据 API，而不是直接访问 post meta。您可以在 **WooCommerce → 状态**中确认：Empora 会把自己列为兼容 HPOS。

## 主机环境说明 {#hosting-notes}

- 必须允许**发出 HTTPS 请求**，插件才能连接许可证/更新服务器，完成激活和验证。
- 标准的 WooCommerce 主机环境（PHP {compatibility.phpMinimum} 或更高版本，MySQL 或 MariaDB）就足够了。核心不需要特殊的 PHP 扩展；部分生成图片或条形码的模块，在装有常用图像扩展的环境中效果更好。
- 如果商品目录很大，请给 PHP 分配足够的内存来执行批量操作（批量编辑、导入/导出）。

## 多站点 {#multisite}

Empora 可在标准的单站点上运行。在 WordPress 多站点网络中，请像对待任何 WooCommerce 插件一样按站点启用；许可证的网站计数以网站 URL 为准。

## 浏览器支持（管理后台） {#browser-support-admin}

管理面板是一个现代的 React 应用，面向当前自动更新的主流浏览器（最新版 Chrome、Firefox、Safari、Edge）。

## 相关页面 {#related}

- [安装](/getting-started/installation)
- [架构](/reference/architecture)

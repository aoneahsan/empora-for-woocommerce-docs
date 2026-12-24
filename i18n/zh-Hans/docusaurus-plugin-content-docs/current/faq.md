---
id: faq
title: "Empora for WooCommerce：常见问题"
sidebar_label: "常见问题"
description: 关于 Empora for WooCommerce 的常见问题：许可证、WooCommerce/HPOS 兼容性、免费版与高级版、数据处理以及支持。
keywords:
  - empora faq
  - woocommerce plugin faq
  - do i need a license
sidebar_position: 91
faq: true
last_update:
  date: 2026-12-12
---

import PlanTable from '@site/src/components/PlanTable';

# 常见问题

## 这个插件需要 WooCommerce 吗？ {#does-this-plugin-require-woocommerce}

需要。必须安装并启用 WooCommerce 8.0 或更高版本。

## 使用这个插件需要付费许可证吗？ {#do-i-need-a-paid-license-to-use-the-plugin}

不需要。八个核心模块免费，没有许可证也能一直使用。只有启用高级模块时才需要付费许可证。

## 有哪些许可证套餐？ {#what-license-plans-are-available}

[价格页面](https://empora.aoneahsan.com/pricing)列出了当前的套餐、价格、模块和网站数量上限。

<PlanTable />

## 它兼容 HPOS（高性能订单存储）吗？ {#is-it-compatible-with-hpos-high-performance-order-storage}

兼容。Empora 声明完全兼容 WooCommerce HPOS。您可以在 **WooCommerce → 状态**中确认。

## 哪些数据会发送到外部服务？ {#what-data-is-sent-to-external-services}

默认情况下几乎没有。免费核心版不会发起任何外部请求。高级版的许可证功能只在管理员于 **Empora → 套餐**中激活许可证时，以及按计划重新验证时，才会联系许可证服务器。各模块的集成（Square、Klaviyo、SMS 等）在您启用之前都处于关闭状态。您的顾客和订单数据会留在您的网站上，除非您主动启用了会发送这些数据的集成。完整说明见[隐私与数据](/reference/privacy-and-data)。

## 一个许可证可以用在多个网站上吗？ {#can-i-use-one-license-on-multiple-sites}

可以，最多不超过您套餐的网站数量上限。激活会把许可证绑定到网站 URL；停用一个网站，就能为另一个网站空出名额。

## 启用很多模块会拖慢商店吗？ {#will-enabling-lots-of-modules-slow-my-store-down}

只有已启用的模块才会注册它们的钩子和前台功能，未启用的模块不会增加任何运行开销。启用您需要的模块，其余的保持关闭即可。

## 停用模块或插件后，我的数据会怎样？ {#what-happens-to-my-data-if-i-disable-a-module-or-the-plugin}

停用模块会保留它的数据，方便您以后重新启用。删除插件同样会保留您的商店数据，除非您在 **Empora → 仪表盘卡片**中开启了**卸载时删除所有 Empora 数据**。使用这个开关之前，请先导出您想保留的内容。

## 更新是怎样进行的？ {#how-do-updates-work}

免费版在 WordPress.org 上架后，将通过那里更新；目前尚未上架。高级版使用内置的更新程序，在您的许可证生效后，它会检查许可证/更新服务器并就地更新。

## 在哪里获取支持？ {#where-do-i-get-support}

所有套餐，包括免费套餐，都使用同一个支持渠道。请参阅[支持与联系](/support)，了解报告中应附上哪些信息，以便我们一次回复就能解决。

## 免费核心版真的永远免费吗？ {#is-the-free-core-really-free-forever}

是的。没有许可证，免费核心版也能一直完整使用。许可证只用来解锁高级模块。

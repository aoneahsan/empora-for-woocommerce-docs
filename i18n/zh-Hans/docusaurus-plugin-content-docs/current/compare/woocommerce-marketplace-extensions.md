---
id: woocommerce-marketplace-extensions
title: "从 WooCommerce.com 扩展迁移"
sidebar_label: "从 WooCommerce.com 扩展（逐个购买）迁移到 Empora"
description: "WooCommerce.com 扩展（逐个购买）与 Empora 的区别、2026-12-22 从其页面读取的价格，以及把 WooCommerce 商店迁移过来的步骤。"
sidebar_position: 3
keywords:
  - woocommerce.com extensions alternative
  - move from woocommerce.com extensions
---

官方途径，每项功能都是 WooCommerce 市场中一个单独付费的扩展，各有年度许可证。

**最后核对：2026-12-22**。<a href="https://woocommerce.com/products/" rel="noopener noreferrer nofollow" target="_blank">亲自查看他们的网站</a>。并排对比表见 [Empora 网站](https://empora.aoneahsan.com/compare/woocommerce-marketplace-extensions)。

## WooCommerce.com 扩展（逐个购买）的价格 {#what-it-costs-there}

- **WooCommerce Subscriptions, 1-year plan：每年 $279**。2 年期套餐：$446.40。<a href="https://woocommerce.com/products/woocommerce-subscriptions/" rel="noopener noreferrer nofollow" target="_blank">信息来源</a>。
- **WooCommerce Bookings, 1-year plan：每年 $249**。2 年期套餐：$398.40。<a href="https://woocommerce.com/products/woocommerce-bookings/" rel="noopener noreferrer nofollow" target="_blank">信息来源</a>。
- **Dynamic Pricing, 1-year plan：每年 $129**。2 年期套餐：$206.40。<a href="https://woocommerce.com/products/dynamic-pricing/" rel="noopener noreferrer nofollow" target="_blank">信息来源</a>。
- **Gift Cards, 1-year plan：每年 $79**。2 年期套餐：$126.40。<a href="https://woocommerce.com/products/gift-cards/" rel="noopener noreferrer nofollow" target="_blank">信息来源</a>。
- **Points and Rewards, 1-year plan：每年 $179**。2 年期套餐：$286.40。<a href="https://woocommerce.com/products/woocommerce-points-and-rewards/" rel="noopener noreferrer nofollow" target="_blank">信息来源</a>。

Empora 自己的套餐见[价格页面](/pricing)。

## 各项功能对应的 Empora 模块 {#where-each-job-goes-in-empora}

| 他们的页面写明的功能 | Empora 模块 |
|---|---|
| 动态定价与批量折扣 | [动态定价与批量折扣](/modules/reference/dynamic-pricing) |
| 礼品卡 | [礼品卡](/modules/reference/gift-cards) |
| 订阅 | [订阅](/modules/reference/subscriptions) |
| 预订 | [预订](/modules/reference/bookings) |
| 奖励积分 | [奖励积分](/modules/reference/rewards-points) |

## 如何迁移 {#moving-across}

Empora 无法导入 WooCommerce.com 扩展（逐个购买）的设置。您需要逐个模块重新输入，因此最稳妥的做法是先在商店的测试副本上迁移。

1. 列出您在 WooCommerce.com 扩展（逐个购买）中用到的功能：上面的表格可以作为起点，您自己的设置页面才是完整清单。
2. 在测试副本上[安装 Empora](/getting-started/installation)。
3. 如果某项功能需要付费模块，请[激活许可证](/getting-started/activating-your-license)。
4. 为这些功能[启用并配置](/modules/configuring-modules)对应的模块，边配置边填入您的设置。
5. 下一笔测试订单，核对合计金额、邮件和订单记录。
6. 在测试副本上停用 WooCommerce.com 扩展（逐个购买），再下一笔测试订单。确认无误后，在正式商店上重复同样的步骤。

## 哪些商店更适合 WooCommerce.com 扩展（逐个购买） {#when-woocommercecom-extensions-bought-one-by-one-is-the-better-choice}

- 想要 WooCommerce 官方维护的扩展、并享有其专属支持渠道的商店。
- 只需要其中一两项功能的商店：单个扩展比任何包含它的 Empora 付费套餐都便宜。

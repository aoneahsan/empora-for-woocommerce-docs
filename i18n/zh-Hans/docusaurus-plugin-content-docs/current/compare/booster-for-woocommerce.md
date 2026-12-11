---
id: booster-for-woocommerce
title: "从 Booster for WooCommerce 迁移到 Empora"
description: "Booster for WooCommerce 与 Empora 的区别、2026-12-08 从其页面读取的价格，以及把 WooCommerce 商店迁移过来的步骤。"
sidebar_position: 2
keywords:
  - booster for woocommerce alternative
  - move from booster for woocommerce
---

一款历史悠久的一体化插件，在 WordPress.org 上有免费核心版，另有 Elite 版，开发商称其包含 140 个以上的模块。

**最后核对：2026-12-08**。<a href="https://booster.io/" rel="noopener noreferrer nofollow" target="_blank">亲自查看他们的网站</a>。并排对比表见 [Empora 网站](https://empora.aoneahsan.com/compare/booster-for-woocommerce)。

## Booster for WooCommerce 的价格 {#what-it-costs-there}

- **Personal (1 site)：每年 $149**。1 个网站，按年付费。<a href="https://booster.io/buy-booster/" rel="noopener noreferrer nofollow" target="_blank">信息来源</a>。
- **Developer (5 sites)：每年 $249**。5 个网站，按年付费。<a href="https://booster.io/buy-booster/" rel="noopener noreferrer nofollow" target="_blank">信息来源</a>。
- **Agency (50 sites)：每年 $499**。50 个网站，按年付费。<a href="https://booster.io/buy-booster/" rel="noopener noreferrer nofollow" target="_blank">信息来源</a>。
- **Free：免费**。核心插件。<a href="https://booster.io/free-vs-elite/" rel="noopener noreferrer nofollow" target="_blank">信息来源</a>。

Empora 自己的套餐见[价格页面](/pricing)。

## 各项功能对应的 Empora 模块 {#where-each-job-goes-in-empora}

| 他们的页面写明的功能 | Empora 模块 |
|---|---|
| 心愿单 | [心愿单](/modules/reference/wishlist) |
| 弃购提醒邮件 | [弃购提醒邮件](/modules/reference/abandoned-cart) |
| 订阅 | [订阅](/modules/reference/subscriptions) |
| 结账加购与追加销售 | [结账加购与追加销售](/modules/reference/upsells) |
| 多币种 | [多币种](/modules/reference/multi-currency) |
| PDF 发票 | [PDF 发票](/modules/reference/invoicing) |
| 结账区块中的自定义字段 | [结账区块中的自定义字段](/modules/reference/checkout) |

## 如何迁移 {#moving-across}

Empora 无法导入 Booster for WooCommerce 的设置。您需要逐个模块重新输入，因此最稳妥的做法是先在商店的测试副本上迁移。

1. 列出您在 Booster for WooCommerce 中用到的功能：上面的表格可以作为起点，您自己的设置页面才是完整清单。
2. 在测试副本上[安装 Empora](/getting-started/installation)。
3. 如果某项功能需要付费模块，请[激活许可证](/getting-started/activating-your-license)。
4. 为这些功能[启用并配置](/modules/configuring-modules)对应的模块，边配置边填入您的设置。
5. 下一笔测试订单，核对合计金额、邮件和订单记录。
6. 在测试副本上停用 Booster for WooCommerce，再下一笔测试订单。确认无误后，在正式商店上重复同样的步骤。

## 哪些商店更适合 Booster for WooCommerce {#when-booster-for-woocommerce-is-the-better-choice}

- 想现在就从 WordPress.org 获得免费一体化工具包的商店：Booster 的免费核心版已在那里上架，而 Empora 的免费核心版尚未上架 WordPress.org。
- 按模块数量比较的商店：开发商称 Elite 版有 140 个以上，而 Empora 为 82 个。

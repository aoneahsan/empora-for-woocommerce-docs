---
id: webtoffee-bundles
title: "从 WebToffee 套装迁移到 Empora"
description: "WebToffee 套装与 Empora 的区别、2026-12-08 从其页面读取的价格，以及把 WooCommerce 商店迁移过来的步骤。"
sidebar_position: 9
keywords:
  - webtoffee bundles alternative
  - move from webtoffee bundles
---

一家插件开发商，其优惠套装把发票、优惠券、礼品卡和导入导出插件打包销售；每款插件仍是单网站许可证。

**最后核对：2026-12-08**。<a href="https://www.webtoffee.com/" rel="noopener noreferrer nofollow" target="_blank">亲自查看他们的网站</a>。并排对比表见 [Empora 网站](https://empora.aoneahsan.com/compare/webtoffee-bundles)。

## WebToffee 套装的价格 {#what-it-costs-there}

- **WooCommerce Starter Bundle：每年 $200**。4 款插件，标价 $286。每款插件为单网站许可证，按原价续订。<a href="https://www.webtoffee.com/bundle-packs/" rel="noopener noreferrer nofollow" target="_blank">信息来源</a>。
- **WooCommerce Coupons & Gift Cards Bundle：每年 $113**。2 款插件，标价 $188。<a href="https://www.webtoffee.com/bundle-packs/" rel="noopener noreferrer nofollow" target="_blank">信息来源</a>。
- **WooCommerce Promotion Bundle：每年 $194**。3 款插件，标价 $277。<a href="https://www.webtoffee.com/bundle-packs/" rel="noopener noreferrer nofollow" target="_blank">信息来源</a>。

Empora 自己的套餐见[价格页面](/pricing)。

## 各项功能对应的 Empora 模块 {#where-each-job-goes-in-empora}

| 他们的页面写明的功能 | Empora 模块 |
|---|---|
| 礼品卡 | [礼品卡](/modules/reference/gift-cards) |
| PDF 发票 | [PDF 发票](/modules/reference/invoicing) |

## 如何迁移 {#moving-across}

Empora 无法导入 WebToffee 套装的设置。您需要逐个模块重新输入，因此最稳妥的做法是先在商店的测试副本上迁移。

1. 列出您在 WebToffee 套装中用到的功能：上面的表格可以作为起点，您自己的设置页面才是完整清单。
2. 在测试副本上[安装 Empora](/getting-started/installation)。
3. 如果某项功能需要付费模块，请[激活许可证](/getting-started/activating-your-license)。
4. 为这些功能[启用并配置](/modules/configuring-modules)对应的模块，边配置边填入您的设置。
5. 下一笔测试订单，核对合计金额、邮件和订单记录。
6. 在测试副本上停用 WebToffee 套装，再下一笔测试订单。确认无误后，在正式商店上重复同样的步骤。

## 哪些商店更适合 WebToffee 套装 {#when-webtoffee-bundles-is-the-better-choice}

- 主要工作是处理单据的商店：发票、装箱单、退款凭证、物流标签、拣货单和连续订单编号在那里各有专门的插件。
- 只需要优惠券和礼品卡插件、不需要 Empora 更广泛模块集的商店。

---
id: cartflows
title: "从 CartFlows 迁移到 Empora"
description: "CartFlows 与 Empora 的区别、2026-12-08 从其页面读取的价格，以及把 WooCommerce 商店迁移过来的步骤。"
sidebar_position: 5
keywords:
  - cartflows alternative
  - move from cartflows
---

面向 WooCommerce 的销售漏斗构建器，其最高套餐还捆绑了一款弃购、购物车和优惠券插件。

**最后核对：2026-12-08**。<a href="https://cartflows.com/" rel="noopener noreferrer nofollow" target="_blank">亲自查看他们的网站</a>。并排对比表见 [Empora 网站](https://empora.aoneahsan.com/compare/cartflows)。

## CartFlows 的价格 {#what-it-costs-there}

- **CartFlows Starter：每年 $99**。1 个网站。续订价每年 $149。<a href="https://cartflows.com/pricing/" rel="noopener noreferrer nofollow" target="_blank">信息来源</a>。
- **CartFlows Pro：每年 $199**。3 个网站。续订价每年 $299；另有一次性价格 $699。<a href="https://cartflows.com/pricing/" rel="noopener noreferrer nofollow" target="_blank">信息来源</a>。
- **CartFlows Suite：每年 $299**。30 个网站，6 款插件。续订价每年 $449；另有一次性价格 $999。<a href="https://cartflows.com/pricing/" rel="noopener noreferrer nofollow" target="_blank">信息来源</a>。

Empora 自己的套餐见[价格页面](/pricing)。

## 各项功能对应的 Empora 模块 {#where-each-job-goes-in-empora}

| 他们的页面写明的功能 | Empora 模块 |
|---|---|
| 动态定价与批量折扣 | [动态定价与批量折扣](/modules/reference/dynamic-pricing) |
| 弃购提醒邮件 | [弃购提醒邮件](/modules/reference/abandoned-cart) |
| 礼品卡 | [礼品卡](/modules/reference/gift-cards) |
| 结账加购与追加销售 | [结账加购与追加销售](/modules/reference/upsells) |
| 奖励积分 | [奖励积分](/modules/reference/rewards-points) |
| 分步结账（经典结账） | [分步结账（经典结账）](/modules/reference/multi-step-checkout) |

## 如何迁移 {#moving-across}

Empora 无法导入 CartFlows 的设置。您需要逐个模块重新输入，因此最稳妥的做法是先在商店的测试副本上迁移。

1. 列出您在 CartFlows 中用到的功能：上面的表格可以作为起点，您自己的设置页面才是完整清单。
2. 在测试副本上[安装 Empora](/getting-started/installation)。
3. 如果某项功能需要付费模块，请[激活许可证](/getting-started/activating-your-license)。
4. 为这些功能[启用并配置](/modules/configuring-modules)对应的模块，边配置边填入您的设置。
5. 下一笔测试订单，核对合计金额、邮件和订单记录。
6. 在测试副本上停用 CartFlows，再下一笔测试订单。确认无误后，在正式商店上重复同样的步骤。

## 哪些商店更适合 CartFlows {#when-cartflows-is-the-better-choice}

- 以落地页和销售漏斗为主的商店：价格页面上的每个 CartFlows 套餐都包含结账布局、结账加购、一键追加销售和 A/B 拆分测试。
- 偏好一次性付款的商店：Pro 和 Suite 在年度价格旁边都标有一次性价格。

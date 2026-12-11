---
id: funnelkit
title: "从 FunnelKit 迁移到 Empora"
description: "FunnelKit 与 Empora 的区别、2026-12-08 从其页面读取的价格，以及把 WooCommerce 商店迁移过来的步骤。"
sidebar_position: 4
keywords:
  - funnelkit alternative
  - move from funnelkit
---

面向 WooCommerce 的结账、销售漏斗和营销自动化套件，按网站数量以年度套餐销售。

**最后核对：2026-12-08**。<a href="https://funnelkit.com/" rel="noopener noreferrer nofollow" target="_blank">亲自查看他们的网站</a>。并排对比表见 [Empora 网站](https://empora.aoneahsan.com/compare/funnelkit)。

## FunnelKit 的价格 {#what-it-costs-there}

- **Basic：每年 $99.50**。1 个网站。优惠价，原价 $129；按原价续订。<a href="https://funnelkit.com/pricing/" rel="noopener noreferrer nofollow" target="_blank">信息来源</a>。
- **Plus：每年 $149.50**。2 个网站。优惠价，原价 $299；按原价续订。<a href="https://funnelkit.com/pricing/" rel="noopener noreferrer nofollow" target="_blank">信息来源</a>。
- **Professional：每年 $199.50**。3 个网站。优惠价，原价 $399；按原价续订。<a href="https://funnelkit.com/pricing/" rel="noopener noreferrer nofollow" target="_blank">信息来源</a>。
- **Elite：每年 $299.50**。30 个网站。优惠价，原价 $599；按原价续订。<a href="https://funnelkit.com/pricing/" rel="noopener noreferrer nofollow" target="_blank">信息来源</a>。

Empora 自己的套餐见[价格页面](/pricing)。

## 各项功能对应的 Empora 模块 {#where-each-job-goes-in-empora}

| 他们的页面写明的功能 | Empora 模块 |
|---|---|
| 动态定价与批量折扣 | [动态定价与批量折扣](/modules/reference/dynamic-pricing) |
| 弃购提醒邮件 | [弃购提醒邮件](/modules/reference/abandoned-cart) |
| 结账加购与追加销售 | [结账加购与追加销售](/modules/reference/upsells) |
| 分步结账（经典结账） | [分步结账（经典结账）](/modules/reference/multi-step-checkout) |

## 如何迁移 {#moving-across}

Empora 无法导入 FunnelKit 的设置。您需要逐个模块重新输入，因此最稳妥的做法是先在商店的测试副本上迁移。

1. 列出您在 FunnelKit 中用到的功能：上面的表格可以作为起点，您自己的设置页面才是完整清单。
2. 在测试副本上[安装 Empora](/getting-started/installation)。
3. 如果某项功能需要付费模块，请[激活许可证](/getting-started/activating-your-license)。
4. 为这些功能[启用并配置](/modules/configuring-modules)对应的模块，边配置边填入您的设置。
5. 下一笔测试订单，核对合计金额、邮件和订单记录。
6. 在测试副本上停用 FunnelKit，再下一笔测试订单。确认无误后，在正式商店上重复同样的步骤。

## 哪些商店更适合 FunnelKit {#when-funnelkit-is-the-better-choice}

- 以销售漏斗为主要任务的商店：价格页面列出了带规则引擎的一键追加销售、A/B 测试和可视化自动化构建器，比 Empora 的追加销售模块更深入。
- 希望在同一产品中获得邮件和短信群发以及 60 个以上应用集成的商店（Professional 及以上）。

---
id: shopengine
title: "从 ShopEngine (Wpmet) 迁移到 Empora"
description: "ShopEngine (Wpmet) 与 Empora 的区别、2026-12-08 从其页面读取的价格，以及把 WooCommerce 商店迁移过来的步骤。"
sidebar_position: 7
keywords:
  - shopengine alternative
  - move from shopengine
---

Wpmet 出品、面向 Elementor 的 WooCommerce 构建器和模块化插件，提供免费版以及年度或终身许可证。

**最后核对：2026-12-08**。<a href="https://wpmet.com/plugin/shopengine/" rel="noopener noreferrer nofollow" target="_blank">亲自查看他们的网站</a>。并排对比表见 [Empora 网站](https://empora.aoneahsan.com/compare/shopengine)。

## ShopEngine (Wpmet) 的价格 {#what-it-costs-there}

- **Single (1 site)：每年 $50**。1 个网站，1 年更新。页面上还标有 $59。<a href="https://wpmet.com/plugin/shopengine/pricing/" rel="noopener noreferrer nofollow" target="_blank">信息来源</a>。
- **5 Sites：每年 $111**。5 个网站，1 年更新。页面上还标有 $149。<a href="https://wpmet.com/plugin/shopengine/pricing/" rel="noopener noreferrer nofollow" target="_blank">信息来源</a>。
- **Unlimited：每年 $194**。网站数量不限，1 年更新。页面上还标有 $299。<a href="https://wpmet.com/plugin/shopengine/pricing/" rel="noopener noreferrer nofollow" target="_blank">信息来源</a>。
- **Single - Lifetime：一次性 $127**。1 个网站，一次买断。页面上还标有 $149。<a href="https://wpmet.com/plugin/shopengine/pricing/" rel="noopener noreferrer nofollow" target="_blank">信息来源</a>。

Empora 自己的套餐见[价格页面](/pricing)。

## 各项功能对应的 Empora 模块 {#where-each-job-goes-in-empora}

| 他们的页面写明的功能 | Empora 模块 |
|---|---|
| 心愿单 | [心愿单](/modules/reference/wishlist) |
| 商品筛选 | [商品筛选](/modules/reference/product-filters) |
| 多币种 | [多币种](/modules/reference/multi-currency) |
| 分步结账（经典结账） | [分步结账（经典结账）](/modules/reference/multi-step-checkout) |

## 如何迁移 {#moving-across}

Empora 无法导入 ShopEngine (Wpmet) 的设置。您需要逐个模块重新输入，因此最稳妥的做法是先在商店的测试副本上迁移。

1. 列出您在 ShopEngine (Wpmet) 中用到的功能：上面的表格可以作为起点，您自己的设置页面才是完整清单。
2. 在测试副本上[安装 Empora](/getting-started/installation)。
3. 如果某项功能需要付费模块，请[激活许可证](/getting-started/activating-your-license)。
4. 为这些功能[启用并配置](/modules/configuring-modules)对应的模块，边配置边填入您的设置。
5. 下一笔测试订单，核对合计金额、邮件和订单记录。
6. 在测试副本上停用 ShopEngine (Wpmet)，再下一笔测试订单。确认无误后，在正式商店上重复同样的步骤。

## 哪些商店更适合 ShopEngine (Wpmet) {#when-shopengine-wpmet-is-the-better-choice}

- 用 Elementor 搭建、希望在提供模块的同一个工具中设计商店页、购物车和结账模板的商店。
- 想要终身许可证的商店：页面上每个级别都有一次买断价。

---
title: 文档更正：全部 78 个模块，以及新的套餐限制
description: 有三个模块在已经可以启用之后，文档仍写着它们在 1.0 中不可用。全站已更正这一点，同时更正了 Free、Starter 和 Professional 套餐的记录数量限制。
slug: documentation-corrections-2026-09-12
authors:
  - name: The Empora team
    url: https://empora.aoneahsan.com
categories: [documentation]
date: 2026-09-12
---

本站曾说有三个模块在 1.0 版中无法启用。这些模块注册之后，这个说法就不再成立了，但页面没有随之更新。今天已经更正，套餐限制也一并更正。

<!-- truncate -->

## 全部 78 个模块都会注册 {#all-78-modules-register}

`inventory`（高级库存管理）、`livechat`（在线客服与顾客支持）和 `store_credit`（抵用金与钱包）在本站各处都被描述为虽在目录中、却无法开启。它们在 9月2日就已注册，文档却一直说相反的话。

插件清单中的 78 个模块每一个都会注册，并且都可以启用。决定您能否开启某个模块的唯一因素，是您的套餐是否包含它。

这三个模块的参考页面已根据它们实际运行的代码重写，不再被描述为尚未发布的工作：

- [高级库存管理](/modules/reference/inventory)：按地点管理库存、有独立生命周期的调拨、审计日志，以及每日低库存提醒。
- [在线客服与顾客支持](/modules/reference/livechat)：店面聊天组件、客服人员名单、会话分配与转接，以及消息轮询。
- [抵用金与钱包](/modules/reference/store-credit)：商店发放的抵用金账本，以及它与钱包如何并存。

## 钱包和抵用金是两本账，而不是同一功能的两个版本 {#wallet-and-store-credit-are-two-ledgers-not-two-versions-of-one-feature}

有文档把抵用金当作钱包的一个已被弃用的重复模块，这弄错了两个模块的用途。**钱包**存放顾客自己付进来的钱；**抵用金**存放商店发放的价值，例如善意补偿、赔偿或退货的价值。它们各自记账，因为这不是同一种钱。结账时，顾客看到的是一个合并的余额，并且先使用商店发放的抵用金，因为这是商店自己的负债，而且可能会过期。

## Free、Starter 和 Professional 不再限制记录数量 {#free-starter-and-professional-no-longer-cap-records}

Free、Starter 和 Professional 套餐中，Empora 的模块可处理的商品、订单和顾客数量限制已经取消。现在五个层级在这三项上都不设上限。

价格、网站数量和模块数量都没有变化：Free $0（1 个网站，7 个模块）、Starter $19（27 个模块）、Professional $49（48 个模块）、Business $99（3 个网站，68 个模块）、Enterprise $299（网站数量不限，全部 78 个模块）。导入和导出的额度也没有变化，它们仍是各层级之间的实际区别。见[套餐与价格](/pricing)。

## 其他更正 {#also-corrected}

- [模块概览](/modules/overview)曾把已不存在的模块名称和取代它们的模块并列，还声称插件包含“90+ 个模块目录”。现在它按领域列出 78 个真实存在的模块，并注明每个模块使用的键名。
- [推荐计划](/modules/reference/referral-program)页面曾说两种奖励类型都没有监听程序，因此从未发放过任何奖励。现在两种类型都有了监听程序，并且只有在确认送达之后，推荐才会被标记为已支付。抵用金类型的奖励会存入顾客的钱包，因此需要启用钱包模块。
- AI 助手读取的 `llms.txt` 也有同样错误的模块说法和旧的套餐限制。

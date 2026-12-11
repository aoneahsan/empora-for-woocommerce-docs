---
title: 商品组合的内容、在结账区块中用余额付款，以及多付款的订单
description: 商品组合编辑器现在可以构建组合的内容，并设置在哪里展示；顾客可以在结账区块中用抵用金和钱包付款；订单被修改为少收费后，可以退还差额。
slug: bundle-contents-and-checkout-balance-2026-10-26
authors:
  - name: The Empora team
    url: https://empora.aoneahsan.com
categories: [modules, release]
date: 2026-10-26
---

自上次在这里更新以来，插件有三处变化，参考页面现在已经写明。

<!-- truncate -->

## 商品组合编辑器中的组合内容 {#bundle-contents-in-the-bundles-editor}

组合对话框可以构建整个组合：最多 50 个项目，每个项目都可以设置商品（可变商品还要选择变体）、默认数量、最小数量和最大数量、可选的单项折扣，以及一个**可选**开关。您还可以选择在哪些商品页面上展示这个优惠。保存时会一次性检查所有内容，并逐一指出每个问题。见[商品组合](/modules/reference/bundles#bundle-contents)。

## 在结账区块中用余额付款 {#paying-from-a-balance-on-the-checkout-block}

现在，抵用金和钱包里的钱除了可以在经典结账页面使用，也可以在结账区块中支付订单的部分或全部金额。先使用抵用金，再使用钱包；如果余额足以支付整个订单，就不需要选择付款方式。见[钱包 → 在结账时使用](/modules/reference/wallet#spending-at-checkout)。

## 多付款的订单 {#overpaid-orders}

如果一个部分用余额支付的订单被修改为少收费，订单页面会显示多付的金额，并可以一步把它退回到顾客的余额中。见[钱包 → 多付款的订单](/modules/reference/wallet#overpaid-orders)。

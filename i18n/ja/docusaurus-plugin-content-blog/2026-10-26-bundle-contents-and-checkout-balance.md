---
title: 商品セットの中身、購入手続きブロックでの残高払い、過払いの注文
description: 商品セットの編集画面で、商品セットの中身と表示場所を作れるようになりました。購入手続きブロックでストアクレジットとウォレットから支払えるようになり、請求額を減らすよう編集した注文では差額を返せるようになりました。
slug: bundle-contents-and-checkout-balance-2026-10-26
authors:
  - name: The Empora team
    url: https://empora.aoneahsan.com
categories: [modules, release]
date: 2026-10-26
---

前回のお知らせ以降、プラグインで3つの点が変わり、リファレンスページにもその内容を反映しました。

<!-- truncate -->

## 商品セットの編集画面での商品セットの中身 {#bundle-contents-in-the-bundles-editor}

商品セットのダイアログで、商品セット全体を作れます。最大50個のアイテムを登録でき、各アイテムには、商品、バリエーション商品の場合はそのバリエーション、既定・最小・最大の数量、任意で設定できるアイテム割引、そして **任意** のスイッチがあります。オファーを表示する商品ページも選べます。保存するとすべてを一度に確認し、問題のある箇所をそれぞれ示します。[商品セット](/modules/reference/bundles#bundle-contents) をご覧ください。

## 購入手続きブロックでの残高払い {#paying-from-a-balance-on-the-checkout-block}

ストアクレジットとウォレットのお金で、従来の購入手続きに加えて、購入手続きブロックでも注文の一部または全額を支払えるようになりました。先にストアクレジットが使われ、次にウォレットが使われます。残高で注文の全額をまかなえる場合、支払い方法は必要ありません。[ウォレット → 購入手続きでの利用](/modules/reference/wallet#spending-at-checkout) をご覧ください。

## 過払いの注文 {#overpaid-orders}

残高で一部を支払った注文を、請求額が減るように編集すると、注文画面に過払い額が表示され、1回の操作でお客様の残高に戻せます。[ウォレット → 過払いの注文](/modules/reference/wallet#overpaid-orders) をご覧ください。

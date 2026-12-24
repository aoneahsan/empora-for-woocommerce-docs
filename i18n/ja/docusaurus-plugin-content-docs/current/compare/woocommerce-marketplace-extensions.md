---
id: woocommerce-marketplace-extensions
title: "WooCommerce.com の拡張機能からの移行"
sidebar_label: "WooCommerce.com の拡張機能（個別購入）から Empora への移行"
description: "WooCommerce.com で1つずつ購入した拡張機能について、2026-12-22 に確認した価格、各機能に対応する Empora のモジュール、移行の手順を説明します。"
sidebar_position: 3
keywords:
  - woocommerce.com extensions alternative
  - move from woocommerce.com extensions
---

公式の方法です。機能ごとに WooCommerce マーケットプレイスの有料拡張機能を1つずつ購入し、それぞれに年間ライセンスがあります。

**最終確認：2026-12-22。** <a href="https://woocommerce.com/products/" rel="noopener noreferrer nofollow" target="_blank">相手のサイトでご自身でも確認できます</a>。両者を並べた比較表は [Empora のサイト](https://empora.aoneahsan.com/compare/woocommerce-marketplace-extensions) にあります。

## 相手側の価格 {#what-it-costs-there}

- **WooCommerce Subscriptions, 1-year plan：$279/年。** 2年プラン：$446.40。<a href="https://woocommerce.com/products/woocommerce-subscriptions/" rel="noopener noreferrer nofollow" target="_blank">情報の出典</a>。
- **WooCommerce Bookings, 1-year plan：$249/年。** 2年プラン：$398.40。<a href="https://woocommerce.com/products/woocommerce-bookings/" rel="noopener noreferrer nofollow" target="_blank">情報の出典</a>。
- **Dynamic Pricing, 1-year plan：$129/年。** 2年プラン：$206.40。<a href="https://woocommerce.com/products/dynamic-pricing/" rel="noopener noreferrer nofollow" target="_blank">情報の出典</a>。
- **Gift Cards, 1-year plan：$79/年。** 2年プラン：$126.40。<a href="https://woocommerce.com/products/gift-cards/" rel="noopener noreferrer nofollow" target="_blank">情報の出典</a>。
- **Points and Rewards, 1-year plan：$179/年。** 2年プラン：$286.40。<a href="https://woocommerce.com/products/woocommerce-points-and-rewards/" rel="noopener noreferrer nofollow" target="_blank">情報の出典</a>。

Empora 自身のプランは [料金ページ](/pricing) にあります。

## 各機能に対応する Empora のモジュール {#where-each-job-goes-in-empora}

| 相手のページの記載 | Empora のモジュール |
|---|---|
| 動的な価格設定と数量割引 | [動的な価格設定と数量割引](/modules/reference/dynamic-pricing) |
| ギフトカード | [ギフトカード](/modules/reference/gift-cards) |
| サブスクリプション | [定期購入](/modules/reference/subscriptions) |
| 予約 | [予約](/modules/reference/bookings) |
| リワードポイント | [リワードポイント](/modules/reference/rewards-points) |

## 移行方法 {#moving-across}

Empora には、WooCommerce.com の拡張機能（個別購入）の設定を取り込む機能はありません。設定はモジュールごとに入力し直すことになるため、移行はストアのステージング用のコピーで行うのが最も安全です。

1. WooCommerce.com の拡張機能（個別購入）で使っている機能を書き出します。上の表を手がかりにし、漏れがないよう、ご自身の設定画面ですべてを確認します。
2. ステージング用のコピーに [Empora をインストール](/getting-started/installation) します。
3. 有料モジュールが必要な機能がある場合は、[ライセンスを有効化](/getting-started/activating-your-license) します。
4. それらの機能のモジュールを [オンにして設定](/modules/configuring-modules) し、これまでの設定をそのつど入力していきます。
5. テスト注文を行い、合計金額、メール、注文の記録を確認します。
6. ステージング用のコピーで WooCommerce.com の拡張機能（個別購入）を無効化し、もう一度テスト注文を行います。問題がなければ、本番のストアで同じ手順を繰り返します。

## WooCommerce.com の拡張機能（個別購入）が向いている場合 {#when-woocommercecom-extensions-bought-one-by-one-is-the-better-choice}

- WooCommerce 自身が管理する拡張機能を、専用のサポート窓口付きで使いたいストア。
- これらの機能のうち1つか2つだけが必要なストア：拡張機能1つは、それを含むどの有料 Empora プランよりも安く済みます。

---
id: storeapps-smart-coupons
title: "StoreApps Smart Coupons から Empora への移行"
description: "StoreApps Smart Coupons と Empora の違いを、2026-12-08 に相手のページで読み取った価格とともに説明し、WooCommerce ストアを移行する手順を紹介します。"
sidebar_position: 10
keywords:
  - storeapps smart coupons alternative
  - move from storeapps smart coupons
---

StoreApps は29の WooCommerce プラグインを、その多くを個別に販売しています。Smart Coupons は、ギフトカード、ストアクレジット、1つ買うと1つもらえる特典のためにストアが購入するプラグインです。

**最終確認：2026-12-08。** <a href="https://www.storeapps.org/" rel="noopener noreferrer nofollow" target="_blank">相手のサイトでご自身でも確認できます</a>。両者を並べた比較表は [Empora のサイト](https://empora.aoneahsan.com/compare/storeapps-smart-coupons) にあります。

## 相手側の価格 {#what-it-costs-there}

- **Smart Coupons, Single Annual：$99/年。** 1サイト。<a href="https://www.storeapps.org/product/smart-coupons/" rel="noopener noreferrer nofollow" target="_blank">情報の出典</a>。

Empora 自身のプランは [料金ページ](/pricing) にあります。

## 各機能に対応する Empora のモジュール {#where-each-job-goes-in-empora}

| 相手のページの記載 | Empora のモジュール |
|---|---|
| ダイナミックプライシングと数量割引 | [ダイナミックプライシングと数量割引](/modules/reference/dynamic-pricing) |
| ギフトカード | [ギフトカード](/modules/reference/gift-cards) |

## 移行方法 {#moving-across}

Empora には、StoreApps Smart Coupons の設定を取り込む機能はありません。設定はモジュールごとに入力し直すことになるため、移行はストアのステージング用のコピーで行うのが最も安全です。

1. StoreApps Smart Coupons で使っている機能を書き出します。上の表を手がかりにし、漏れがないよう、ご自身の設定画面ですべてを確認します。
2. ステージング用のコピーに [Empora をインストール](/getting-started/installation) します。
3. 有料モジュールが必要な機能がある場合は、[ライセンスを有効化](/getting-started/activating-your-license) します。
4. それらの機能のモジュールを [オンにして設定](/modules/configuring-modules) し、これまでの設定をそのつど入力していきます。
5. テスト注文を行い、合計金額、メール、注文の記録を確認します。
6. ステージング用のコピーで StoreApps Smart Coupons を無効化し、もう一度テスト注文を行います。問題がなければ、本番のストアで同じ手順を繰り返します。

## StoreApps Smart Coupons が向いている場合 {#when-storeapps-smart-coupons-is-the-better-choice}

- 成熟したクーポンエンジンが欲しいストア：予約配信のギフトカード、ストアクレジット、URL クーポン、X を買うと Y がもらえる特典のバリエーションが、すべて製品ページに説明されています。
- これらの機能のうち1つだけを、1サイトで年 $99 で使いたいストア。

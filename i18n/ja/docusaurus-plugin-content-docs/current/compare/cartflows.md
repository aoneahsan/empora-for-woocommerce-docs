---
id: cartflows
title: "CartFlows から Empora への移行"
description: "CartFlows と Empora の違いを、2026-12-08 に相手のページで読み取った価格とともに説明し、WooCommerce ストアを移行する手順を紹介します。"
sidebar_position: 5
keywords:
  - cartflows alternative
  - move from cartflows
---

WooCommerce 向けのファネルビルダーで、最上位プランにはかご落ち、カート、クーポンのプラグインが同梱されています。

**最終確認：2026-12-08。** <a href="https://cartflows.com/" rel="noopener noreferrer nofollow" target="_blank">相手のサイトでご自身でも確認できます</a>。両者を並べた比較表は [Empora のサイト](https://empora.aoneahsan.com/compare/cartflows) にあります。

## 相手側の価格 {#what-it-costs-there}

- **CartFlows Starter：$99/年。** 1サイト。更新は年 $149。<a href="https://cartflows.com/pricing/" rel="noopener noreferrer nofollow" target="_blank">情報の出典</a>。
- **CartFlows Pro：$199/年。** 3サイト。更新は年 $299。買い切り $699 もあり。<a href="https://cartflows.com/pricing/" rel="noopener noreferrer nofollow" target="_blank">情報の出典</a>。
- **CartFlows Suite：$299/年。** 30サイト、6プラグイン。更新は年 $449。買い切り $999 もあり。<a href="https://cartflows.com/pricing/" rel="noopener noreferrer nofollow" target="_blank">情報の出典</a>。

Empora 自身のプランは [料金ページ](/pricing) にあります。

## 各機能に対応する Empora のモジュール {#where-each-job-goes-in-empora}

| 相手のページの記載 | Empora のモジュール |
|---|---|
| ダイナミックプライシングと数量割引 | [ダイナミックプライシングと数量割引](/modules/reference/dynamic-pricing) |
| かご落ちリマインドメール | [かご落ちリマインドメール](/modules/reference/abandoned-cart) |
| ギフトカード | [ギフトカード](/modules/reference/gift-cards) |
| オーダーバンプとアップセル | [オーダーバンプとアップセル](/modules/reference/upsells) |
| リワードポイント | [リワードポイント](/modules/reference/rewards-points) |
| 複数ステップの購入手続き（クラシック版） | [複数ステップの購入手続き（クラシック版）](/modules/reference/multi-step-checkout) |

## 移行方法 {#moving-across}

Empora には、CartFlows の設定を取り込む機能はありません。設定はモジュールごとに入力し直すことになるため、移行はストアのステージング用のコピーで行うのが最も安全です。

1. CartFlows で使っている機能を書き出します。上の表を手がかりにし、漏れがないよう、ご自身の設定画面ですべてを確認します。
2. ステージング用のコピーに [Empora をインストール](/getting-started/installation) します。
3. 有料モジュールが必要な機能がある場合は、[ライセンスを有効化](/getting-started/activating-your-license) します。
4. それらの機能のモジュールを [オンにして設定](/modules/configuring-modules) し、これまでの設定をそのつど入力していきます。
5. テスト注文を行い、合計金額、メール、注文の記録を確認します。
6. ステージング用のコピーで CartFlows を無効化し、もう一度テスト注文を行います。問題がなければ、本番のストアで同じ手順を繰り返します。

## CartFlows が向いている場合 {#when-cartflows-is-the-better-choice}

- ランディングページとセールスファネルが中心のストア：購入手続きのレイアウト、オーダーバンプ、ワンクリックアップセル、A/B 分割テストが、料金ページのすべての CartFlows プランに含まれています。
- 買い切りを好むストア：Pro と Suite には、年額の隣に買い切りの価格がそれぞれ記載されています。

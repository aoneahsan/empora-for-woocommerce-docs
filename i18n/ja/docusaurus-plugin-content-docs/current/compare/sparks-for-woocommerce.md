---
id: sparks-for-woocommerce
title: "Sparks（Themeisle）から Empora への移行"
sidebar_label: "Sparks for WooCommerce (Themeisle) から Empora への移行"
description: "Sparks for WooCommerce（Themeisle）と Empora の違いを、2026-12-22 に各社のページで確認した価格とともに説明し、WooCommerce ストアを移す手順を案内します。"
sidebar_position: 11
keywords:
  - sparks for woocommerce alternative
  - move from sparks for woocommerce
---

Themeisle による店頭機能のプラグインです。ほしい物リスト、比較表、クイックビュー、スウォッチ、商品タブ、お知らせバーを、年間プランで販売しています。

**最終確認：2026-12-22。** <a href="https://themeisle.com/plugins/sparks-for-woocommerce/" rel="noopener noreferrer nofollow" target="_blank">相手のサイトでご自身でも確認できます</a>。両者を並べた比較表は [Empora のサイト](https://empora.aoneahsan.com/compare/sparks-for-woocommerce) にあります。

## 相手側の価格 {#what-it-costs-there}

- **Personal (1 site)：39/年。** 1サイト。39 の横に $ と € の両方を表記。導入価格、更新時は通常価格。<a href="https://themeisle.com/plugins/sparks-for-woocommerce/" rel="noopener noreferrer nofollow" target="_blank">情報の出典</a>。
- **Business (3 sites)：69/年。** 3サイト。$ と € の両方を表記。導入価格、更新時は通常価格。<a href="https://themeisle.com/plugins/sparks-for-woocommerce/" rel="noopener noreferrer nofollow" target="_blank">情報の出典</a>。
- **Agency (unlimited client sites)：129/年。** クライアントサイト無制限。$ と € の両方を表記。導入価格、更新時は通常価格。<a href="https://themeisle.com/plugins/sparks-for-woocommerce/" rel="noopener noreferrer nofollow" target="_blank">情報の出典</a>。

Empora 自身のプランは [料金ページ](/pricing) にあります。

## 各機能に対応する Empora のモジュール {#where-each-job-goes-in-empora}

| 相手のページの記載 | Empora のモジュール |
|---|---|
| ほしい物リスト | [ほしい物リスト](/modules/reference/wishlist) |

## 移行方法 {#moving-across}

Empora には、Sparks for WooCommerce (Themeisle) の設定を取り込む機能はありません。設定はモジュールごとに入力し直すことになるため、移行はストアのステージング用のコピーで行うのが最も安全です。

1. Sparks for WooCommerce (Themeisle) で使っている機能を書き出します。上の表を手がかりにし、漏れがないよう、ご自身の設定画面ですべてを確認します。
2. ステージング用のコピーに [Empora をインストール](/getting-started/installation) します。
3. 有料モジュールが必要な機能がある場合は、[ライセンスを有効化](/getting-started/activating-your-license) します。
4. それらの機能のモジュールを [オンにして設定](/modules/configuring-modules) し、これまでの設定をそのつど入力していきます。
5. テスト注文を行い、合計金額、メール、注文の記録を確認します。
6. ステージング用のコピーで Sparks for WooCommerce (Themeisle) を無効化し、もう一度テスト注文を行います。問題がなければ、本番のストアで同じ手順を繰り返します。

## Sparks for WooCommerce (Themeisle) が向いている場合 {#when-sparks-for-woocommerce-themeisle-is-the-better-choice}

- 商品ページの機能を小さく絞って、この表で最も安い年間価格で使いたいストア。
- すでに Neve など Themeisle のテーマを使っていて、同じベンダーが両方を提供しているストア。

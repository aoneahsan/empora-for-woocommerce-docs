---
id: webtoffee-bundles
title: "WebToffee のバンドルから Empora への移行"
description: "WebToffee のバンドルと Empora の違いを、2026-12-22 に相手のページで読み取った価格とともに説明し、WooCommerce ストアを移行する手順を紹介します。"
sidebar_position: 9
keywords:
  - webtoffee bundles alternative
  - move from webtoffee bundles
---

請求書、クーポン、ギフトカード、インポート・エクスポートのプラグインを割引価格でまとめたバンドルを販売するプラグインベンダーです。各プラグインのライセンスは1サイト用のままです。

**最終確認：2026-12-22。** <a href="https://www.webtoffee.com/" rel="noopener noreferrer nofollow" target="_blank">相手のサイトでご自身でも確認できます</a>。両者を並べた比較表は [Empora のサイト](https://empora.aoneahsan.com/compare/webtoffee-bundles) にあります。

## 相手側の価格 {#what-it-costs-there}

- **WooCommerce Starter Bundle：$200/年。** 4プラグイン、表示価格 $286。プラグインごとに1サイト用ライセンス、更新時は通常価格。<a href="https://www.webtoffee.com/bundle-packs/" rel="noopener noreferrer nofollow" target="_blank">情報の出典</a>。
- **WooCommerce Coupons & Gift Cards Bundle：$113/年。** 2プラグイン、表示価格 $188。<a href="https://www.webtoffee.com/bundle-packs/" rel="noopener noreferrer nofollow" target="_blank">情報の出典</a>。
- **WooCommerce Promotion Bundle：$194/年。** 3プラグイン、表示価格 $277。<a href="https://www.webtoffee.com/bundle-packs/" rel="noopener noreferrer nofollow" target="_blank">情報の出典</a>。

Empora 自身のプランは [料金ページ](/pricing) にあります。

## 各機能に対応する Empora のモジュール {#where-each-job-goes-in-empora}

| 相手のページの記載 | Empora のモジュール |
|---|---|
| ギフトカード | [ギフトカード](/modules/reference/gift-cards) |
| PDF 請求書 | [PDF 請求書](/modules/reference/invoicing) |

## 移行方法 {#moving-across}

Empora には、WebToffee のバンドルの設定を取り込む機能はありません。設定はモジュールごとに入力し直すことになるため、移行はストアのステージング用のコピーで行うのが最も安全です。

1. WebToffee のバンドルで使っている機能を書き出します。上の表を手がかりにし、漏れがないよう、ご自身の設定画面ですべてを確認します。
2. ステージング用のコピーに [Empora をインストール](/getting-started/installation) します。
3. 有料モジュールが必要な機能がある場合は、[ライセンスを有効化](/getting-started/activating-your-license) します。
4. それらの機能のモジュールを [オンにして設定](/modules/configuring-modules) し、これまでの設定をそのつど入力していきます。
5. テスト注文を行い、合計金額、メール、注文の記録を確認します。
6. ステージング用のコピーで WebToffee のバンドルを無効化し、もう一度テスト注文を行います。問題がなければ、本番のストアで同じ手順を繰り返します。

## WebToffee のバンドルが向いている場合 {#when-webtoffee-bundles-is-the-better-choice}

- 書類作成が中心のストア：請求書、梱包明細書、返金伝票、配送ラベル、ピッキングリスト、連番の注文番号が、それぞれ専用のプラグインとして用意されています。
- Empora の幅広いモジュールは不要で、クーポンとギフトカードのプラグインだけが必要なストア。

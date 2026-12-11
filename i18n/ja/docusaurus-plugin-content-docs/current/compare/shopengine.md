---
id: shopengine
title: "ShopEngine (Wpmet) から Empora への移行"
description: "ShopEngine (Wpmet) と Empora の違いを、2026-12-08 に相手のページで読み取った価格とともに説明し、WooCommerce ストアを移行する手順を紹介します。"
sidebar_position: 7
keywords:
  - shopengine alternative
  - move from shopengine
---

Wpmet による Elementor 向けの WooCommerce ビルダー兼モジュール型プラグインで、無料版と、年間または買い切りのライセンスがあります。

**最終確認：2026-12-08。** <a href="https://wpmet.com/plugin/shopengine/" rel="noopener noreferrer nofollow" target="_blank">相手のサイトでご自身でも確認できます</a>。両者を並べた比較表は [Empora のサイト](https://empora.aoneahsan.com/compare/shopengine) にあります。

## 相手側の価格 {#what-it-costs-there}

- **Single (1 site)：$50/年。** 1サイト、1年間のアップデート。ページには $59 の表記もあり。<a href="https://wpmet.com/plugin/shopengine/pricing/" rel="noopener noreferrer nofollow" target="_blank">情報の出典</a>。
- **5 Sites：$111/年。** 5サイト、1年間のアップデート。ページには $149 の表記もあり。<a href="https://wpmet.com/plugin/shopengine/pricing/" rel="noopener noreferrer nofollow" target="_blank">情報の出典</a>。
- **Unlimited：$194/年。** サイト数無制限、1年間のアップデート。ページには $299 の表記もあり。<a href="https://wpmet.com/plugin/shopengine/pricing/" rel="noopener noreferrer nofollow" target="_blank">情報の出典</a>。
- **Single - Lifetime：$127（買い切り）。** 1サイト、買い切り。ページには $149 の表記もあり。<a href="https://wpmet.com/plugin/shopengine/pricing/" rel="noopener noreferrer nofollow" target="_blank">情報の出典</a>。

Empora 自身のプランは [料金ページ](/pricing) にあります。

## 各機能に対応する Empora のモジュール {#where-each-job-goes-in-empora}

| 相手のページの記載 | Empora のモジュール |
|---|---|
| ほしい物リスト | [ほしい物リスト](/modules/reference/wishlist) |
| 商品フィルター | [商品フィルター](/modules/reference/product-filters) |
| 多通貨 | [多通貨](/modules/reference/multi-currency) |
| 複数ステップの購入手続き（クラシック版） | [複数ステップの購入手続き（クラシック版）](/modules/reference/multi-step-checkout) |

## 移行方法 {#moving-across}

Empora には、ShopEngine (Wpmet) の設定を取り込む機能はありません。設定はモジュールごとに入力し直すことになるため、移行はストアのステージング用のコピーで行うのが最も安全です。

1. ShopEngine (Wpmet) で使っている機能を書き出します。上の表を手がかりにし、漏れがないよう、ご自身の設定画面ですべてを確認します。
2. ステージング用のコピーに [Empora をインストール](/getting-started/installation) します。
3. 有料モジュールが必要な機能がある場合は、[ライセンスを有効化](/getting-started/activating-your-license) します。
4. それらの機能のモジュールを [オンにして設定](/modules/configuring-modules) し、これまでの設定をそのつど入力していきます。
5. テスト注文を行い、合計金額、メール、注文の記録を確認します。
6. ステージング用のコピーで ShopEngine (Wpmet) を無効化し、もう一度テスト注文を行います。問題がなければ、本番のストアで同じ手順を繰り返します。

## ShopEngine (Wpmet) が向いている場合 {#when-shopengine-wpmet-is-the-better-choice}

- Elementor で作ったストアで、ショップ、カート、購入手続きのテンプレートを、モジュールと同じツールでデザインしたいストア。
- 買い切りのライセンスが欲しいストア：どのプランにも、1回払いの価格がページに記載されています。

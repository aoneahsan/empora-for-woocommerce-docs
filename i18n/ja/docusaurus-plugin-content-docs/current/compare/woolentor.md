---
id: woolentor
title: "WooLentor (ShopLentor) から Empora への移行"
description: "WooLentor (ShopLentor) と Empora の違いを、2026-12-08 に相手のページで読み取った価格とともに説明し、WooCommerce ストアを移行する手順を紹介します。"
sidebar_position: 8
keywords:
  - woolentor alternative
  - move from woolentor
---

WooCommerce のモジュール兼ページビルダーのプラグインで、無料版と、サイト数ごとに販売される Pro 版があります。

**最終確認：2026-12-08。** <a href="https://woolentor.com/" rel="noopener noreferrer nofollow" target="_blank">相手のサイトでご自身でも確認できます</a>。両者を並べた比較表は [Empora のサイト](https://empora.aoneahsan.com/compare/woolentor) にあります。

## 相手側の価格 {#what-it-costs-there}

- **Plus (5 websites)：$99/年。** 5サイト、1年間のアップデート。<a href="https://woolentor.com/pricing/" rel="noopener noreferrer nofollow" target="_blank">情報の出典</a>。
- **Growth (100 websites)：$199/年。** 100サイト、1年間のアップデート。<a href="https://woolentor.com/pricing/" rel="noopener noreferrer nofollow" target="_blank">情報の出典</a>。
- **Growth One Time (100 websites)：$399（買い切り）。** 100サイト、無期限のアップデート。期間限定セール $299。<a href="https://woolentor.com/pricing/" rel="noopener noreferrer nofollow" target="_blank">情報の出典</a>。
- **Half-Year Haven (5 websites)：$59/6か月。** 5サイト、6か月間のアップデート。セール $39。<a href="https://woolentor.com/pricing/" rel="noopener noreferrer nofollow" target="_blank">情報の出典</a>。

Empora 自身のプランは [料金ページ](/pricing) にあります。

## 各機能に対応する Empora のモジュール {#where-each-job-goes-in-empora}

| 相手のページの記載 | Empora のモジュール |
|---|---|
| ほしい物リスト | [ほしい物リスト](/modules/reference/wishlist) |
| かご落ちリマインドメール | [かご落ちリマインドメール](/modules/reference/abandoned-cart) |
| 商品フィルター | [商品フィルター](/modules/reference/product-filters) |
| オーダーバンプとアップセル | [オーダーバンプとアップセル](/modules/reference/upsells) |
| 多通貨 | [多通貨](/modules/reference/multi-currency) |
| 複数ステップの購入手続き（クラシック版） | [複数ステップの購入手続き（クラシック版）](/modules/reference/multi-step-checkout) |

## 移行方法 {#moving-across}

Empora には、WooLentor (ShopLentor) の設定を取り込む機能はありません。設定はモジュールごとに入力し直すことになるため、移行はストアのステージング用のコピーで行うのが最も安全です。

1. WooLentor (ShopLentor) で使っている機能を書き出します。上の表を手がかりにし、漏れがないよう、ご自身の設定画面ですべてを確認します。
2. ステージング用のコピーに [Empora をインストール](/getting-started/installation) します。
3. 有料モジュールが必要な機能がある場合は、[ライセンスを有効化](/getting-started/activating-your-license) します。
4. それらの機能のモジュールを [オンにして設定](/modules/configuring-modules) し、これまでの設定をそのつど入力していきます。
5. テスト注文を行い、合計金額、メール、注文の記録を確認します。
6. ステージング用のコピーで WooLentor (ShopLentor) を無効化し、もう一度テスト注文を行います。問題がなければ、本番のストアで同じ手順を繰り返します。

## WooLentor (ShopLentor) が向いている場合 {#when-woolentor-shoplentor-is-the-better-choice}

- 無料のほしい物リスト、商品比較、入荷待ち注文、タイムセールのカウントダウンを、お金をかけずに使いたいストア：料金ページの無料の列にそれらが記載されています。
- 予算が少なく、多くのサイトを持つストア：最も安い年間プランで5サイト、次のプランで100サイトです。

---
id: booster-for-woocommerce
title: "Booster for WooCommerce から Empora への移行"
description: "Booster for WooCommerce と Empora の違いを、2026-12-08 に相手のページで読み取った価格とともに説明し、WooCommerce ストアを移行する手順を紹介します。"
sidebar_position: 2
keywords:
  - booster for woocommerce alternative
  - move from booster for woocommerce
---

WordPress.org に無料のコア版があり、ベンダーが140以上のモジュールを数える Elite 版もある、長く続くオールインワンプラグインです。

**最終確認：2026-12-08。** <a href="https://booster.io/" rel="noopener noreferrer nofollow" target="_blank">相手のサイトでご自身でも確認できます</a>。両者を並べた比較表は [Empora のサイト](https://empora.aoneahsan.com/compare/booster-for-woocommerce) にあります。

## 相手側の価格 {#what-it-costs-there}

- **Personal (1 site)：$149/年。** 1サイト、年払い。<a href="https://booster.io/buy-booster/" rel="noopener noreferrer nofollow" target="_blank">情報の出典</a>。
- **Developer (5 sites)：$249/年。** 5サイト、年払い。<a href="https://booster.io/buy-booster/" rel="noopener noreferrer nofollow" target="_blank">情報の出典</a>。
- **Agency (50 sites)：$499/年。** 50サイト、年払い。<a href="https://booster.io/buy-booster/" rel="noopener noreferrer nofollow" target="_blank">情報の出典</a>。
- **Free：無料。** コアプラグイン。<a href="https://booster.io/free-vs-elite/" rel="noopener noreferrer nofollow" target="_blank">情報の出典</a>。

Empora 自身のプランは [料金ページ](/pricing) にあります。

## 各機能に対応する Empora のモジュール {#where-each-job-goes-in-empora}

| 相手のページの記載 | Empora のモジュール |
|---|---|
| ほしい物リスト | [ほしい物リスト](/modules/reference/wishlist) |
| かご落ちリマインドメール | [かご落ちリマインドメール](/modules/reference/abandoned-cart) |
| サブスクリプション | [サブスクリプション](/modules/reference/subscriptions) |
| オーダーバンプとアップセル | [オーダーバンプとアップセル](/modules/reference/upsells) |
| 多通貨 | [多通貨](/modules/reference/multi-currency) |
| PDF 請求書 | [PDF 請求書](/modules/reference/invoicing) |
| 購入手続きブロックのカスタム項目 | [購入手続きブロックのカスタム項目](/modules/reference/checkout) |

## 移行方法 {#moving-across}

Empora には、Booster for WooCommerce の設定を取り込む機能はありません。設定はモジュールごとに入力し直すことになるため、移行はストアのステージング用のコピーで行うのが最も安全です。

1. Booster for WooCommerce で使っている機能を書き出します。上の表を手がかりにし、漏れがないよう、ご自身の設定画面ですべてを確認します。
2. ステージング用のコピーに [Empora をインストール](/getting-started/installation) します。
3. 有料モジュールが必要な機能がある場合は、[ライセンスを有効化](/getting-started/activating-your-license) します。
4. それらの機能のモジュールを [オンにして設定](/modules/configuring-modules) し、これまでの設定をそのつど入力していきます。
5. テスト注文を行い、合計金額、メール、注文の記録を確認します。
6. ステージング用のコピーで Booster for WooCommerce を無効化し、もう一度テスト注文を行います。問題がなければ、本番のストアで同じ手順を繰り返します。

## Booster for WooCommerce が向いている場合 {#when-booster-for-woocommerce-is-the-better-choice}

- 今すぐ WordPress.org から無料のオールインワンツールキットを入手したいストア：Booster の無料コア版はそこに掲載されていますが、Empora の無料コア版はまだ WordPress.org にありません。
- モジュール数で比べるストア：ベンダーは Elite 版で140以上と記載しており、Empora は82です。

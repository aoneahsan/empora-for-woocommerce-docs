---
id: merchant-pro
title: "Merchant Pro (aThemes) から Empora への移行"
description: "Merchant Pro (aThemes) と Empora の違いを、2026-12-08 に相手のページで読み取った価格とともに説明し、WooCommerce ストアを移行する手順を紹介します。"
sidebar_position: 6
keywords:
  - merchant pro alternative
  - move from merchant pro
---

aThemes によるコンバージョン重視のモジュール型プラグインで、サイトでは45以上の WooCommerce ツールを1つにまとめたものと説明されています。

**最終確認：2026-12-08。** <a href="https://athemes.com/merchant/" rel="noopener noreferrer nofollow" target="_blank">相手のサイトでご自身でも確認できます</a>。両者を並べた比較表は [Empora のサイト](https://empora.aoneahsan.com/compare/merchant-pro) にあります。

## 相手側の価格 {#what-it-costs-there}

- **Merchant Pro, Personal (1 website)：$79/年。** 1サイト。更新は年 $99。<a href="https://athemes.com/pricing/merchant/" rel="noopener noreferrer nofollow" target="_blank">情報の出典</a>。
- **Merchant Pro, Professional (10 websites)：$159/年。** 10サイト。更新は年 $199。<a href="https://athemes.com/pricing/merchant/" rel="noopener noreferrer nofollow" target="_blank">情報の出典</a>。
- **Merchant Pro, Agency (100 websites)：$319/年。** 100サイト。更新は年 $399。<a href="https://athemes.com/pricing/merchant/" rel="noopener noreferrer nofollow" target="_blank">情報の出典</a>。

Empora 自身のプランは [料金ページ](/pricing) にあります。

## 各機能に対応する Empora のモジュール {#where-each-job-goes-in-empora}

| 相手のページの記載 | Empora のモジュール |
|---|---|
| ダイナミックプライシングと数量割引 | [ダイナミックプライシングと数量割引](/modules/reference/dynamic-pricing) |
| ほしい物リスト | [ほしい物リスト](/modules/reference/wishlist) |
| オーダーバンプとアップセル | [オーダーバンプとアップセル](/modules/reference/upsells) |
| 配達日と時間帯 | [配達日と時間帯](/modules/reference/delivery) |
| 複数ステップの購入手続き（クラシック版） | [複数ステップの購入手続き（クラシック版）](/modules/reference/multi-step-checkout) |

## 移行方法 {#moving-across}

Empora には、Merchant Pro (aThemes) の設定を取り込む機能はありません。設定はモジュールごとに入力し直すことになるため、移行はストアのステージング用のコピーで行うのが最も安全です。

1. Merchant Pro (aThemes) で使っている機能を書き出します。上の表を手がかりにし、漏れがないよう、ご自身の設定画面ですべてを確認します。
2. ステージング用のコピーに [Empora をインストール](/getting-started/installation) します。
3. 有料モジュールが必要な機能がある場合は、[ライセンスを有効化](/getting-started/activating-your-license) します。
4. それらの機能のモジュールを [オンにして設定](/modules/configuring-modules) し、これまでの設定をそのつど入力していきます。
5. テスト注文を行い、合計金額、メール、注文の記録を確認します。
6. ステージング用のコピーで Merchant Pro (aThemes) を無効化し、もう一度テスト注文を行います。問題がなければ、本番のストアで同じ手順を繰り返します。

## Merchant Pro (aThemes) が向いている場合 {#when-merchant-pro-athemes-is-the-better-choice}

- 店頭で購入を後押しするツールが欲しいストア：在庫の残りわずか表示、カート確保タイマー、最近の購入通知、サイドカート、カート追加時のポップアップがそれぞれモジュールとして挙げられており、どれも Empora のモジュールにはありません。
- 多くのサイトを持つストア：Agency プランは100サイトと記載されています。

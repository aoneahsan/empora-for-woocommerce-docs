---
id: funnelkit
title: "FunnelKit から Empora への移行"
description: "FunnelKit と Empora の違いを、2026-12-08 に相手のページで読み取った価格とともに説明し、WooCommerce ストアを移行する手順を紹介します。"
sidebar_position: 4
keywords:
  - funnelkit alternative
  - move from funnelkit
---

WooCommerce 向けのチェックアウト、ファネル、マーケティングオートメーションのスイートで、サイト数ごとの年間プランで販売されています。

**最終確認：2026-12-08。** <a href="https://funnelkit.com/" rel="noopener noreferrer nofollow" target="_blank">相手のサイトでご自身でも確認できます</a>。両者を並べた比較表は [Empora のサイト](https://empora.aoneahsan.com/compare/funnelkit) にあります。

## 相手側の価格 {#what-it-costs-there}

- **Basic：$99.50/年。** 1サイト。導入価格（通常 $129）。更新時は通常価格。<a href="https://funnelkit.com/pricing/" rel="noopener noreferrer nofollow" target="_blank">情報の出典</a>。
- **Plus：$149.50/年。** 2サイト。導入価格（通常 $299）。更新時は通常価格。<a href="https://funnelkit.com/pricing/" rel="noopener noreferrer nofollow" target="_blank">情報の出典</a>。
- **Professional：$199.50/年。** 3サイト。導入価格（通常 $399）。更新時は通常価格。<a href="https://funnelkit.com/pricing/" rel="noopener noreferrer nofollow" target="_blank">情報の出典</a>。
- **Elite：$299.50/年。** 30サイト。導入価格（通常 $599）。更新時は通常価格。<a href="https://funnelkit.com/pricing/" rel="noopener noreferrer nofollow" target="_blank">情報の出典</a>。

Empora 自身のプランは [料金ページ](/pricing) にあります。

## 各機能に対応する Empora のモジュール {#where-each-job-goes-in-empora}

| 相手のページの記載 | Empora のモジュール |
|---|---|
| ダイナミックプライシングと数量割引 | [ダイナミックプライシングと数量割引](/modules/reference/dynamic-pricing) |
| かご落ちリマインドメール | [かご落ちリマインドメール](/modules/reference/abandoned-cart) |
| オーダーバンプとアップセル | [オーダーバンプとアップセル](/modules/reference/upsells) |
| 複数ステップの購入手続き（クラシック版） | [複数ステップの購入手続き（クラシック版）](/modules/reference/multi-step-checkout) |

## 移行方法 {#moving-across}

Empora には、FunnelKit の設定を取り込む機能はありません。設定はモジュールごとに入力し直すことになるため、移行はストアのステージング用のコピーで行うのが最も安全です。

1. FunnelKit で使っている機能を書き出します。上の表を手がかりにし、漏れがないよう、ご自身の設定画面ですべてを確認します。
2. ステージング用のコピーに [Empora をインストール](/getting-started/installation) します。
3. 有料モジュールが必要な機能がある場合は、[ライセンスを有効化](/getting-started/activating-your-license) します。
4. それらの機能のモジュールを [オンにして設定](/modules/configuring-modules) し、これまでの設定をそのつど入力していきます。
5. テスト注文を行い、合計金額、メール、注文の記録を確認します。
6. ステージング用のコピーで FunnelKit を無効化し、もう一度テスト注文を行います。問題がなければ、本番のストアで同じ手順を繰り返します。

## FunnelKit が向いている場合 {#when-funnelkit-is-the-better-choice}

- ファネルが主な目的のストア：ルールエンジン付きのワンクリックアップセル、A/B テスト、ビジュアルなオートメーションビルダーが料金ページに記載されており、Empora のアップセルモジュールよりも踏み込んでいます。
- メールと SMS の一斉配信や、60以上のアプリ連携を同じ製品の中で使いたいストア（Professional 以上）。

---
id: merchant-free
title: "無料版 Merchant から Empora への移行"
sidebar_label: "Merchant（無料、WordPress.org）から Empora への移行"
description: "Merchant（無料、WordPress.org）と Empora の違いを、2026-12-22 に各社のページで確認した価格とともに説明し、WooCommerce ストアを移す手順を案内します。"
sidebar_position: 15
keywords:
  - merchant alternative
  - move from merchant
---

この表の無料の選択肢です。aThemes の Merchant は16のモジュールを無料で提供しており、WordPress.org で公開されています。

**最終確認：2026-12-22。** <a href="https://wordpress.org/plugins/merchant/" rel="noopener noreferrer nofollow" target="_blank">相手のサイトでご自身でも確認できます</a>。両者を並べた比較表は [Empora のサイト](https://empora.aoneahsan.com/compare/merchant-free) にあります。

## 相手側の価格 {#what-it-costs-there}

- **Free：無料。** 16モジュール。<a href="https://wordpress.org/plugins/merchant/" rel="noopener noreferrer nofollow" target="_blank">情報の出典</a>。

Empora 自身のプランは [料金ページ](/pricing) にあります。

## 各機能に対応する Empora のモジュール {#where-each-job-goes-in-empora}

確認した Merchant（無料、WordPress.org）のページには、比較表にある機能の記載がひとつもありません。お使いの機能は [モジュールリファレンス](/modules/reference) と照らし合わせて確認してください。

## 移行方法 {#moving-across}

Empora には、Merchant（無料、WordPress.org）の設定を取り込む機能はありません。設定はモジュールごとに入力し直すことになるため、移行はストアのステージング用のコピーで行うのが最も安全です。

1. Merchant（無料、WordPress.org）で使っている機能を書き出します。[モジュールリファレンス](/modules/reference) を手がかりにし、漏れがないよう、ご自身の設定画面ですべてを確認します。
2. ステージング用のコピーに [Empora をインストール](/getting-started/installation) します。
3. 有料モジュールが必要な機能がある場合は、[ライセンスを有効化](/getting-started/activating-your-license) します。
4. それらの機能のモジュールを [オンにして設定](/modules/configuring-modules) し、これまでの設定をそのつど入力していきます。
5. テスト注文を行い、合計金額、メール、注文の記録を確認します。
6. ステージング用のコピーで Merchant（無料、WordPress.org）を無効化し、もう一度テスト注文を行います。問題がなければ、本番のストアで同じ手順を繰り返します。

## Merchant（無料、WordPress.org）が向いている場合 {#when-merchant-free-wordpressorg-is-the-better-choice}

- 無料で公開済みの店頭機能を今すぐ使いたいストア：商品ラベル、クイックビュー、今すぐ購入、予約注文、信頼バッジが無料の16個に含まれ、今すぐ WordPress.org からインストールできます。
- ライセンスキーを一切使いたくないストア。

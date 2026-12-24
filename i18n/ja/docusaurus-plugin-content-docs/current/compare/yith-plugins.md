---
id: yith-plugins
title: "YITH のプラグインから Empora への移行"
sidebar_label: "YITH のプラグイン（個別購入）から Empora への移行"
description: "YITH のプラグイン（個別購入）と Empora の違いを、2026-12-22 に各社のページで確認した価格とともに説明し、WooCommerce ストアを移す手順を案内します。"
sidebar_position: 14
keywords:
  - yith plugins alternative
  - move from yith plugins
---

1つの機能に特化した WooCommerce プラグインの大きなカタログで、それぞれ1年間のライセンスです。YITH Club のバンドルは、ベンダー自身の告知により新規顧客の受け付けを終了しています。

**最終確認：2026-12-22。** <a href="https://yithemes.com/" rel="noopener noreferrer nofollow" target="_blank">相手のサイトでご自身でも確認できます</a>。両者を並べた比較表は [Empora のサイト](https://empora.aoneahsan.com/compare/yith-plugins) にあります。

## 相手側の価格 {#what-it-costs-there}

- **YITH WooCommerce Subscription：$229.99/年。** 1年間のアップデートとサポート。<a href="https://yithemes.com/themes/plugins/yith-woocommerce-subscription/" rel="noopener noreferrer nofollow" target="_blank">情報の出典</a>。
- **YITH WooCommerce Wishlist (premium)：$114.99/年。** 1年間のアップデートとサポート。無料版もあり。<a href="https://yithemes.com/themes/plugins/yith-woocommerce-wishlist/" rel="noopener noreferrer nofollow" target="_blank">情報の出典</a>。

Empora 自身のプランは [料金ページ](/pricing) にあります。

## 各機能に対応する Empora のモジュール {#where-each-job-goes-in-empora}

| 相手のページの記載 | Empora のモジュール |
|---|---|
| ほしい物リスト | [ほしい物リスト](/modules/reference/wishlist) |
| サブスクリプション | [定期購入](/modules/reference/subscriptions) |

## 移行方法 {#moving-across}

Empora には、YITH のプラグイン（個別購入）の設定を取り込む機能はありません。設定はモジュールごとに入力し直すことになるため、移行はストアのステージング用のコピーで行うのが最も安全です。

1. YITH のプラグイン（個別購入）で使っている機能を書き出します。上の表を手がかりにし、漏れがないよう、ご自身の設定画面ですべてを確認します。
2. ステージング用のコピーに [Empora をインストール](/getting-started/installation) します。
3. 有料モジュールが必要な機能がある場合は、[ライセンスを有効化](/getting-started/activating-your-license) します。
4. それらの機能のモジュールを [オンにして設定](/modules/configuring-modules) し、これまでの設定をそのつど入力していきます。
5. テスト注文を行い、合計金額、メール、注文の記録を確認します。
6. ステージング用のコピーで YITH のプラグイン（個別購入）を無効化し、もう一度テスト注文を行います。問題がなければ、本番のストアで同じ手順を繰り返します。

## YITH のプラグイン（個別購入）が向いている場合 {#when-yith-plugins-bought-one-by-one-is-the-better-choice}

- 長いカタログと、ほしい物リストの無料版を持つベンダーから、機能ごとに踏み込んだプラグインを1つずつ使いたいストア。
- すでに YITH のプラグインをいくつも使っていて、それらの見た目や動きをそろえておきたいストア。

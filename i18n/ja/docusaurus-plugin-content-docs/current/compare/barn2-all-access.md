---
id: barn2-all-access
title: "Barn2 All Access Pass から Empora への移行"
description: "Barn2 All Access Pass と Empora の違いを、2026-12-08 に相手のページで読み取った価格とともに説明し、WooCommerce ストアを移行する手順を紹介します。"
sidebar_position: 12
keywords:
  - barn2 all access pass alternative
  - move from barn2 all access pass
---

Barn2 のすべてのプラグイン（記載は19個）を使える年間パスで、商品テーブル、フィルター、クイックビュー、割引、レストランの注文受付が含まれます。

**最終確認：2026-12-08。** <a href="https://barn2.com/" rel="noopener noreferrer nofollow" target="_blank">相手のサイトでご自身でも確認できます</a>。両者を並べた比較表は [Empora のサイト](https://empora.aoneahsan.com/compare/barn2-all-access) にあります。

## 相手側の価格 {#what-it-costs-there}

- **1 Site：$399/年。** 19プラグイン、1サイト。<a href="https://barn2.com/wordpress-plugins/all-access/" rel="noopener noreferrer nofollow" target="_blank">情報の出典</a>。
- **5 Sites：$499/年。** 19プラグイン、5サイト。<a href="https://barn2.com/wordpress-plugins/all-access/" rel="noopener noreferrer nofollow" target="_blank">情報の出典</a>。
- **50 Sites：$699/年。** 19プラグイン、50サイト。<a href="https://barn2.com/wordpress-plugins/all-access/" rel="noopener noreferrer nofollow" target="_blank">情報の出典</a>。

Empora 自身のプランは [料金ページ](/pricing) にあります。

## 各機能に対応する Empora のモジュール {#where-each-job-goes-in-empora}

| 相手のページの記載 | Empora のモジュール |
|---|---|
| ダイナミックプライシングと数量割引 | [ダイナミックプライシングと数量割引](/modules/reference/dynamic-pricing) |
| 商品フィルター | [商品フィルター](/modules/reference/product-filters) |

## 移行方法 {#moving-across}

Empora には、Barn2 All Access Pass の設定を取り込む機能はありません。設定はモジュールごとに入力し直すことになるため、移行はストアのステージング用のコピーで行うのが最も安全です。

1. Barn2 All Access Pass で使っている機能を書き出します。上の表を手がかりにし、漏れがないよう、ご自身の設定画面ですべてを確認します。
2. ステージング用のコピーに [Empora をインストール](/getting-started/installation) します。
3. 有料モジュールが必要な機能がある場合は、[ライセンスを有効化](/getting-started/activating-your-license) します。
4. それらの機能のモジュールを [オンにして設定](/modules/configuring-modules) し、これまでの設定をそのつど入力していきます。
5. テスト注文を行い、合計金額、メール、注文の記録を確認します。
6. ステージング用のコピーで Barn2 All Access Pass を無効化し、もう一度テスト注文を行います。問題がなければ、本番のストアで同じ手順を繰り返します。

## Barn2 All Access Pass が向いている場合 {#when-barn2-all-access-pass-is-the-better-choice}

- 商品テーブルから販売したり、レストランの注文を受けたりするストア：これらは Barn2 独自のプラグインで、Empora には商品テーブルのモジュールがありません。
- パスの内容が19個のプラグインに固定され、価格が USD で記載されているベンダーから、割引の管理と商品フィルターを入手したいストア。

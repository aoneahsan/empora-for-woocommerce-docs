---
id: wpswings-bundle
title: "WPSwings のバンドルから Empora への移行"
description: "WPSwings のバンドルと Empora の違いを、2026-12-08 に相手のページで読み取った価格とともに説明し、WooCommerce ストアを移行する手順を紹介します。"
sidebar_position: 13
keywords:
  - wpswings bundle alternative
  - move from wpswings bundle
---

サブスクリプション、ギフトカード、ポイント、ウォレット、返品管理（RMA）、アップセルファネルを別々の Pro プラグインとして販売し、それらを特典バンドルにまとめているプラグインベンダーです。

**最終確認：2026-12-08。** <a href="https://wpswings.com/" rel="noopener noreferrer nofollow" target="_blank">相手のサイトでご自身でも確認できます</a>。両者を並べた比較表は [Empora のサイト](https://empora.aoneahsan.com/compare/wpswings-bundle) にあります。

## 相手側の価格 {#what-it-costs-there}

- **Run Your Entire WooCommerce Store with Just One Bundle：$649。** 表示価格 $919。期間とサイト数の記載なし。<a href="https://wpswings.com/offers/" rel="noopener noreferrer nofollow" target="_blank">情報の出典</a>。
- **Subscriptions Pro + Upsell Funnel Builder Pro：$169。** 表示価格 $218。期間とサイト数の記載なし。<a href="https://wpswings.com/offers/" rel="noopener noreferrer nofollow" target="_blank">情報の出典</a>。
- **Gift Cards Pro + Points and Rewards Pro：$149。** 表示価格 $188。期間とサイト数の記載なし。<a href="https://wpswings.com/offers/" rel="noopener noreferrer nofollow" target="_blank">情報の出典</a>。

Empora 自身のプランは [料金ページ](/pricing) にあります。

## 各機能に対応する Empora のモジュール {#where-each-job-goes-in-empora}

| 相手のページの記載 | Empora のモジュール |
|---|---|
| ギフトカード | [ギフトカード](/modules/reference/gift-cards) |
| サブスクリプション | [サブスクリプション](/modules/reference/subscriptions) |
| 予約 | [予約](/modules/reference/bookings) |
| オーダーバンプとアップセル | [オーダーバンプとアップセル](/modules/reference/upsells) |
| リワードポイント | [リワードポイント](/modules/reference/rewards-points) |

## 移行方法 {#moving-across}

Empora には、WPSwings のバンドルの設定を取り込む機能はありません。設定はモジュールごとに入力し直すことになるため、移行はストアのステージング用のコピーで行うのが最も安全です。

1. WPSwings のバンドルで使っている機能を書き出します。上の表を手がかりにし、漏れがないよう、ご自身の設定画面ですべてを確認します。
2. ステージング用のコピーに [Empora をインストール](/getting-started/installation) します。
3. 有料モジュールが必要な機能がある場合は、[ライセンスを有効化](/getting-started/activating-your-license) します。
4. それらの機能のモジュールを [オンにして設定](/modules/configuring-modules) し、これまでの設定をそのつど入力していきます。
5. テスト注文を行い、合計金額、メール、注文の記録を確認します。
6. ステージング用のコピーで WPSwings のバンドルを無効化し、もう一度テスト注文を行います。問題がなければ、本番のストアで同じ手順を繰り返します。

## WPSwings のバンドルが向いている場合 {#when-wpswings-bundle-is-the-better-choice}

- 返品と返金、ウォレット、会員制、イベントチケットを、同じベンダーから、それぞれ専用ページのある専用プラグインとして使いたいストア。
- 2つずつプラグインを選びたいストア：特典ページでは、名前の付いた組み合わせに価格が付いています。

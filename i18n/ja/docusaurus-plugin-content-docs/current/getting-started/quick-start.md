---
id: quick-start
title: "クイックスタート：5分で始める Empora"
sidebar_label: クイックスタート
description: "Empora for WooCommerce を約5分で使い始めます。プラグインをインストールし、最初のモジュールをオンにして、1つの Empora 管理画面から設定します。"
keywords:
  - empora quick start
  - woocommerce toolkit setup
  - enable woocommerce modules
sidebar_position: 2
---

import compatibility from '@site/src/data/compatibility.json';

# クイックスタート

インストールした直後の状態から、ストアの機能をひとつ設定し終えるまでを、約5分で順に説明します。

## 1. 前提条件を確認する {#1-confirm-prerequisites}

WooCommerce {compatibility.woocommerceMinimum} 以上がインストールされて有効になっていること、そして WordPress {compatibility.wordpressMinimum} 以上と PHP {compatibility.phpMinimum} 以上で動いていることを確認します。満たしていない場合は [インストール](/getting-started/installation) をご覧ください。

## 2. Empora のダッシュボードを開く {#2-open-the-empora-dashboard}

WordPress の管理画面のサイドバーで **Empora** をクリックします。**ホーム** には次の内容が表示されます。

- ライセンスの状態（Free、または有効なプランの名前と利用権）。
- 有効になっているモジュール。
- **ダッシュボードのカード** の設定チェック。まだ設定が必要な項目を知らせます（必要な手順が終わるまで `todo` の印が付きます）。

## 3. 無料モジュールを有効にする {#3-enable-a-free-module}

1. **Empora → モジュール** を開きます。
2. 一覧から **商品フィルター** を探します（無料コアに含まれるモジュールです）。
3. スイッチを **オン** にします。モジュールはすぐに、ストアフロント側の動作を登録します。

## 4. 設定する {#4-configure-it}

1. **Empora → 設定** を開きます。
2. **商品フィルター** タブを選びます。
3. 使いたいフィルターの種類（価格、属性、カテゴリー、評価など）を選んで保存します。

すべてのモジュールの設定は、この1つの設定ページのタブにまとまっています。プラグインは設定をモジュールごとの画面に散らばらせず、1か所にまとめて管理しています。

## 5. ストアフロントで確認する {#5-verify-on-the-storefront}

サイトのショップページかカテゴリーページを開きます。有効にしたフィルターが表示され、ページ全体を再読み込みせずに AJAX で商品を絞り込みます。

## 6. （任意）プレミアムモジュールを使えるようにする {#6-optional-unlock-premium-modules}

ライセンスをお持ちの場合は、[ライセンスを有効化](/getting-started/activating-your-license) してから **Empora → モジュール** に戻り、高度な配送ルール、ギフトカード、サブスクリプションなどのプレミアムモジュールを有効にします。

## 次に読むページ {#what-to-read-next}

- [すべてのモジュール](/modules/overview)：全モジュールの一覧。
- [モジュールの設定](/modules/configuring-modules)：有効化・無効化と、モジュールごとの設定の仕組み。
- [商品フィルターのガイド](/guides/product-filters)：さらに詳しい手順の解説。
- [チームに相談する](/support)：問い合わせ先と、メッセージに書く内容。

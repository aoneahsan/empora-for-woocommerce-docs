---
id: requirements
title: 動作要件と互換性
description: "Empora に必要なバージョンは、WordPress 6.6、WooCommerce 8.0、PHP 8.1 以降です。HPOS への対応、マルチサイト、対応ブラウザー、ホスティングの注意点も説明します。"
keywords:
  - empora requirements
  - woocommerce hpos compatible
  - php 8.1 woocommerce
sidebar_position: 1
---

import compatibility from '@site/src/data/compatibility.json';

# 動作要件と互換性

## 最低バージョン {#minimum-versions}

| 構成要素 | 最低バージョン | 備考 |
|---|---|---|
| WordPress | {compatibility.wordpressMinimum} | 最低バージョンは、プラグインのヘッダーで確認してください。 |
| WooCommerce | {compatibility.woocommerceMinimum} | インストールされ、有効になっている必要があります。{compatibility.woocommerceTestedUpTo} まで動作を確認しています。 |
| PHP | {compatibility.phpMinimum} | 8.2 または 8.3 を推奨します。 |

いずれかが最低バージョンを下回る場合、プラグインはモジュールを有効にしません。WordPress と PHP の要件は、プラグインの有効化を許可する前に WordPress 自身が確認します。WooCommerce は読み込み時に Empora が確認します。WooCommerce がない場合や古すぎる場合、Empora はサイトを壊すことなく、管理画面にお知らせを表示して待機します。

## HPOS（高パフォーマンス注文ストレージ） {#hpos-high-performance-order-storage}

Empora は **HPOS への完全対応** を宣言しています。WooCommerce の高パフォーマンス注文ストレージと Empora は一緒に使えます。注文データを扱う箇所では、プラグインは投稿メタに直接アクセスせず、WooCommerce の CRUD・データ API を使います。**WooCommerce → ステータス** で確認でき、Empora は HPOS 対応として表示されます。

## ホスティングについて {#hosting-notes}

- プラグインが有効化と検証のためにライセンス・アップデートサーバーに接続できるよう、**外部への HTTPS 通信** を許可しておく必要があります。
- 一般的な WooCommerce 向けのホスティング（PHP {compatibility.phpMinimum} 以上、MySQL または MariaDB）で十分です。コアには特別な PHP 拡張は必要ありません。画像やバーコードを生成する一部のモジュールは、一般的な画像処理の拡張が入っている環境のほうがうまく動きます。
- 商品数の多いカタログでは、一括操作（商品の一括編集、商品のインポート/エクスポート）に足りるメモリーを PHP に割り当ててください。

## マルチサイト {#multisite}

Empora は、通常のシングルサイトで動きます。WordPress のマルチサイトでは、ほかの WooCommerce プラグインと同じように、サイトごとに有効化してください。ライセンスのサイト数は、サイトの URL を基準に数えます。

## 対応ブラウザー（管理画面） {#browser-support-admin}

管理パネルは最新の React アプリケーションで、自動で更新される現行のブラウザー（最新版の Chrome、Firefox、Safari、Edge）を対象としています。

## 関連ページ {#related}

- [インストール](/getting-started/installation)
- [アーキテクチャ](/reference/architecture)

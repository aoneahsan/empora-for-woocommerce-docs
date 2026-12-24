---
id: faq
title: "Empora for WooCommerce のよくある質問"
sidebar_label: よくある質問
description: Empora for WooCommerce についてのよくある質問です。ライセンス、WooCommerce と HPOS への対応、無料版とプレミアム版の違い、データの扱い、サポートについて答えます。
keywords:
  - empora faq
  - woocommerce plugin faq
  - do i need a license
sidebar_position: 91
faq: true
last_update:
  date: 2026-12-12
---

import PlanTable from '@site/src/components/PlanTable';

# よくある質問

## WooCommerce は必要ですか？ {#does-this-plugin-require-woocommerce}

はい。WooCommerce 8.0 以上がインストールされ、有効になっている必要があります。

## プラグインを使うのに有料ライセンスは必要ですか？ {#do-i-need-a-paid-license-to-use-the-plugin}

いいえ。コアの8つのモジュールは無料で、ライセンスがなくても期限なく動きます。有料ライセンスが必要になるのは、プレミアムモジュールを有効にするときだけです。

## どのようなライセンスプランがありますか？ {#what-license-plans-are-available}

現在のプラン、価格、モジュール、サイト数の上限は [料金ページ](https://empora.aoneahsan.com/pricing) に載っています。

<PlanTable />

## HPOS（高パフォーマンス注文ストレージ）に対応していますか？ {#is-it-compatible-with-hpos-high-performance-order-storage}

はい。Empora は WooCommerce の HPOS に完全対応していることを宣言しています。**WooCommerce → ステータス** で確認できます。

## 外部サービスにはどのようなデータが送られますか？ {#what-data-is-sent-to-external-services}

初期設定では、ほとんど送られません。無料コアは外部と通信しません。プレミアムのライセンス機能がライセンスサーバーに接続するのは、キーを入力したときだけです。モジュールごとの連携（Square、Klaviyo、SMS など）は、有効にするまでオフのままです。顧客と注文のデータは、それを送信する連携をご自身で有効にしない限り、サイトの中に残ります。開示している内容のすべては [プライバシーとデータ](/reference/privacy-and-data) をご覧ください。

## 1つのライセンスを複数のサイトで使えますか？ {#can-i-use-one-license-on-multiple-sites}

はい。プランのサイト数の上限まで使えます。有効化すると、ライセンスがサイトの URL に結び付けられます。別のサイトのために枠を空けるには、いずれかのサイトを無効化してください。

## たくさんのモジュールを有効にすると、ストアは遅くなりますか？ {#will-enabling-lots-of-modules-slow-my-store-down}

フックとストアフロント側の動作を登録するのは、有効にしたモジュールだけです。無効なモジュールが実行時の負荷を増やすことはありません。必要なものだけを有効にし、残りはオフのままにしてください。

## モジュールやプラグインを無効化すると、データはどうなりますか？ {#what-happens-to-my-data-if-i-disable-a-module-or-the-plugin}

モジュールを無効化してもデータは残るため、後でもう一度有効にできます。プラグインを削除した場合も、ストアのデータは残ります。ただし、**Empora → ダッシュボードのカード** で **アンインストール時に Empora のすべてのデータを削除** をオンにしていた場合は削除されます。このスイッチを使う前に、残したいものはエクスポートしておいてください。

## アップデートはどのように行われますか？ {#how-do-updates-work}

無料版は、WordPress.org に掲載された後はそこからアップデートされます。現時点ではまだ掲載されていません。プレミアム版は同梱の更新機能を使います。ライセンスが有効になると、更新機能がライセンス・アップデートサーバーを確認し、その場でアップデートします。

## サポートはどこで受けられますか？ {#where-do-i-get-support}

無料プランを含むすべてのプランで、同じ窓口を使います。1回の返信で解決できるよう、報告に含める内容を [サポートとお問い合わせ](/support) でご確認ください。

## 無料コアは本当にずっと無料ですか？ {#is-the-free-core-really-free-forever}

はい。無料コアは、ライセンスがなくても期限なくすべての機能を使えます。ライセンスで変わるのは、プレミアムモジュールが使えるようになることだけです。

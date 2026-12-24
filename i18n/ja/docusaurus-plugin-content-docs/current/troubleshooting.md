---
id: troubleshooting
title: "Empora for WooCommerce のトラブルシューティング"
sidebar_label: トラブルシューティング
description: "Empora のメニューがない、プレミアムモジュールが灰色になる、ライセンスを有効化できない、機能が表示されない、キャッシュなど、よくある問題の解決方法です。"
keywords:
  - empora troubleshooting
  - woocommerce plugin not working
  - license not activating
sidebar_position: 90
---

import compatibility from '@site/src/data/compatibility.json';

# トラブルシューティング

## Empora のメニューが表示されない {#the-empora-menu-doesnt-appear}

- **WooCommerce がインストールされ、有効になっている** ことを確認します。WooCommerce がないと、Empora は待機したまま動きません。
- PHP が **{compatibility.phpMinimum} 以上**、WordPress が **{compatibility.wordpressMinimum} 以上** であることを確認します（[動作要件](/reference/requirements) を参照）。
- サーバーのエラーログで、競合するプラグインによる致命的なエラーが出ていないか確認します。

## プレミアムモジュールがグレー表示になっている、または見当たらない {#a-premium-module-is-greyed-out--missing}

- そのモジュールがプランに含まれていません。**Empora → プラン** を開き、利用権の一覧を確認してください。使えるようになるのは、一覧に載っているモジュールだけです。
- アップグレードした直後なら、次のライセンス検証を待つか、**Empora → プラン** を再読み込みして利用権を更新してください。

## ライセンスを有効化できない {#license-wont-activate}

| メッセージ | 原因 | 対処 |
|---|---|---|
| ライセンスキーが無効です | 入力ミス、または別のアカウントのキー | [ダッシュボード](https://empora.aoneahsan.com/dashboard/license) からコピーし直します。 |
| ライセンスの上限に達しました | サイトの枠をすべて使っている | 使っていないサイトを無効化するか、プランをアップグレードします。 |
| リクエストの失敗／タイムアウト | サーバーからライセンス API に接続できない | `empora-api.aoneahsan.com` への外部 HTTPS 通信を許可します。 |

[ライセンスの有効化](/getting-started/activating-your-license) もご覧ください。

## ダッシュボードに `todo` が表示され続ける {#a-todo-keeps-showing-on-the-dashboard}

ダッシュボードの設定チェックは、必要な設定が残っていることを知らせます。印の付いた項目を開くと、その設定を済ませる画面（オンボーディングの手順、セキュリティ定数、連携のキーなど）へのリンクがあります。条件を満たすと、項目は `ok` に変わります。

## ストアフロントで機能が表示されない {#storefront-feature-doesnt-render}

- モジュールが **有効**（モジュールの一覧）で、**設定済み**（設定タブ）であることを確認します。
- テーマが WooCommerce のテンプレートを上書きしている可能性があります。テーマによる WooCommerce テンプレートの上書きを確認してください。
- **ページ全体のキャッシュ** が古いマークアップを返していることがあります。AJAX のエンドポイント（商品フィルターのリクエストなど）をキャッシュの対象から外してください。

## 変更が反映されない {#changes-dont-take-effect}

- 設定を変更した後は、オブジェクトキャッシュやページキャッシュを消去します。
- 管理画面をスーパーリロードし（React の管理画面がキャッシュした表示を保持していることがあります）、**設定** を再読み込みします。

## 連携（Square、Klaviyo、SMS など）が同期しない {#integration-square-klaviyo-sms--not-syncing}

- そのモジュールの設定タブで、認証情報をもう一度確認します。
- 連携先のエンドポイントへの外部 HTTPS 通信が許可されていることを確認します（エンドポイントは [プライバシーとデータ](/reference/privacy-and-data) を参照）。
- モジュールに診断やログの画面があれば、確認します。

## それでも解決しない場合 {#still-stuck}

- 無料プランを含むすべてのプランのサポート：[サポートとお問い合わせ](/support)。
- プレミアムのサポートとお問い合わせ：[empora.aoneahsan.com/support](https://empora.aoneahsan.com/support)。

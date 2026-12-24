---
id: privacy-and-data
title: プライバシーとデータの扱い
description: "Empora プラグインが何を、どこに、いつ送るのかを説明します。ライセンスの確認、リアルタイム更新、ご自身でオンにした連携、そしてサイトの中に残るストアのデータです。"
keywords:
  - empora privacy
  - woocommerce gdpr
  - plugin data handling
  - third party endpoints
sidebar_position: 5
---

# プライバシーとデータの扱い

このページは、プラグイン自体のプライバシーポリシーでの開示内容を写したものです（正式な版は、プラグインの `readme.txt` に同梱されているほか、[empora.aoneahsan.com/privacy](https://empora.aoneahsan.com/privacy) にあります）。原則として、データをどこかへ送信する連携をご自身で有効にしない限り、**ストアのデータはサイトの中に残ります**。

2026年11月6日に、ポリシーをコードと照らし合わせて訂正しました。[プラグインが送るものと、一度も送っていなかったもの](/changelog/update-screen-and-corrected-policies-2026-11-06) は、リリースノートに記載しています。

## サイトの外に一切出ないもの {#what-never-leaves-your-site}

顧客の個人データ、注文の詳細、商品カタログ、ストアの設定は、ご自身の WordPress 環境に保存され、作者のサーバーに送信されることは **一切ありません**。サイトの外に出る顧客や注文のデータは、ご自身でオンにした第三者の連携を通じて、ご自身が送り出すものだけです（たとえば、注文を Klaviyo に同期する場合）。

## 1. ライセンスの有効化と検証（プレミアムのみ） {#1-license-activation--validation-premium-only}

- **エンドポイント：** `https://empora-api.aoneahsan.com`
- **タイミング：** 管理者が **Empora → プラン** でライセンスを有効化したときと、定期的な再検証のときだけです。
- **送信するデータ：** ライセンスキー、サイトの URL、サイト名、WordPress のバージョン、WooCommerce のバージョン、PHP のバージョン、プラグインのバージョン。
- **目的：** ライセンスを確認し、このサイトがどのプレミアムモジュールを有効にできるかを判断するためです。
- **オプトアウト：** ライセンスキーを入力しないでください。キーがなければ、プラグインはここへ一切通信せず、無料コアはすべての機能が動きます。

## 2. ファイルはサイトの中に残ります {#2-file--media-uploads-premium-features-only}

プラグインが作成する請求書と、買い物客が商品に添付したファイルは、ご自身のサイトのアップロードフォルダーに保存されます。プラグインが、当社やストレージサービスにファイルを送ることはありません。

### Web サイトのホワイトラベルのページと確認ページ {#the-websites-white-label-and-verify-pages}

これはプラグインではなく、Web サイトについての説明です。[ホワイトラベルのページ](https://empora.aoneahsan.com/white-label) と [確認ページ](https://empora.aoneahsan.com/verify-license) は、お使いのブラウザーから当社のライセンスサービスに接続し、価格、見積もり、ライセンスの確認結果を取得します。そのため、IP アドレスとそれらのリクエストがライセンスサービスに届きます。お支払いを始めると、振込先の詳細を記載した当社の決済ページが開き、Wise の銀行振込でお支払いいただきます。ホワイトラベルの購入者の注文で保管される内容は、Web サイトの [プライバシーポリシー](https://empora.aoneahsan.com/privacy)（2.6項）に記載しています。

## 3. モジュールごとの第三者連携（初期設定ではオフ） {#3-per-module-third-party-integrations-off-by-default}

これらは、モジュールを有効にして認証情報を設定するまでオフのままです。送信される内容は、モジュールによって異なります。

| 連携 | エンドポイント | データ |
| --- | --- | --- |
| Square | `connect.squareup.com` | 商品と在庫の同期。 |
| Klaviyo | `a.klaviyo.com` | 顧客と注文のイベント。 |
| Google Listings & Ads | Google | 商品フィードの同期。 |
| 多通貨の為替レート | exchangerate-api.com / openexchangerates.org | 通貨コードの一覧のみ。ストアのデータは送りません。 |
| ソーシャルログイン | OAuth プロバイダー | お客様がソーシャルログインを選んだときの、標準的な OAuth のやり取り。 |
| リアルタイム更新 | Pusher Channels、Ably、またはご自身の Soketi サーバー | チャットやオークションに変化があったという合図のみ。メッセージ、入札額、名前は送りません。訪問者のブラウザーが接続するため、IP アドレスは相手に伝わります。 |
| SMS | Twilio など | メッセージ本文と宛先の電話番号。SMS を有効にした場合のみ。 |

## 4. テレメトリーと分析 {#4-telemetry--analytics}

このリリースには、利用状況の分析機能は組み込まれて **いません**。後からテレメトリーを追加する場合は、初期設定ではオプトイン（同意した場合のみ有効）とし、このページとプラグインで開示します。

## 5. Empora アカウントに接続するアプリ（追加するまではオフ） {#5-apps-you-connect-to-your-empora-account-off-until-you-add-one}

これはプラグインではなく、Empora アカウントについての説明です。[アクセスキー](../developers/access-keys.md)、Claude や ChatGPT などの [接続したアシスタント](../developers/assistants.md)、[Webhook のアドレス](../developers/webhooks.md) が受け取るのは、アカウントのうちチェックを入れた項目だけです。ライセンス、ライセンスを有効化したサイト、プラン、そしてストアの接続と、概要に表示される合計値です。ライセンスキー、ストアの接続に使う WooCommerce のキー、カード情報、買い物客に関する情報は、何にチェックを入れても送信されません。データは、それぞれを運用している相手、つまりアシスタントの開発元か、ご自身のサーバーに送られます。どれも追加するまでは存在せず、削除すればその時点で止まります。

## GDPR とコンプライアンスについて {#gdpr--compliance-notes}

- ストアと顧客のデータはサイトの中に残るため、そのデータの管理者は引き続きお客様ご自身です。
- 連携を有効にした場合、その提供元は、送信したデータの処理者（または独自の管理者）となります。各提供元の規約をご確認ください。
- 有効にした連携は、ご自身のストアのプライバシーポリシーに記載してください。そうすることで、お客様への開示内容が実態と一致します。

## 正式な情報源 {#canonical-sources}

- プラグインのプライバシーポリシー：`readme.txt` に同梱されているほか、[empora.aoneahsan.com/privacy](https://empora.aoneahsan.com/privacy) にあります。
- 作者のプライバシーポリシー：[zaions.com/privacy](https://zaions.com/privacy)。

## 関連ページ {#related}

- [ライセンス API](/reference/license-api)
- [よくある質問](/faq)

---
id: index
title: 開発者向けの Empora
sidebar_label: 概要
description: スクリプト、Claude や ChatGPT、ご自身のサーバーから、Empora のライセンス、サイトの有効化、プラン、ストアの接続にアクセスできます。アカウントは2段階認証ログインで守られます。
slug: /developers
sidebar_position: 1
keywords:
  - empora api
  - empora mcp server
  - empora webhooks
  - woocommerce licence api
  - empora access key
last_update:
  date: 2026-11-21
---

# 開発者向けの Empora

**Empora アカウントには、ご自身で接続したツールからアクセスできます。** アクセスキーを使うスクリプトやスプレッドシート、Claude や ChatGPT などのアシスタント、そして変更のたびに Webhook で知らせを受け取るご自身のサーバーです。3つとも、アカウントの **設定 → [ほかのアプリ](https://empora.aoneahsan.com/dashboard/settings?tab=apps)** で設定でき、Free を含むすべてのプランで使えます。

どれも、チェックを入れた項目にだけ、ご自身のアカウントの範囲でアクセスします。ストアそのものには、どれもアクセスできません。買い物客、注文、商品はご自身の WordPress データベースに残り、ここで説明する仕組みがそれを変えることはありません。

## 3つの接続方法 {#three-ways-in}

| やりたいこと | 使うもの | ページ |
|---|---|---|
| ライセンスとストアの接続を、スクリプト、スプレッドシート、レポートで読み取る | アクセスキーと API | [アクセスキー](./access-keys.md)、[API](./api.md) |
| Claude、ChatGPT、Claude Code、Cursor にライセンスと接続の管理を任せる | アシスタント用の Empora のアドレス | [アシスタント](./assistants.md) |
| ライセンス、サイト、プラン、接続が変わったことを、ご自身のシステムで知る | Webhook のアドレス | [Webhook](./webhooks.md) |

3つとも、ご本人として動作します。キーやアシスタントにできるのは、ご自身がアカウントでできることの範囲内に限られます。受け取るのはチェックを入れた項目だけなので、たいていはそれよりも狭い範囲になります。

## 外部のアプリがアクセスできる範囲 {#what-an-outside-app-can-reach}

対象はアカウントの4つの項目で、どれも内容をすべて読み取れます。変更は小さなものが2つだけ許可されており、そのほかに、必ずご自身の承認を待つ削除が1つあります。

| 項目 | 読み取り | 変更 |
|---|---|---|
| **ライセンス** | 各ライセンスのプラン、状態、有効期限、利用できるサイト数 | なし |
| **サイト** | 各ライセンスが有効化されている場所と、WordPress、WooCommerce、Empora のバージョン | サイトの無効化（ライセンスのその枠が空きます） |
| **プランとお支払い** | プラン、その状態、次の更新日 | なし |
| **ストアの接続** | ダッシュボードに接続したストア：名前、アドレス、最終同期、表示される合計 | 接続の名前の変更。接続解除の依頼 |

ストアの接続解除は、どのアプリからのリクエストであっても、Empora 上でご自身が10分以内に承認するまで行われません。アプリが受け取るのは、ご自身に渡すためのリンクだけです。[削除が承認を待つ仕組み](./api.md#removals-wait-for-you)。

### 決してアクセスできないもの {#what-it-never-reaches}

何にチェックを入れても、次のものがキー、アシスタント、Webhook を通じて Empora のサーバーの外に出ることはありません。

- ライセンスキー（プラグインに貼り付けるもの）
- Empora がストアの接続用に保管している WooCommerce のキー
- 買い物客、注文、住所（これらはご自身のストアに残ります）
- カード情報（Polar が保管しています）と、Google のログイン
- ほかの人のアカウント

サーバーがフィールドを送るのは、そのフィールドが項目ごとに決められた一覧に名前で載っている場合だけです。後からテーブルに新しい列が追加されても、意図してその一覧に加えるまでは、誰にも届きません。

## アドレス一覧 {#the-addresses}

| 内容 | アドレス |
|---|---|
| API | `https://empora-api.aoneahsan.com/api/v1` |
| その OpenAPI 記述 | [`/api/v1/openapi.json`](https://empora-api.aoneahsan.com/api/v1/openapi.json)（[Markdown](https://empora-api.aoneahsan.com/api/v1/openapi.md) 版もあり） |
| アシスタント用のアドレス（MCP） | `https://empora-api.aoneahsan.com/mcp` |
| すべてを設定する場所 | [設定 → ほかのアプリ](https://empora.aoneahsan.com/dashboard/settings?tab=apps) と [設定 → セキュリティ](https://empora.aoneahsan.com/dashboard/settings?tab=security) |

OpenAPI ファイルは、サーバーがルートを登録するときと同じ一覧から作られるため、両者が食い違うことはありません。キーは不要です。

## プランごとの上限 {#limits-on-each-plan}

| プラン | アクセスキー | 1日あたりのリクエスト数 | Webhook のアドレス | アシスタントの接続 |
|---|---|---|---|---|
| Free | 5 | 5,000 | 3 | 3 |
| Starter | 25 | 50,000 | 20 | 10 |
| Professional | 25 | 50,000 | 20 | 10 |
| Business | 25 | 50,000 | 20 | 10 |
| Enterprise | 50 | 100,000 | 40 | 25 |

キーまたはアシスタントからの呼び出しはすべてリクエストとして数えられ、UTC の午前0時にリセットされます。上限を超えた呼び出しには、再び利用できる時刻とともに `429` が返され、料金は発生しません。ほかのアプリの上部にある **プランに対する利用状況** には、ご自身のアカウントの数値が表示されます。Empora が実際に適用するのは、その数値です。

## キーとシークレットは本人確認が済むまで表示されません {#keys-and-secrets-stay-hidden}

Empora がアクセスキーや Webhook の署名シークレットを作成・表示するのは、Google でのログインから10分以内の場合だけです。[2段階認証ログイン](./two-factor.md) がオンの場合は、そのログインでスマートフォンのコードを入力していることも必要です。記憶されたブラウザーは、コードの入力として扱われません。どちらかが欠けている場合、Empora は先に進む前に本人確認を求めます。

## プラグインの REST API とは別のものです {#not-the-plugin-api}

このセクションで説明する内容は、すべて `empora-api.aoneahsan.com` にある **Empora アカウント** とやり取りします。ストアの WordPress プラグインには `/wp-json/aiowc/v1` の下に独自の内部ルートがあり、これはプラグインの管理画面のためのもので、外部から使うことは想定していません。これらは [REST API](../reference/rest-api.md) で説明しています。

## このセクションのページ {#in-this-section}

- [アクセスキー](./access-keys.md)：キーの作成、再表示、置き換え、削除と、古いキーからの移行。
- [API](./api.md)：すべてのルートと、`curl` の例、それぞれの応答。
- [アシスタント](./assistants.md)：Claude、ChatGPT、Claude Code、Cursor の接続と、それぞれにできること。
- [Webhook](./webhooks.md)：すべてのイベント、配信のサンプル、Node と PHP での署名の検証。
- [2段階認証ログイン](./two-factor.md)：設定方法、リカバリーコード、記憶されたブラウザー、スマートフォンをなくしたとき。
- [開発者向けの更新履歴](./changelog.md)：ここで何がいつ変わったか。

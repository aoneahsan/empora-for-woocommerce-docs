---
id: changelog
title: 開発者向けの更新履歴
description: Empora API、アシスタント用のアドレス、Webhook、2段階認証ログインの変更を新しい順に掲載し、それぞれがアカウントに反映された日付を記載しています。
sidebar_position: 7
keywords:
  - empora api changelog
  - empora webhooks changes
last_update:
  date: 2026-12-24
---

# 開発者向けの更新履歴

**API、アシスタント用のアドレス、Webhook、2段階認証ログインの変更を、新しい順に掲載しています。** 各項目には、アカウントに反映された日付を記載しています。プラグインのリリースには、別に [更新履歴](/changelog) があります。

## 2026-12-24 {#2026-12-24}

API は `https://api.emporacommerce.com` に移りました。アシスタントの接続先は `https://api.emporacommerce.com/mcp` です。以前のアドレスも引き続きすべてのリクエストに応答します。[何をいつ変更するか](./move-to-the-new-api-address.md)。

## 2026-11-21 {#2026-11-21}

すべてのプランで、ご自身で接続したツールから Empora アカウントにアクセスできるようになりました。

- **[アクセスキー](./access-keys.md)。** `em_pat_` で始まるキーで、それぞれチェックを入れた項目にだけアクセスします。有効期限は30日、90日、365日のいずれかで、読み取りだけを行うキーは無期限にもできます。これより前に作成したキーは **古いキー** に表示され、置き換えるか削除するまで使えます。
- **[API](./api.md)**（`https://api.emporacommerce.com/api/v1`）：ライセンス、サイト、プラン、ストアの接続の読み取り、サイトの無効化、接続の名前の変更、そしてストアの接続解除の依頼ができます。接続解除はご自身の承認を待ちます。`/api/v1/openapi.json` に OpenAPI 3.1 で記述しています。
- **[アシスタント](./assistants.md)。** Claude、ChatGPT、Claude Code、Cursor が `https://api.emporacommerce.com/mcp` に接続します。ツールは11個で、チェック項目はキーと同じです。
- **[Webhook](./webhooks.md)。** ライセンス、サイト、プラン、ストアの接続に関する16種類のイベントを、Standard Webhooks の形式で署名して送ります。再試行は約1日にわたり、配信ログは30日間残ります。
- **[2段階認証ログイン](./two-factor.md)。** Google の後にスマートフォンのコードを入力します。リカバリーコードは10個で、信頼できるブラウザーでは、選んだ場合に7日間コードを省略できます。
- **プランごとの上限**：キー、1日あたりのリクエスト数、Webhook のアドレス、アシスタントの接続の上限です。[概要](./index.md#limits-on-each-plan) に掲載しています。

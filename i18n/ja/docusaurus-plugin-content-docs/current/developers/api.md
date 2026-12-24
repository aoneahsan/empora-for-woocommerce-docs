---
id: api
title: "Empora API：ルートと使用例"
sidebar_label: Empora API
description: "Empora API のすべてのルートを、curl の例と実際の応答とともに紹介します。ライセンス、サイト、プラン、ストア接続の読み取り、サイトの無効化、接続名の変更ができます。"
sidebar_position: 3
keywords:
  - empora api
  - empora rest api
  - woocommerce licence api
  - empora openapi
  - deactivate licence site api
last_update:
  date: 2026-11-21
---

# Empora API

**Empora API は、ご自身のライセンス、それらが有効化されているサイト、プラン、ストアの接続を読み取り、サイトの無効化と接続の名前の変更という2つの変更を行います。** ストアの接続解除は依頼でき、依頼は Empora 上でご自身の承認を待ちます。API のアドレスは次のとおりです。

```text
https://empora-api.aoneahsan.com/api/v1
```

以下のすべてのルートは JSON を返し、キーが属するアカウントにだけアクセスします。ほかの人のアカウントにあるデータには、`403` ではなく必ず `404` が返されるため、キーはそのデータが存在することさえ知ることができません。

機械で読める記述は [`/api/v1/openapi.json`](https://empora-api.aoneahsan.com/api/v1/openapi.json)（OpenAPI 3.1、[Markdown](https://empora-api.aoneahsan.com/api/v1/openapi.md) 版もあり）です。キーは不要です。ルートと同じ一覧から作られているため、このページにあってそちらにないルートがあれば、それはこのページの誤りです。

## リクエストの認証 {#signing-requests}

[アクセスキー](./access-keys.md) を Bearer トークンとして送信します。

```bash
export EMPORA_KEY='em_pat_…'

curl -s https://empora-api.aoneahsan.com/api/v1/licences \
  -H "Authorization: Bearer $EMPORA_KEY"
```

キーがない、削除された、期限切れ、または入力を誤ったキーの場合は、`401` が返されます。

```json
{
  "success": false,
  "error": {
    "code": "UNAUTHENTICATED",
    "message": "Send an access key as a bearer token: Authorization: Bearer em_pat_…"
  }
}
```

API が受け付けるのはキーだけです。ブラウザーでのダッシュボードへのログインはここでは使えず、ライセンスキーも使えません。

## 返される内容 {#what-comes-back}

1件のデータは `data` の中に返されます。

```json
{ "success": true, "data": { "id": 4182, "plan": "professional" } }
```

一覧は `data` の中に配列で返され、次のページのカーソルが `meta` に入ります。

```json
{ "success": true, "data": [ { "id": 4182 } ], "meta": { "next_cursor": null } }
```

日時は、オフセット付きの ISO 8601 形式です（例：`2026-11-21T09:14:03+00:00`）。値のないフィールドは省略されず、`null` になります。同じ項目の応答には、常に同じフィールドが含まれます。

## エラー {#errors}

エラーはすべて同じ形式です。

```json
{
  "success": false,
  "error": {
    "code": "SCOPE_REQUIRED",
    "message": "This key was not given that. Make a new key and tick it.",
    "details": { "scope": "stores:write" }
  }
}
```

| ステータス | `code` | 発生する場合 |
|---|---|---|
| 401 | `UNAUTHENTICATED` | キーがない、またはキーが削除済み、期限切れ、本物のキーではない |
| 403 | `SCOPE_REQUIRED` | このルートに必要なチェックがキーに与えられていない。`details.scope` にその名前が入ります |
| 404 | `NOT_FOUND` | その ID のものがアカウントにない |
| 422 | `VALIDATION_FAILED` | パラメーターまたは本文が正しくない。`details` にどれかが示されます |
| 422 | `INVALID_CURSOR` | カーソルが、この一覧のために Empora が発行したものではない、または発行から15分を過ぎている |
| 429 | `DAILY_REQUEST_LIMIT` | プランの本日のリクエスト数を使い切った |
| 429 | `TOO_MANY_REQUESTS` | 1つのアドレスから1分間に120件を超えるリクエストがあった |

`message` ではなく `code` を読んでください。コードは変わりませんが、メッセージは人が読むためのもので、言い回しが変わることがあります。

## 結果のページ分け {#pages-of-results}

一覧は新しい順に、1ページ20件で返されます。`limit` で最大50件まで指定できます。`meta.next_cursor` が文字列の場合は、それを `cursor` として渡すと次のページを取得できます。`null` の場合は、それが最後のページです。

```bash
curl -s "https://empora-api.aoneahsan.com/api/v1/sites?limit=50&cursor=$NEXT" \
  -H "Authorization: Bearer $EMPORA_KEY"
```

カーソルの有効期間は15分で、1つの一覧に属します。ほかの一覧に使い回すことも、中身を読み取ることもできません。

## レート制限 {#rate-limits}

有効なキーで行った呼び出しは、チェックが足りずに拒否されたものも含めて、すべてプランの **1日あたりのリクエスト数** に数えられます。カウントは UTC の午前0時にリセットされます。各応答には、次のヘッダーが含まれます。

| ヘッダー | 内容 |
|---|---|
| `RateLimit-Limit` | プランの1日あたりのリクエスト数 |
| `RateLimit-Remaining` | 本日の残り |
| `RateLimit-Reset` | UTC の午前0時までの秒数 |

上限を超えると、秒単位の `Retry-After` と `details.resets_at` を含む `429` が返されます。料金は発生せず、リクエストが順番待ちに入ることもありません。リセット後にもう一度呼び出してください。プランごとの数値は [プランごとの上限](./index.md#limits-on-each-plan) にあります。

## アカウント {#your-account}

### `GET /account` {#get-account}

お名前、プラン、このキーでできること、プランの上限に対する本日の利用状況を返します。どのキーでも呼び出せます。応答の例は [キーでできることを確認する](./access-keys.md#checking-what-a-key-can-do) にあります。

## ライセンス {#licences}

**ライセンス：読み取り**（`licences:read`）が必要です。

### `GET /licences` {#get-licences}

ライセンスを新しい順に返します。

```bash
curl -s https://empora-api.aoneahsan.com/api/v1/licences \
  -H "Authorization: Bearer $EMPORA_KEY"
```

```json
{
  "success": true,
  "data": [
    {
      "id": 4182,
      "plan": "professional",
      "status": "active",
      "expires_at": "2027-11-21T09:14:03+00:00",
      "max_sites": 1,
      "active_sites": 1,
      "created_at": "2025-11-21T09:12:40+00:00"
    }
  ],
  "meta": { "next_cursor": null }
}
```

`status` は `active`、`expired`、`suspended`、`revoked` のいずれかです。有効期限のないライセンスでは、`expires_at` は `null` です。`active_sites` は、現在そのライセンスで有効化されているサイトの数です。ライセンスキーそのものが応答に含まれることはありません。

### `GET /licences/{id}` {#get-licence}

1つのライセンスを、同じ形式で返します。

## サイト {#sites}

読み取りには **サイト：読み取り**（`sites:read`）が必要です。

### `GET /sites` {#get-sites}

ライセンスが有効化されている場所を、新しい順に返します。`licence_id` を付けると、1つのライセンスのサイトだけを返します。

```bash
curl -s "https://empora-api.aoneahsan.com/api/v1/sites?licence_id=4182" \
  -H "Authorization: Bearer $EMPORA_KEY"
```

```json
{
  "success": true,
  "data": [
    {
      "id": 9031,
      "licence_id": 4182,
      "site_url": "https://shop.example.com",
      "site_name": "Harbour Tea Co.",
      "wp_version": "6.8.3",
      "wc_version": "10.3.0",
      "plugin_version": "1.0.0",
      "is_active": true,
      "activated_at": "2026-02-03T11:20:15+00:00",
      "last_validated_at": "2026-11-21T06:00:02+00:00"
    }
  ],
  "meta": { "next_cursor": null }
}
```

バージョンは、プラグインが最後に確認を行ったときに報告したものです。そのため、ストアの実際の状態より1日遅れていることがあります。

### `POST /sites/{id}/deactivate` {#deactivate-site}

**サイト：サイトを無効化**（`sites:write`）が必要です。ダッシュボードの **無効化** と同じく、ライセンスにあるそのサイトの枠を空けます。そのサイトのプラグインは、再び有効化されるまで、このライセンスに対する検証を行わなくなります。ストア自体のデータには手を付けません。

```bash
curl -s -X POST https://empora-api.aoneahsan.com/api/v1/sites/9031/deactivate \
  -H "Authorization: Bearer $EMPORA_KEY"
```

応答は、`"is_active": false` になったサイトです。すでに無効になっているサイトを無効化しても何も変わらず、同じ応答が返されます。

## プランとお支払い {#plan}

### `GET /plan` {#get-plan}

**プランとお支払い：読み取り**（`plan:read`）が必要です。

```bash
curl -s https://empora-api.aoneahsan.com/api/v1/plan \
  -H "Authorization: Bearer $EMPORA_KEY"
```

```json
{
  "success": true,
  "data": {
    "plan": "professional",
    "status": "active",
    "current_period_end": "2026-12-21T09:14:03+00:00",
    "cancel_at_period_end": false,
    "pending_plan": null
  }
}
```

有料プランのないアカウントでは、`"status": "none"` とそのプラン（通常は `free`）が返されます。`pending_plan` は、後から適用されることがすでに決まっているプランの変更を示し、ない場合は `null` です。カード情報がここに含まれることはありません。カード情報は Polar が保管しています。

## ストアの接続 {#stores}

読み取りには **ストアの接続：読み取り**（`stores:read`）が必要です。

### `GET /stores` {#get-stores}

ダッシュボードに接続したストアを、新しい順に返します。

```bash
curl -s https://empora-api.aoneahsan.com/api/v1/stores \
  -H "Authorization: Bearer $EMPORA_KEY"
```

```json
{
  "success": true,
  "data": [
    {
      "id": 311,
      "name": "Harbour Tea Co.",
      "url": "https://shop.example.com",
      "status": "connected",
      "last_sync_at": "2026-11-21T08:00:11+00:00",
      "last_sync_status": "ok",
      "totals": { "orders": 12, "revenue": 340.5 },
      "created_at": "2026-03-14T16:41:09+00:00"
    }
  ],
  "meta": { "next_cursor": null }
}
```

`totals` には、概要でそのストアについて表示される集計値が入ります。数値だけで、最大20個です。最初の同期の前は `null` です。どの数値が入るかは、ストアが報告した内容によって変わります。買い物客の名前、メールアドレス、そのほかの情報がこのフィールドで送られることはありません。数値でないものはすべて取り除かれます。Empora がこの接続のために保管している WooCommerce のキーが、応答に含まれることはありません。

### `GET /stores/{id}` {#get-store}

1つのストアの接続を、同じ形式で返します。

### `PATCH /stores/{id}` {#rename-store}

**ストアの接続：接続の名前を変更**（`stores:write`）が必要です。変わるのは Empora 上の名前だけで、ストア自体には手を付けません。

```bash
curl -s -X PATCH https://empora-api.aoneahsan.com/api/v1/stores/311 \
  -H "Authorization: Bearer $EMPORA_KEY" \
  -H "Content-Type: application/json" \
  -d '{"name": "Harbour Tea, wholesale"}'
```

名前は1〜120文字で、HTML はすべて取り除かれます。応答は、新しい名前になった接続です。

### `DELETE /stores/{id}` {#disconnect-store}

**ストアの接続：ストアの接続を解除**（`stores:delete`）が必要です。これで接続が解除されるわけではありません。依頼を送り、ご自身宛てのリンクとともに `202` を返します。

```bash
curl -s -X DELETE https://empora-api.aoneahsan.com/api/v1/stores/311 \
  -H "Authorization: Bearer $EMPORA_KEY"
```

```json
{
  "success": true,
  "data": {
    "ref": "rq_4hx9t2mk7qv3bn8wz6pc1jfd",
    "status": "waiting",
    "kind": "store",
    "asked_by": "Monthly sales sheet",
    "preview": {
      "store": "Harbour Tea Co.",
      "url": "https://shop.example.com",
      "connected_at": "2026-03-14T16:41:09+00:00"
    },
    "confirm_url": "https://empora.aoneahsan.com/dashboard/confirm/rq_4hx9t2mk7qv3bn8wz6pc1jfd",
    "expires_at": "2026-11-21T09:24:03+00:00",
    "note": "Nothing happens unless you say yes here."
  }
}
```

## 削除はご自身の承認を待ちます {#removals-wait-for-you}

キーやアシスタントが依頼した削除は、あくまでリクエストです。Empora にログインした状態で `confirm_url` を開き、なくなるものと残るものを確認します。

- **なくなるもの：** そのストアとダッシュボードの接続、Empora がそのストア用に保管している WooCommerce のキー（完全に削除されます）、概要に表示されるそのストアの合計。
- **残るもの：** ストア（その注文、顧客、商品を含む）、そのストアの Empora プラグイン、そしてライセンス。

そのうえで、**接続を解除** または **接続を維持** を選びます。キーもアシスタントも、ご自身の代わりに答えることはできません。リクエストの有効期間は10分で、それを過ぎると期限切れになり、何も変わりません。まだ承認待ちのリクエストは、ほかのアプリの上部にも表示されます。

### `GET /removals/{ref}` {#get-removal}

このアカウントが行ったリクエストに回答があったかどうかを返します。どのキーでも呼び出せます。

| `status` | 意味 |
|---|---|
| `waiting` | まだ誰も回答しておらず、10分もたっていない |
| `done` | 承認され、ストアの接続が解除された |
| `kept` | 拒否された。何も変わっていない |
| `gone` | 承認されたが、接続はすでになくなっていた |
| `expired` | 10分以内に誰も回答しなかった。何も変わっていない |

## API が決して返さないもの {#what-the-api-never-serves}

- ライセンスキーと、ストアの接続に使われる WooCommerce のキー。
- 買い物客や注文に関する情報。これらはストアにあり、API にはそこへのルートがありません。
- カード情報や Google のログイン。
- ほかの人のライセンス、サイト、ストア。
- このページにある3つ以外のアカウントの変更。ライセンスの新規作成、プランの変更、アカウントの削除はできません。

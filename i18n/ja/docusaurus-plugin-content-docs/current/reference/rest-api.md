---
id: rest-api
title: "内部の REST ルート：ダッシュボードとプラグイン"
sidebar_label: REST API
description: "Empora ダッシュボードのアカウント用ルートと、プラグイン内部の aiowc/v1 REST 名前空間のリファレンスです。スクリプト向けの公開 API の場所も案内します。"
keywords:
  - empora rest api
  - woocommerce plugin rest
  - laravel api
  - empora public api
sidebar_position: 3
---

# REST API

Empora は2つの REST の窓口を公開しています。**バックエンドのアカウント・お支払い API**（Laravel）と、**プラグイン内部の REST 名前空間**（WordPress）です。

:::note 対象読者
これは開発者とインテグレーター向けのリファレンスです。日々のストア管理で、これらを直接呼び出す必要はありません。管理画面とダッシュボードが代わりに呼び出します。
:::

## バックエンドのアカウント API（Laravel） {#backend-account-api-laravel}

ベース URL：`https://empora-api.aoneahsan.com/api`。すべてのルートは `v1` でバージョン管理されています。

:::tip ご自身のスクリプトには公開 API を使ってください
このセクションのルートは Empora のダッシュボードのためのもので、ダッシュボード専用のログインが必要です。スクリプト、アシスタント、ご自身のサーバーからライセンス、サイト、プラン、ストアの接続を読み取るには、[アクセスキー](../developers/access-keys.md) を使って [公開 API](../developers/api.md) を利用してください。公開 API はルートごとにドキュメントがあり、OpenAPI で記述されていて、キーに許可した範囲にだけアクセスできます。
:::

### 認証 {#auth}

ダッシュボードへのログインには Google を使います。メールアドレスとパスワードによるログインはありません。

| メソッド | パス | 用途 |
|---|---|---|
| `POST` | `/v1/auth/google` | Google でログインします。 |
| `POST` | `/v1/auth/logout` | このログインを終了します。 |
| `GET` | `/v1/auth/user` | 現在のユーザーのプロフィール。 |
| `PATCH` | `/v1/auth/user` | プロフィールを更新します。 |

### ライセンス（アカウント単位、トークンが必要） {#licenses-account-scoped-token-required}

| メソッド | パス | 用途 |
|---|---|---|
| `GET` | `/v1/user/licenses` | ライセンスの一覧を取得します。 |
| `GET` | `/v1/user/licenses/{id}` | 1つのライセンスと、接続済みのサイト。 |
| `POST` | `/v1/user/licenses/{id}/deactivate-site` | 接続済みのサイトを解放します。 |

### サブスクリプション（トークンが必要） {#subscription-token-required}

| メソッド | パス | 用途 |
|---|---|---|
| `GET` | `/v1/user/subscription` | 現在のサブスクリプションの状態（プラン、ステータス、更新日）。 |

:::note 決済は Empora のアカウントサイトで行います
このプラグインの REST 名前空間では、支払いを受け付けません。プランは [Empora の料金ページ](/pricing) から購入でき、Polar がホストする決済ページが開きます。上のサブスクリプションのエンドポイントは、その結果としてのアカウントのプランとステータスを返すので、ライセンスで何が使えるかを確認できます。
:::

### アップデートとヘルスチェック {#updates--health}

| メソッド | パス | 用途 |
|---|---|---|
| `GET` | `/v1/updates/check` | プレミアム版プラグインの更新確認。 |
| `GET` | `/health` | 稼働確認。 |
| `GET` | `/health/detailed` | 詳細なヘルスチェック（レート制限あり）。 |

**プラグイン向けのライセンスのエンドポイント**（`/v1/licenses/activate`、`/validate`、`/deactivate`）は、[ライセンス API リファレンス](/reference/license-api) で別に説明しています。

## プラグイン内部の REST（WordPress） {#plugin-internal-rest-wordpress}

WordPress の中で、プラグインは **`aiowc/v1`** 名前空間の下にルートを登録します。有効な各モジュールが独自のエンドポイントを追加し、React の管理画面がそれを使います。たとえば、メールと自動化モジュールは次のようなルートを公開します。

```
GET    /wp-json/aiowc/v1/email-automation/overview
GET    /wp-json/aiowc/v1/email-automation/templates
POST   /wp-json/aiowc/v1/email-automation/templates
GET    /wp-json/aiowc/v1/email-automation/workflows
POST   /wp-json/aiowc/v1/email-automation/workflows/{id}/toggle
POST   /wp-json/aiowc/v1/email-automation/send-test
GET    /wp-json/aiowc/v1/email-automation/diagnostics
```

これらの内部ルートは、WordPress の nonce と Cookie による認証と、`manage_woocommerce` 権限のチェックを使います。管理画面のためのルートであり、実際にどのルートがあるかは、有効になっているモジュールによって変わります。

## 関連ページ {#related}

- [開発者向けの Empora](../developers/index.md)：公開 API、アシスタント、Webhook、2段階認証
- [ライセンス API](/reference/license-api)
- [アーキテクチャ](/reference/architecture)

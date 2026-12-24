---
id: license-api
title: "ライセンス API：プラグインの有効化の仕組み"
sidebar_label: ライセンス API
description: "Empora プラグインがサイトの有効化、確認、解除のために呼び出すライセンスのエンドポイント、キーがサイトの URL に結び付く仕組み、応答ごとに使えるモジュールを説明します。"
keywords:
  - empora license api
  - license activation endpoint
  - woocommerce license validation
sidebar_position: 4
---

# ライセンス API

**ライセンス API** は、ストアの Empora プラグインとバックエンドのライセンスサーバーとの間の取り決めです。ライセンスをどのようにサイトに結び付けるか、そしてそのサイトがどのプレミアムモジュールを有効にできるかを定めます。

これらのエンドポイントは、プラグインが代わりに呼び出します。このページでは透明性のため、またセルフホストや監査を行う方のために、この取り決めを記載しています。

ベース URL：`https://empora-api.aoneahsan.com/api`。これらのプラグイン向けのエンドポイントにはレート制限があり、（ユーザートークンではなく）ライセンスキーとサイトの URL で識別されます。

## エンドポイント {#endpoints}

| メソッド | パス | 用途 |
|---|---|---|
| `POST` | `/v1/licenses/activate` | このライセンスキーを、このサイトの URL に結び付けます。プランのサイト数の上限に数えられます。プランと利用権の一覧を返します。 |
| `POST` | `/v1/licenses/validate` | このサイトでライセンスがまだ有効かを確認し直し、利用権を更新します。定期的に実行されます。 |
| `POST` | `/v1/licenses/deactivate` | このサイトをライセンスから解放し、枠を空けます。 |

## 有効化の流れ {#activation-flow}

```mermaid
sequenceDiagram
  participant P as Empora プラグイン
  participant S as ライセンスサーバー
  P->>S: POST /v1/licenses/activate { key, siteUrl }
  S-->>P: { plan, maxSites, entitlements[] }
  Note over P: 利用権を保存し、プレミアムモジュールを使えるようにする
  loop 定期的に実行
    P->>S: POST /v1/licenses/validate { key, siteUrl }
    S-->>P: { valid, entitlements[] }
  end
  P->>S: POST /v1/licenses/deactivate { key, siteUrl }
  S-->>P: { released: true }
```

## 利用権で制御されること {#what-entitlements-control}

レスポンスには **利用権の一覧** が含まれます。このライセンスで使えるようになる、プレミアムモジュールの ID の集合です。プラグインはこれを使って、次のことを行います。

- **モジュール** の一覧で、該当するプレミアムモジュールだけを表示し、有効にできるようにする。
- プランに含まれないモジュールを非表示にするか、無効にする。
- アップグレードやダウングレードの後も、最新の状態を保つ（次の `validate` で一覧が更新されます）。

## サイト数の数え方 {#site-counting}

有効化すると、ライセンスが **サイトの URL** に結び付けられます。有効なサイトはそれぞれ、プランの `maxSites` に数えられます。ライセンスを新しいサイトに移すには、古いサイトを（プラグインの **プラン** 画面か、アカウントのダッシュボードから）無効化して、枠を空けてください。

## 障害時の動作 {#failure-behaviour}

- サーバーに接続できない場合、プラグインは一定の猶予期間、**最後に確認できた** 利用権を保持します。そのため、一時的な障害で、営業時間の途中にプレミアム機能が使えなくなることはありません。
- `invalid` または `deactivated` という確定したレスポンスを受け取ると、プレミアムモジュールは使えなくなります。無料コアが影響を受けることはありません。

## セルフホストについて {#self-hosting-note}

ライセンスサーバーは、Empora のモノレポにある Laravel のバックエンドです。セルフホストする場合は、プラグインの更新・ライセンス用のベース URL をご自身のデプロイ先に向け、上のエンドポイントの取り決めをそのまま守ってください。

## 関連ページ {#related}

- [ライセンスの有効化](/getting-started/activating-your-license)
- [REST API](/reference/rest-api)

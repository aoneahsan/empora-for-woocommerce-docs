---
id: activating-your-license
title: ライセンスの有効化
description: "WordPress サイトで Empora のライセンスキーを入力して有効化し、プランに含まれるプレミアムモジュールを使えるようにします。キーが有効なサイトの管理方法も説明します。"
keywords:
  - empora license
  - activate woocommerce license
  - premium woocommerce modules
  - license key
sidebar_position: 3
---

import PlanTable from '@site/src/components/PlanTable';

# ライセンスの有効化

ライセンスが必要になるのは、プレミアムモジュールを有効にするとき **だけ** です。無料コアには、ライセンスは一切必要ありません。

## ライセンスの入手方法 {#where-licenses-come-from}

プランは製品サイト [empora.aoneahsan.com/pricing](https://empora.aoneahsan.com/pricing) で購入できます。料金ページには、現在のプランとそれぞれに含まれる内容が載っています。購入すると、ライセンスキーが [アカウント](https://empora.aoneahsan.com/dashboard/license) に表示されます。

<PlanTable />

## WordPress で有効化する {#activate-inside-wordpress}

1. **Empora → プラン** を開きます。
2. ライセンスキーを貼り付けます。
3. **有効化** をクリックします。

プラグインはライセンスサーバーに接続し、このサイトでキーを有効化します。成功すると、**ライセンス** ページに次の内容が表示されます。

- 有効な **プラン名**。
- 利用できる **最大サイト数**。
- 最新の **利用権の一覧**。このライセンスでどのプレミアムモジュールが使えるようになるかを、正確に示します。

有効化すると、**Empora → モジュール** でプレミアムモジュールをオンにできるようになります。

## 有効化の仕組み（内部の動作） {#how-activation-works-under-the-hood}

プラグインは、バックエンドのライセンス API と通信します。

| 操作 | エンドポイント（プラグイン → サーバー） |
|---|---|
| このサイトを有効化 | `POST /api/v1/licenses/activate` |
| 定期的に再検証 | `POST /api/v1/licenses/validate` |
| このサイトを解放 | `POST /api/v1/licenses/deactivate` |

有効化すると、ライセンスがサイトの URL に結び付けられ、プランのサイト数の上限に数えられます。検証は定期的に実行されるため、アップグレードやダウングレードをしても、利用権は最新の状態に保たれます。

仕様の全体は [ライセンス API リファレンス](/reference/license-api) をご覧ください。

## サイトの管理 {#managing-sites}

1つのライセンスは、プランの上限まで複数のサイトに接続できます。枠を空けるには、次のどちらかを行います。

- **WordPress から：** 解放したいサイトで **Empora → プラン → ライセンスを切断** を実行します。
- **アカウントから：** [empora.aoneahsan.com/dashboard/license](https://empora.aoneahsan.com/dashboard/license) → 接続済みのサイトの一覧から、サイトを無効化します。

## 有効化のトラブルシューティング {#troubleshooting-activation}

| 症状 | 考えられる原因 | 対処 |
|---|---|---|
| 「ライセンスの上限に達しました」 | サイトの枠がすべて使われている | 使わなくなったサイトを無効化するか、プランをアップグレードします。 |
| 「ライセンスキーが無効です」 | 入力ミス、またはキーが別のアカウントのもの | ダッシュボードからキーをコピーし直します。 |
| プレミアムモジュールが表示されないまま | ライセンスは有効化されたが、ページがキャッシュされている | **Empora → モジュール** を再読み込みします。利用権の一覧は、検証のたびに更新されます。 |
| 有効化のリクエストが失敗する | サイトからライセンスサーバーに接続できない | サーバーから外部への HTTPS 通信が許可されていることを確認します。 |

詳しくは [トラブルシューティング](/troubleshooting) をご覧ください。

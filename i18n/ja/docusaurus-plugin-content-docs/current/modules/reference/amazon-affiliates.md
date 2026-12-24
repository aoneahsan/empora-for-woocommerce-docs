---
id: amazon-affiliates
title: "Amazon アフィリエイト"
description: "Amazon の商品を、トラッキング ID、クリック数の記録、開示文の付いたアフィリエイト商品として WooCommerce に取り込みます。ご自身の Product Advertising API キーが必要です。"
keywords:
  - woocommerce amazon affiliate
  - amazon associates woocommerce
  - product advertising api
  - affiliate disclosure
format: md
---
## 概要 {#overview}

Amazon アフィリエイトは、Amazon の商品を外部（アフィリエイト）商品として WooCommerce に取り込みます。各商品は、ご自身のアソシエイトのトラッキング ID を付けて Amazon にリンクし、送ったクリック数を数え、価格を取得日時とともに表示し、Amazon が求める開示文を掲載します。

:::warning ご自身の Amazon API キーが必要です
このモジュールは、**ご自身の** アクセスキー、シークレットキー、アソシエイトのトラッキング ID を使い、**Product Advertising API** を通じて Amazon と通信します。Amazon が API の利用を認めるのは、販売実績の要件を満たした承認済みのアソシエイトアカウントだけです。Empora はこれらのキーを提供しません。

3つすべてを保存するまで、モジュールには **未連携** と表示されます。その間、インポート、検索、価格の更新は `not_connected` の応答で拒否され、Amazon にリクエストが送られることはありません。
:::

これはプレミアムモジュールです。ライセンスに `amazon-affiliates` が含まれていれば、**Empora → モジュール** で有効にできます。有効にすると、クリックのテーブルが作成され、2つのジョブがスケジュールされます。

ここで扱うリンクは、買い物客を Amazon へ送るものです。ご自身のストアに買い物客を送ってくれた人に報酬を支払うには、[自分のアフィリエイト制度の運営](/modules/reference/affiliates-advanced) をご覧ください。

## 利用条件 {#availability}

| 項目 | 値 |
| --- | --- |
| モジュールキー | `amazon-affiliates` |
| 区分 | プレミアム（必要なプランは **Enterprise**） |
| 利用権キー | `amazon-affiliates` |
| 有効化のオプション | `aiowc_module_enabled_amazon-affiliates`（有効にするまではオフ） |
| REST 名前空間 | `aiowc/v1` |

## 接続 {#connecting}

アクセスキー、シークレットキー、トラッキング ID を保存し、Amazon のマーケットプレイスを選びます（既定値は amazon.com）。2つのキーは暗号化して保存され、書き込み専用です。設定を読み取っても、それぞれのキーが設定済みかどうかがわかるだけで、値は返されません。キーを空欄のまま保存すると、保存済みのキーは変わりません。接続を解除すると、両方とも消去されます。

Amazon がキーを拒否した場合、モジュールは接続済みとは表示せず、拒否されたこと（`keys_rejected`）を知らせます。

## 開示文 {#the-disclosure}

Amazon は、適格販売によって収入を得ていることを訪問者に伝えるよう求めています。モジュールは、取り込んだすべての商品の購入ボタンの横に開示文を表示します。サイトのフッターにも表示できます。

既定の文面は *「Amazon のアソシエイトとして、当ストアは適格販売により収入を得ています。」* です。300文字まで自由に書き換えられますが、新しい文面にも、Amazon であること、収入を得ていること、適格販売または紹介料であることを必ず含める必要があります。含まれていない文面は、保存時に拒否されます。

## 設定 {#settings}

1つにまとめたオプション行 `aiowc_amz_settings` に保存されます。

| キー | 既定値 | 内容 |
| --- | --- | --- |
| `access_key` | — | API のアクセスキー。書き込み専用で、暗号化して保存されます。 |
| `secret_key` | — | API のシークレットキー。書き込み専用で、暗号化して保存されます。 |
| `partner_tag` | — | アソシエイトのトラッキング ID。 |
| `marketplace` | `www.amazon.com` | アカウントが属する Amazon のマーケットプレイス。 |
| `button_text` | 「Amazon で購入」 | 購入ボタンのラベル。 |
| `show_disclosure_footer` | オフ | サイトのフッターにも開示文を表示します。 |
| `disclosure_text` | 標準の文面 | 開示文。上記のとおり確認されます。 |
| `price_cache_hours` | `24` | 取得した価格を表示する時間（1～24時間）。 |
| `click_retention_days` | `90` | クリックの記録を保存する期間（1～3,650日）。 |

## 取り込みで保存される内容 {#what-an-import-keeps}

ASIN を指定して取り込むか（1件ずつ、または最大10件まとめて。結果は1件ごとに報告されます）、Amazon を検索して結果から取り込みます。取り込んだ商品には、タイトル（編集できます）、トラッキング ID 付きの Amazon へのリンク、メイン画像のアドレス、価格、価格の取得日時が保存されます。画像は Amazon から表示され、サイトにはコピーされません。

## ストアフロントでの表示 {#on-the-storefront}

- **購入ボタン**：まずサイトを経由してクリックを数え、その後、訪問者を商品の Amazon ページへ送ります。移動先は、安全な Amazon マーケットプレイスのアドレスに限られます。
- **価格**：「価格の確認日時」に続けて取得日時が表示されます。`price_cache_hours` の設定より古くなると、「現在の価格を Amazon で見る」に置き換わります。Amazon で取り扱いのない商品には「現在、Amazon では取り扱いがありません」と表示されます。
- **画像**：商品に独自の画像がない場合は、Amazon の画像が使われます。

## REST API エンドポイント {#rest-api-endpoints}

すべて管理者権限が必要です。**キー** と記したルートは、モジュールが接続されるまで `409 not_connected` を返します。

| メソッド | パス | キー | 用途 |
| --- | --- | --- | --- |
| GET | `/amazon-affiliates/status` | | 接続済みかどうか、設定済みのキー、マーケットプレイス。 |
| DELETE | `/amazon-affiliates/credentials` | | 保存済みの2つのキーを消去します。 |
| POST | `/amazon-affiliates/credentials/verify` |  | 保存されたキーを Amazon に確認します。 |
| POST | `/amazon-affiliates/import` | キー | ASIN を1件（`asin`）、または最大10件（`asins`）取り込みます。 |
| DELETE | `/amazon-affiliates/products/{id}` |  | インポートした商品の Amazon リンクを外します。 |
| GET | `/amazon-affiliates/search` | キー | キーワード、部門、ページを指定して Amazon を検索します。 |
| GET | `/amazon-affiliates/products` | | 取り込んだ商品。 |
| POST | `/amazon-affiliates/products/{id}/refresh` | キー | 1つの商品の価格を今すぐ更新します。 |
| GET | `/amazon-affiliates/report` | | 期間内の商品ごとのクリック数。 |
| GET | `/amazon-affiliates/settings` | | 設定を取得します。 |
| PUT / PATCH / POST | `/amazon-affiliates/settings` | | 設定を更新します。 |

## データベーススキーマ {#database-schema}

| テーブル | 保存する内容 |
| --- | --- |
| `{prefix}aiowc_amazon_clicks` | Amazon へのクリック1回につき1行：商品、ASIN、日時。 |

## バックグラウンドジョブ {#background-jobs}

| ジョブ | 処理内容 |
| --- | --- |
| `PriceRefreshJob` | 1時間ごとに、キャッシュ期間より古い価格の商品を最大10件更新します。未連携の間は何もしません。 |
| `ClickCleanupJob` | `click_retention_days` より古いクリックの記録を削除します。 |

モジュールを無効にすると、どちらもスケジュールが解除されます。取り込んだ商品とクリックの記録は残ります。

## 利用権による制限 {#entitlement-limits}

利用権は、オンかオフかの1つだけです。`amazon-affiliates` がないとモジュールはロックされたままで、上記の機能は一切読み込まれません。

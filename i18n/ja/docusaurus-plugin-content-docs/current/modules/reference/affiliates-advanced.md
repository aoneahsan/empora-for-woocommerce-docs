---
id: affiliates-advanced
title: "アフィリエイト（高度）"
description: "自分のストアの中でアフィリエイト制度を運営できます。アフィリエイトの登録、紹介コード、クリックの記録、完了した注文への報酬、支払いの管理に対応します。"
keywords:
  - woocommerce affiliates
  - affiliate commission
  - affiliate payouts
  - referral tracking
format: md
---
## 概要 {#overview}

アフィリエイトモジュールでは、ログイン中のお客様がアフィリエイトとして登録でき、それぞれに紹介コードが発行されます。リンクのクリックを記録し、紹介による注文が完了すると報酬を付与します。ストアのスタッフは管理画面で、アフィリエイトの承認、宣伝素材の公開、支払い申請を支払い済みにする処理を行います。

紹介制度やパートナー制度を自ら運営するストアに向いています。アフィリエイトへの支払いが自動で行われることはありません。モジュールが記録するのは、支払うべき金額と申請された金額です。実際の支払いは、担当者がプラグインの外で行います。

## 利用条件 {#availability}

| 項目 | 値 |
| --- | --- |
| モジュールキー | `affiliates-advanced` |
| 区分 | プレミアム |
| 利用権キー | `affiliates-advanced` |
| 管理画面のタブ | `affiliates`（**マーケティングとメール** の下） |
| 有効化のオプション | `aiowc_module_enabled_affiliates-advanced`（オンにするまではオフ） |
| REST 名前空間 | `aiowc/v1` |

`registerHooks()` はライセンスの利用権を改めて確認し、利用権がなければすぐに処理を終えます。そのため、トラッキング、ショートコード、ジョブ、REST ルートが存在するのは、モジュールが有効で、かつ利用権がある間だけです。有効にすると、後述の5つのテーブルが作成され、3つのジョブがスケジュールされます。無効にするとスケジュールは解除されます。アンインストールするとテーブルは削除されます。

## 設定 {#settings}

1つにまとめたオプション行 `aiowc_aff_settings` に保存されます。以前のキーごとのオプション `aiowc_aff_<key>` は、最初の読み込み時に移行されます。

| 保存キー | 既定値 | 意味 |
| --- | --- | --- |
| `require_approval` | `true` | 新しいアフィリエイトを `approved` ではなく `pending` の状態から始めるかどうか。 |
| `default_commission_rate` | `10.0` | アフィリエイトに個別の割合が設定されていない場合に、注文合計に適用する割合（%）。 |
| `cookie_duration` | `30` | 紹介の Cookie が有効な日数。 |
| `min_payout_amount` | `50.0` | 支払い申請が受け付けられるために必要な残高。 |
| `exclude_coupon_orders` | `false` | オンにすると、クーポンを使った注文には報酬が発生しません。 |
| `two_tier_enabled` | `false` | オンにすると、紹介したアフィリエイトの親にも、子の報酬の半分が付与されます。 |
| `commission_on_refund` | `deduct` | 返金された注文について保存されている方針。 |
| `click_retention_days` | `180` | クリックの行をクリーンアップジョブが削除するまでの日数。 |

2つの設定は REST の経路に反映されません。`AffiliatesController` は `AffiliateService` と `PayoutService` を引数なしで独自に生成します。そのため、`POST /affiliates/register` は常に `require_approval` が `true` であるかのように動作し、`POST /affiliates/request-payout` は常にサービス自身の既定の最低額50を適用します。`commission_on_refund` は報酬のサービスに読み込まれ、`commissionOnRefundPolicy()` で公開されていますが、返金のフックは登録されておらず、`markRefunded()` を呼び出すコードもありません。そのため、現時点ではこの設定を変えても何も変わりません。

## 管理画面 {#admin-screen}

**アフィリエイト** タブは、パートナーの名簿です。

- 状態による絞り込み（有効、承認待ち、停止中、却下）。`GET /affiliates/admin/affiliates?status=…` を呼び出します。
- アフィリエイトの一覧表。パートナー、紹介コード、手数料の割合、承認済みの報酬、状態を表示します。
- 行ごとの承認、停止、却下の操作。いずれもアフィリエイトに対する `PATCH` です。
- 承認済みの報酬の集計値。

宣伝素材と支払いには管理用の REST ルートがありますが、画面はありません。API を直接呼び出す場合にのみ利用できます。

## REST API エンドポイント {#rest-api-endpoints}

すべてのルートは `aiowc/v1` にあります。「管理」は、`manage_woocommerce` に加え、Cookie で認証されたリクエストでは REST nonce が必要なことを表します。

### アフィリエイト向け {#affiliate-facing}

| メソッド | パス | 用途 | 必須の引数 | 権限 |
| --- | --- | --- | --- | --- |
| POST | `/affiliates/register` | 現在のユーザーをアフィリエイトとして登録します。`payment_email` と `tax_info` を指定できます。 | – | ログイン中 |
| GET | `/affiliates/dashboard` | 現在のユーザーのアフィリエイトアカウントの集計。 | – | ログイン中 |
| GET | `/affiliates/commissions` | 現在のユーザーの報酬の行。 | – | ログイン中 |
| POST | `/affiliates/generate-link` | 紹介 URL を作成します。`target_url` の既定値はサイトのホームです。 | – | ログイン中 |
| POST | `/affiliates/request-payout` | 支払いを申請します。`payment_method` は申請に保存されるラベルで、既定値は `paypal` です。プラグインが支払いを受け取ったり送金したりすることはありません。 | – | ログイン中 |
| GET | `/affiliates/materials` | 有効な宣伝素材の一覧を取得します（最大100件）。 | – | 公開、レート制限あり |

`request-payout` は、状態が `approved` でないアフィリエイトからの申請と、残高が最低額に満たない場合の申請を拒否します。

### 管理 {#administration}

| メソッド | パス | 用途 | 必須の引数 |
| --- | --- | --- | --- |
| GET | `/affiliates/admin/affiliates` | アフィリエイトの一覧を取得します。`status` で絞り込め、既定値は `pending` です。 | – |
| PUT / PATCH / POST | `/affiliates/admin/affiliates/{id}` | アフィリエイトの状態を変更します。 | `status` |
| GET | `/affiliates/admin/materials` | 宣伝素材の一覧を取得します。 | – |
| POST | `/affiliates/admin/materials` | 素材のレコードを作成します。 | – |
| PUT / PATCH / POST | `/affiliates/admin/materials/{id}` | 素材のレコードを更新します。 | – |
| DELETE | `/affiliates/admin/materials/{id}` | 素材のレコードを削除します。 | – |
| GET | `/affiliates/admin/payouts` | 支払い申請の一覧を取得します。 | – |
| PUT / PATCH / POST | `/affiliates/admin/payouts/{id}` | 支払いの状態を変更します。`note` を指定できます。 | `status` |

## WooCommerce との連携 {#woocommerce-integration}

| フック | モジュールの動作 |
| --- | --- |
| `init`（優先度5） | クエリ文字列から `ref` または `aff` を読み取り、クリックの行を記録し、コードとクリックの ID を持つ `aiowc_aff` Cookie を `cookie_duration` の日数だけ書き込みます。 |
| `woocommerce_order_status_completed` | Cookie を読み取り、アフィリエイトが承認済みかを確認し、クリックに対するコンバージョンを記録して、報酬の行を作成します。 |
| `cron_schedules` | 支払いジョブのために、週1回の間隔を登録します。 |

報酬は注文合計から計算されます。`exclude_coupon_orders` がオンで、注文にクーポンが使われていた場合、報酬は付与されません。`two_tier_enabled` がオンで、アフィリエイトに親がいる場合は、子の金額の半分が親に付与されます。ただし、現在のルートには親を設定するものがないため、API からこの処理に到達することはありません。

### ショートコード {#shortcodes}

| ショートコード | 表示内容 |
| --- | --- |
| `[aiowc_affiliate_dashboard]` | ログイン中のアフィリエイト本人のダッシュボード。 |
| `[aiowc_affiliate_register]` | アフィリエイトの登録フォーム。 |

## データベーススキーマ {#database-schema}

| テーブル | 保存する内容 |
| --- | --- |
| `{prefix}aiowc_affiliates` | アフィリエイトのアカウント：ユーザー、コード、状態、支払い用メールアドレス、税務情報、任意の親。 |
| `{prefix}aiowc_affiliate_commissions` | 注文ごとの報酬の行と、その階層および状態。 |
| `{prefix}aiowc_affiliate_clicks` | 紹介のクリックと、その IP アドレス、ユーザーエージェント、リファラー、ランディング URL。 |
| `{prefix}aiowc_affiliate_payouts` | 支払い申請と、その状態。 |
| `{prefix}aiowc_affiliate_materials` | 宣伝素材のレコード。 |

## バックグラウンドジョブ {#background-jobs}

WP-Cron のイベントで、有効にするとスケジュールされ、無効にすると削除されます。

| フック | スケジュール | 処理内容 |
| --- | --- | --- |
| `aiowc_affiliate_process_commissions` | 毎日 | 注文が完了している保留中の報酬を、500件ずつ承認します。`require_approval` がオンの間は、処理全体を行いません。 |
| `aiowc_affiliate_payouts` | 毎週 | 申請された支払いを数え、`aiowc_affiliate_payouts_pending_notice` を実行します。送金や、支払いの状態の変更は行いません。 |
| `aiowc_affiliate_cleanup_clicks` | 毎日 | `click_retention_days` より古いクリックの行を削除します。 |

## 利用権による制限 {#entitlement-limits}

`affiliates-advanced` はオンかオフかの利用権で、モジュールを有効にする前と `registerHooks()` の中の2回確認されます。ライセンスには、アフィリエイト、クリック、報酬ごとの割り当てはありません。モジュール内の数値の上限は、モジュール自身の設定と、処理単位の件数だけです（1回の実行につき報酬500件、読み取る支払い申請500件、一覧に表示する素材100件、管理用の一覧の呼び出し1回につきアフィリエイト200件）。

## ヘルスチェック {#health-check}

テーブルが見つからない場合、または WooCommerce が有効でない場合は警告を報告し、それ以外の場合は正常に動作していると報告します。

---
id: smart-coupons-advanced
title: "スマートクーポン（高度）"
description: "WooCommerce 標準のクーポンを拡張します。自動で適用されるクーポン、リンクで使えるクーポン、1つ買うともう1つ付く特典、お客様ごとのストアクレジットを追加します。"
keywords:
  - woocommerce auto apply coupon
  - url coupon
  - bogo coupon
  - store credit balance
format: md
---
## 概要 {#overview}

スマートクーポン（高度）は、WooCommerce 標準のクーポンを置き換えるのではなく、拡張します。WooCommerce のクーポンに、このモジュールのテーブルの行が追加され、動作を指定します。カートが条件を満たしたときに自動で適用する、リンクで適用する、1つ買うともう1つ付く特典（BOGO）にする、のいずれかです。

お客様ごとの **ストアクレジット** の残高も扱います。残高は購入手続きで使え、有効期限を設定できます。さらに、完了した注文をクレジットに変える還元率も設定できます。

WooCommerce のクーポンを土台にしているので、ストアで使い慣れた割引の仕組み、使用回数の上限、使用条件はそのまま機能します。このモジュールが決めるのは、クーポンがいつ、どのようにカートに適用されるかです。

お客様がコードを知らなくても使えるプロモーションを行うストアに向いています。

## 利用条件 {#availability}

| 項目 | 値 |
| --- | --- |
| モジュールキー | `smart-coupons-advanced` |
| 区分 | プレミアム |
| 利用権キー | `smart-coupons-advanced` |
| 管理画面のタブ | `smart-coupons` |
| 有効化のオプション | `aiowc_module_enabled_smart-coupons-advanced`（オンにするまではオフ） |
| REST 名前空間 | `aiowc/v1` |

モジュールを有効にすると、後述の4つのテーブルが作成され、既定値が登録され、3つのジョブがスケジュールされます。

ライセンスに `smart-coupons-advanced` の利用権がない場合、`registerHooks()` は途中で処理を終えます。その後、それぞれの機能が設定を受け取って組み立てられるので、オフにした機能は、単に隠れるのではなく、サービスの内部で何も行わなくなります。

## 設定 {#settings}

1つにまとめたオプション行 `aiowc_sc_settings` に保存されます。

| 保存キー | 既定値 | 意味 |
| --- | --- | --- |
| `enable_auto_apply` | `true` | 条件を満たすクーポンを自動で適用するかどうか。 |
| `enable_url_coupons` | `true` | リンクを開くことでクーポンを適用できるかどうか。 |
| `enable_bogo` | `true` | 1つ買うともう1つ付くクーポンを処理するかどうか。 |
| `enable_store_credit` | `true` | 購入手続きで、ストアクレジットの残高を使えるようにするかどうか。 |
| `allow_coupon_stacking` | `false` | 複数のクーポンを同時に適用できるかどうか。**既定ではオフです。** |
| `show_coupon_notification` | `true` | クーポンが自動で適用されたことを、お客様に知らせるかどうか。 |
| `reminder_days_before` | `3` | 期限の何日前に案内を送るか。 |
| `credit_expiry_days` | `365` | 付与したストアクレジットの有効日数。 |
| `reward_percent` | `0.0` | 完了した注文のうち、ストアクレジットとして還元する割合。**既定は0で、ストアが設定するまで還元の機能はオフです。** |

## クーポンの動作 {#coupon-behaviours}

| `coupon_type` / フラグ | 動作 |
| --- | --- |
| `auto_apply` | カートが条件に一致すると、クーポンが自動で適用されます。既定の種類です。 |
| `url_coupon` | コードを含むリンクからお客様がアクセスすると、クーポンが適用されます。 |
| BOGO | `bogo_config` で設定します。対象の商品を購入すると、別の商品が付きます。 |

`restrictions` にはモジュール独自の追加条件が保存されます。`expires_at` を使うと、WooCommerce のクーポンの期限とは別に、スマートクーポン独自の期限を設定できます。

2つのクーポンを同時に適用できるかどうかは、`allow_coupon_stacking` で決まります。既定では **オフ** なので、変更しない限り、適用されるクーポンは一度に1つです。

## ストアクレジット {#store-credit}

クレジットの行には、残高、発生元（既定値は `admin`）、もとになった注文、期限が保存されます。利用すると、金額、種類、説明、注文を記録した取引の行が書き込まれます。

`reward_percent` を0より大きくすると、注文が完了したときに、その割合に相当するクレジットがお客様に付与され、`credit_expiry_days` が過ぎると失効します。

🔴 **残高はストアクレジットの台帳にあります。** ストアクレジットは [ストアクレジット](/modules/reference/store-credit) モジュールが受け持ちます。その台帳の準備ができると（現在のバージョンでストアクレジットがオンになると）、このモジュールが読み書きする残高はすべて、`smart_coupons:` の接頭辞が付いた冪等性キーを使って `StoreCreditLedger` を通り、購入手続きではその1つの残高が使われます。

このモジュール自身の `aiowc_store_credits` の行は、一度だけ台帳に移されます。お客様の行は、残高が最初に読み取られたときに移されます。残りは、管理画面のページを読み込むたびに100件ずつ、すべて終わるまで移されます（オプション `aiowc_sc_ledger_migration_version`）。移された行の ID と履歴はそのまま残り、残高は「Moved to the Store Credit ledger」という `debit` の取引とともに0になります。削除されるものはありません。

ストアクレジットを一度もオンにしていない場合、このモジュールは自身のテーブルを使い続けます。残高は引き続き使えますが、ほかの残高とは合算されません。その旨は、Empora の画面とダッシュボードの管理者向けのお知らせに表示されます。

## 管理画面 {#admin-screen}

**スマートクーポン** タブでは、スマートクーポンの行の一覧表示、作成、編集、削除、クーポンごとの分析の表示、モジュールの9個の設定の編集を行えます。

## REST API エンドポイント {#rest-api-endpoints}

すべてのルートは `aiowc/v1` にあり、`{ success, data, message }` 形式で応答します。

| メソッド | パス | 用途 | 権限 | 必須の引数 |
| --- | --- | --- | --- | --- |
| GET | `/coupons/smart` | すべてのスマートクーポンの行。 | `manage_woocommerce` | – |
| POST | `/coupons/smart` | クーポンにスマートクーポンの動作を追加します。 | `manage_woocommerce` | `coupon_type` |
| PATCH | `/coupons/smart/{id}` | 更新します。 | `manage_woocommerce` | `id` |
| DELETE | `/coupons/smart/{id}` | 削除します。 | `manage_woocommerce` | `id` |
| GET | `/coupons/{id}/analytics` | クーポンの使用回数と金額。| `manage_woocommerce` | `id` |
| GET / PATCH / PUT / POST | `/coupons/settings` | 設定を読み書きします。 | `manage_woocommerce` | – |
| GET | `/coupons/auto-apply` | このカートに適用されるクーポン。 | 公開、レート制限あり | – |
| POST | `/coupons/url-apply/{code}` | リンクのコードでクーポンを適用します。 | nonce、レート制限あり | – |
| GET | `/store-credits/balance` | ログイン中のお客様のクレジットの残高。 | ログイン中のユーザー | – |
| POST | `/store-credits/apply` | 現在のカートでクレジットを使います。 | ログイン中のユーザー | – |

ストアクレジットの2つのルートにはログインが必要です。そのため、残高は、指定されたユーザー ID ではなく、常に呼び出し元のものが読み取られます。

## WooCommerce との連携 {#woocommerce-integration}

| フック | モジュールの動作 |
| --- | --- |
| `init` | URL クーポンのハンドラーを登録し、リンクからアクセスしたときにクーポンを適用します。 |
| `woocommerce_before_calculate_totals` | 自動適用のクーポン、BOGO、ストアクレジットをカートに適用します。 |
| `woocommerce_applied_coupon` | お客様自身による場合も含め、クーポンが適用されたときに処理を行います。 |
| `woocommerce_checkout_order_processed` | クーポンの使用を記録します。 |
| `woocommerce_order_status_completed` | `reward_percent` が設定されている場合に、還元のクレジットを付与します。 |

**ショートコード** `[aiowc_my_coupons]` はお客様が使えるクーポンの一覧を、`[aiowc_store_credit]` はクレジットの残高を表示します。

## データベーススキーマ {#database-schema}

| テーブル | 保存する内容 |
| --- | --- |
| `{prefix}aiowc_smart_coupons` | WooCommerce のクーポンに追加した動作：種類、自動適用と URL のフラグ、BOGO の設定、使用条件、独自の期限。 |
| `{prefix}aiowc_coupon_usage_log` | 使用1回につき1行：クーポン、お客様、注文、割引額。 |
| `{prefix}aiowc_store_credits` | お客様のクレジット：残高、発生元、もとになった注文、期限。 |
| `{prefix}aiowc_store_credit_transactions` | クレジットの増減：金額、種類、説明、注文。 |

## バックグラウンドジョブ {#background-jobs}

| フック | 間隔 | 処理内容 |
| --- | --- | --- |
| `aiowc_coupons_expire_check` | 毎日 | 期限を過ぎたスマートクーポンを期限切れにします。 |
| `aiowc_coupons_send_reminders` | 毎日 | `reminder_days_before` 日後に期限が切れるクーポンについて、お客様に知らせます。 |
| `aiowc_store_credits_expire` | 毎日 | `credit_expiry_days` を過ぎたストアクレジットを失効させます。 |

3つとも WP-Cron で動き、最初の実行はモジュールを有効にした1時間後です。

## 開発者向けのアクションフック {#action-hooks-for-integrators}

| フック | 実行されるタイミング |
| --- | --- |
| `aiowc_track_event` | モジュールが有効または無効になったとき。 |

クーポンやクレジットのライフサイクルのイベントは実行されません。そのため、クーポンの自動適用や、クレジットの付与と利用に、外部の連携が反応することはできません。

## 利用権による制限 {#entitlement-limits}

`smart-coupons-advanced` はオンかオフかの利用権で、スマートクーポン、クレジット、取引の数に上限はありません。

## ヘルスチェック {#health-check}

テーブルが見つからない場合、または WooCommerce が有効でない場合は警告を報告し、それ以外の場合は正常に動作していると報告します。モジュールが無効のときは、無効であると報告します。

## 既知の制限 {#known-gaps}

- ストアクレジットをオンにするまで、このモジュールの残高は、ギフトカードのストアクレジットカードとは別のままです。それを知らせるのは、管理者向けのお知らせだけです。
- `reward_percent` の既定値は `0.0` なので、ストアがこの設定に気付くまで、注文の還元機能は何もしていないように見えます。
- ライフサイクルのフックは実行されないため、クーポンの自動適用やクレジットの付与を、外部の連携から検知することはできません。
- 分析はクーポンごとです。自動適用の機能でかかった費用を、ストア全体で確認する画面はありません。
- このモジュールは WooCommerce のクーポンを拡張するものなので、もとになる WooCommerce のクーポンが削除されると、スマートクーポンの行だけが残ります。そうした行を整理する仕組みはありません。

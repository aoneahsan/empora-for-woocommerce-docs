---
id: vendor-management
title: "出店者管理"
description: "1つのストアをマーケットプレイスにします。出店者が商品を持ち、注文は出店者ごとに分かれ、完了時に手数料が計算され、支払いは管理者が行います。"
keywords:
  - woocommerce marketplace
  - multi vendor
  - vendor commission
  - vendor payouts
format: md
---
## 概要 {#overview}

出店者モジュールは、1つのストアをマーケットプレイスに変えます。出店者が商品を持ち、注文は受け付けた時点で出店者ごとの行に分かれます。注文が完了すると手数料が計算され、支払うべき残高は、管理者が作成して完了の印を付ける支払いで清算されます。

出店者ごとに `/vendor/{slug}/` の公開ストアページがあり、マイアカウントには **出店者ダッシュボード** のページが、商品には「販売元」の行が加わります。出店の申請はショートコードで受け付け、管理者が承認できます。

ほかの人の商品を販売するストアに向いています。お金の動きは記録されるだけで、実行はされません。モジュールは支払いを作成し、取引番号を記録し、完了または失敗の印を付けます。決済サービスは付属していません。

## 利用条件 {#availability}

| 項目 | 値 |
| --- | --- |
| モジュールキー | `vendor_management` |
| 区分 | プレミアム |
| 利用権キー | `vendor_management` |
| 管理画面のタブ | `vendors`（**運営** の下） |
| 有効化のオプション | `aiowc_module_enabled_vendor_management`（オンにするまではオフ） |
| REST 名前空間 | `aiowc/v1` |

モジュールを有効にすると、後述の5つのテーブルが作成され、既定値が保存され、`aiowc_vendor` 権限グループが追加され、2つのジョブがスケジュールされます。次の `init` でリライトルールが更新されるように、印も付きます。無効にすると、ジョブは解除されます。

## 出店者の権限グループ {#the-vendor-role}

`onEnable()` は、WordPress の権限グループ `aiowc_vendor` を追加します。`read`、`edit_products`、`delete_products`、`upload_files` の権限を持ち、`publish_products`、`edit_posts`、`delete_posts`、`view_woocommerce_reports` は意図的に **含みません**。出店者は商品の下書きと編集はできますが、公開はできません。だからこそ、承認に意味があります。

## 設定 {#settings}

オプション行 `aiowc_vm_settings` にまとめて保存されます。以前のキーごとのオプションは、最初の読み取り時に移行されます。

| 保存されるキー | 既定値 | 意味 |
| --- | --- | --- |
| `enable_registration` | `true` | 出店の申請を受け付けます。 |
| `registration_approval` | `true` | 新しい出店者は `pending` で登録され、承認が必要です。 |
| `default_commission_rate` | `10` | 出店者や商品に独自の率がない場合の手数料。 |
| `commission_type` | `percentage` | `percentage`、`fixed`、`tiered`。 |
| `minimum_payout_amount` | `50` | 残高がこれより少ない出店者は、支払いの処理で飛ばされます。 |
| `payout_schedule` | `monthly` | `weekly`、`biweekly`、`monthly`。支払いのジョブが、いつを期日とみなすか。 |
| `auto_approve_products` | `false` | 割り当てた商品をすぐに有効にするかどうか。オフの場合は `pending` のまま待ち、有効になるまで出店者の収益は発生しません。 |
| `vendor_dashboard_page` | `0` | ダッシュボードのショートコードを置いたページの ID。 |
| `enable_vendor_ratings` | `true` | 承認済みの商品レビューを出店者の評価に反映します。 |
| `show_vendor_on_product` | `true` | 商品ページに「販売元」の行を表示します。 |
| `vendor_store_page_enabled` | `true` | `/vendor/{slug}/` のストアの一覧ページを表示します。 |

最後の2つは、フックの登録時に1回だけ読み取られます。オフにすると、対応するフックは登録されません。

## 管理画面 {#admin-screen}

**出店者の管理** タブは、2つの表がある1つの画面です。

**出店者** には、すべての出店者が、ストア、手数料率、未払いの収益、状態とともに並びます。承認、停止、支払いの作成、削除の操作があり、**出店者を追加** のダイアログでは、メールアドレス、担当者名、ストア名、任意の手数料率を入力します。

**処理待ちの支払い** には、未処理の支払いが並びます。取引番号を入力して完了にするか、失敗の印を付けます。

## 注文の流れ {#order-flow}

1. **`woocommerce_checkout_order_processed`** — 注文が、出店者の商品ごとに1行の出店者注文に分かれます。
2. **`woocommerce_order_status_completed`** — 分割がもう一度実行され（何度実行しても結果は同じです）、処理待ちの各行の手数料が計算されます。手数料の額と出店者の収益が、行と手数料のテーブルに書き込まれ、出店者の合計が更新されます。
3. **照合** — 1時間ごとのジョブが、まだ処理待ちの行を最大100件調べ、それぞれの注文を確認します。注文が完了していれば計算し、キャンセル、返金、失敗、ゴミ箱行きであれば無効にします。無効にすると、すでに加算された収益が取り消され、行はキャンセル済みになります。支払い済みのものには手を付けません。

無効化は、この1時間ごとの処理でだけ行われます。`woocommerce_order_status_cancelled` や `_refunded` で動くフックはないため、キャンセルされた注文の手数料は、すぐにではなく、次の照合で取り消されます。

## 支払い {#payouts}

`createPayout()` は、出店者の未払いの残高に対する支払いを作成します。`runPayoutCycle()` は、残高が `minimum_payout_amount` 以上の出店者を順に調べ、処理待ちの支払いがすでにある出店者を飛ばして、1件ずつ支払いを作成します。その後、取引番号を付けて完了にするか、メモを付けて失敗にします。どちらの場合も、操作した管理者と日時が記録されます。

支払いのジョブは毎日スケジュールされますが、実際に動くのは `payout_schedule` の期日が来たときだけです。前回の実行と、サイトのタイムゾーンで比べます。

## REST API エンドポイント {#rest-api-endpoints}

すべてのルートは `aiowc/v1` にあります。出店者の作成、読み取り、更新、削除のルートは、共通の形式ではなく **データをそのまま** 返します。それ以外は `{ success, data, message }` 形式です。

| メソッド | パス | 用途 | 権限 | 必須の引数 |
| --- | --- | --- | --- | --- |
| GET | `/vendors` | 出店者の一覧。`status`、`search`、`page`、`per_page` を指定できます。 | `manage_woocommerce` | – |
| POST | `/vendors` | 出店者を作成します。 | `manage_woocommerce` | `store_name` |
| GET | `/vendors/{id}` | 1人の出店者を読み取ります。 | `manage_woocommerce` | `id` |
| PUT / PATCH / POST | `/vendors/{id}` | 出店者を更新します。 | `manage_woocommerce` | `id` |
| DELETE | `/vendors/{id}` | 出店者を削除します。 | `manage_woocommerce` | `id` |
| POST | `/vendors/{id}/status` | 出店者の状態を設定します。申請の承認も停止も、ここで行います。 | `manage_woocommerce` | `id`、`status` |
| GET | `/vendors/{id}/products` | 出店者に割り当てられた商品。 | `manage_woocommerce` | `id` |
| POST | `/vendors/{id}/products` | 商品を割り当てます。独自の手数料率と種類も指定できます。 | `manage_woocommerce` | `id`、`product_id` |
| DELETE | `/vendors/{id}/products/{product_id}` | 商品の割り当てを解除します。 | `manage_woocommerce` | `id`、`product_id` |
| GET | `/vendors/{id}/orders` | 出店者の注文の行。 | `manage_woocommerce` | `id` |
| GET | `/vendors/{id}/payouts` | 出店者の支払い。 | `manage_woocommerce` | `id` |
| POST | `/vendors/{id}/payouts` | 出店者への支払いを作成します。 | `manage_woocommerce` | `id` |
| GET | `/vendors/payouts` | すべての支払い。`status`、`vendor_id`、`page`、`per_page` を指定できます。 | `manage_woocommerce` | – |
| POST | `/vendors/payouts/{id}/complete` | `transaction_id` を付けて、支払いを完了にします。 | `manage_woocommerce` | `id` |
| POST | `/vendors/payouts/{id}/fail` | `notes` を付けて、支払いを失敗にします。 | `manage_woocommerce` | `id` |
| GET | `/vendors/settings` | 上記の設定を読み取ります。 | `manage_woocommerce` | – |
| PUT / PATCH / POST | `/vendors/settings` | 上記の設定を更新します。 | `manage_woocommerce` | – |
| GET | `/vendors/me` | ログイン中の出店者ご自身のダッシュボードのデータ。 | ログイン中のユーザー | – |

## WooCommerce との連携 {#woocommerce-integration}

| フック | 優先度 | モジュールの動作 |
| --- | --- | --- |
| `woocommerce_checkout_order_processed` | 10 | 注文を出店者ごとの行に分けます。 |
| `woocommerce_order_status_completed` | 10 | その注文の処理待ちの行の手数料を計算します。 |
| `woocommerce_single_product_summary` | 7 | 「販売元」の行を表示します（`show_vendor_on_product` がオンの場合）。 |
| `woocommerce_account_menu_items` | 10 | マイアカウントに **出店者ダッシュボード** を加えます。 |
| `woocommerce_account_vendor-dashboard_endpoint` | 10 | マイアカウントにダッシュボードを表示します。 |
| `template_redirect` | 10 | 送信された出店の申請を処理します。 |
| `pre_get_posts` / `posts_join` | 10 | `/vendor/{slug}/` の一覧ページを、その出店者の商品に絞り込みます。 |
| `woocommerce_archive_description` | 10 | その一覧ページにストアのヘッダーを表示します。 |
| `init` | 10 | アカウントのエンドポイントと、`/vendor/{slug}/` の2つのリライトルールを登録します。 |

**ショートコード**

| ショートコード | 表示 |
| --- | --- |
| `[empora_vendor_dashboard]` | ログイン中の出店者のダッシュボード。 |
| `[empora_vendor_register]` | 出店の申請フォーム。 |

## データベーススキーマ {#database-schema}

| テーブル | 保存する内容 |
| --- | --- |
| `{prefix}aiowc_vendors` | 出店者：ユーザー ID、ストア名とスラッグ、説明、ロゴとバナー、手数料の率と種類、状態、売上と収益の累計、評価、支払い方法と詳細、住所、電話番号、SNS のリンク。ユーザー ID とストアのスラッグは、それぞれ一意です。 |
| `{prefix}aiowc_vendor_products` | どの商品がどの出店者のものか。商品ごとの手数料も指定できます。 |
| `{prefix}aiowc_vendor_orders` | 注文の商品と出店者ごとに1行：数量、行の合計、手数料の額、出店者の収益、状態、手数料の状態、支払い ID。 |
| `{prefix}aiowc_vendor_payouts` | 支払い：金額、方法、詳細、取引 ID、状態、メモ、処理した人と日時。 |
| `{prefix}aiowc_vendor_commissions` | 各行のもとになる手数料の記録：率、種類、額、収益、状態、支払い ID、計算と支払いの日時。 |

## バックグラウンドジョブ {#background-jobs}

| フック | 間隔 | 処理内容 |
| --- | --- | --- |
| `aiowc_vendor_commissions_reconcile` | 1時間ごと | 通常のフックが処理しなかった注文の行を、最大100件まで計算または無効化します。 |
| `aiowc_vendor_payouts_process` | 毎日 | `payout_schedule` の期日が来たときに支払いの処理を行い、実行した日時を記録します。 |

## 開発者向けのアクションフック {#action-hooks-for-integrators}

| フック | 実行されるタイミング |
| --- | --- |
| `aiowc_vendor_registered` | 出店者の記録が作成されたとき。状態も渡されます。 |
| `aiowc_vendor_status_changed` | 出店者の状態が変わったとき。 |
| `aiowc_vendor_commission_calculated` | 行の手数料が計算されたとき。 |
| `aiowc_vendor_payout_created` | 支払いが作成されたとき。 |
| `aiowc_vendor_payout_completed` | 支払いが完了になったとき。 |
| `aiowc_vendor_payout_failed` | 支払いが失敗になったとき。 |

## 利用権による制限 {#entitlement-limits}

`vendor_management` はオンかオフかの利用権で、出店者、商品、支払いの数に上限はありません。数値の制限はストアの設定と定数で、最低支払額、支払いのスケジュール、1回100行の照合がこれにあたります。

## ヘルスチェック {#health-check}

テーブルが見つからない場合、または WooCommerce が有効でない場合は警告を報告し、それ以外の場合は正常に動作していると報告します。

## 既知の制限 {#known-gaps}

- **送金は行われません。** 支払いを完了にすると、管理者が入力した取引番号が記録されます。決済サービスには何も送信されません。
- `commission_type` は `tiered` を受け付け、出店者と商品の記録にもそれぞれ種類がありますが、段階のテーブルはありません。段階式の率を選んでも、区分を定義する場所がありません。
- 出店者に商品を割り当てる画面も、出店者の注文の行を見る画面もありません。どちらも REST でのみ行えます。

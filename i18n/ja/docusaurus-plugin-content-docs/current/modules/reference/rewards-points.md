---
id: rewards-points
title: "特典とポイント"
description: "ポイントの台帳です。購入、会員登録、レビュー、紹介でポイントが貯まり、上位のランクほど倍率が上がり、有効期限があり、購入手続きで使えます。"
keywords:
  - woocommerce loyalty points
  - rewards program
  - points redemption
  - loyalty tiers
format: md
---
## 概要 {#overview}

特典とポイントでは、購入、会員登録、レビューの投稿、紹介といったお客様の行動にポイントを付与し、お客様は貯めたポイントを購入手続きで割引として使えます。

ポイントは台帳で管理されます。増減のたびに、種類、ポイント数、前後の残高、発生元、有効期限を記録した行が書き込まれます。それとは別に、お客様ごとの残高の行が累計として保持されるので、カートがお客様の残高を調べるために台帳全体を合計する必要はありません。

その上に **ランク** があります。ランクはポイントの基準値と倍率の組み合わせで、多く獲得したお客様ほど早く貯まります。ランクが変わると、専用のイベントが実行されます。

ポイントプログラムを運営するストアに向いています。

## 利用条件 {#availability}

| 項目 | 値 |
| --- | --- |
| モジュールキー | `rewards_points` |
| 区分 | プレミアム |
| 利用権キー | `rewards_points` |
| 管理画面のタブ | `rewards-points` |
| 有効化のオプション | `aiowc_module_enabled_rewards_points`（オンにするまではオフ） |
| REST 名前空間 | `aiowc/v1` |

モジュールを有効にすると、後述の4つのテーブルが作成され、3つのジョブがスケジュールされます。

`registerHooks()` 自体はライセンスを確認しません。利用権の確認は、モジュールレジストリが呼び出しの前に1か所でまとめて行います。このメソッドは、モジュールの **メールの自動化のトリガー** も登録するので、ポイントのイベントからメールの自動化モジュールの一連のメールを開始できます。

## 設定 {#settings}

既定値は `Service/RewardsSettings.php` で宣言されています。たとえば、通貨1単位につき1ポイントで、ポイントの有効期限は365日です。管理画面は `GET`/`PUT /rewards/settings` で読み書きします。

## ポイントの獲得 {#earning}

お客様が何を受け取るかは、獲得ルールで決まります。

| 項目 | 意味 |
| --- | --- |
| `rule_type` | ルールの対象になる行動：購入、会員登録、レビュー、紹介。 |
| `points_per_currency` | 注文金額の1単位あたりに付与するポイント。小数第4位まで指定できます。 |
| `bonus_points` | 固定の付与ポイント。購入額に比例しないルールで使います。 |
| `multiplier` | 基本の付与ポイントに掛ける倍率。 |
| `target_type`、`target_ids` | ルールの対象を、特定の商品やカテゴリーに絞り込みます。 |
| `min_order_value` | ルールが適用される注文金額の下限。 |
| `valid_from`、`valid_until` | ルールの有効期間。 |
| `priority`、`is_active` | 適用の順序と、ルールを使うかどうか。 |

付与は実際のイベントをきっかけに行われます。購入は `woocommerce_order_status_completed`、会員登録は `user_register`、レビューは `comment_post` と `wp_set_comment_status` です。つまり、レビューのポイントは、投稿しただけでは付与されず、**確認後の** 状態に基づいて付与されます。

注文が有効でなくなると、ポイントは取り消されます。モジュールは `woocommerce_order_status_cancelled`、`_failed`、`woocommerce_order_refunded` にフックし、取り消しの際に `aiowc_rp_order_points_reversed` を実行します。

## ランク {#tiers}

| 項目 | 意味 |
| --- | --- |
| `tier_id`、`name` | ランクのキーと表示名。 |
| `min_points`、`max_points`| 対象になる累計ポイントの範囲。 |
| `multiplier` | このランクでポイントが貯まる速さ。 |
| `benefits` | ランクの特典の説明文。 |
| `color`、`icon` | ランクの見せ方。 |

境界を越えると、`aiowc_rp_tier_upgraded` または `aiowc_rp_tier_downgraded` が実行されます。ランクが下がる場合も含まれるので、ストアの基準値でそのように設定しない限り、ランクは永続的なものではありません。

## ポイントの利用 {#redeeming}

ログイン中のお客様がカートでポイントを使うと、モジュールは `woocommerce_cart_calculate_fees` でポイントを割引に換算します。`/public/rewards/max-redeemable` は、現在のカートで使えるポイントの上限を返します。そのため、入力欄は、後からエラーになるのではなく、最初から上限を設けられます。

## 有効期限 {#expiry}

ポイントには `expires_at` があります。毎日のジョブが期限を過ぎたポイントを失効させ、毎週のジョブが残高を計算し直します。これにより、お客様ごとの合計が台帳と一致した状態に保たれます。失効の前には、お客様にお知らせします。残高の行には `expiring_soon` と `next_expiry_date` があり、案内のジョブがメールを送信します。

## 管理画面 {#admin-screen}

**特典とポイント** タブでは、概要、残高付きのお客様の一覧、獲得数の上位のお客様、ランクごとの分布を表示します。獲得ルールとランクの管理、記録を残したお客様1人ごとのポイントの調整、最近の動きとお客様ごとの取引の表示も行えます。さらに、そのストアでのモジュールの構成を確認するための **診断** エンドポイントも備えています。

## REST API エンドポイント {#rest-api-endpoints}

すべてのルートは `aiowc/v1` にあり、`{ success, data, message }` 形式で応答します。

### 管理者用のルート：`manage_woocommerce` {#administrator-routes--manage_woocommerce}

| メソッド | パス | 用途 |
| --- | --- | --- |
| GET | `/rewards/overview` | プログラムの合計値。 |
| GET | `/rewards/customers` | お客様とその残高。 |
| GET | `/rewards/customers/{id}` | 1人のお客様。 |
| GET | `/rewards/customers/{id}/transactions` | そのお客様の台帳。 |
| POST | `/rewards/customers/{id}/recalculate` | 1人のお客様の残高を今すぐ再計算します。 |
| POST | `/rewards/customers/{id}/adjust` | ポイントを増減します（`points`）。 |
| GET | `/rewards/top-earners` | 残高の上位。 |
| GET | `/rewards/activity` | 全お客様の最近の増減。 |
| GET / POST | `/rewards/earning-rules` | 獲得ルールの一覧を取得し、作成します。 |
| GET / PATCH / PUT / POST / DELETE | `/rewards/earning-rules/{id}` | 1つのルールを管理します。 |
| GET / POST | `/rewards/tiers` | ランクの一覧を取得し、作成します。 |
| GET / PATCH / PUT / POST / DELETE | `/rewards/tiers/{id}` | 1つのランクを管理します。 |
| GET | `/rewards/tiers/distribution` | お客様のランクごとの分布。 |
| GET | `/rewards/diagnostics` | モジュール自身の状態の詳細。 |
| POST | `/rewards/diagnostics/recalculate` | すべての残高を今すぐ再計算します。 |
| POST | `/rewards/diagnostics/expire` | 期限を迎えたポイントを失効させます。 |
| GET / PATCH / PUT / POST | `/rewards/settings` | 設定を読み書きします。 |

### お客様用のルート {#customer-routes}

| メソッド | パス | 用途 | 権限 |
| --- | --- | --- | --- |
| GET | `/public/rewards/balance` | 呼び出し元の残高。 | ログイン中のお客様 |
| GET | `/public/rewards/transactions` | 呼び出し元の台帳。 | ログイン中のお客様 |
| GET | `/public/rewards/tier` | 呼び出し元のランク。 | ログイン中のお客様 |
| GET | `/public/rewards/expiring` | まもなく失効するポイント。 | ログイン中のお客様 |
| GET | `/public/rewards/max-redeemable` | このカートで使えるポイントの上限。 | ログイン中のお客様 |
| POST | `/public/rewards/apply` | カートでポイントを使います（`points`）。 | ログイン中のお客様 |
| DELETE | `/public/rewards/remove` | 適用したポイントをカートから外します。 | ログイン中のお客様 |
| GET | `/public/rewards/applied` | このカートに適用されているポイント。 | ログイン中のお客様 |
| GET | `/public/rewards/calculate` | 注文で獲得できるポイント。ログインしていなくても使えます。 | 公開、レート制限あり |

残高を扱うルートはすべて、セッションからお客様を特定します。そのため、あるお客様のルートで別のお客様の情報が返ることはありません。`/calculate` だけは例外で、個人の情報は一切読み取りません。「これを買うと何ポイント貯まるか」に答えるもので、これにより、ログインしていない訪問者にも商品ページでポイントを案内できます。

## WooCommerce との連携 {#woocommerce-integration}

| 領域 | フック |
| --- | --- |
| 獲得 | `woocommerce_order_status_completed`、`_processing`、`user_register`、`comment_post`、`wp_set_comment_status` |
| 取り消し | `woocommerce_order_status_cancelled`、`_failed`、`woocommerce_order_refunded` |
| カート | `woocommerce_cart_calculate_fees`、`_before_cart_totals`、`_cart_totals_before_order_total`、`_cart_emptied` |
| 購入手続き | `woocommerce_checkout_order_processed` |
| 表示 | `woocommerce_single_product_summary`、`_after_shop_loop_item_title`、`woocommerce_thankyou` |
| アカウント | `woocommerce_account_menu_items`、`woocommerce_account_dashboard` |
| 注文での表示 | `woocommerce_order_details_after_order_table`、`woocommerce_email_after_order_table` |
| AJAX | `wp_ajax_aiowc_rp_apply_points`、`wp_ajax_aiowc_rp_remove_points` |

AJAX のハンドラーには **対応する `nopriv` がありません**。これはモジュールの設計どおりです。ポイントはアカウントに属するので、ログインしていない訪問者には使えるポイントがありません。

## データベーススキーマ {#database-schema}

| テーブル | 保存する内容 |
| --- | --- |
| `{prefix}aiowc_points_ledger` | すべての増減：お客様、種類、ポイント、前後の残高、発生元とその ID、説明、有効期限、操作した人。 |
| `{prefix}aiowc_points_earning_rules` | ルール：種類、名前、通貨単位あたりのポイント、対象、倍率、最低注文金額、ボーナスポイント、有効期間。 |
| `{prefix}aiowc_points_user_balance` | お客様ごとに1行：獲得、利用、失効の累計、現在の残高、まもなく失効するポイントとその時期、ランク、最後の動き。 |
| `{prefix}aiowc_points_tiers` | ランク：キー、名前、ポイントの範囲、倍率、特典、色、アイコン。 |

残高の行は **台帳とは別に保持される累計** で、正本ではありません。両者にずれが生じた場合に台帳と一致させるために、毎週の再計算ジョブがあります。

## バックグラウンドジョブ {#background-jobs}

| フック | 間隔 | 処理内容 |
| --- | --- | --- |
| `aiowc_rp_expire_points` | 毎日 | 期限を過ぎたポイントを失効させ、台帳にその行を書き込みます。 |
| `aiowc_rp_expiration_reminder` | 毎日 | ポイントがまもなく失効するお客様にメールを送信します。 |
| `aiowc_rp_balance_recalc` | 毎週 | 台帳から、それぞれの残高の行を作り直します。 |

各ジョブは専用の完了イベント（`aiowc_rp_expiration_job_completed`、`_reminder_job_completed`、`_recalc_job_completed`）を実行するので、実際に動いたかどうかをストア側で監視できます。

## 開発者向けのアクションフック {#action-hooks-for-integrators}

ポイントのイベント：`aiowc_rp_points_added`、`_subtracted`、`_redeemed`、`_refunded`、`_expiring`、`_expired`、`_balance_adjusted`、`_applied_to_cart`、`_removed_from_cart`。

付与のイベント：`aiowc_rp_order_points_awarded`、`_order_points_reversed`、`_signup_bonus_awarded`、`_review_bonus_awarded`、`_referral_bonus_awarded`。

ランクのイベント：`aiowc_rp_tier_upgraded`、`aiowc_rp_tier_downgraded`。

ほかに、`aiowc_rp_earning_rule_created`、`aiowc_rp_settings_updated`、上記の3つのジョブ完了イベント、そしてメールの自動化のための `aiowc_ea_fire_trigger` があります。

## 利用権による制限 {#entitlement-limits}

`rewards_points` はオンかオフかの利用権で、ルール、ランク、お客様、台帳の行の数に上限はありません。ポイントの値と基準値は、ストアの設定です。

## ヘルスチェック {#health-check}

テーブルが見つからない場合、または WooCommerce が有効でない場合は警告を報告し、それ以外の場合は正常に動作していると報告します。`/rewards/diagnostics` のルートでは、ヘルスチェックだけの場合より詳しい情報を確認できます。

## 既知の制限 {#known-gaps}

- **お客様ごとの残高は、毎週照合されるキャッシュされた合計です。** 照合と照合の間は、カートにもお客様にもこの値が使われます。管理者は、1人のお客様または全員の残高を、いつでも再計算できます。
- **紹介ボーナスのイベントは実行されますが、このモジュール自体に紹介の仕組みはありません。** `aiowc_rp_referral_bonus_awarded` はほかから呼び出されるためのもので、紹介のポイントを使うには、紹介の情報を渡すほかのモジュールか独自のコードが必要です。
- ランクの割り当ては残高の行に保存されるので、基準値を超えた瞬間ではなく、残高と同じ周期で更新されます。
- ポイントはカートでの割引として使います。特定の商品に使ったり、ストアクレジットに交換したりする方法はありません。

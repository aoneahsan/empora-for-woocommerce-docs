---
id: rentals
title: "商品レンタル：貸し出し、返却、料金"
sidebar_label: "商品レンタル"
description: "商品を日、週、月の単位で貸し出します。購入手続きで保証金を受け取り、準備期間を含めて日付を確保し、返却時に延滞料と破損料金を計算します。"
keywords:
  - woocommerce rentals
  - equipment hire
  - rental deposit
  - rental calendar
format: md
---
## 概要 {#overview}

商品レンタルは、商品を売り切るのではなく、期間を決めて貸し出します。お客様が開始日と終了日を選ぶと、モジュールが商品のレンタル期間の設定から料金を計算し、保証金を受け取り、商品が戻ってくるまで管理します。

予約との違いは、貸し出しの **後** にあります。レンタルには、返却予定日と実際の返却日があります。返却を記録すると、超過した日数から延滞料が計算されます。レンタルには破損料金も記録でき、保証金には専用の状態があるので、預かり中、返金済み、没収のいずれかとして扱えます。

空き状況は、商品ごとの確保済みの日付のカレンダーです。管理者がメンテナンスのために日付をブロックするときも、同じ仕組みを使い、ブロックの種類だけが異なります。

機材、衣装、乗り物、パーティー用品などのレンタル業に向いています。

## 利用条件 {#availability}

| 項目 | 値 |
| --- | --- |
| モジュールキー | `rentals` |
| 区分 | プレミアム |
| 利用権キー | `rentals` |
| 管理画面のタブ | `rentals` |
| 有効化のオプション | `aiowc_module_enabled_rentals`（オンにするまではオフ） |
| REST 名前空間 | `aiowc/v1` |

モジュールを有効にすると、後述の3つのテーブルが作成され、既定値が登録され、2つのジョブがスケジュールされます。

`registerHooks()` 自体はライセンスを確認しません。利用権の確認は、モジュールレジストリが呼び出しの前に1か所でまとめて行います。

## 設定 {#settings}

1つにまとめたオプション行 `aiowc_rt_settings` に保存されます。

| 保存キー | 既定値 | 意味 |
| --- | --- | --- |
| `enable_daily_rentals` | `true` | 日単位のレンタルを用意するかどうか。 |
| `enable_weekly_rentals` | `true` | 週単位のレンタルを用意するかどうか。 |
| `enable_monthly_rentals` | `true` | 月単位のレンタルを用意するかどうか。 |
| `default_rental_period` | `daily` | 商品の最初の期間の単位。 |
| `min_rental_days` | `1` | 受け付ける最短のレンタル日数。 |
| `max_rental_days` | `30` | 受け付ける最長のレンタル日数。 |
| `require_deposit` | `true` | 保証金を受け取るかどうか。 |
| `default_deposit_percent` | `20` | レンタル料金に対する保証金の割合。 |
| `enable_late_fees` | `true` | 返却が遅れたときに料金を請求するかどうか。 |
| `late_fee_daily_percent` | `5` | 1日あたりの延滞料の割合。 |
| `reminder_days_before` | `2` | 返却日の何日前に案内を送るか。 |
| `buffer_days_between` | `1` | 清掃と準備のために、レンタルとレンタルの間に空けておく日数。 |
| `allow_same_day_pickup` | `false` | 当日からのレンタルを認めるかどうか。**既定ではオフです。** |
| `show_availability_calendar` | `true` | 商品ページにカレンダーを表示するかどうか。 |
| `auto_mark_overdue_days` | `1` | 返却日から何日過ぎたら、レンタルを延滞として扱うか。 |

単純なカレンダーとの違いを生むのが `buffer_days_between` です。この設定がないと、あるお客様の返却日と次のお客様の受け取り日が同じ日になることがあります。

## レンタル期間 {#rental-periods}

商品ごとに期間の行があるので、料金はストア共通ではなく、商品ごとに決まります。

| 項目 | 意味 |
| --- | --- |
| `period_type` | `daily`、`weekly`、`monthly` のいずれか。 |
| `price` | 1期間の料金。 |
| `min_duration`、`max_duration` | レンタルできる期間の数。 |
| `deposit_percent`、`deposit_fixed` | 保証金。割合または固定額です。 |
| `late_fee_percent`、`late_fee_fixed` | 延滞料。同じく割合または固定額です。 |
| `is_active` | その期間を用意するかどうか。 |

商品ごとの値はモジュールの既定値より優先されるので、高価な商品には、ほかの商品より大きな保証金を設定できます。

## レンタルのデータ {#the-rental}

| 項目 | 意味 |
| --- | --- |
| `rental_start`、`rental_end` | 予約されたレンタル期間。 |
| `actual_return_date` | 商品が実際に戻ってきた日。貸し出し中は空です。 |
| `status` | レンタルの現在の段階。作成時は `pending` です。 |
| `rental_price` | レンタル料金。 |
| `deposit_amount`、`deposit_status` | 保証金の額と、預かり中、返金済み、没収のどの状態か。 |
| `late_fee`、`damage_fee` | 後から加算される料金。 |
| `late_fee_order_id`、`damage_fee_order_id` | それぞれの料金を請求する WooCommerce の注文。作成後に入ります。 |
| `legacy_reservation_id` | 行のコピー元になった予約モジュールの予約（ある場合。重複しません）。 |
| `pickup_location`、`return_location` | 商品の受け取り場所と返却場所。異なる場合もあります。 |
| `notes` | レンタルについて記録した内容。 |

## 延滞料と破損料金の請求 {#charging-late-and-damage-fees}

`/rentals/{id}/return` で返却を記録すると、0でない料金はそれぞれ **専用の新しい WooCommerce の注文** になり、レンタルと、レンタルの元の注文に関連付けられます。

- 請求の内容を名前にした料金の明細が1つ入り、お客様、住所、通貨は元の注文からコピーされます。
- 注文メタ `_aiowc_rental_id`、`_aiowc_rental_original_order_id`、`_aiowc_rental_fee_kind` が付き、両方の注文に注文メモが残ります。
- 状態は **支払い待ち** で、WooCommerce 標準のお客様向け請求メールが送信されます。このメールには、支払い用のリンクが含まれます。

元の注文の合計は変わりません。料金の注文は、1つのレンタルにつき種類ごとに1回しか作成されません。注文を書き込む前にレンタルの `late_fee_order_id` / `damage_fee_order_id` カラムを確保するので、返却が2回処理された場合や、2つのリクエストが競合した場合でも、注文は料金ごとに1つです。注文やお客様のないレンタルでは、料金はレンタルの行にだけ残り、ルートの応答でそのことが示されます。返却のルートは、料金の種類ごとの結果を `feeOrders` で返します。

料金は **既定では課税されません**。課税が必要なストアは、`aiowc_rental_fee_tax_status` フィルター（既定は `'none'`。料金の種類とレンタルを受け取ります）から税の状態を返してください。

このモジュールは、WooCommerce の注文を通じてのみ請求します。独自の決済ゲートウェイは登録せず、[Square](/modules/reference/square) モジュールも同様です。

## 予約モジュールからコピーされるレンタル {#rentals-copied-from-bookings}

レンタルは商品レンタルが受け持ちます。[予約とレンタル](/modules/reference/bookings) モジュールが `aiowc_rental_reservations` に記録したレンタルの予約は、管理画面のページを読み込むたびに、件数を限った1回分ずつ、すべて終わるまでコピーされます。

- 予約はそれぞれ1つの `aiowc_rentals` の行になります。商品は予約の在庫品目から、注文とお客様は予約モジュールの予約から取得します。まだ予約中または貸し出し中のものは、カレンダーの日付もブロックします。
- `aiowc_rental_inventory` の行はコピーされません。このモジュールは、商品自体の在庫から貸し出せる数を読み取るためです。ただし、その件数は処理の概要（オプション `aiowc_rentals_legacy_migration`）に記録されるので、ストアで在庫を確認できます。
- 以前のテーブルは読み取るだけで、変更、削除、空にすることはありません。`legacy_reservation_id` があるため、2回目の実行では何もコピーされません。

## 空き状況のカレンダー {#the-availability-calendar}

確保された1日ごとに、商品、確保した数量、**ブロックの種類** を記録した1行があります。ブロックの種類の既定値は `rental` です。管理者が日付をブロックすると、別の種類の行が書き込まれます。そのため、メンテナンスとレンタルは1つのカレンダーを共有しながら、区別できます。

## 管理画面 {#admin-screen}

**レンタル** タブでは、概要とレンタルの一覧の表示、返却の記録、レンタルのキャンセル、商品ごとのレンタル期間の管理、日付のブロックと解除、15個の設定の編集を行えます。

## REST API エンドポイント {#rest-api-endpoints}

すべてのルートは `aiowc/v1` にあり、`{ success, data, message }` 形式で応答します。

| メソッド | パス | 用途 | 権限 | 必須の引数 |
| --- | --- | --- | --- | --- |
| GET | `/rentals` | すべてのレンタル。 | `manage_woocommerce` | – |
| GET | `/rentals/{id}` | 1つのレンタル。 | `manage_woocommerce` | `id` |
| PATCH / PUT / POST | `/rentals/{id}` | レンタルを更新します。 | `manage_woocommerce` | `id` |
| POST | `/rentals/{id}/return` | 返却を記録します。 | `manage_woocommerce` | `id`、`return_date` |
| POST | `/rentals/{id}/cancel` | レンタルをキャンセルします。 | `manage_woocommerce` | `id` |
| POST | `/rentals/quote` | 選んだ日付のレンタル料金を計算します。公開、レート制限あり。 | 公開、レート制限あり | `product_id`, `start`, `end`, `period` |
| GET | `/rentals/overview` | 件数と合計。 | `manage_woocommerce` | – |
| GET / POST | `/rentals/products/{product_id}/periods` | 商品のレンタル期間を取得し、設定します。 | `manage_woocommerce` | `product_id`、書き込み時は `periods` |
| POST / DELETE | `/rentals/products/{product_id}/block-dates` | 日付をブロックし、解除します。 | `manage_woocommerce` | `product_id`、`start_date`、`end_date` |
| GET / PATCH / PUT / POST | `/rentals/settings` | 設定を読み書きします。 | `manage_woocommerce` | – |
| GET | `/rentals/my-rentals` | 呼び出し元自身のレンタル。 | ログイン中のユーザー | – |
| GET | `/rentals/products/{product_id}/calendar` | 商品の1か月分の空き状況。 | 公開、レート制限あり | `product_id`、`month` |
| GET | `/rentals/products/{product_id}/options` | 商品のレンタルの選択肢。 | 公開、レート制限あり | `product_id` |
| POST | `/rentals/check-availability` | 期間が空いているかどうか。 | 公開、レート制限あり | `product_id`、`start_date`、`end_date` |
| POST | `/rentals/calculate-price` | 希望のレンタルの料金を計算します。 | 公開、レート制限あり | `product_id`、`period_type`、`duration` |

作成のルートはありません。レンタルは、管理者が登録するのではなく、お客様の購入によって作成されます。

## WooCommerce との連携 {#woocommerce-integration}

| フック | モジュールの動作 |
| --- | --- |
| `woocommerce_before_add_to_cart_button` | 日付の選択欄と空き状況のカレンダーを表示します。 |
| `woocommerce_add_to_cart_validation` | 日付が空いていないレンタルや、範囲外のレンタルを拒否します。 |
| `woocommerce_add_cart_item_data` | 選んだ日付をカートの商品に取り込みます。 |
| `woocommerce_get_item_data` | カートと購入手続きにレンタル期間を表示します。 |
| `woocommerce_checkout_create_order_line_item` | レンタルの内容を注文明細に書き込みます。 |
| `woocommerce_order_status_processing` / `_completed` | レンタルを作成し、日付を確保します。 |
| `wp_enqueue_scripts` | カレンダーのアセットを読み込みます。 |

このモジュールは **ショートコードを登録せず**、商品タイプも追加しません。どの商品でも、レンタル期間を設定すれば貸し出せるようになります。

## データベーススキーマ {#database-schema}

| テーブル | 保存する内容 |
| --- | --- |
| `{prefix}aiowc_rentals` | レンタル：注文と明細、商品、お客様、数量、予約された期間と実際の返却、状態、料金、保証金とその状態、延滞料と破損料金およびそれらを請求する注文、受け取り場所と返却場所、メモ、以前の予約の ID。 |
| `{prefix}aiowc_rental_periods` | 商品ごとの料金：期間の種類、価格、期間の下限と上限、割合または固定額の保証金と延滞料。 |
| `{prefix}aiowc_rental_calendar` | 確保された1日ごとに1行：商品、レンタル、日付、確保した数量、ブロックの種類。 |

## バックグラウンドジョブ {#background-jobs}

| フック | 間隔 | 処理内容 |
| --- | --- | --- |
| `aiowc_rentals_return_reminders` | 1時間ごと | 返却日まで `reminder_days_before` 日のお客様に案内を送ります。 |
| `aiowc_rentals_process_overdue` | 毎日 | 返却日から `auto_mark_overdue_days` 日を超えて過ぎたレンタルの状態を `overdue` にし、それぞれについて `aiowc_rental_overdue` を実行します。料金は計算しません。 |

どちらも WP-Cron で動きます。延滞のジョブはモジュールを有効にした3時間後、案内のジョブは1時間後から始まるので、重なることはありません。

## 開発者向けのアクションフック {#action-hooks-for-integrators}

| フック | 実行されるタイミング |
| --- | --- |
| `aiowc_rental_overdue` | レンタルが返却日を過ぎたとき。 |
| `aiowc_rental_return_reminder` | 返却の案内を送る時期になったとき。 |
| `aiowc_rental_fee_tax_status` | フィルター。料金の明細の税の状態。既定値は `none` です。 |
| `aiowc_track_event` | モジュールが有効または無効になったとき。 |

## 利用権による制限 {#entitlement-limits}

`rentals` はオンかオフかの利用権で、レンタル、期間、カレンダーの行の数に上限はありません。期間の下限と上限、および料金は、ストアの設定です。

## ヘルスチェック {#health-check}

テーブルが見つからない場合、または WooCommerce が有効でない場合は警告を報告し、それ以外の場合は正常に動作していると報告します。モジュールが無効のときは、無効であると報告します。

## 既知の制限 {#known-gaps}

- 延滞料は、返却を記録したときに計算されます。商品のレンタル期間の設定が使われ、設定がない場合は `late_fee_daily_percent` が使われます。料金の注文は、お客様の支払いを待ちます。モジュールが自動的に代金を受け取ることはありません。
- 同様に、`deposit_status` には保証金をどう扱うか（預かり、返金、没収）が記録されますが、モジュールが実際にお金を動かすことはありません。
- 料金は返却時に計算されるため、期限を過ぎても **まだ返却されていない** レンタルの `late_fee` は0と表示されます。その時点でお客様が支払うべき金額は、商品が戻ってくるまでわかりません。
- 空き状況のカレンダーは確保された1日ごとに1行なので、人気商品の長期のレンタルでは行の数が多くなります。過去の日付を整理するジョブはありません。
- 作成のルートがないため、電話で受けたレンタルは直接記録できず、WooCommerce の注文として入力する必要があります。

---
id: bookings
title: "予約とレンタル"
description: "空き状況を自動で計算する予約商品です。スタッフ、部屋、設備のリソース、予約ごとのタイムゾーン、厳密に管理された状態遷移、任意のカレンダー同期に対応します。"
keywords:
  - woocommerce bookings
  - appointment booking
  - booking resources
  - availability rules
format: md
---
## 概要 {#overview}

予約とレンタルは、**予約できる商品** という商品の種類を追加します。在庫の個数ではなく、時間の枠として販売するものです。たとえば、面談の予約、レストランの席、部屋、週末に使う機材などです。

空き状況は、一覧として保存するのではなく計算で求めます。全体、商品ごと、リソースごとのルールで、いつ予約できるかを定義します。枠の生成処理がルールをもとに、すでに埋まっている分を除いて、お客様に実際に表示する枠を作ります。さらに予約の瞬間に重複の検出処理が再確認するので、2人のお客様が最後の枠を同時に取り合っても、両方が予約できてしまうことはありません。

**リソース** は、予約によって使われるものです。スタッフ、部屋、設備、車両などがあります。リソースには定員があり、価格を変えることもできます。たとえば、ベテランのスタイリストや広い部屋の予約を高く設定できます。

予約には **タイムゾーン** が保存され、価格は基本料金、リソースの料金、人数分の料金に分けて記録されます。そのため、請求した金額の内訳を後からでも説明できます。

アポイントメント、席や部屋の予約、貸し出しに向いています。

保証金、返却、延滞料金を伴う貸し出しは [商品レンタル](/modules/reference/rentals) の役割です。このモジュールが販売するのは時間の枠です。

## 利用条件 {#availability}

| 項目 | 値 |
| --- | --- |
| モジュールキー | `bookings` |
| 区分 | プレミアム |
| 利用権キー | `bookings` |
| 管理画面のタブ | `bookings` |
| 有効化のオプション | `aiowc_module_enabled_bookings`（オンにするまではオフ） |
| REST 名前空間 | `aiowc/v1` |
| 商品の種類 | 予約できる商品 |

モジュールを有効にすると、後述のテーブルが作成され、[バックグラウンドジョブ](#background-jobs)がスケジュールされます。

`registerHooks()` 自体はライセンスを確認しません。利用権の確認は、モジュールレジストリが1か所でまとめて行います。登録されるのは、商品の種類、ストアフロントの処理、ジョブ、WooCommerce のメールクラス、カレンダープロバイダー、メール自動化のトリガーです。

## 設定 {#settings}

モジュール全体の4つの設定は、オプション `aiowc_bkg_settings` に1つにまとめて保存されます。最初の読み込み時に既定値が登録され、以前の `aiowc_booking_settings` オプションにストアが手作業で書き込んだ値があれば取り込まれます。

| キー | 既定値 | 内容 |
| --- | --- | --- |
| `expire_pending_after_minutes` | `30` | 支払いの済んでいない保留中の予約が枠を確保し続ける時間（分、0～1440）。過ぎると期限切れのジョブが枠を解放します。`0` にすると期限切れの処理がオフになります。 |
| `send_expiry_notification` | `false` | 保留中の予約が期限切れになったときに、お客様へメールを送るかどうか。 |
| `reminder_hours_before` | `[24, 2]` | リマインダーメールを予約の何時間前に送るか。最大3つまで、それぞれ1～168の値を指定できます。 |
| `log_retention_days` | `365` | 状態遷移のログの行を保存する日数（0～3650）。`0` にするとログの削除がオフになります。 |

これらは、管理画面の **設定** タブ、または `/bookings/settings` で変更できます。それ以外はすべて、商品ごと、リソースごと、予約可能時間のルールごとに設定します。Google カレンダーのキーは、このまとまった設定には含まれません。*カレンダー同期* をご覧ください。

## 予約 {#the-booking}

| 項目 | 意味 |
| --- | --- |
| `start_datetime`、`end_datetime`、`all_day` | 予約の日時。 |
| `timezone` | 予約が行われたタイムゾーン。推測せず、予約ごとに保存されます。 |
| `duration_value`、`duration_unit` | 予約の長さ。単位は分、時間、日、週です。 |
| `persons` | 予約の人数。 |
| `status` | `pending`、`confirmed`、`complete`、`cancelled`、`expired`、`no_show` のいずれか。 |
| `payment_status` | `unpaid`、`paid`、`refunded`、`partial` のいずれか。 |
| `base_price`、`resource_price`、`person_price`、`total_price` | 内訳に分けた価格。 |
| `customer_*` | メールアドレス、名前、電話番号。ゲストの予約でも記録されます。 |
| `notes`、`internal_notes` | お客様が伝えた内容と、スタッフが記録した内容。**別々に保管されます。** |
| `custom_fields` | ストアが集めるその他の情報（JSON）。 |
| `external_calendar_id`、`external_event_id`、`calendar_synced_at` | 連携しているカレンダーの予定。 |
| `confirmed_at`、`cancelled_at`、`cancelled_by`、`cancellation_reason` | 何が起き、誰が行ったかの記録。 |

タイムゾーンをストアの1つのタイムゾーンに変換せず、予約ごとに保存しているので、夏時間の切り替えがあっても予約の意味は変わりません。

## リソース {#resources}

| 項目 | 意味 |
| --- | --- |
| `type` | `staff`、`room`、`equipment`、`vehicle`、`custom` のいずれか。 |
| `capacity` | 同時に対応できる予約の数。 |
| `price_modifier_type`、`price_modifier` | `none`、`fixed`、`percent`、`multiply` のいずれかと、その値。 |
| `availability_override` | このリソース専用のルール（JSON）。 |
| `display_order`、`is_active` | 表示順と、提供するかどうか。 |

予約とリソースは結合テーブルで結び付けられるので、1つの予約で複数のリソースを使えます。

## 予約可能時間のルール {#availability-rules}

ルールには `global`、`product`、`resource` のいずれかの **適用範囲** があります。ストアの通常の営業時間を一度定義しておき、特定の商品やスタッフで異なる部分だけを上書きできます。

## 状態遷移 {#status-machine}

状態は自由に設定できるのではなく、ステートマシンを通じて変更されます。すべての遷移はログに書き込まれ、`/bookings/{id}/logs` で読み取れます。お客様がキャンセルできるかどうかは `aiowc_booking_cancellation_allowed` フィルターで決まるので、ストア独自のキャンセル期限を設けられます。

## カレンダー同期 {#calendar-sync}

**設定** タブに **Google カレンダー** のカードがあります。ご自身の Google Cloud プロジェクトで作成した OAuth クライアントの ID とシークレットを入力し、Google アカウントを接続して、カレンダーを選びます。シークレットとトークンは、オプション `aiowc_booking_calendar` に暗号化して保存されます。

支払い済みの予約は、確定するとすぐにそのカレンダーに表示されます。日時を変更すると予定も移動し、キャンセルや期限切れになると削除されます。失敗した更新は、1時間ごとのジョブがやり直します。

**このカレンダーの予定がある時間は予約を受け付けない** をオンにすると、そのカレンダーにあるほかの予定と重なる時間は予約できなくなります。予定のある時間は1時間ごとに読み直されます。接続を解除すると、その時間は再び予約できるようになり、カレンダーに登録済みの予定はそのまま残ります。

## 管理画面 {#admin-screen}

**予約** タブでは、予約を一覧で表示し、確定、キャンセル、完了、日時の変更、来店なしの処理を1件ずつ、またはまとめて行えます。リソースと予約可能時間のルールの管理、統計の表示、予約のエクスポート、状態遷移のログの閲覧もできます。**設定** タブでは、上記の4つの設定を変更します。**レンタル** タブではレンタルを管理しなくなりました。レンタルの在庫、保証金、返却、延滞料金は [商品レンタル](/modules/reference/rentals) で扱うという案内と、そのリンクが表示されます。モジュール自身の設定内容は、**診断** サービスが確認します。

## REST API エンドポイント {#rest-api-endpoints}

すべてのルートは `aiowc/v1` にあり、`{ success, data, message }` 形式で応答します。

### 管理者用のルート（`manage_woocommerce`） {#administrator-routes--manage_woocommerce}

| メソッド | パス | 用途 |
| --- | --- | --- |
| GET / POST | `/bookings` | 予約の一覧取得と作成。 |
| GET / PATCH / DELETE | `/bookings/{id}` | 1つの予約を管理します。 |
| POST | `/bookings/{id}/confirm` | 確定します。 |
| POST | `/bookings/{id}/cancel` | キャンセルします。 |
| POST | `/bookings/{id}/complete` | 完了にします。 |
| POST | `/bookings/{id}/no-show` | お客様が来店しなかったことを記録します。 |
| POST | `/bookings/{id}/reschedule` | 日時を変更します。 |
| GET | `/bookings/{id}/logs` | 状態遷移の履歴。 |
| GET | `/bookings/diagnostics` | モジュール自体の状態の詳細。 |
| POST | `/bookings/bulk/confirm` / `/bulk/cancel` | 複数をまとめて処理します。 |
| GET | `/bookings/export` | 予約をエクスポートします。 |
| GET / POST / PUT / PATCH | `/bookings/settings` | まとまった設定を取得します。書き込みでは、送信されたキーだけを更新します。 |
| GET | `/bookings/statistics` | 件数と合計。 |
| GET / PATCH | `/bookings/calendar` | カレンダーの接続を確認または変更します。 |
| GET | `/bookings/calendar/calendars` | 接続したアカウントで使えるカレンダーです。 |
| POST | `/bookings/calendar/connect` / `/sync` / `/disconnect` | アカウントの接続、今すぐ同期、接続の解除を行います。 |
| GET / POST | `/bookings/resources` | リソースの一覧取得と作成。 |
| GET / PATCH / DELETE | `/bookings/resources/{id}` | 1つのリソースを管理します。 |
| POST | `/bookings/resources/reorder` | 表示順を変更します。 |
| GET / POST | `/bookings/rules` | 予約可能時間のルールの一覧取得と作成。 |
| GET / PATCH / DELETE | `/bookings/rules/{id}` | 1つのルールを管理します。 |

### お客様用のルート {#customer-routes}

| メソッド | パス | 用途 | 権限 | 必須の引数 |
| --- | --- | --- | --- | --- |
| GET | `/public/bookings/slots` | 指定した期間に商品で予約できる枠。 | 公開、レート制限あり | `productId`、`startDate`、`endDate` |
| GET | `/public/bookings/resources` | 商品が提供するリソース。 | 公開、レート制限あり | `productId` |
| POST | `/public/bookings/price` | 予約内容の料金を計算します。 | 公開、レート制限あり | – |
| GET | `/public/bookings/my-bookings` | 呼び出したお客様本人の予約。 | お客様の確認 | – |
| GET | `/public/bookings/{id}` | 呼び出したお客様本人の予約のうち1件。 | お客様の確認 | `id` |
| POST | `/public/bookings/{id}/cancel` | 自分の予約をキャンセルします。 | お客様の確認 | `id` |
| POST | `/public/bookings/{id}/reschedule` | 自分の予約の日時を変更します。 | お客様の確認 | `id`、`startDatetime`、`endDatetime` |

予約 ID を指定する3つのお客様用ルートでは、**お客様の権限確認** が行われます。そのため、ID を推測しても、他人の予約を読み取ったり変更したりすることはできません。

## WooCommerce との連携 {#woocommerce-integration}

| 領域 | フック |
| --- | --- |
| 商品の種類 | `product_type_selector`、`product_type_options`、`woocommerce_product_class`、`woocommerce_product_data_tabs` / `_panels`、`woocommerce_process_product_meta` |
| 商品ページ | `woocommerce_before_add_to_cart_button`、`woocommerce_product_single_add_to_cart_text`、`woocommerce_quantity_input_args` / `_classes` |
| カート | `woocommerce_add_to_cart_validation`、`_add_cart_item_data`、`_cart_id`、`_get_item_data`、`_before_calculate_totals`、`_check_cart_items` |
| 購入手続き | `woocommerce_checkout_process`、`woocommerce_checkout_create_order_line_item` |
| 注文の状態 | `woocommerce_order_status_processing`、`_completed`、`_cancelled`、`_failed`、`_refunded` |
| アカウント | `woocommerce_account_menu_items`、`woocommerce_account_bookings_endpoint` |
| メール | `woocommerce_email_classes`。確認、キャンセル、リマインダーのメールが WooCommerce の正規のメールクラスとして用意されているので、WooCommerce 標準のメール設定で編集できます。 |
| 注文の表示 | `woocommerce_order_item_meta_end` |

**ショートコード** は `[aiowc_booking_calendar]`、`[aiowc_booking_search]`、`[aiowc_my_bookings]` です。

特筆すべきは `woocommerce_cart_id` です。予約をそれぞれ別のカート明細として扱うので、同じ商品の異なる2つの枠が、数量2の1つの明細にまとまってしまうことはありません。

## データベーススキーマ {#database-schema}

| テーブル | 保存する内容 |
| --- | --- |
| `{prefix}aiowc_bookings` | 上で説明した予約。 |
| `{prefix}aiowc_booking_resources` | リソース：種類、定員、価格の調整、予約可能時間の上書き。 |
| `{prefix}aiowc_booking_resource_assignments` | 予約が使用するリソース。 |
| `{prefix}aiowc_booking_availability_rules` | 予約できる時間。適用範囲は全体、商品ごと、リソースごとです。 |
| `{prefix}aiowc_booking_logs` | すべての状態遷移と、それを行った人および理由。 |
| `{prefix}aiowc_rental_inventory` | このモジュールが保持するレンタル在庫。 |
| `{prefix}aiowc_rental_reservations` | このモジュールが保持するレンタルの予約。 |

最後の2つは以前のバージョンのものです。**レンタルは [商品レンタル](/modules/reference/rentals) が担当します**。このモジュールは、もうこれらのテーブルを読み書きしません。商品レンタルが、ここにある予約を自身のテーブルへ1回だけコピーします（該当ページを参照）。テーブルは残され、変更も削除もされません。

## バックグラウンドジョブ {#background-jobs}

| フック | 間隔 | 処理内容 |
| --- | --- | --- |
| `aiowc_booking_expiry` | 15分ごと | 支払われなかった保留中の予約を期限切れにします。 |
| `aiowc_booking_reminder` | 15分ごと | 近づいている予約のリマインダーを送ります。 |
| `aiowc_booking_calendar_sync` | 1時間ごと | カレンダーが接続されている間、失敗した更新をやり直し、予定のある時間を読み直します。 |
| `aiowc_booking_cleanup` | 毎日 | 古いログの行を削除します。 |

購入手続きを途中でやめた人が確保していた枠を解放するのは、15分ごとの期限切れのジョブです。ほかのジョブよりはるかに頻繁に実行されるのは、このためです。

## 開発者向けのアクションフック {#action-hooks-for-integrators}

ライフサイクル：`aiowc_booking_created`、`_confirmed`、`_cancelled`、`_completed`、`_rescheduled`、`_no_show`、`_expired`、`_reminder_sent`。

フィルター：`aiowc_booking_cancellation_allowed`、`aiowc_booking_max_cart_age`、`aiowc_customer_booking_actions`、およびリマインダーメールのデータ、本文、ヘッダー用の3つ。

そのほかに `aiowc_booking_cleanup_complete`、`aiowc_booking_calendar_sync_complete`、`aiowc_email_automation_trigger` があります。

## 利用権による制限 {#entitlement-limits}

`bookings` はオンかオフかの利用権で、予約、リソース、ルールの数に上限はありません。

## ヘルスチェック {#health-check}

テーブルが見つからない場合、または WooCommerce が有効でない場合は警告を報告し、それ以外の場合は正常に動作していると報告します。診断サービスでは、さらに詳しい情報を得られます。

## 既知の制限 {#known-gaps}

- キャンセル期限の既定値を決める設定はありません。ルールごと、商品ごと、または `aiowc_booking_cancellation_allowed` を通じて指定します。
- 予約の行には、ゲストの予約も含めて、お客様の名前、メールアドレス、電話番号が直接保存されます。これは WooCommerce 標準の注文テーブルの外にあるお客様の個人データなので、データの保存方針に含める必要があります。

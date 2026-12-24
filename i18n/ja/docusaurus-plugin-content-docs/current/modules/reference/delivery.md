---
id: delivery
title: "配送日と時間帯"
description: "お客様が購入手続きで配送日と時間帯を選べます。曜日ごとの時間帯テンプレート、時間帯ごとの受付件数と料金、配送休止日、リマインダーに対応します。"
keywords:
  - woocommerce delivery date
  - delivery time slots
  - checkout delivery picker
  - delivery scheduling
format: md
---
## 概要 {#overview}

このモジュールを使うと、お客様は注文の届く日時を選べます。購入手続きで日付を選び、時間帯が設定されていれば時間帯も選びます。選んだ内容は検証され、時間帯に料金があれば加算され、注文に記録されます。記録された内容は、注文画面、お客様のアカウント、注文メールに表示されます。

時間帯は、日付ごとの行ではなく曜日ごとのテンプレートです。たとえば「火曜日、09:00～11:00、最大10件、2ポンド」のように設定します。日付が選択肢に出るのは、その曜日に時間帯があり、準備日数を満たすだけ先の日付で、予約できる期間内にあり、配送休止日でない場合です。

自社で配達し、その日時を管理する必要があるストアに向いています。

このモジュールが記録するのは注文が届く日時で、荷物の現在地ではありません。注文メールとお客様のアカウントに配送会社と追跡番号を表示するには、[配送の追跡](/modules/reference/shipment-tracking) を追加してください。

## 利用条件 {#availability}

| 項目 | 値 |
| --- | --- |
| モジュールキー | `delivery` |
| 区分 | プレミアム |
| 利用権キー | `delivery` |
| 管理画面のタブ | `delivery` |
| 有効化のオプション | `aiowc_module_enabled_delivery`（オンにするまではオフ） |
| REST 名前空間 | `aiowc/v1` |

モジュールを有効にすると、後述の3つのテーブルが作成され、既定値が登録され、クリーンアップ、リマインダー、時間帯の生成のジョブがスケジュールされます。

`registerHooks()` 自体はライセンスを確認せず、有効化の設定も読み込みません。REST ルート、購入手続きと注文のハンドラー、ジョブのリスナーを無条件に登録します。利用権の確認は1か所でまとめて行われます。モジュールレジストリが `registerHooks()` を呼び出すのは、有効で、かつ利用権のあるモジュールだけです。そのため、モジュールの利用は正しく制限されますが、モジュールをオンにしたまま購入手続きの欄だけをオフにするような、設定ごとの2つ目のスイッチはありません。

## 設定 {#settings}

1つにまとめたオプション行 `aiowc_del_settings` に保存されます。

| 保存キー | 既定値 | 意味 |
| --- | --- | --- |
| `enable_date_picker` | `true` | 購入手続きに日付の欄を表示するかどうか。 |
| `enable_time_slots` | `true` | 日付と一緒に時間帯も選べるようにするかどうか。 |
| `lead_days` | `1` | 選べる最も早い日付が何日先か。 |
| `max_days_ahead` | `30` | お客様が何日先まで予約できるか。 |
| `delivery_days` | `[1,2,3,4,5]` | 配達を行う曜日。JSON 文字列として保存されます。月曜日が1です。 |
| `slot_duration_minutes` | `120` | 生成される時間帯の長さ（分）。 |
| `max_orders_per_slot` | `10` | 生成される時間帯の受付件数。 |
| `cleanup_days` | `90` | 配達の記録を保存する日数。 |
| `reminder_hours_before` | `24` | リマインダーを配達の何時間前に送るか。 |
| `enable_reminders` | `true` | リマインダーを送るかどうか。 |

`delivery_days` は配列ではなく、JSON 文字列 `[1,2,3,4,5]` としてそのまま保存され、読み込む側でデコードします。このキーに本物の配列を書き込むと、保存されている既定値と同じようには動作しません。

## 配達の選択 {#choosing-a-delivery}

購入手続きのハンドラーが、注文メモの後に日付と時間帯の欄を追加します。送信時には `woocommerce_checkout_process` が選択内容を検証し、`woocommerce_cart_calculate_fees` が時間帯の料金をカートに加算するので、お客様は支払いの前に、配達料金を含む合計を確認できます。`woocommerce_checkout_order_processed` が、選ばれた日付と時間帯を注文に記録します。

日付は、次のすべてを満たす場合に選択肢に出ます。曜日が `delivery_days` に含まれていること、`lead_days` 以上先であること、`max_days_ahead` より先でないこと、配送休止日でないことです。ある日付の注文が `max_orders` 件に達した時間帯は、その日付の選択肢から外れます。

この4つの条件は、**カレンダーの作成時** に適用されます。**送信された** 選択内容に対する確認では、日付として解釈でき過去の日付でないこと、時間帯がその曜日に存在し、休止になっておらず、受付件数に空きがあることが必要です。`lead_days` と `max_days_ahead` もここで再確認され、日付はストアのタイムゾーンで判断されます（後述の変更の記録を参照）。

## 配送休止日 {#blackout-dates}

配送休止日を設定すると、その日がカレンダーから外れ、理由が記録されます。`recurring_yearly` を付けた休止日は毎年同じ日に適用されるので、祝日の設定に使えます。毎年繰り返さない過去の休止日は、時間帯の生成ジョブが削除します。

## 管理画面 {#admin-screen}

**配送時間帯** タブでは、曜日ごとの時間帯テンプレート、配送休止日、モジュールの設定を管理し、配達が割り当てられた注文を一覧で確認します。時間帯は、開始時刻、終了時刻、受付件数、料金を指定して、曜日ごとに作成します。

## REST API エンドポイント {#rest-api-endpoints}

すべてのルートは `aiowc/v1` にあり、`{ success, data, message }` 形式で応答します。

| メソッド | パス | 用途 | 権限 | 必須の引数 |
| --- | --- | --- | --- | --- |
| GET | `/delivery/slots` | すべての時間帯テンプレート。 | `manage_woocommerce` | – |
| POST | `/delivery/slots` | 時間帯テンプレートを作成します。 | `manage_woocommerce` | `day_of_week`、`start_time`、`end_time` |
| PATCH / PUT / POST | `/delivery/slots/{id}` | 時間帯テンプレートを更新します。 | `manage_woocommerce` | – |
| DELETE | `/delivery/slots/{id}` | 時間帯テンプレートを削除します。 | `manage_woocommerce` | – |
| GET | `/delivery/shipping-methods` | 時間帯に結び付けられる配送方法。 | `manage_woocommerce` | – |
| GET | `/delivery/slots/{date}` | 1つの日付で選べる時間帯と、残りの受付件数。 | 公開、レート制限あり | – |
| GET | `/delivery/available-dates` | お客様が選べる日付。 | 公開、レート制限あり | – |
| GET | `/delivery/blackout-dates` | すべての配送休止日。 | `manage_woocommerce` | – |
| POST | `/delivery/blackout-dates` | 配送休止日を追加します。 | `manage_woocommerce` | `date` |
| DELETE | `/delivery/blackout-dates/{id}` | 配送休止日を削除します。 | `manage_woocommerce` | – |
| POST | `/delivery/orders/{order_id}` | 注文に配送日と時間帯を割り当てます。 | nonce、レート制限あり | `delivery_date`、`slot_id` |
| PATCH / PUT | `/delivery/orders/{order_id}` | 注文の配送日と時間帯を変更します。 | `manage_woocommerce` | `delivery_date`、`slot_id` |
| GET | `/delivery/settings` | モジュールの設定を取得します。 | `manage_woocommerce` | – |
| PATCH / PUT / POST | `/delivery/settings` | モジュールの設定を更新します。 | `manage_woocommerce` | – |

2つの公開の読み取りにレート制限があるのは、ログインしていない訪問者のために、購入手続きのページから呼び出されるためです。`POST /delivery/orders/{order_id}` はストアフロント用の書き込みで、有効な REST nonce が必要で、1分あたり30リクエストに制限されます。同じパスの `PATCH` と `PUT` は管理者用で、`manage_woocommerce` が必要です。

## WooCommerce との連携 {#woocommerce-integration}

| フック | モジュールの動作 |
| --- | --- |
| `woocommerce_after_order_notes` | 購入手続きに配送日と時間帯の欄を表示します。 |
| `woocommerce_checkout_process` | 選ばれた日付と時間帯を検証し、無効なものを拒否します。 |
| `woocommerce_cart_calculate_fees` | 時間帯の料金をカートの合計に加算します。 |
| `woocommerce_checkout_order_processed` | 配達を注文に記録します。 |
| `woocommerce_thankyou` | 注文受付ページに配達の内容を表示します。 |
| `woocommerce_order_details_after_order_table` | 注文詳細ページと、商品の表に表示します。 |
| `woocommerce_email_after_order_table` | 注文メールに追加します。 |
| `woocommerce_view_order` | お客様のアカウントに表示します。 |
| `woocommerce_my_account_my_orders_columns` | アカウントの注文一覧に配達の列を追加します。 |
| `woocommerce_admin_order_data_after_shipping_address` | 管理画面の注文で、配送先住所の下に表示します。 |
| `wp_enqueue_scripts` | 購入手続きで、日付選択のアセットを読み込みます。 |

## データベーススキーマ {#database-schema}

| テーブル | 保存する内容 |
| --- | --- |
| `{prefix}aiowc_delivery_slots` | 曜日ごとの時間帯テンプレート：曜日、開始・終了時刻、受付件数、料金、適用する配送方法、有効フラグ。 |
| `{prefix}aiowc_delivery_orders` | 配達のある注文ごとに1行：日付、時間帯の枠、予約時の時間帯、請求した料金、お客様のメモ、状態。 |
| `{prefix}aiowc_delivery_blackout_dates` | 配達を行わない日付：日付、理由、毎年繰り返すかどうか。 |

配達の行には、枠の ID とともに時間帯そのものも保存されます。そのため、後で時間帯テンプレートを編集しても、過去の注文でお客様に約束した内容は書き換わりません。

## バックグラウンドジョブ {#background-jobs}

| フック | 間隔 | 処理内容 |
| --- | --- | --- |
| `aiowc_delivery_slot_cleanup` | 毎日 | `cleanup_days` より古い配達の記録を削除します。 |
| `aiowc_delivery_reminder` | 1時間ごと | 配達が `reminder_hours_before` 時間後に迫ったお客様にメールを送ります。 |
| `aiowc_delivery_generate_slots` | 毎日 | 配達を行う曜日ごとに既定の時間帯テンプレートを作成し、過去の配送休止日を削除します。 |

これらのジョブは Action Scheduler の `aiowc` グループで動きます。Action Scheduler を利用できない場合、スケジュールの呼び出しは何もせずに終わります。

## 開発者向けのアクションフック {#action-hooks-for-integrators}

| フック | 実行されるタイミング |
| --- | --- |
| `aiowc_track_event` | モジュールが有効または無効になったとき。 |

## 利用権による制限 {#entitlement-limits}

`delivery` はオンかオフかの利用権で、時間帯、注文、配送休止日の数に上限はありません。数値による制限は、ストアの設定である準備日数、予約できる期間、時間帯ごとの受付件数と、公開の読み取りのレート制限です。

## ヘルスチェック {#health-check}

テーブルが見つからない場合、または WooCommerce が有効でない場合は警告を報告し、それ以外の場合は正常に動作していると報告します。モジュールが無効のときは、無効であると報告します。

## 既知の制限 {#known-gaps}

- `enable_date_picker` と `enable_time_slots` が影響するのは、購入手続きの欄だけです。REST ルートは、どちらの設定にも関係なく応答します。
- 管理者用の日時変更ルート（`PUT`/`PATCH /delivery/orders/{id}`）は、意図的に `lead_days` と `max_days_ahead` を **適用しません**。準備日数の内側へ注文を移すのは、ストアの管理者にとって正当な業務です。そのため、期間の制限は、スタッフが修正する場面ではなく、お客様が送信する場面で適用されます。

## 2026-09-13 の変更 {#changed-on-2026-09-13}

このページに以前掲載していた5つの制限は解消されました。黙って記載を消さずにここに挙げているのは、このページで一度公開した内容であり、訂正を後から見つけられるようにしておく価値があるためです。

- **時間帯の生成ジョブが動くようになりました。** `SlotGeneratorJob` は、クリーンアップとリマインダーのジョブと同じく、モジュールを有効にするとスケジュールされ、無効にすると解除されます。`slot_duration_minutes` と `max_orders_per_slot` は、これまで手で入力するだけの値でしたが、このジョブで使われるようになりました。過去の配送休止日も同じジョブが片付けるので、行がたまり続けることはなくなりました。
- **`lead_days` と `max_days_ahead` は、日付の送信時に再確認されます**。早すぎる日付と、先すぎる日付では、異なるメッセージが表示されます。この確認は時間帯を割り当てる時点でも行われます。従来型の購入手続きの POST が届くのは、この時点です。日付選択欄の範囲は使いやすさのためのもので、制限そのものではありません。
- **`GET /delivery/slots/{date}` は `delivery_days` を参照するようになりました**。カレンダーや次に選べる日付の検索と条件がそろったので、ある日に配達できるかどうかの判断が食い違うことはなくなりました。以前は、この設定をデコードする処理が4つに分かれ、一度も読み込まない経路が1つありました。現在は、読み込む処理が1つにまとまっています。
- **配送日は、UTC ではなくストアのタイムゾーンで判断されます**。保存される `created_at` / `updated_at` の列は、これまでどおり UTC のままで、これは正しい動作です。変換は、カレンダー上の日付を決める箇所で行われます。
- 動作の変更で、触れておくべき点が1つあります。`getNextAvailableDate()` は、これまで1日手前で調べるのをやめていましたが、`max_days_ahead` まで調べるようになりました。これは、もともと案内していた範囲のとおりです。

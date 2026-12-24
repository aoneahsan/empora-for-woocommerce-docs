---
id: abandoned-cart
title: "かご落ちの回復"
description: "購入手続き前に離脱したカートを記録し、カートを復元するリンクを買い物客にメールで送ります。1回限りのクーポンも付けられ、送信スケジュールは自由に設定できます。"
keywords:
  - woocommerce abandoned cart
  - cart recovery email
  - recovery coupon
  - empora abandoned cart
format: md
---
## 概要 {#overview}

かご落ちの回復モジュールは、買い物客が購入手続きをせずに離脱したカートを記録し、カートを復元するリンクをメールで送ります。1回限りの WooCommerce クーポンを付けることもできます。フォローアップは、ストアオーナーが設定したスケジュールに沿って実行されます。

外部サービスを追加せずに、完了しなかった購入手続きをフォローしたいストアに向いています。記録、スケジュール、送信、クリーンアップはすべてストア自身の WordPress の中で動き、メールは `wp_mail` を通じて送信されます。

このモジュールが送るのは、カートのリマインダーだけです。初めての注文、返金、商品の再入荷など、ほかの出来事の後にお客様へメールを送るには、[メールと自動化](/modules/reference/email-automation) でワークフローを作成してください。

## 利用条件 {#availability}

| 項目 | 値 |
| --- | --- |
| モジュールキー | `abandoned_cart` |
| 区分 | プレミアム |
| 利用権キー | `abandoned_cart` |
| 管理画面のタブ | `abandoned-cart`（**マーケティングとメール** の下） |
| 有効化のオプション | `aiowc_module_enabled_abandoned_cart`（オンにするまではオフ） |
| REST 名前空間 | `aiowc/v1` |

モジュールのクラスは起動時に生成されますが、「モジュール」の画面でオンにするまで、フック、REST ルート、ジョブは一切登録されません。オンにできるのは、ライセンスに `abandoned_cart` の利用権がある間だけです。有効にすると、後述の3つのテーブルが作成され、設定の既定値が登録され、3つのバックグラウンドジョブがスケジュールされます。無効にするとジョブのスケジュールは解除されますが、テーブルとその行はそのまま残ります。

## 設定 {#settings}

設定は1つのオプション行 `aiowc_ac_settings` にまとめられ、`autoload=false` で保存されます。まとめられる前のバージョンからお使いの環境には、`aiowc_ac_<key>` という名前のキーごとのオプションが残っています。これらは、アップグレード後の最初の読み込み時に移行されます。

| API 名 | 保存キー | 既定値 | 意味 |
| --- | --- | --- | --- |
| `abandonTimeout` | `abandon_timeout` | `60` | 記録されたカートを離脱とみなすまでの、操作がない時間（分）。 |
| `enableGuestCapture` | `enable_guest_capture` | `true` | ログインしていない訪問者のメールアドレスを、購入手続きのスクリプトで記録するかどうか。 |
| `emailSequence` | `email_sequence` | `[1, 3, 7]` | 離脱後、各回復メールを送るまでの間隔。単位は **時間** です。 |
| `autoCoupon` | `auto_coupon` | `true` | 回復クーポンを作成してメールに含めるかどうか。 |
| `couponDiscountType` | `coupon_discount_type` | `percent` | `percent` の場合は割合で割り引くクーポン、それ以外の値の場合はカートから固定額を割り引くクーポンを作成します。 |
| `couponValue` | `coupon_value` | `10` | 割引の値。上の種類に従って解釈されます。 |
| `couponExpiry` | `coupon_expiry` | `7` | 作成したクーポンの有効期限までの日数。 |
| `cleanupDays` | `cleanup_days` | `30` | 回復しなかったカートの行を、クリーンアップジョブが削除するまでの日数。 |
| `emailFromName` | `email_from_name` | サイトのタイトル | 回復メールの差出人名。 |
| `emailFromAddress` | `email_from_address` | サイト管理者のメールアドレス | 回復メールの差出人アドレス。 |

`emailSequence` は JSON 配列としてオプションに書き込まれ、配列として読み戻されます。それぞれの値は時間数として `strtotime()` に渡されます。そのため既定値では、カートが離脱とされてからおよそ1、3、7時間後に送信されます。日数ではありません。

モジュールには3つの件名が用意されています（「お忘れ物があります。」「カートがお待ちしています」「ご購入の最後のチャンスです」）。件名は順番に割り当てられ、4通以上のシーケンスでは、4通目以降のすべてのメールに最初の件名が使われます。件名は変更できません。

## 管理画面 {#admin-screen}

**かご落ち** タブには、回復の統計と記録されたカートが表示されます。

- `GET /abandoned-carts/stats` から読み取った集計値。
- カートの一覧表（ページ送り付き）。お客様、商品数、カートの金額、離脱からの経過時間、状態を表示し、すべてのカート、離脱、回復、注文済み、期限切れで絞り込めます。
- 更新ボタンと、リクエストが失敗したときの再試行ボタン。

この画面は表示専用です。後述の設定用エンドポイントはありますが、この画面には設定を書き込む操作がありません。そのため、設定のルートを直接呼び出さない限り、既定値が使われます。

## REST API エンドポイント {#rest-api-endpoints}

すべてのルートは `aiowc/v1` 名前空間にあります。以下で「管理」と記した権限には、`manage_woocommerce` が必要です。Cookie で認証されたリクエストの場合は、有効な REST nonce も必要です。

| メソッド | パス | 用途 | 必須の引数 |
| --- | --- | --- | --- |
| GET | `/abandoned-carts` | カートの一覧を取得します。`page`、`per_page`、`status` を指定できます。 | – |
| GET | `/abandoned-carts/{id}` | 1つのカートを取得します。 | `id` |
| POST | `/abandoned-carts/capture` | 購入手続きから、カートとメールアドレスを記録します。 | `email` |
| GET | `/abandoned-carts/overview` | 管理画面の概要に表示する件数。 | – |
| GET / POST | `/abandoned-carts/unsubscribe` | 署名付きのメールリンクにあるアドレスへのリマインダーを停止します。公開、レート制限あり。 | `e`, `t` |
| GET | `/abandoned-carts/stats` | 回復の統計。 | – |
| GET | `/abandoned-carts/settings` | 上記の設定を取得します。 | – |
| PUT / PATCH / POST | `/abandoned-carts/settings` | 上記の設定を更新します。 | – |
| GET | `/abandoned-carts/track/open/{email_id}` | メールの開封を記録します。 | `email_id` |
| GET | `/abandoned-carts/track/click/{email_id}` | リンクのクリックを記録します。 | `email_id` |

権限はルートによって異なります。

| ルートのグループ | 権限 |
| --- | --- |
| 記録とトラッキング以外のすべて | 管理（`manage_woocommerce`）。 |
| `/abandoned-carts/capture` | ゲストも利用できますが、REST nonce が必要で、1分あたり10リクエストに制限されます。 |
| 2つの `/abandoned-carts/track/...` ルート | 誰でも読み取れます。呼び出し元ごとに1分あたり120リクエストに制限されます。 |

## WooCommerce との連携 {#woocommerce-integration}

| フック | モジュールの動作 |
| --- | --- |
| `wp_enqueue_scripts` | 購入手続きのページでのみ `assets/js/cart-capture.js` を読み込み、記録用の URL、REST nonce、ゲストの記録に関する設定、訪問者がログインしているかどうかを渡します。 |
| `woocommerce_checkout_order_processed` | カートが注文に至ったことを記録します。 |
| `woocommerce_order_status_completed` | 該当するカートを注文済みにします。 |
| `woocommerce_payment_complete` | 該当するカートを注文済みにします。 |
| `template_redirect` | 回復リンクからのアクセスを処理します。 |
| `woocommerce_applied_coupon` | 回復クーポンの使用を記録します。 |

### 回復リンク {#recovery-links}

回復リンクには、`aiowc_recover`（カートの ID）、`aiowc_t`（カートとメールの ID に対する署名）が含まれ、必要に応じて `email_id` と `coupon` も付きます。署名は、レコードを読み込む前に検証されます。カートの ID は連番であり、復元処理では元のお客様のメールアドレスが現在の訪問者の WooCommerce セッションに書き込まれるためです。署名のないリンクや改変されたリンクでは、何の処理も行われません。

### クーポン {#coupons}

`autoCoupon` がオンの場合、モジュールは `AIOWC-XXXXXXXX` 形式のコードを持つ本物の `WC_Coupon` を作成します。ほかのクーポンとの併用不可、使用回数の上限は1回で、有効期限は `couponExpiry` から設定されます。未使用である間は、同じカートに対して1つのクーポンが使い回されます。

## データベーススキーマ {#database-schema}

| テーブル | 保存する内容 |
| --- | --- |
| `{prefix}aiowc_abandoned_carts` | 記録されたカートと、その中身、金額、お客様のメールアドレス、状態。 |
| `{prefix}aiowc_recovery_emails` | 送信予定および送信済みの回復メールと、その状態。 |
| `{prefix}aiowc_recovery_coupons` | カートのために作成されたクーポンと、その種類、値、有効期限、使用状況。 |

## バックグラウンドジョブ {#background-jobs}

3つとも `aiowc` グループの Action Scheduler の繰り返しアクションで、モジュールを有効にするとスケジュールされ、無効にすると解除されます。

| フック | 間隔 | 処理内容 |
| --- | --- | --- |
| `aiowc_ac_detect_abandoned` | 15分 | `abandonTimeout` を過ぎた記録済みのカートを離脱とし、一連のメールをスケジュールします。 |
| `aiowc_ac_send_recovery_email` | 5分 | 送信時刻になったメールを送ります。離脱の状態でなくなったカートについては、保留中のメールを取り消します。 |
| `aiowc_ac_cleanup` | 24時間 | `cleanupDays` より古いカートの行、期限の切れたトラッキングの行、コードが `AIOWC-` で始まる期限切れの WooCommerce クーポンを削除します。 |

## 利用権による制限 {#entitlement-limits}

利用権は、オンかオフかの1つだけです。`abandoned_cart` がないとモジュールはロックされたままで、その間、上記の機能は一切読み込まれません。このモジュールについて、ライセンスには件数の割り当てがありません。カート、メール、クーポンの量を制限するのは、上記の設定だけです。

## ヘルスチェック {#health-check}

テーブルが見つからない場合、または WooCommerce が有効でない場合は警告を報告し、それ以外の場合は正常に動作していると報告します。

---
id: gift-cards-advanced
title: "ギフトカードとギフト券"
description: "Empora の2つのギフトカードモジュールのうち、小さい方です。独自デザインのカードをすぐに、または指定日に送れます。一部だけの利用や金額の範囲設定にも対応します。"
keywords:
  - woocommerce gift vouchers
  - gift card designs
  - scheduled gift card
  - gift card balance check
format: md
---
## 概要 {#overview}

ギフトカードとギフト券は、このプラグインの2つのギフトカードモジュールのうち、小さい方です。ギフトカードの商品タイプを追加し、コードと残高を持つカードを発行し、カートで適用し、受取人に送ります。送るのは、すぐにでも、指定した日にでもかまいません。

最大の特長は **デザイン** です。カードは、画像と HTML テンプレートを持つ、保存済みのデザインを使って発行されます。そのため、用途や行事に合わせて自社らしいカードを届けられます。

大きい方の [ギフトカードとストアクレジット](/modules/reference/gift-cards) モジュールは、多通貨、PDF のギフト券、譲渡、完全な取引台帳を備えています。このモジュールは必要な機能に絞り、金額の範囲を設定として用意しています。

周辺の仕組みは不要で、ギフトカードだけを使いたいストアに向いています。

## 利用条件 {#availability}

| 項目 | 値 |
| --- | --- |
| モジュールキー | `gift-cards-advanced` |
| 区分 | プレミアム |
| 利用権キー | `gift-cards-advanced` |
| 管理画面のタブ | `gift-cards-advanced` |
| 有効化のオプション | `aiowc_module_enabled_gift-cards-advanced`（オンにするまではオフ） |
| REST 名前空間 | `aiowc/v1` |

モジュールを有効にすると、後述の3つのテーブルが作成され、既定値が登録されます。

`registerHooks()` は、ライセンスに `gift-cards-advanced` の利用権がない場合に途中で処理を終えます。`enable_gift_cards` がオフの場合も途中で終えますが、それは REST ルートを登録した **後** です。そのため、ストアフロントの機能をオフにしたストアでも、管理画面は引き続き使えます。

## 設定 {#settings}

1つにまとめたオプション行 `aiowc_gc_settings` に保存されます。

| 保存キー | 既定値 | 意味 |
| --- | --- | --- |
| `enable_gift_cards` | `true` | ストアフロントのスイッチ。オフにしてもルートは使えますが、フックは登録されません。 |
| `allow_partial_redemption` | `true` | 1枚のカードを複数の注文に分けて使えるかどうか。 |
| `expiry_months` | `12` | 新しいカードの有効期間（月数）。 |
| `min_amount` | `10.0` | お客様が購入できるカードの最小額。 |
| `max_amount` | `500.0` | お客様が購入できるカードの最大額。 |
| `allow_scheduled_delivery` | `true` | 購入者が将来の配信日を選べるかどうか。 |

これらはモジュールの開始時に1回だけ読み込まれ、各サービスに渡されます。そのため、金額の範囲は、呼び出し箇所ごとに読み直されるのではなく、実際に処理を行うオブジェクトが適用します。

## カード {#the-card}

| 項目 | 意味 |
| --- | --- |
| `code` | 利用時に入力するコード。 |
| `initial_balance`、`current_balance` | 発行時の金額と、現在の残高。 |
| `recipient_email` | 受取人。 |
| `sender_email`、`sender_name` | 贈り主。 |
| `message` | 購入者のメッセージ。 |
| `design_id` | カードの表示に使うデザイン。 |
| `scheduled_for`、`sent_at` | 送信予定の日時と、実際に送信した日時。 |
| `expires_at` | 失効する日時。発行時に `expiry_months` から設定されます。 |
| `status` | 既定値は `active` です。 |

残高が動くたびに、金額、種類、変動後の残高、説明を含む取引の行が書き込まれるので、カードの履歴をたどれます。

## デザイン {#designs}

デザインは、名前、画像の URL、HTML テンプレート、有効フラグ、並び順で構成されます。デザインは **誰でも** 読み取れます（`GET /gift-cards-advanced/designs` はレート制限付きの公開ルートです）。そのため、購入者は、購入前にカードの見た目をストアフロントで確認できます。

## 管理画面 {#admin-screen}

**ギフトカードとギフト券** タブでは、発行済みカードの一覧表示、カードの直接発行、デザインの管理を行えます。

## REST API エンドポイント {#rest-api-endpoints}

すべてのルートは `aiowc/v1` にあり、`{ success, data, message }` 形式で応答します。

| メソッド | パス | 用途 | 権限 | 必須の引数 |
| --- | --- | --- | --- | --- |
| GET | `/gift-cards-advanced/list` | 発行済みのすべてのカード。 | `manage_woocommerce` | – |
| POST | `/gift-cards-advanced` | カードを発行します。 | `manage_woocommerce` | `amount` |
| POST | `/gift-cards-advanced/send` | カードを受取人に送ります。 | 送信用の確認 | `card_id` |
| GET | `/gift-cards-advanced/designs` | 利用できるデザイン。 | 公開、レート制限あり | – |
| POST | `/gift-cards-advanced/designs` | デザインを作成します。 | `manage_woocommerce` | `name` |
| GET / PATCH / PUT / POST | `/gift-cards-advanced/settings` | モジュールの設定を読み書きします。 | `manage_woocommerce` | – |
| GET | `/gift-cards-advanced/{code}/balance` | コードの残高を確認します。 | 公開、レート制限あり | – |
| POST | `/gift-cards-advanced/{code}/apply` | コードをカートに適用します。 | nonce、レート制限あり | – |

残高と適用のルートでは、コードがクエリ文字列ではなく **パス** に含まれます。サーバーのログを確認するときは、この点に注意してください。一般に、パスはクエリ文字列よりも多くの箇所で記録されます。

カードを更新または削除するルートはありません。誤って発行したカードは、削除するのではなく、管理画面で残高を調整して訂正します。

## WooCommerce との連携 {#woocommerce-integration}

| フック | モジュールの動作 |
| --- | --- |
| `product_type_selector`、`woocommerce_product_class` | ギフトカードの商品タイプを登録します。 |
| `woocommerce_product_options_general_product_data` | 商品の編集画面に、カードの項目を追加します。 |
| `woocommerce_process_product_meta` | その項目を保存します。 |
| `woocommerce_before_calculate_totals` | 適用されたカードの金額をカートに反映します。 |
| `woocommerce_checkout_order_processed` | 注文が確定したときにカードを発行します。 |
| `cron_schedules` | 日時指定の配信ジョブが使う、独自の間隔を登録します。 |

**ショートコード** `[aiowc_gift_card_balance]` は、残高の確認フォームを表示します。

## データベーススキーマ {#database-schema}

| テーブル | 保存する内容 |
| --- | --- |
| `{prefix}aiowc_gc_gift_cards` | カード：コード、残高、受取人と贈り主、メッセージ、デザイン、配信予定、有効期限、状態。 |
| `{prefix}aiowc_gc_gift_card_transactions` | 残高のすべての動き：カード、注文、金額、種類、変動後の残高、説明。 |
| `{prefix}aiowc_gift_card_designs` | デザイン：名前、画像、HTML テンプレート、有効フラグ、並び順。 |

最初の2つに `gc_` の接頭辞が付いているのは、簡潔な名前を別の [ギフトカードとストアクレジット](/modules/reference/gift-cards) モジュールが使っているためです。2つのモジュールが行を共有することはありません。

## バックグラウンドジョブ {#background-jobs}

| フック | 間隔 | 処理内容 |
| --- | --- | --- |
| `aiowc_gift_cards_send_scheduled` | 独自の間隔 | 予定日になったカードを送ります。 |
| `aiowc_gift_cards_expire` | 毎日 | 有効期限を過ぎたカードを期限切れにします。 |
| `aiowc_gift_cards_reminders` | 1時間ごと | カードの失効が近いことをお客様に知らせます。 |

3つとも WP-Cron で動きます。日時指定の配信ジョブは、WordPress 標準のスケジュールではなく、`cron_schedules` で登録した独自の間隔を使います。

## 開発者向けのアクションフック {#action-hooks-for-integrators}

| フック | 実行されるタイミング |
| --- | --- |
| `aiowc_track_event` | モジュールが有効または無効になったとき。 |

**このモジュールは、ギフトカードのライフサイクルに関するイベントを実行しません。** カードの発行、送信、利用、失効のいずれでも通知がないため、外部の連携から反応することはできません。大きい方の [ギフトカードとストアクレジット](/modules/reference/gift-cards) モジュールは、これらのイベントをすべて実行します。

## 利用権による制限 {#entitlement-limits}

`gift-cards-advanced` はオンかオフかの利用権で、カード、取引、デザインの数に上限はありません。金額の範囲はストアの設定です。

## ヘルスチェック {#health-check}

テーブルが見つからない場合、または WooCommerce が有効でない場合は警告を報告し、それ以外の場合は正常に動作していると報告します。モジュールが無効のときは、無効であると報告します。

## 既知の制限 {#known-gaps}

- **ギフトカードのモジュールは2つあり、どちらもギフトカードの商品タイプを登録します。** このモジュールと [ギフトカードとストアクレジット](/modules/reference/gift-cards) です。両方を有効にすると、商品タイプも台帳も2つになり、互いに使えない2種類のカードができてしまいます。どちらか一方を選んでください。機能がより充実しているのは、もう一方のモジュールです。
- **ライフサイクルのフックは実行されません**。そのため、カードの発行、送信、利用、失効に、モジュールの外から反応することはできません。
- カードを更新または削除するルートも、取引の一覧を取得するルートもありません。カードの履歴は管理画面でしか確認できません。
- 2つのルートでは URL のパスにカードのコードが含まれるため、通常のリクエストログに記録されます。
- デザインは、HTML テンプレートも含めて誰でも読み取れます。ストアフロントでのプレビューのためですが、デザインは非公開の素材ではないということでもあります。

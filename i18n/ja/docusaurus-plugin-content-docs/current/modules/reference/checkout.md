---
id: checkout
title: "購入手続きの独自項目"
description: "条件付きの表示と入力の検証に対応した項目を、WooCommerce の購入手続きに追加します。値は注文とともに保存され、注文画面、アカウントページ、メールに表示されます。"
keywords:
  - woocommerce checkout fields
  - custom checkout
  - checkout validation
  - conditional checkout fields
format: md
---
## 概要 {#overview}

購入手続きの独自項目は、WooCommerce の購入手続きに項目を追加します。配達の指示、VAT 番号、発注書番号、お客様が商品を必要とする日付などです。項目ごとに、表示する場所、必須かどうか、検証の方法、表示する条件を指定します。

値はモジュール専用のテーブルに注文とひも付けて保存され、注文が表示されるすべての場所に表示されます。管理画面の注文、お客様の注文詳細ページ、注文メールです。

レイアウトを保存することもできます。購入手続きフォームの配置を、項目ごとの位置の寄せ集めではなく、保存して切り替えられる1つのまとまりとして扱えます。

WooCommerce の購入手続きでは尋ねない情報を集める必要があるストアに向いています。

## 利用条件 {#availability}

| 項目 | 値 |
| --- | --- |
| モジュールキー | `checkout` |
| 区分 | プレミアム |
| 利用権キー | `checkout` |
| 管理画面のタブ | `checkout` |
| 有効化のオプション | `aiowc_module_enabled_checkout`（オンにするまではオフ） |
| REST 名前空間 | `aiowc/v1` |

モジュールを有効にすると、後述の3つのテーブルが作成され、既定値が登録され、クリーンアップジョブがスケジュールされます。

`registerHooks()` 自体はライセンスを確認しません。モジュールレジストリが、これを呼び出す前に利用権を1か所でまとめて確認します。

## 設定 {#settings}

1つにまとめたオプション行 `aiowc_co_settings` に保存されます。既定値の1つは実行時に JSON へ変換されるため、既定値は定数として宣言されず、メソッドで生成されます。

| 保存キー | 既定値 | 意味 |
| --- | --- | --- |
| `field_positions` | `["billing","shipping","order"]` | 項目を配置できるセクション。JSON 文字列として保存されます。 |
| `enable_field_validation` | `true` | モジュール独自の検証ルールを適用するかどうか。 |
| `enable_conditional_logic` | `true` | 条件付きルールを評価するかどうか。 |

## 項目 {#fields}

| 項目 | 意味 |
| --- | --- |
| `field_key` | 値を保存するための、変わらないキー。 |
| `label` | お客様に表示するラベル。 |
| `field_type` | 使用する入力欄の種類。既定値は `text` です。 |
| `placeholder` | 入力欄のプレースホルダーのテキスト。 |
| `required` | 入力しないと購入手続きに進めないようにするかどうか。 |
| `section` | `billing`、`shipping`、`order` のいずれか。既定値は `billing` です。 |
| `position` | セクション内での項目の位置。既定値は `after_billing_form` です。 |
| `priority` | 項目の表示順。 |
| `options` | 選択肢のある種類の項目で使う選択肢。JSON として保存されます。 |
| `conditional_rules` | 項目を表示する条件。JSON として保存されます。 |
| `validation_rules` | 送信された値の確認方法。JSON として保存されます。 |
| `enabled` | 項目をフォームに含めるかどうか。 |

## レイアウト {#layouts}

レイアウトは、名前を付けて保存した購入手続きフォームの配置で、どれを使うかは `is_active` で決まります。**既定では、有効なレイアウトはありません**。そのため、レイアウトを選んでいないストアでは、項目ごとの位置が使われます。

## 検証 {#validation}

検証は `woocommerce_after_checkout_validation` で実行されます。そのため、検証に失敗した値は、別の段階ではなく、WooCommerce 標準の購入手続きのエラーと一緒に表示されます。送信前に値を確認するための `POST /checkout/validate` も公開されており、お客様の入力中にフォームが問題を知らせられるようになっています。

## 管理画面 {#admin-screen}

**購入手続き** タブでは、項目の作成、編集、削除、並べ替え、レイアウトの管理、モジュールの設定の変更を行います。概要のエンドポイントによって現在の設定内容のまとめが表示され、項目ごとに集まった値も同じ画面で確認できます。

## REST API エンドポイント {#rest-api-endpoints}

すべてのルートは `aiowc/v1` にあり、`{ success, data, message }` 形式で応答します。`/checkout/validate` を除き、すべてのルートで `manage_woocommerce` が必要です。

| メソッド | パス | 用途 |
| --- | --- | --- |
| GET | `/checkout/fields` | すべての項目の定義。 |
| POST | `/checkout/fields` | 項目を作成します。 |
| GET | `/checkout/fields/{id}` | 1つの項目。 |
| PATCH / PUT / POST | `/checkout/fields/{id}` | 項目を更新します。3つのメソッドすべてが登録されています。 |
| DELETE | `/checkout/fields/{id}` | 項目を削除します。 |
| GET | `/checkout/fields/{id}/values` | 1つの項目について集まった値。 |
| POST | `/checkout/fields/reorder` | 項目を並べ替えます。 |
| GET | `/checkout/overview` | 購入手続きの設定内容のまとめ。 |
| GET / PATCH / PUT / POST | `/checkout/settings` | モジュールの設定の読み取りと書き込み。 |
| POST | `/checkout/validate` | 送信前に値を検証します。nonce が必要で、レート制限があります。 |

これらは `/checkout/` の下にあります。別の [複数ステップの購入手続き](/modules/reference/multi-step-checkout) モジュールは `/checkout/steps/` と独自のステップのルートを使うので、互いに干渉しません。

## WooCommerce との連携 {#woocommerce-integration}

| フック | モジュールの動作 |
| --- | --- |
| `woocommerce_checkout_fields` | 設定した項目を購入手続きフォームに追加します。 |
| `woocommerce_billing_fields` / `woocommerce_shipping_fields` | この2つのセクションの中に項目を配置します。 |
| `woocommerce_before_checkout_form` / `_after_checkout_form` | 標準のセクションの外に配置された項目を表示します。 |
| `woocommerce_after_checkout_validation` | WooCommerce 標準の検証と一緒に、検証ルールを適用します。 |
| `woocommerce_checkout_create_order` | 送信された値を注文とともに保存します。 |
| `woocommerce_admin_order_data_after_billing_address` / `_shipping_address` | 管理画面の注文に値を表示します。 |
| `woocommerce_order_details_after_order_table` | お客様の注文ページに値を表示します。 |
| `woocommerce_email_after_order_table` | 注文メールに値を追加します。 |
| `wp_enqueue_scripts`、`wp_footer` | 条件付きの表示と検証のためのアセットを読み込みます。 |

## データベーススキーマ {#database-schema}

| テーブル | 保存する内容 |
| --- | --- |
| `{prefix}aiowc_checkout_fields` | 項目の定義：キー、ラベル、種類、プレースホルダー、必須フラグ、セクションと位置、優先度、選択肢、JSON 形式の条件ルールと検証ルール、有効フラグ。 |
| `{prefix}aiowc_checkout_layouts` | 名前付きのフォームのレイアウト。配置は構成として保存され、有効にできるのは1つです。 |
| `{prefix}aiowc_checkout_field_values` | 集まった値1つにつき1行：項目、注文、値。 |

項目のテーブル名は `aiowc_checkout_fields` です。別の [複数ステップの購入手続き](/modules/reference/multi-step-checkout) モジュールは、`msc_` の接頭辞が付いた専用の項目テーブルを使うので、両者が行を共有することはありません。

## バックグラウンドジョブ {#background-jobs}

| フック | 間隔 | 処理内容 |
| --- | --- | --- |
| `aiowc_checkout_field_cleanup` | 毎日 | **項目の定義** がすでに存在しない値を削除します。 |

このジョブは Action Scheduler の `aiowc` グループで動きます。

## 開発者向けのアクションフック {#action-hooks-for-integrators}

| フック | 実行されるタイミング |
| --- | --- |
| `aiowc_track_event` | モジュールが有効または無効になったとき。 |

項目の種類や検証ルールを追加するフィルターはありません。

## 利用権による制限 {#entitlement-limits}

`checkout` はオンかオフかの利用権で、項目、レイアウト、保存される値の数に上限はありません。

## ヘルスチェック {#health-check}

テーブルが見つからない場合、または WooCommerce が有効でない場合は警告を報告し、それ以外の場合は正常に動作していると報告します。モジュールが無効のときは、無効であると報告します。

## 既知の制限 {#known-gaps}

- **2つのモジュールが `woocommerce_checkout_fields` をフィルターします**。このモジュールと [複数ステップの購入手続き](/modules/reference/multi-step-checkout) です。両方を有効にすると、どちらも同じ項目の配列を変更しますが、結果を調整する仕組みも、両方が有効であることを警告する仕組みもありません。
- 既定では有効なレイアウトがないため、レイアウトを明示的に選ぶまで、この機能は何もしません。機能が動いていないように見えやすい点です。
- 項目の種類や検証ルールのフィルターがないため、モジュールが対応していないものを使うには、モジュール自体の変更が必要です。
- **項目を削除すると、その項目で集めた値も削除されます**。完了した注文の値も含まれるので、過去のお客様が入力した内容は、定義とともに失われます。この影響についての確認は表示されず、事前のエクスポートもありません。
- 注文をゴミ箱に移動しても、購入手続きの項目の値は **削除されません**。完全に削除すると、値も削除されます。これは意図した動作です。ゴミ箱の注文は復元できますが、値は一度削除すると復旧できません。ゴミ箱に移動した時点で削除すると、ストアがまだ残っていると考えているデータを壊すことになります。ゴミ箱を空にすると、値は削除されます。

## 2026-09-13 の変更 {#changed-on-2026-09-13}

このページには以前、**注文を削除しても、購入手続きの項目の値は削除されない** と記載していました。リポジトリには注文単位で削除するメソッドがあったものの、呼び出す箇所がありませんでした。クリーンアップジョブが削除していたのは、*項目* の削除によって行き場を失った値だけで、これは別の問題です。現在は、注文を完全に削除すると値も削除されます。注文が `wp_posts` にある場合も、HPOS のテーブルにある場合も同じです。黙って記載を消さずにここに書いているのは、このページで一度公開した内容であり、データの保存期間についての回答が変わるためです。

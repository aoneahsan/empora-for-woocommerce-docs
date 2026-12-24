---
id: tax-advanced
title: "高度な税金計算"
description: "お客様ごとの免税、有効な EU 形式の VAT 番号に基づくリバースチャージ、実際の注文から集計する月次の税務レポートに対応します。"
keywords:
  - woocommerce tax
  - eu vat reverse charge
  - vat validation
  - tax report
format: md
---
## 概要 {#overview}

税金モジュールは、WooCommerce だけではできない3つのことを加えます。お客様ごとの免税、有効な EU 形式の VAT 番号に基づく EU のリバースチャージ、そして実際の注文から集計する月次の税務レポートです。

所在地ごとの税金ルールの独自のテーブルも持ち、それを適用する計算用のエンドポイントを公開しています。このルールエンジンは REST から利用でき、計算用のエンドポイントで使われますが、カートで WooCommerce 自身の税率表を置き換えるものではありません（[既知の制限](#known-gaps) をご覧ください）。

税金を請求してはいけないお客様がいて、その理由を監査できる形で残す必要がある、企業向けの販売や EU 域内の国をまたぐ販売を行うストアに向いています。

月次のレポートの対象は税金だけです。売上、お客様、在庫の数値は [高度なレポートと分析](/modules/reference/reporting) にあります。

## 利用条件 {#availability}

| 項目 | 値 |
| --- | --- |
| モジュールキー | `tax-advanced` |
| 区分 | プレミアム |
| 利用権キー | `tax-advanced` |
| 管理画面のタブ | `tax`（**運営** の下） |
| 有効化のオプション | `aiowc_module_enabled_tax-advanced`（オンにするまではオフ） |
| REST 名前空間 | `aiowc/v1` |

モジュールを有効にすると、後述の3つのテーブルが作成され、既定値が保存され、レポートのジョブがスケジュールされます。無効にすると、ジョブは解除されます。アンインストールすると、テーブルと設定の行が削除されます。

ライセンスに `tax-advanced` が含まれない場合、`registerHooks()` はすぐに終了します。そのようなストアには、フィルターもルートも存在しません。

## 設定 {#settings}

オプション行 `aiowc_tx_settings` にまとめて保存されます。

| 保存されるキー | 既定値 | 意味 |
| --- | --- | --- |
| `enable_engine` | `true` | カート、購入手続き、マイアカウントのハンドラーを登録します。オフの場合、どれも作られません。 |
| `eu_reverse_charge` | `false` | 承認済みの VAT 証明書を持つ、EU 域内の他国のお客様にリバースチャージを認めます。 |
| `store_country` | `''` | ストア自身の ISO 国コード。「国をまたぐ」かどうかの判断に使います。空の場合は、WooCommerce の基準の国を使います。 |
| `auto_exempt_roles` | `[]` | 証明書を提出しなくても免税になる、WordPress の権限グループ。 |
| `enable_reports` | `true` | 月次のレポートのジョブがレポートを作成するかどうか。 |

## 管理画面 {#admin-screen}

**税金の自動化** タブには、2つのサブタブがあります。

**設定** には、税金エンジンの切り替え、EU リバースチャージの切り替え、月次のレポートの切り替え、ストアの国の入力欄、自動で免税にする権限グループの選択欄があります。`GET /tax/settings` と `PUT /tax/settings` を呼び出します。

**免税証明書** には、お客様が提出した証明書が並び、_審査待ち_、_承認済み_、_却下_、_すべて_ で絞り込んで、1件ずつ承認または却下できます。`GET /tax/certificates` は、`manage_woocommerce` の権限があるユーザーにはすべての証明書を返すので、同じルートが、この画面とお客様ご自身の一覧の両方に使われます。

## 免税 {#exemptions}

次のどちらかに当てはまるお客様は、免税になります。

1. お客様の WordPress の権限グループのいずれかが `auto_exempt_roles` に含まれている。
2. 税区分と国が一致する、有効な免税の行がある。

免税の行には、種類（既定は `permanent`）、適用範囲とその値、任意の証明書 ID、任意の有効期限があります。免税の作成と取り消しは、管理者が REST で行います。

## 証明書と EU リバースチャージ {#certificates-and-eu-reverse-charge}

お客様は、証明書番号、国、VAT 番号、事業者名、任意の証拠資料の URL を記入した証明書を、マイアカウントの **税務証明書** ページか REST から提出します。証明書は `pending` の状態で届き、管理者が承認または却下します。

リバースチャージは、次のすべてを満たす場合にだけ適用され、計算のたびに確認されます。

- `eu_reverse_charge` がオンである。
- ストアの国（`store_country`、空の場合は WooCommerce の基準の国）が EU 加盟国である。
- お客様の国が EU 加盟国で、ストアの国とは異なる。
- お客様が、その国についての **承認済み** の証明書と、有効な EU 形式の VAT 番号を持っている。

購入手続きでは、請求先の欄に **VAT 番号** の項目が加わります。入力された値は `_aiowc_tx_vat_number` として注文に保存され、上記の条件を満たす場合は、注文に `_aiowc_tx_reverse_charge` の印も付きます。

## 税金ルール {#tax-rules}

ルールの行には、名前、国、州、郵便番号、税区分、税率、ラベル、複利と送料の印、優先度、有効かどうかがあります。`TaxCalculationService::calculateTaxForLine()` は、所在地と税区分に合う有効なルールを選んで合計します。複利でないルールは税抜価格に、複利のルールは税抜価格とそれまでの税額の合計に適用されます。送料に適用しないルールは、送料の行では飛ばされます。結果には、税額、適用されたルール、免税だったかどうかとその理由が含まれます。

## REST API エンドポイント {#rest-api-endpoints}

すべてのルートは `aiowc/v1` にあり、`{ success, data, message }` 形式で応答します。

| メソッド | パス | 用途 | 権限 | 必須の引数 |
| --- | --- | --- | --- | --- |
| POST | `/tax/calculate` | 税抜価格、税区分、住所に対してルールエンジンを実行します。 | 公開、レート制限あり | – |
| GET | `/tax/rules` | 税金ルールを一覧表示します。 | `manage_woocommerce` | – |
| POST | `/tax/rules` | ルールを作成します。 | `manage_woocommerce` | `name` |
| PUT / PATCH / POST | `/tax/rules/{id}` | ルールを更新します。 | `manage_woocommerce` | `id` |
| DELETE | `/tax/rules/{id}` | ルールを削除します。 | `manage_woocommerce` | `id` |
| GET | `/tax/exemptions` | 免税を一覧表示します。 | `manage_woocommerce` | – |
| POST | `/tax/exemptions` | 免税を作成します。 | `manage_woocommerce` | `user_id` |
| DELETE | `/tax/exemptions/{id}` | 免税を取り消します。 | `manage_woocommerce` | `id` |
| GET | `/tax/certificates` | 2通りの範囲があります。管理者には、提出者の名前とメールアドレスを含むすべての証明書を返し、`status` で絞り込めます。それ以外のログイン中のユーザーには、ご自身のものだけを返します。 | ログイン中のユーザー | – |
| POST | `/tax/certificates` | 証明書を提出します。 | ログイン中のユーザー | `certificate_number`、`country`、`business_name` |
| POST | `/tax/certificates/{id}/approve` | 証明書を承認します。 | `manage_woocommerce` | `id` |
| POST | `/tax/certificates/{id}/reject` | 証明書を却下します。`reason` は任意です。 | `manage_woocommerce` | `id` |
| GET | `/tax/report` | `year` と `month` の月次のレポート。 | `manage_woocommerce` | – |
| GET | `/tax/settings` | 上記の設定を読み取ります。 | `manage_woocommerce` | – |
| PUT / PATCH / POST | `/tax/settings` | 上記の設定を更新します。 | `manage_woocommerce` | – |

## WooCommerce との連携 {#woocommerce-integration}

`enable_engine` がオンの場合にだけ登録されます。

| フック | モジュールの動作 |
| --- | --- |
| `woocommerce_product_get_tax_class` | ログイン中の免税のお客様には、空の税区分を返します。 |
| `woocommerce_calc_taxes` | ログイン中の免税のお客様には `false` を返すので、WooCommerce は税金を計算しません。 |
| `woocommerce_checkout_fields` | 請求先に **VAT 番号** の項目を、優先度125で加えます。 |
| `woocommerce_checkout_create_order` | VAT 番号と、該当する場合はリバースチャージの印を保存します。 |
| `woocommerce_account_menu_items` | マイアカウントの **注文** の後に **税務証明書** を加えます。 |
| `woocommerce_account_aiowc-tax-certificates_endpoint` | 証明書のページを表示します。送信は nonce で検証されます。 |

月次のレポートは、`wc_get_orders()` と `WC_Order` API で注文を読み取るため、HPOS を含むどちらの注文保存方式でも正しく動きます。1つのレポートで読み取る注文の数には上限があり、上限に達した場合は、その旨が結果に記録されます。

## データベーススキーマ {#database-schema}

| テーブル | 保存する内容 |
| --- | --- |
| `{prefix}aiowc_tax_rules` | 所在地ごとのルール：国、州、郵便番号、税区分、税率、ラベル、複利と送料の印、優先度。 |
| `{prefix}aiowc_tax_exemptions` | ユーザーごとの免税：種類、適用範囲、範囲の値、証明書 ID、有効期限。 |
| `{prefix}aiowc_tax_certificates` | 提出された証明書：番号（一意）、国、VAT 番号、事業者名、証拠資料の URL、状態、有効期限。 |

## バックグラウンドジョブ {#background-jobs}

| フック | 間隔 | 処理内容 |
| --- | --- | --- |
| `aiowc_tax_reports_generate` | `monthly`（モジュールが登録する30日間隔） | 先月の注文を `aiowc_tx_report_YYYY_MM` に集計し、`aiowc_tax_report_ready` を実行します。`enable_reports` がオフの場合は、何もしません。 |

## 開発者向けのアクションフック {#action-hooks-for-integrators}

| フック | 実行されるタイミング |
| --- | --- |
| `aiowc_tax_certificate_submitted` | お客様が証明書を提出したとき。 |
| `aiowc_tax_certificate_approved` | 証明書が承認されたとき。 |
| `aiowc_tax_certificate_rejected` | 証明書が却下されたとき。理由も渡されます。 |
| `aiowc_tax_report_ready` | 月次のレポートが保存されたとき。 |

## 利用権による制限 {#entitlement-limits}

`tax-advanced` はオンかオフかの利用権で、数値の上限はありません。モジュールにある唯一の上限は、1つの月次のレポートが読み取る注文の数で、レポートの結果にも隠さず示されます。

## 既知の制限 {#known-gaps}

- **ルールのテーブルは、WooCommerce のカートの合計には使われません。** `CalcHandler` が行うのは、免税のお客様の税金をなくすことだけです。モジュール自身の税率を WooCommerce の計算に入れることはないため、ストアの税率は、引き続き WooCommerce 標準の税率表で管理します。ルールエンジンが応答するのは `POST /tax/calculate` だけです。
- ルールのテーブルには管理画面がありません。ルールの作成、編集、削除は、REST でのみ行えます。
- VAT 番号は **形式** だけを確認します。VIES などの登録簿と照合することはありません。
- 月次のレポートは、月ごとに1つのオプション行（`aiowc_tx_report_YYYY_MM`）に保存され、どの月があるかの索引はありません。`GET /tax/report` には、年と月を指定します。

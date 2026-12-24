---
id: invoicing
title: "PDF 請求書と納品書"
description: "WooCommerce の注文ごとに、テンプレートから請求書や納品書を作成し、番号を付けて保存します。お客様は注文メールとマイアカウントのリンクから開けます。"
keywords:
  - woocommerce pdf invoice
  - packing slip
  - invoice numbering
  - order documents
format: md
---
## 概要 {#overview}

請求書発行モジュールは、注文ごとの書類（請求書または納品書）をテンプレートから作成し、番号を付けて保存します。お客様には、注文メールとマイアカウントにリンクが表示されます。ストアのスタッフは、管理画面から書類を作成、一覧表示、閲覧、削除できます。

自社の情報、税番号、レイアウトを備えた、番号付きの書類が注文ごとに必要なストアに向いています。

## モジュールが作成するもの {#what-the-module-produces}

書類は PDF ファイルではなく、**HTML** として作成され、保存されます。`InvoiceGenerator` がテンプレートを変換し、結果を `wp-content/uploads/aiowc-invoices/<year>/<month>/<invoice-number>.html` に書き込み、そのパスを請求書の行の `pdf_path` カラムに保存します。ダウンロードルートは、変換済みの HTML を応答の本文で返します。

これとは別に、TCPDF または Dompdf で変換し、どちらもなければ HTML を書き込む `PdfGeneratorService` があります。しかし、どちらのライブラリもプラグインの依存関係として宣言されておらず、出荷されているコードの中にこのサービスを呼び出す処理はありません。生成処理も REST ルートも、上記の HTML の経路を使います。モジュールのマニフェストには、この2つのクラスがないことが既知の問題として記録されています。

ディレクトリは作成時に、アクセスを拒否する `.htaccess` と空の `index.php` で保護されます。そのため、Apache のホストでは、アップロードフォルダーから書類が直接配信されることはありません。

## 利用条件 {#availability}

| 項目 | 値 |
| --- | --- |
| モジュールキー | `invoicing` |
| 区分 | プレミアム |
| 利用権キー | `invoicing` |
| 管理画面のタブ | `invoicing`（**運営** の下） |
| 有効化のオプション | `aiowc_module_enabled_invoicing`（オンにするまではオフ） |
| REST 名前空間 | `aiowc/v1` |

モジュールを有効にすると、後述の2つのテーブルが作成され、既定値が登録され、2つのジョブがスケジュールされます。

## 設定 {#settings}

1つにまとめたオプション行 `aiowc_inv_settings` に保存されます。以前のキーごとのオプション `aiowc_inv_<key>` は、最初の読み込み時に移行されます。

| API 名 | 保存キー | 既定値 | 意味 |
| --- | --- | --- | --- |
| `companyName` | `company_name` | サイトのタイトル | 書類に記載する会社名。 |
| `companyAddress` | `company_address` | 空 | 会社の住所欄。 |
| `companyLogoUrl` | `company_logo_url` | 空 | 書類に表示するロゴ。 |
| `taxNumber` | `tax_number` | 空 | 税番号または VAT 登録番号。 |
| `invoicePrefix` | `invoice_prefix` | `INV-` | 生成される番号の接頭辞。 |
| `nextInvoiceNumber` | `next_invoice_number` | `1` | 次の連番。 |
| `templateId` | `template_id` | `0` | 使用するテンプレート。`0` は内蔵のテンプレートを意味します。 |
| `autoAttachEmail` | `auto_attach_email` | `true` | お客様宛ての注文メールに、請求書へのリンクを追加するかどうか。 |
| `paperSize` | `paper_size` | `a4` | 保存される用紙サイズ。読み取るのは使われていない PDF サービスだけなので、HTML の出力には影響しません。 |

## 管理画面 {#admin-screens}

**請求書** タブには、2つのサブタブがあります。

| サブタブ | できること |
| --- | --- |
| **請求書** | 絞り込みのできる請求書の一覧、注文に対する作成、閲覧、削除。 |
| **設定** | 上記の会社情報、番号、メールの設定フォーム。 |

コードには注文のメタボックスがありますが（`Frontend/OrderHandler.php`。作成と閲覧のための `admin_post` ハンドラーを含みます）、登録されていません。モジュールが初期化するのは、メールとアカウントのハンドラーだけです。このリリースでは、WooCommerce の注文の編集画面に、請求書を操作する項目はありません。

## REST API エンドポイント {#rest-api-endpoints}

すべてのルートは `aiowc/v1` にあります。「管理」は `manage_woocommerce` を意味し、Cookie で認証されたリクエストでは REST nonce も必要です。

| メソッド | パス | 用途 | 必須の引数 | 権限 |
| --- | --- | --- | --- | --- |
| POST | `/invoicing/generate` | 注文の書類を作成します。`type` で請求書か納品書かを選びます。 | `order_id` | 管理 |
| GET | `/invoicing/invoices` | 書類の一覧を取得します。`page`、`per_page`、`type`、`status`、`order_id`、`search` を指定できます。 | – | 管理 |
| GET | `/invoicing/invoices/{id}` | 1つの書類の記録を取得します。 | `id` | 管理 |
| DELETE | `/invoicing/invoices/{id}` | 記録と、保存済みのファイルを削除します。 | `id` | 管理 |
| GET | `/invoicing/invoices/{id}/download` | 変換済みの書類を返します。 | `id` | 後述 |
| GET | `/invoicing/overview` | 管理画面の概要に表示される件数。 | – | 管理 |
| GET | `/invoicing/settings` | 上記の設定を取得します。 | – | 管理 |
| PUT / PATCH / POST | `/invoicing/settings` | 上記の設定を更新します。 | – | 管理 |

ダウンロードルートには独自の確認があります。`manage_woocommerce` を持つユーザーは許可されます。それ以外の場合は、呼び出し元がログインしていること、請求書が存在すること、その注文が呼び出し元本人のものであることが必要です。ログインしていない呼び出し元は 401、存在しない請求書は 404、他人の注文の請求書は 403 で拒否されます。

## WooCommerce との連携 {#woocommerce-integration}

| フック | モジュールの動作 |
| --- | --- |
| `woocommerce_email_after_order_table` | お客様宛ての注文メールに、HTML とプレーンテキストの両方で請求書のリンクを追加します。 |
| `woocommerce_my_account_my_orders_actions` | マイアカウントの注文一覧に、請求書のボタンを追加します。 |
| `woocommerce_order_details_after_order_table` | 注文の詳細ページに、請求書のダウンロード欄を表示します。表示されるのは、その注文のお客様本人だけです。 |
| `template_redirect` | `?aiowc_invoice=<id>&key=<order key>` を処理します。 |

メールのリンクが追加されるのは、`autoAttachEmail` がオンの場合の、お客様宛てのメールだけです（管理者用の控えには追加されません）。対象は、完了、処理中、請求書、保留のメールです。リンク先は、その注文の、種類が `invoice` でキャンセルされていない最初の書類です。

公開の閲覧用の経路は、請求書の ID と WooCommerce の注文キーを受け取ります。注文キーは認証情報として扱われ、`hash_equals` で照合されます。`manage_woocommerce` を持つ呼び出し元、またはその注文のお客様本人は許可されます。請求書や注文が見つからない場合は 404 になります。

## データベーススキーマ {#database-schema}

| テーブル | 保存する内容 |
| --- | --- |
| `{prefix}aiowc_invoices` | 書類ごとに1行：注文、番号、種類、状態、保存先のファイルパス、合計、税額の合計、通貨、発行日。 |
| `{prefix}aiowc_invoice_templates` | 書類のテンプレート。 |

## バックグラウンドジョブ {#background-jobs}

どちらも、`aiowc-invoicing` グループの Action Scheduler の定期アクションです。

| フック | 間隔 | 処理内容 |
| --- | --- | --- |
| `aiowc_invoice_cleanup` | 毎週 | 365日より古い書類を削除します。保存期間はジョブ内で固定されており、設定ではありません。 |
| `aiowc_invoice_number_reset` | 毎日 | 暦年に1回、請求書の接頭辞の前に新しい年を付け、次の番号を1に戻します。 |

モジュールには `AutoGenerateJob` がありますが、インスタンスの作成も登録もされていません。そのため、注文の状態が変わっても書類が自動で作成されることはありません。作成するには、`POST /invoicing/generate` を明示的に呼び出します。

## 利用権による制限 {#entitlement-limits}

`invoicing` はオンかオフかの利用権で、書類の数にライセンス側の上限はありません。保存期間は、クリーンアップジョブの固定の365日で制限されます。

## ヘルスチェック {#health-check}

テーブルが見つからない場合、WooCommerce が有効でない場合、または請求書の保存先ディレクトリに書き込めない場合は警告を報告し、それ以外の場合は正常に動作していると報告します。

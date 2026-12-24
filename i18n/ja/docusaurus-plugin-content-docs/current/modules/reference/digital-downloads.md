---
id: digital-downloads
title: "デジタルダウンロード（拡張）"
description: "WooCommerce のダウンロード URL を、回数制限と有効期限を持つトークン付きリンクに置き換えます。すべてのアクセスを記録し、管理用 API から取り消せます。"
keywords:
  - woocommerce digital downloads
  - download limits
  - secure download links
  - download expiry
format: md
---
## 概要 {#overview}

デジタルダウンロードモジュールは、WooCommerce 標準のダウンロード URL を、モジュールが管理するトークン付きリンクに置き換えます。支払い済みの注文のうち、ダウンロードできる明細ごとに、独自の回数制限と有効期限を持つリンクが1つ発行されます。アクセスはすべて確認されて記録され、リンクは管理用 API からリセットまたは取り消しができます。

ファイルを販売し、リンクごとの回数制限と有効期限、誰が何を取得したかの監査記録、必要に応じた IP 制限を求めるストアに向いています。

## 利用条件 {#availability}

| 項目 | 値 |
| --- | --- |
| モジュールキー | `digital_downloads` |
| 区分 | プレミアム |
| 利用権キー | `digital_downloads` |
| 管理画面のタブ | `downloads`（**運営** の下） |
| 有効化のオプション | `aiowc_module_enabled_digital_downloads`（オンにするまではオフ） |
| REST 名前空間 | `aiowc/v1` |

モジュールを有効にすると、後述の3つのテーブルが作成され、既定値が登録され、2つのジョブがスケジュールされます。

## 設定 {#settings}

1つにまとめたオプション行 `aiowc_dd_settings` に保存されます。以前のキーごとのオプション `aiowc_dd_<key>` は、最初の読み込み時に移行されます。

| API 名 | 保存キー | 既定値 | 意味 |
| --- | --- | --- | --- |
| `defaultDownloadLimit` | `default_download_limit` | `3` | 発行したリンクごとに許可するダウンロード回数。 |
| `defaultExpiryDays` | `default_expiry_days` | `7` | 新しく発行したリンクが有効な日数。 |
| `enableIpRestriction` | `enable_ip_restriction` | `false` | リンクの IP ルールと、異なる IP アドレスの数の上限を適用します。 |
| `maxIpsPerDownload` | `max_ips_per_download` | `2` | 1つのリンクを利用できる異なる IP アドレスの数。`0` は無制限を意味します。 |
| `enableDownloadLogging` | `enable_download_logging` | `true` | 許可したアクセスと拒否したアクセスのそれぞれについて、ログの行を書き込みます。 |
| `cleanupDays` | `cleanup_days` | `90` | ログの行を削除するまでの日数。 |
| `linkTokenLength` | `link_token_length` | `32` | 生成するトークンの長さ。 |
| `forceDownload` | `force_download` | `true` | ファイルがローカルにある場合は、WooCommerce の強制ダウンロードの仕組みで送信します。それ以外の場合は、ファイルへリダイレクトします。 |
| `enableSecureLinks` | `enable_secure_links` | `true` | マイアカウントと注文メールのリンク先をトークン URL にします。オフにすると WooCommerce 標準の URL に戻ります。発行済みのリンクは引き続き使えます。 |
| `redirectAfterDownload` | `redirect_after_download` | `false` | ダウンロードを開始する中間ページを表示し、その後お客様を `redirect_url` に移動させます。 |
| `redirectUrl` | `redirect_url` | `''` | 中間ページからのお客様の移動先。保存時と使用のたびに `wp_validate_redirect()` で確認されます。 |
| `enablePdfWatermark` | `enable_pdf_watermark` | `false` | ダウンロードされる PDF の全ページに `watermark_text` を入れます。**プレミアム版のみ** の機能です（後述）。 |
| `watermarkText` | `watermark_text` | `Licensed to {customer_email} - order {order_number} - {date}` | 透かしとして入れる文字。プレースホルダー `{customer_email}`、`{order_number}`、`{date}` を使えます。200文字で切り詰められます。 |

設定を読み取ると、管理画面用の表示専用の情報も2つ返されます。`watermarkAvailable`（このビルドに PDF ツールが含まれているかどうか）と、`watermarkFallbacks`（透かしなしで送信したダウンロードの件数、オプションは `aiowc_dd_watermark_fallbacks`）です。

### ダウンロード後の移動 {#redirect-after-download}

1つの応答で、ファイルの送信とページの移動を両方行うことはできません。そこで `redirect_after_download` をオンにすると、トークン URL はまず小さなページを表示します。このページは非表示のフレームで実際のダウンロードを開始し、約4秒後に `redirect_url` へ移動します。どちらの操作にも通常のリンクが用意されているので、スクリプトに依存しません。実際のダウンロード URL には、リンクのトークンに結び付いた nonce が付きます。この機能がオンの間、配信処理は nonce のないトークンを拒否するため、中間ページを飛ばすことはできません。中間ページの表示はダウンロード回数に数えられません。そこから始まるダウンロードは1回と数えられます。`wp_validate_redirect()` の確認を通らないアドレス（このサイトでも、`allowed_redirect_hosts` に含まれるホストでもないもの）は使われません。

### PDF の透かし（プレミアム版） {#pdf-watermarking-premium-edition}

透かしには FPDI と FPDF（`setasign/fpdi`）を使います。これらはプレミアム版のビルドにのみ含まれています。無料コアのビルドには含まれず、管理画面では設定が表示されずに、透かしはプレミアム版の機能であると案内されます。オンにすると、**ローカル** にある `.pdf` のダウンロードは、メモリー上で作成した透かし入りの **コピー** として送信されます。元のファイルは読み取るだけです。リモートのファイルは透かしなしで送信されます。

🔴 **制限：** オープンソース版の FPDI パーサーは、相互参照表が圧縮ストリームになっている PDF（PDF 1.5 以降でよく見られます）、暗号化された PDF、破損した PDF を読み込めません。そのようなファイルは **透かしなし** で送信され、ダウンロードが失敗することはありません。透かしの失敗はログに記録され、管理画面には、このように送信されたダウンロードの件数と、ファイルを PDF 1.4 形式で保存するよう勧める案内が表示されます。この制限をなくすには、setasign の商用アドオン PDF-Parser が必要です。

## ダウンロードの仕組み {#how-a-download-works}

1. `woocommerce_order_status_completed` または `woocommerce_payment_complete` で、ダウンロードできる明細ごとにリンクの行が1つ発行されます。回数の上限は `default_download_limit` から、有効期限は `default_expiry_days` から決まります。
2. `woocommerce_customer_available_downloads` をフィルターし、マイアカウントと注文メールのリンク先を、WooCommerce 標準の URL ではなくトークン URL `?aiowc_download=<token>` にします。
3. `template_redirect`（優先度5）で、このクエリ変数を含むリクエストを処理します。トークンは `[a-f0-9]{16,128}` に一致する必要があり、不明なトークンには 404 を返します。
4. リンクは、有効であること、期限内であること、回数の上限に達していないこと、そして IP 制限がオンの場合は、リンクの IP ルールで許可され、異なる IP アドレスの数の上限内であることの順に確認されます。
5. 拒否した場合は（ログがオンなら）記録し、403 と具体的なメッセージを返します。期限切れ、上限到達、またはこの場所からは許可されていない、のいずれかです。
6. 許可したリクエストでは、`started` のログの行を書き込み、ダウンロード回数を増やし、行を `completed` にし、`aiowc_secure_download_served` を実行して、`WC_Download_Handler` を通じてファイルを送信します。
7. `woocommerce_order_status_refunded` または `woocommerce_order_status_cancelled` で、その注文のリンクが取り消されます。

`force_download` がオンで、ファイルがローカルにある場合は `WC_Download_Handler::download_file_force()` で、それ以外の場合は `download_file_redirect()` で送信されます。WooCommerce が有効でない場合は、ファイルを送信せずに 500 で拒否します。

## 管理画面 {#admin-screen}

**ダウンロード** タブには、有効なダウンロード権限の一覧（お客様、商品、残りのダウンロード回数、アクセスの有効期限）と、更新ボタンが表示されます。この一覧は `GET /downloads/permissions` を読み取ったもので、権限の変更は注文の編集画面で行うよう案内されます。その下の設定カードでは、移動先の設定や、プレミアム版の透かしも含めて、上記のすべての設定を変更できます。

## REST API エンドポイント {#rest-api-endpoints}

すべてのルートは `aiowc/v1` にあり、`manage_woocommerce` が必要です。Cookie で認証されたリクエストでは REST nonce も必要です。お客様が利用する経路は REST ルートではなく、上記のトークン URL です。

| メソッド | パス | 用途 | 必須の引数 |
| --- | --- | --- | --- |
| GET | `/downloads/permissions` | 発行したリンクの一覧を取得します。`page`、`per_page`、`order_id`、`user_id` を指定できます。 | – |
| GET | `/downloads/links/{id}/logs` | 1つのリンクのアクセスログ。`page`、`per_page` を指定できます。 | `id` |
| POST | `/downloads/links/{id}/reset` | リンクの使用済みダウンロード回数をリセットします。 | `id` |
| POST | `/downloads/links/{id}/revoke` | リンクを取り消します。 | `id` |
| GET | `/downloads/stats/{product_id}` | 1つの商品のダウンロード統計。 | `product_id` |
| GET | `/downloads/settings` | 上記の設定を取得します。 | – |
| PUT / PATCH / POST | `/downloads/settings` | 上記の設定を更新します。 | – |

## WooCommerce との連携 {#woocommerce-integration}

| フック | 優先度 | モジュールの動作 |
| --- | --- | --- |
| `woocommerce_order_status_completed` | 10 | ダウンロードできる明細ごとに、トークン付きリンクを1つ発行します。 |
| `woocommerce_payment_complete` | 10 | 同上。注文の状態を変えずに支払いを完了させる決済ゲートウェイに対応します。 |
| `woocommerce_order_status_refunded` | 10 | 注文のリンクを取り消します。 |
| `woocommerce_order_status_cancelled` | 10 | 注文のリンクを取り消します。 |
| `woocommerce_customer_available_downloads` | 20 | マイアカウントとメールのダウンロード URL をトークン URL に書き換えます。 |
| `template_redirect` | 5 | `?aiowc_download=<token>` を処理します。 |

ファイルを正常に送信すると、リンクの行とリクエスト元の IP アドレスを付けて `aiowc_secure_download_served` が実行されます。ほかのコードからフックできます。

## データベーススキーマ {#database-schema}

| テーブル | 保存する内容 |
| --- | --- |
| `{prefix}aiowc_download_links` | 発行したリンクごとに1行：注文、商品、ダウンロード ID、トークン、上限、使用済み回数、有効期限、有効フラグ。 |
| `{prefix}aiowc_download_logs` | すべてのアクセス：リンク、ユーザー、注文、商品、IP アドレス、ユーザーエージェント、状態、ファイルのパス、失敗の理由。 |
| `{prefix}aiowc_download_restrictions` | リンクごとの IP ルール。`enableIpRestriction` がオンの間だけ参照されます。 |

制限の行を編集する管理用ルートはありません。このテーブルはアクセスの確認時に読み取られますが、書き込みは、このモジュールの REST の外でのみ行われます。

## バックグラウンドジョブ {#background-jobs}

| フック | スケジュール | 処理内容 |
| --- | --- | --- |
| `aiowc_digital_downloads_expire_links` | 1時間ごと | 有効期限を過ぎたリンクを期限切れにします。 |
| `aiowc_digital_downloads_cleanup` | 毎日 | `cleanupDays`（最小1日）より古いログの行を削除します。 |

## 利用権による制限 {#entitlement-limits}

`digital_downloads` はオンかオフかの利用権で、ライセンス側の割り当てはありません。お客様に関わる制限（リンクごとのダウンロード回数、有効な日数、異なる IP アドレスの数）は、すべてストアの設定です。

## ヘルスチェック {#health-check}

テーブルが見つからない場合、または WooCommerce が有効でない場合は警告を報告し、それ以外の場合は正常に動作していると報告します。

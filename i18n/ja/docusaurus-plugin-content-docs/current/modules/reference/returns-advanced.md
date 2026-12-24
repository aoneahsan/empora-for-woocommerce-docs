---
id: returns-advanced
title: "返品と返金（高度）"
description: "お客様にはマイアカウントの返品申請フォームを、ショップには対応待ちの一覧を用意します。承認または却下、返送の記録、お客様とのやり取り、返金を行えます。"
keywords:
  - woocommerce returns
  - rma
  - refund workflow
  - return requests
format: md
---
## 目的 {#goal}

お客様にはマイアカウントの返品申請フォームを、ショップには順番に対応できる一覧を用意します。申請の承認または却下、返送の記録、お客様とのメッセージのやり取り、WooCommerce を通じた返金を行えます。申請には番号が付き、専用の状態で管理されます。

## 区分と利用権 {#tier-and-entitlement}

| 項目 | 値 |
| --- | --- |
| 区分 | プレミアム |
| 利用権キー | `returns-advanced` |
| 管理画面のタブ | `rma` |
| モジュールキー | `returns-advanced` |
| 設定の接頭辞 | `aiowc_rma_` |

フックが登録されるのは、`aiowc_module_enabled_returns-advanced` が true で、ライセンスで `returns-advanced` の利用権が認められている場合だけです。

## 申請の流れ {#the-request-lifecycle}

お客様は、自分の注文について、理由と対象の商品を選んで申請します。`Service/RMAService.php` が使う状態は、`pending`、`approved`、`rejected`、`shipped`、`received` と、最後の状態である返金済みです。

- 注文から `return_window_days` を過ぎている場合、申請は拒否されます。
- `require_approval` がオンの場合、申請は `pending` から始まり、ショップが承認または却下します。承認すると、お客様が商品を返送するための `ship_back_window_days` 日の期間が始まります。
- 申請に追跡情報を記録すると、`shipped`、続いて `received` に進みます。
- 返金は、WooCommerce 標準の `wc_create_refund()` で作成されます。`auto_refund` がオンの場合は自動的に行われ、そうでない場合はショップが操作します。
- `restocking_fee_default` は、申請の作成時に適用されます。

申請にはそれぞれ、`RMA-<date>-<random>` の形式の番号が付きます。最初の部分は `rma_number_prefix` の設定で変えられます。

## 返送ラベルと交換 {#what-is-not-wired}

ストアは、申請に対してさらに2つの操作ができます。

| サービス | 動作 | ルート |
| --- | --- | --- |
| `Service/LabelService.php` | 印刷用の HTML の返送ラベルを、アップロードフォルダーに書き込みます | `POST /rma/{id}/label` |
| `Service/ExchangeService.php` | 返品を、返金ではなく交換で解決します | `POST /rma/{id}/exchange` |

お客様が選べる解決方法は、`allow_exchange` と `allow_store_credit` で決まります。返金はいつでも選べます。

## 設定 {#settings}

`ModuleSettings` を通じて、`aiowc_rma_` の接頭辞で読み取られます。既定値は `ReturnsAdvancedModule::DEFAULTS` です。

| 設定 | 既定値 | 意味 | 使われるかどうか |
| --- | --- | --- | --- |
| `return_window_days` | `30` | 注文後、返品を申請できる日数 | はい |
| `ship_back_window_days` | `14` | 承認後、商品を返送できる日数 | はい |
| `require_approval` | `true` | 先に進む前に、ショップの承認を待つかどうか | はい |
| `auto_refund` | `false` | 手動の操作なしで返金するかどうか | はい |
| `refund_via_gateway` | `true` | 決済ゲートウェイを通じた返金も行うかどうか | はい |
| `restocking_fee_default` | `0.0` | 申請の作成時に適用する返品手数料 | はい |
| `allow_exchange` | `true` | 解決方法として交換を提供します | はい |
| `allow_store_credit` | `true` | 解決方法としてストアクレジットを提供します | はい |
| `notify_admin_email` | 空 | 対応待ちの申請について、毎日のリマインダーを受け取るアドレス | はい |
| `rma_number_prefix` | `RMA` | 申請番号の最初の部分 | はい |

## 管理画面 {#admin-screens}

2つあります。

- **プラグインの管理画面のタブ `rma`**。申請を状態別に一覧表示し、申請を開いてメッセージの閲覧と返信、承認、却下、追跡情報の記録、返金を行い、返品理由を管理し、設定フォームを備えています。
- **独立した WordPress の管理メニューのページ**。`Frontend/AdminHandler.php` が `admin_menu` で登録し、独自のフォームを `admin_post_aiowc_rma_action` に送信します。

## データベーススキーマ {#database-schema}

`Schema/ReturnsSchema.php` がスキーマバージョン `1.0.0` で作成します。

| テーブル | 保存する内容 |
| --- | --- |
| `{prefix}aiowc_returns_adv_requests` | 申請：注文、お客様、RMA 番号、理由、解決方法、状態 |
| `{prefix}aiowc_returns_adv_items` | 返品する注文明細 |
| `{prefix}aiowc_returns_adv_messages` | お客様とショップのメッセージのやり取り |
| `{prefix}aiowc_returns_adv_reasons` | 設定できる返品理由 |

## REST エンドポイント {#rest-endpoints}

名前空間は `aiowc/v1` です。応答はすべて共通の形式です。

### お客様用 {#customer}

| メソッド | パス | 用途 | 必須の引数 | 権限 |
| --- | --- | --- | --- | --- |
| POST | `/rma/create` | 申請を作成します。`reason_id`、`resolution`、`customer_note` も指定できます | `order_id`、`items` | ログイン中 |
| GET | `/rma/my` | お客様自身の申請 | — | ログイン中 |
| GET | `/rma/{id}` | 1つの申請を取得します | `id` | 本人または管理者 |
| POST | `/rma/{id}/message` | メッセージを投稿します | `id`、`message` | 本人または管理者 |
| GET | `/rma/reasons` | 有効な返品理由の一覧を取得します | — | 公開の読み取り、レート制限あり |

### ショップ用 {#shop}

権限：管理。

| メソッド | パス | 用途 | 必須の引数 |
| --- | --- | --- | --- |
| GET | `/rma/admin/requests` | 申請の一覧を取得します。`status` で絞り込め、ページ分割されます | — |
| POST | `/rma/{id}/approve` | 申請を承認します。`note` を任意で付けられます | `id` |
| POST | `/rma/{id}/reject` | 申請を却下します。`note` を任意で付けられます | `id` |
| POST | `/rma/{id}/tracking` | 返送を記録します | `id`、`carrier`、`number` |
| POST | `/rma/{id}/refund` | WooCommerce の返金を行います | `id` |
| POST | `/rma/{id}/label` | 印刷用の返送ラベルを作成します。 | `id` |
| POST | `/rma/{id}/exchange` | 返品を交換で解決します。 | `id` |
| POST | `/rma/reasons` | 返品理由を作成します。`slug`、`requires_evidence`、`sort_order`、`is_active` も指定できます | `label` |
| PATCH | `/rma/reasons/{id}` | 返品理由を更新します | `id` |
| DELETE | `/rma/reasons/{id}` | 返品理由を削除します | `id` |
| GET | `/rma/settings` | 設定を取得します | — |
| PUT / PATCH / POST | `/rma/settings` | 設定を更新します | — |

## WooCommerce・WordPress との連携 {#woocommerce-and-wordpress-integration}

### マイアカウント {#my-account}

| フック | 効果 |
| --- | --- |
| `init` | `aiowc-returns` のアカウントエンドポイントを登録します |
| `query_vars` | エンドポイントのクエリ変数を登録します |
| `woocommerce_account_menu_items` | 「返品」のメニュー項目を追加します |
| `woocommerce_account_aiowc-returns_endpoint` | 返品のタブを表示します。対象の注文の一覧には `return_window_days` が反映されます |

### 管理画面側 {#admin}

| フック | 効果 |
| --- | --- |
| `admin_menu` | 独立した WordPress の管理ページを登録します |
| `admin_post_aiowc_rma_action` | そのページのフォームの送信を処理します |

### ショートコード {#shortcode}

| ショートコード | 用途 |
| --- | --- |
| `[aiowc_returns]` | マイアカウント以外の場所に、返品の画面を表示します |

ブロックは登録されません。返金は WooCommerce 標準の `wc_create_refund()` を通じて行われるため、注文で使われた決済ゲートウェイが処理します。プラグインには、独自の決済サービスは含まれていません。

## バックグラウンドジョブ {#background-jobs}

どちらも WordPress の cron スケジューラーで毎日動きます。

| フック | 用途 |
| --- | --- |
| `aiowc_rma_expire` | 返送の期間を過ぎた申請を終了します |
| `aiowc_rma_reminders` | 保留中のままの申請と、承認後まだ発送されていない申請について案内を送ります。日数の基準はジョブ独自のものです |

## 利用権による制限 {#entitlement-limits}

`returns-advanced` の利用権は、モジュール全体の利用の可否を決めます。返品と返送の期間はショップの設定で、ライセンスの制限ではありません。申請の数にも上限はありません。

## 関連ドキュメント {#related-documentation}

- [モジュールのアーキテクチャ](/reference/architecture)

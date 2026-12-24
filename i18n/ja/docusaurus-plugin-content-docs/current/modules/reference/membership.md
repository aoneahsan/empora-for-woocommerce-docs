---
id: membership
title: "会員資格とアクセス制御"
description: "WordPress ユーザーに期間を決めて会員ランクを付与し、投稿、抜粋、購入できる WooCommerce の商品を、そのランクの会員に限定します。"
keywords:
  - woocommerce membership
  - content restriction
  - membership tiers
  - member access
format: md
---
## 目的 {#goal}

コンテンツと商品を、特定のランクの会員に限定します。会員資格は、WordPress のユーザーを一定期間ランクに結び付けるものです。モジュールはその資格に基づいて、投稿の本文、抜粋、WooCommerce の商品を購入できるかどうかをフィルターします。会員専用エリア、会員限定商品、日程に沿って公開するコンテンツなど、段階別の利用資格を販売するストアに向いています。

ページを読める人ではなく、購入したファイルをダウンロードできる回数を制限したい場合は、[デジタルダウンロード](/modules/reference/digital-downloads) をお使いください。

## 区分と利用権 {#tier-and-entitlement}

| 項目 | 値 |
| --- | --- |
| 区分 | プレミアム |
| 利用権キー | `membership` |
| 管理画面のタブ | `membership` |
| モジュールキー | `membership` |
| 設定の接頭辞 | `aiowc_mb_` |

ほかのモジュールと同様に、フックが登録されるのは、`aiowc_module_enabled_membership` が true で、**かつ** ライセンスで `membership` の利用権が認められている場合だけです。

## コードの動作 {#what-the-code-does}

- ライフサイクルを持つ会員資格の記録：作成、有効化、一時停止、再開、解約、更新、ランクの変更。
- 専用のテーブルに保存されるランク。公開の一覧エンドポイントと、管理用の一連の CRUD があります。
- コンテンツの種類と ID ごとに保存されるアクセスルール。ユーザーの有効な会員資格と照合されます。
- `the_content` と `the_excerpt` に対する優先度99のコンテンツのフィルター。制限のメッセージの前に、最初の N 文字を任意でプレビュー表示できます。
- `woocommerce_is_purchasable` による商品の制限。カートに追加する文言と商品一覧のリンクもフィルターされるので、制限された商品は、購入できるようには見えず、会員限定と表示されます。
- 商品ページの概要に表示される、会員限定のお知らせ。
- 2つの定期ジョブが送る、更新の案内メールと期限切れのメール。
- 設定で切り替えられる、段階的に公開するコンテンツ。

### つながっていない部分 {#what-is-not-wired}

`MembershipService::processOrder()` は存在し、注文 ID を受け取りますが、どこからも呼び出されません。モジュールは、WooCommerce の注文や支払いのアクションに一切フックしません。このリリースでは、会員資格は購入によって自動で作成されるのではなく、管理用の REST エンドポイントから作成します。`createMembership()`、`renewMembership()`、`changeTier()` はいずれも注文 ID を受け取るので、記録から注文を参照できますが、その結び付けは呼び出し側で行う必要があります。

## 設定 {#settings}

共通の `ModuleSettings` ヘルパーを通じて、`aiowc_mb_` の接頭辞で読み取られます。既定値は `MembershipModule::defaults()` で定義されています。

| 設定 | 既定値 | 意味 |
| --- | --- | --- |
| `restrict_message` | 「このコンテンツは会員限定です。…」 | 制限された投稿の本文の代わりに表示されます |
| `restrict_product_message` | 「この商品は会員限定です。」 | 制限された商品に表示されます |
| `renewal_reminder_days` | `7` | 期限の何日前に案内メールを送るか |
| `send_renewal_emails` | `true` | 更新の案内を送るかどうか |
| `send_expiry_emails` | `true` | 期限切れのお知らせを送るかどうか |
| `grace_period_days` | `3` | 期間が終わった会員資格が、失効するまで利用を続けられる日数 |
| `allow_content_preview` | `true` | 制限されたコンテンツで、メッセージの前に抜粋を表示するかどうか |
| `preview_length` | `200` | プレビューを許可した場合に表示する文字数 |
| `drip_content_enabled` | `true` | コンテンツの日程に沿った公開を適用するかどうか |
| `default_tier_id` | `0` | 指定がない場合に割り当てるランク。`0` はなしを意味します |

## 管理画面 {#admin-screen}

管理画面のタブは `membership` です。3つのタブがあり、開いているタブは URL のハッシュの `mbTab` に保持されます。

- **会員**：会員資格の一覧と、ライフサイクルの操作。
- **ランク**：ランクの作成、表示、更新、削除。
- **設定**：上記のオプション。

## データベーススキーマ {#database-schema}

`Schema/DatabaseSchema.php` がスキーマバージョン `1.0.0` で作成します。

| テーブル | 保存する内容 |
| --- | --- |
| `{prefix}aiowc_memberships` | ユーザーの会員資格ごとに1行。状態と期間を含みます |
| `{prefix}aiowc_membership_tiers` | ランクの定義 |
| `{prefix}aiowc_member_access` | コンテンツとランクを対応付けるアクセスルール |

## REST エンドポイント {#rest-endpoints}

名前空間は `aiowc/v1` です。応答はすべて共通の形式です。複数のメソッドが同じコールバックを使う場合は、まとめて記載しています。

### 会員資格 {#memberships}

| メソッド | パス | 用途 | 必須の引数 |
| --- | --- | --- | --- |
| GET | `/memberships` | 会員資格の一覧を取得します。状態とユーザーで絞り込め、ページ分割されます | — |
| POST | `/memberships` | 会員資格を作成します | `user_id`、`tier_id` |
| GET | `/memberships/{id}` | 1つの会員資格を取得します | — |
| PUT / PATCH / POST | `/memberships/{id}` | 会員資格を更新します | — |
| DELETE | `/memberships/{id}` | 会員資格を削除します | — |
| POST | `/memberships/{id}/{action}` | ライフサイクルの操作。`action` は `activate`、`pause`、`resume`、`cancel` のいずれかです | — |
| GET | `/memberships/overview` | 管理画面の概要に表示される集計値 | — |

権限：管理。

### ランクとアクセスルール {#tiers-and-access-rules}

| メソッド | パス | 用途 | 必須の引数 |
| --- | --- | --- | --- |
| GET | `/memberships/admin/tiers` | すべてのランクの一覧を取得します | — |
| POST | `/memberships/admin/tiers` | ランクを作成します | — |
| GET | `/memberships/admin/tiers/{id}` | ランクを取得します | — |
| PUT / PATCH / POST | `/memberships/admin/tiers/{id}` | ランクを更新します | — |
| DELETE | `/memberships/admin/tiers/{id}` | ランクを削除します | — |
| GET | `/memberships/access-rules` | アクセスルールの一覧を取得します。コンテンツの種類、コンテンツ ID、ランクで絞り込めます | — |
| POST | `/memberships/access-rules` | アクセスルールを作成します | — |
| PUT / PATCH / POST | `/memberships/access-rules/{id}` | アクセスルールを更新します | — |
| DELETE | `/memberships/access-rules/{id}` | アクセスルールを削除します | — |
| POST | `/memberships/access-rules/bulk` | 1回の呼び出しで複数のアクセスルールを更新します | — |

権限：管理。

### 設定 {#settings-1}

| メソッド | パス | 用途 | 必須の引数 |
| --- | --- | --- | --- |
| GET | `/memberships/settings` | 設定を取得します | — |
| PUT / PATCH / POST | `/memberships/settings` | 設定を更新します | — |

権限：管理。

### お客様向け {#customer-facing}

| メソッド | パス | 用途 | 必須の引数 | 権限 |
| --- | --- | --- | --- | --- |
| GET | `/memberships/tiers` | 購入または加入できるランクの一覧を取得します | — | 公開の読み取り、レート制限あり |
| GET | `/memberships/my` | ログイン中のユーザーの会員資格 | — | ログイン中 |
| POST | `/memberships/access-check` | ログイン中のユーザーが、ある1つのコンテンツを見られるかどうかを確認します | `content_type`、`content_id` | ログイン中 |

## WooCommerce・WordPress との連携 {#woocommerce-and-wordpress-integration}

### フィルター {#filters}

| フック | 優先度 | 効果 |
| --- | --- | --- |
| `the_content` | 99 | 制限されたコンテンツを制限のメッセージに置き換えます。任意で、その前にプレビューを表示します |
| `the_excerpt` | 99 | 抜粋について、同じ処理をします |
| `woocommerce_is_purchasable` | 10 | 制限された商品を購入できないようにします |
| `woocommerce_product_add_to_cart_text` | 10 | 制限された商品のボタンの文言を置き換えます |
| `woocommerce_loop_add_to_cart_link` | 10 | 制限された商品の、商品一覧でのカート追加リンクを置き換えます |

### アクション {#actions}

| フック | 優先度 | 効果 |
| --- | --- | --- |
| `woocommerce_single_product_summary` | 6 | 価格の上に会員限定のお知らせを表示します |
| `wp_enqueue_scripts` | 既定 | モジュールのフロントエンドのアセットを読み込みます |

### ショートコード {#shortcodes}

| ショートコード | 用途 |
| --- | --- |
| `[aiowc_restricted_content]` | 特定のランクの会員だけに表示するコンテンツを囲みます |
| `[aiowc_member_content]` | 会員に表示するコンテンツを囲みます |
| `[aiowc_membership_info]` | 現在のユーザーの会員資格の詳細を表示します |

ブロックは登録されません。

## バックグラウンドジョブ {#background-jobs}

どちらも WordPress の cron スケジューラーを使います。

| フック | スケジュール | 用途 |
| --- | --- | --- |
| `aiowc_membership_expire` | 1時間ごと | 終了日と猶予期間を過ぎた会員資格を失効させます |
| `aiowc_membership_renewal_reminders` | 毎日 | 期限の `renewal_reminder_days` 日前に、更新の案内を送ります |

## 利用権による制限 {#entitlement-limits}

`membership` の利用権は、モジュール全体の利用の可否を決めます。モジュールのコードには、ランク、会員資格、アクセスルールの数の上限はありません。

## 関連ドキュメント {#related-documentation}

- [モジュールのアーキテクチャ](/reference/architecture)

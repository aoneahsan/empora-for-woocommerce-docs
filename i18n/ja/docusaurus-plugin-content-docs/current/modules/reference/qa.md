---
id: qa
title: "商品の質問と回答"
description: "WooCommerce の商品ページで買い物客が質問し、ショップやほかのお客様が回答できます。内容はコメントとしてではなく、専用のテーブルに保存されます。"
keywords:
  - woocommerce product questions
  - product q and a
  - customer answers
  - question moderation
format: md
---
## 目的 {#goal}

買い物客が商品ページで質問し、ショップやほかのお客様が回答できるようにします。質問と回答は、WordPress のコメントではなくプラグイン専用のテーブルに保存され、確認待ちの一覧を経て公開され、投票もできます。

## 区分と利用権 {#tier-and-entitlement}

| 項目 | 値 |
| --- | --- |
| 区分 | プレミアム |
| 利用権キー | `qa` |
| 管理画面のタブ | `product-qa` |
| モジュールキー | `qa` |
| 設定の接頭辞 | `aiowc_qa_` |

フックが登録されるのは、`aiowc_module_enabled_qa` が true で、ライセンスで `qa` の利用権が認められている場合だけです。

## コードの動作 {#what-the-code-does}

- 商品ページの商品概要の下に、質問フォームと質問の一覧が表示されます。同じ一覧は、ショートコードを使ってどこにでも表示できます。
- `allow_guest_questions` がオンの場合、ゲストも名前とメールアドレスを入力して質問できます。ログイン中のユーザーは、アカウントで識別されます。
- `require_approval` がオンの場合、新しい質問と回答は `pending` になり、承認されてから表示されます。
- 管理者は、項目を `approved`、`rejected`、`spam` のいずれかに変更します。この3つの変更は質問と回答の両方で使え、`type` 引数でどちらかを選びます。
- 投票は、質問または回答に対して、専用のテーブルに記録されます。
- 毎日のジョブが、まだ回答のない質問をショップに知らせます。
- REST API から回答を送信するには、ログインが必要です。質問には必要ありません。

## 設定 {#settings}

`ModuleSettings` を通じて、`aiowc_qa_` の接頭辞で読み取られます。既定値は `QaModule::DEFAULTS` です。

| 設定 | 既定値 | 意味 | 使われるかどうか |
| --- | --- | --- | --- |
| `allow_guest_questions` | `true` | ログインしていない訪問者が質問できるかどうか | はい：商品のフォームと、質問のサービス |
| `require_approval` | `true` | 新しい質問と回答を確認待ちにするかどうか | はい：質問と回答のサービス |
| `notify_admin` | `true` | 新しい動きをショップにメールで知らせるかどうか | はい：通知のサービス |
| `enable_shortcode` | `true` | `[aiowc_qa]` を登録するかどうか | はい：`add_shortcode` の前に確認されます |
| `enable_voting` | `true` | 投票をオフにするためのもの | **いいえ**：キーは宣言されていますが読み取られないため、投票は常に使えます |

設定は、商品 Q&A の画面の **設定** タブから変更できます。`/qa/settings` に対する `GET` と、`PATCH`/`POST`/`PUT` を使います（管理者のみ）。⚠️ このページの以前の版では、エンドポイントはなく、値はオプションの行からしか変更できないと説明していましたが、このルートは 2026-09-14 に追加されました。

🔴 **ルートがあることと、効果があることは別です。** 上記の `enable_voting` は、今も宣言されているだけで読み取られません。そのため、新しいフォームでオフにしても、保存される値が変わるだけで、動作は変わりません。この件は別途管理されています。

## 管理画面 {#admin-screen}

管理画面のタブは `product-qa` です。タブは3つあります。**確認待ちの質問** と **確認待ちの回答** には、それぞれ確認待ちの一覧と、承認、却下、スパムの操作が表示され、後述のモデレーションのエンドポイントを使います。もう1つは **設定** です。

## データベーススキーマ {#database-schema}

`Schema/QaSchema.php` がスキーマバージョン `1.0.0` で作成します。

| テーブル | 保存する内容 |
| --- | --- |
| `{prefix}aiowc_qa_questions` | 質問。商品、投稿者、状態、日時を含みます |
| `{prefix}aiowc_qa_answers` | 質問に対する回答 |
| `{prefix}aiowc_qa_votes` | 質問または回答への投票 |

## REST エンドポイント {#rest-endpoints}

名前空間は `aiowc/v1` です。応答はすべて共通の形式です。

### 公開・お客様用 {#public-and-customer}

| メソッド | パス | 用途 | 必須の引数 | 権限 |
| --- | --- | --- | --- | --- |
| GET | `/qa/product/{id}` | 商品の質問と回答。`status` で絞り込め、ページ分割されます | `id` | 公開の読み取り、レート制限あり |
| POST | `/qa/ask` | 質問します。`author_name` と `author_email` も指定できます | `product_id`、`question` | 公開の書き込み用の確認 |
| POST | `/qa/{id}/answer` | 質問に回答します | `id`、`answer` | ログイン中 |
| POST | `/qa/{id}/vote` | 質問または回答に投票します。`target` でどちらかを選びます | `id`、`value` | 公開の書き込み用の確認 |

### モデレーション {#moderation}

権限：管理。いずれも、質問か回答かを選ぶ `type` 引数を受け取ります。

| メソッド | パス | 用途 | 必須の引数 |
| --- | --- | --- | --- |
| GET | `/qa/moderation/queue` | 確認待ちの項目。`type` で絞り込め、ページ分割されます | — |
| POST | `/qa/moderation/{id}/approve` | 項目を承認します | `id` |
| POST | `/qa/moderation/{id}/reject` | 項目を却下します | `id` |
| POST | `/qa/moderation/{id}/spam` | 項目をスパムとして扱います | `id` |

## WooCommerce・WordPress との連携 {#woocommerce-and-wordpress-integration}

| フック | 優先度 | 効果 |
| --- | --- | --- |
| `woocommerce_after_single_product_summary` | 60 | 商品概要の下に Q&A を表示します |
| `init` | 既定 | JavaScript を使わないフォームの送信を処理します |

### ショートコード {#shortcode}

| ショートコード | 用途 |
| --- | --- |
| `[aiowc_qa]` | Q&A の一覧を表示します。`enable_shortcode` がオンの場合にのみ登録されます |

ブロックは登録されず、WooCommerce の注文やメールのアクションにもフックしません。

## バックグラウンドジョブ {#background-jobs}

| フック | スケジュール | 用途 |
| --- | --- | --- |
| `aiowc_qa_notify_unanswered` | 毎日、WordPress の cron スケジューラー | 回答のない質問をショップに知らせます |

## 利用権による制限 {#entitlement-limits}

`qa` の利用権は、モジュール全体の利用の可否を決めます。モジュールのコードには、質問、回答、投票の数の上限はありません。

## 関連ドキュメント {#related-documentation}

- [モジュールのアーキテクチャ](/reference/architecture)

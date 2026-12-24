---
id: livechat
title: "ライブチャットとお客様サポート"
description: "買い物客への対応を WordPress の中で行えます。ストアフロントのチャットウィジェット、担当者の名簿、会話の割り当てと引き継ぎを備え、外部のチャットサービスは不要です。"
keywords:
  - woocommerce live chat
  - customer support
  - support conversations
  - chat agents
format: md
---
## 概要 {#overview}

ライブチャットは、お客様サポートの会話を、外部のチャットサービスではなく WordPress の中で扱います。訪問者はストアフロントのウィジェットからチャットを開き、スタッフはプラグインの管理画面から返信します。会話は、ご自身のサイトのデータベースに保存されます。例外はオフラインフォームだけで、そのメッセージは `offline_email` に、空の場合はサイトの管理者アドレスにメールで送られます。

これはプレミアムモジュールです。ライセンスに `livechat` が含まれていれば、**Empora → モジュール** で有効にできます。有効にすると、3つのテーブルが作成され、既定の設定が書き込まれます。

ここでのチャットは、サイト上で始まり、サイト上で完結します。ご自身の Business アカウントを使って WhatsApp でお客様にメッセージを送るには、[WhatsApp Cloud メッセージ](/modules/reference/whatsapp-advanced) をお使いください。

## 新しいメッセージの届き方 {#how-a-new-message-arrives}

- **プッシュサービスに接続している場合**（Pusher Channels、Ably、またはご自身の Soketi サーバー。**ライブチャット → 設定 → リアルタイム更新** で設定します）、メッセージは1秒ほどで相手側に表示されます。サービスに伝わるのは、チャットに変化があったことだけです。メッセージ、名前、アドレスが渡ることはありません。
- **接続していない場合**、新しいメッセージは、自分がメッセージを送ったとき、チャットを開いたとき、またはページに戻ったときに表示されます。アドレスを残した訪問者には、返信がメールでも届きます。

[オークション](/modules/reference/auctions) も同じ接続を使います。

## 利用条件 {#availability}

| 項目 | 値 |
| --- | --- |
| モジュールキー | `livechat` |
| 区分 | プレミアム |
| 利用権キー | `livechat` |
| 管理画面のタブ | `livechat`（**運営** の下） |
| 有効化のオプション | `aiowc_module_enabled_livechat`（有効にするまではオフ） |
| REST 名前空間 | `aiowc/v1` |

## できること {#what-it-does}

モジュールのクラスとサービスに基づく一覧です。

- 訪問者が始めるチャットセッション。最初のメッセージの前に、名前とメールアドレスを任意で尋ねられます。
- 専用のテーブルに保存される担当者の名簿。担当者ごとに、表示名、同時に対応できるチャットの最大数、オンライン/オフラインの状態を設定できます。
- セッションの割り当て。担当者は待機中のセッションを引き受け、別の担当者に引き継ぐことができます。
- 対応できる担当者がいないときにメッセージを受け付ける、オフラインフォーム。
- セッションへのファイル添付。サイズの上限を設定できます。
- 訪問者がセッションを終了するときに記入できる、チャット後の評価とご意見の欄。
- セッションとメッセージの保存と、定期的なクリーンアップ。
- WordPress アカウントが削除されたときの、そのユーザーのチャットデータの削除（`delete_user` → `ChatService::deleteUserData()`）。

## 設定 {#settings}

設定は個別のオプションで、それぞれに `aiowc_lc_` の接頭辞が付き、`aiowc_livechat` グループに登録されます。既定値は `LiveChatModule::getDefaultSettings()` で定義され、有効化のときに、オプションがまだ存在しない場合にだけ書き込まれます。

| オプション（`aiowc_lc_` + キー） | 既定値 | 意味 |
| --- | --- | --- |
| `enable_widget` | `true` | ストアフロントにチャットウィジェットを表示するかどうか |
| `widget_position` | `bottom-right` | ウィジェットを固定する画面の隅 |
| `widget_color` | `#7f54b3` | ウィジェットのアクセントカラー |
| `welcome_message` | 「こんにちは。本日はどのようなご用件でしょうか。」 | ウィジェットを開いたときに最初に表示されるメッセージ |
| `enable_offline_form` | `true` | オンラインの担当者がいないときに、訪問者がメッセージを残せるかどうか |
| `offline_message` | 「ただいまオフラインです。メッセージをお残しください。」 | オフラインフォームの上に表示される文 |
| `offline_email` | 空 | オフラインフォームの内容を受け取るアドレス |
| `auto_popup_delay` | `0` | ウィジェットが自動で開くまでの秒数。`0` で無効になります |
| `require_email` | `false` | チャットを始めるときに、訪問者のメールアドレスを必須にするかどうか |
| `enable_file_upload` | `true` | セッションでファイルの添付を受け付けるかどうか |
| `max_file_size` | `5` | 添付ファイルのサイズの上限（メガバイト） |
| `session_retention_days` | `90` | 終了したセッションがクリーンアップの対象になるまでの日数 |
| `inactive_timeout_minutes` | `30` | タイムアウトジョブがセッションを終了するまでの、操作のない時間（分） |

有効化は、これらの設定とは別です。ほかのモジュールと同様に、ライブチャットは `aiowc_module_enabled_livechat` を読み取ります。既定値は `false` です。

## 管理画面 {#admin-screen}

管理画面のタブは `livechat` です。画面には、待機中と対応中のセッションを扱うライブコンソール、履歴、担当者、設定の4つのタブがあり、以下のエンドポイントを呼び出します。

## データベーススキーマ {#database-schema}

`Schema/DatabaseSchema.php` がスキーマバージョン `1.0.0` で作成します。バージョンは、モジュール専用のバージョンのオプションに記録されます。テーブルは3つで、それぞれに WordPress のテーブル接頭辞が付きます。

| テーブル | 保存する内容 |
| --- | --- |
| `{prefix}aiowc_chat_sessions` | 会話ごとに1行。公開のセッションキーで識別されます |
| `{prefix}aiowc_chat_messages` | 個々のメッセージ。送信者の種類、添付ファイルの項目、既読の状態を含みます |
| `{prefix}aiowc_chat_agents` | 担当者の名簿。WordPress のユーザー ID で識別されます |

## REST エンドポイント {#rest-endpoints}

名前空間は `aiowc/v1` です。プラグインの REST の仕様ファイルに基づいています。いずれも共通の応答形式ではなく、包まれていない本文を返すので、読み取るクライアントはデータだけが返ることを前提にしてください。

### 訪問者用のエンドポイント {#visitor-endpoints}

| メソッド | パス | 用途 | 必須の引数 |
| --- | --- | --- | --- |
| GET | `/livechat/availability` | オンラインの担当者がいるかどうかを返します | — |
| POST | `/livechat/sessions` | チャットセッションを開始します | — |
| GET | `/livechat/sessions/{session_key}` | 1つのセッションを取得します | `session_key` |
| POST | `/livechat/sessions/{session_key}/messages` | 訪問者のメッセージを送信します | `session_key`、`message` |
| GET | `/livechat/sessions/{session_key}/poll` | `last_message_id` より新しいメッセージを取得します | `session_key` |
| POST | `/livechat/sessions/{session_key}/upload` | セッションにファイルを添付します | `session_key` |
| POST | `/livechat/sessions/{session_key}/end` | セッションを終了します。評価とご意見を任意で付けられます | `session_key` |
| POST | `/livechat/offline` | オフラインフォームを送信します | `name`、`email`、`message` |

読み取りのエンドポイントはレート制限付きの公開の権限確認を、書き込みのエンドポイントは公開の書き込み用の確認を使います。

### 担当者用のエンドポイント {#agent-endpoints}

権限の確認：担当者。

| メソッド | パス | 用途 | 必須の引数 |
| --- | --- | --- | --- |
| GET | `/livechat/agent/pending` | 引き受けを待っているセッションの一覧を取得します | — |
| GET | `/livechat/agent/sessions` | 呼び出した担当者のセッションの一覧を取得します | — |
| POST | `/livechat/agent/sessions/{id}/accept` | 待機中のセッションを引き受けます | `id` |
| POST | `/livechat/agent/sessions/{id}/messages` | 担当者のメッセージを送信します | `id`、`message` |
| POST | `/livechat/agent/sessions/{id}/transfer` | セッションを別の担当者に引き継ぎます | `id`、`agent_id` |
| POST | `/livechat/agent/status` | 呼び出した担当者の対応状況を設定します | `status` |
| GET | `/livechat/agents/online` | 現在オンラインの担当者の一覧を取得します | — |

### 管理用のエンドポイント {#administrative-endpoints}

権限の確認：管理者。

| メソッド | パス | 用途 | 必須の引数 |
| --- | --- | --- | --- |
| GET | `/livechat/agents` | すべての担当者の一覧を取得します | — |
| POST | `/livechat/agents` | 担当者を追加します | `user_id` |
| PUT | `/livechat/agents/{user_id}` | 担当者を更新します | `user_id` |
| DELETE | `/livechat/agents/{user_id}` | 担当者を削除します | `user_id` |
| GET | `/livechat/history` | ページ分割されたセッションの履歴 | — |
| GET | `/livechat/statistics` | 期間を指定したセッションの統計 | — |
| GET | `/livechat/settings` | モジュールの設定を取得します | — |
| POST | `/livechat/settings` | モジュールの設定を更新します | — |

## WordPress・WooCommerce との連携 {#wordpress-and-woocommerce-integration}

- `wp_footer`：ストアフロントにチャットウィジェットを表示します。
- `wp_enqueue_scripts`：ウィジェットのアセットを読み込みます。
- `delete_user`：そのユーザーのチャットデータを削除します。
- `admin_init`：`aiowc_lc_*` の設定を登録します。

WooCommerce の注文、商品、カート、メールのアクションには一切フックしません。ショートコードもブロックも登録されません。

## バックグラウンドジョブ {#background-jobs}

どちらのジョブも、`aiowc-livechat` グループの Action Scheduler で動きます。

| フック | スケジュール | 用途 |
| --- | --- | --- |
| `aiowc_livechat_cleanup` | 毎日、初回は 03:00 | 保存期間を過ぎたセッションを削除します |
| `aiowc_livechat_timeout_check` | 5分ごと | タイムアウトの設定時間を超えて操作のないセッションを終了します |

どちらも、完了時にオブザーバビリティ用の `aiowc_track_event` イベント（`livechat_cleanup_completed`、`livechat_sessions_timed_out`）を送ります。

## 利用権による制限 {#entitlement-limits}

利用権は、利用の可否を決めるもので、割り当て量ではありません。`ModuleRegistry::initializeModules()` は、有効になっていて、かつライセンスで許可されているモジュールに対してのみ `registerHooks()` を呼び出します。そのため、`livechat` の利用権がなければ、このモジュールは実行時に何もしません。モジュールのコードには、担当者、セッション、メッセージの数による制限はありません。

## 関連ドキュメント {#related-documentation}

- [モジュールのアーキテクチャ](/reference/architecture)

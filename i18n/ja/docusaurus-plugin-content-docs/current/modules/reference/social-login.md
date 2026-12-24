---
id: social-login
title: "ソーシャルログイン：Google、Facebook、Apple、X"
sidebar_label: "ソーシャルログイン"
description: "買い物客は Google、Facebook、Apple、X でログインや会員登録ができます。完全な OAuth 2.0 の手順で認証し、アカウントを WordPress ユーザーに連携します。"
keywords:
  - woocommerce social login
  - oauth sign in
  - google login
  - one-click registration
format: md
---
## 概要 {#overview}

ソーシャルログインモジュールを使うと、買い物客はパスワードの代わりに、Google、Facebook、Apple、X（Twitter）でログインや会員登録ができます。OAuth 2.0 の認可コードフローをすべて実行し、その結果の連携を WordPress ユーザーに結び付けて保存し、アクセストークンをバックグラウンドで更新し続けます。

購入手続きでの会員登録の途中離脱を減らしたいストアに向いています。それぞれのプロバイダーは、先にそのプロバイダーの開発者コンソールで設定する必要があります。使うプロバイダーごとに、クライアント ID とシークレットが必要です。

ボタンは、WooCommerce のログインと会員登録のフォーム、WordPress のログイン画面、購入手続きのフォームの上に表示されます。また、マイアカウントに **ソーシャルアカウント** のページが追加され、お客様は連携したアカウントの確認と解除ができます。

## 利用条件 {#availability}

| 項目 | 値 |
| --- | --- |
| モジュールキー | `social_login` |
| 区分 | プレミアム |
| 利用権キー | `social_login` |
| 管理画面のタブ | `social-login`（**ロイヤルティとお客様** の下） |
| 有効化のオプション | `aiowc_module_enabled_social_login`（オンにするまではオフ） |
| REST 名前空間 | `aiowc/v1` |

モジュールを有効にすると、アカウントのテーブルが作成され、既定値が登録され、プラグインのジョブキューを通じて2つのジョブがスケジュールされます。無効にすると、ジョブは取り消されます。

## 設定 {#settings}

1つにまとめたオプション行 `aiowc_sl_settings` に、自動読み込みをオフにして保存されます。既定ではすべてのプロバイダーがオフで、認証情報もすべて空なので、有効にしたばかりのモジュールではボタンは1つも表示されません。

| 保存キー | 既定値 | 意味 |
| --- | --- | --- |
| `enable_google` | `false` | Google のボタンを表示します。 |
| `google_client_id` | `''` | Google の OAuth 2.0 ウェブクライアント ID。 |
| `google_client_secret` | `''` | Google のクライアントシークレット。暗号化して保存されます。 |
| `enable_facebook` | `false` | Facebook のボタンを表示します。 |
| `facebook_app_id` | `''` | Meta のアプリ ID。 |
| `facebook_app_secret` | `''` | Meta のアプリシークレット。暗号化して保存されます。 |
| `enable_apple` | `false` | Apple のボタンを表示します。 |
| `apple_client_id` | `''` | Apple の Services ID。 |
| `apple_team_id` | `''` | Apple の Team ID。暗号化して保存されます。 |
| `enable_twitter` | `false` | X（Twitter）のボタンを表示します。 |
| `twitter_api_key` | `''` | X の API キー。 |
| `twitter_api_secret` | `''` | X の API シークレット。暗号化して保存されます。 |
| `button_style` | `icon_text` | `icon_text`、`icon_only`、`text_only` のいずれか。 |
| `login_redirect_url` | `''` | ログインに成功した買い物客の移動先。 |
| `register_redirect_url` | `''` | 新しいアカウントが作成された買い物客の移動先。 |

4つのシークレットの項目は書き込みの前に暗号化され、`GET /social-login/settings` では伏せて返されます。

## プロバイダー {#providers}

| プロバイダー | 認可エンドポイント | 要求するスコープ |
| --- | --- | --- |
| Google | `accounts.google.com/o/oauth2/v2/auth` | `openid email profile` |
| Facebook | `facebook.com/v18.0/dialog/oauth` | `email,public_profile` |
| Apple | `appleid.apple.com/auth/authorize` | `name email` |
| X | `twitter.com/i/oauth2/authorize` | `tweet.read users.read` |

Apple にはプロフィールのエンドポイントがないため、返された `id_token` からプロフィールを取り出します。X では PKCE を使い、コードベリファイアは、state の値をキーとする10分間の transient に保存されます。

どの手順でも、32文字の `state` を生成し、プロバイダーとともに transient に保存します。state がない場合、期限切れの場合、または別のプロバイダーのものである場合、コールバックは拒否されます。

## ログインとユーザーの対応付け {#how-a-login-resolves-to-a-user}

`AccountService::processLogin()` は、決まった順番で処理します。

1. そのプロバイダーとプロバイダーのユーザー ID の **既存の連携**。保存済みのトークンを更新し、その WordPress ユーザーとしてログインします。
2. **同じメールアドレスの WordPress ユーザー**。プロバイダーをそのアカウントに連携し、ログインします。メールアドレスの一致による自動の連携です。
3. **どちらもなければ、新しい WordPress ユーザーを作成** し、プロバイダーを連携します。連携に失敗した場合、作成したばかりのユーザーは削除されます。

パスワードを設定していないお客様は、最後の1つのソーシャルアカウントの連携を解除できません。そのため、自分のアカウントにログインできなくなることはありません。

## 管理画面 {#admin-screen}

**ソーシャルログイン** タブは1つの画面です。

- **OAuth コールバック**：各プロバイダーのコンソールに貼り付けるコールバック URL。コピーボタンと、連携済みのアカウントの数が付きます。
- **ボタンと移動先**：ボタンのスタイルと、ログイン後および会員登録後の移動先。
- **プロバイダーごとに1つのカード**：Google、Facebook、Apple、X。それぞれに有効にするスイッチと、認証情報の入力欄があります。

`GET /social-login/settings` と `PUT /social-login/settings` を呼び出します。

## REST API エンドポイント {#rest-api-endpoints}

すべてのルートは `aiowc/v1` にあり、`{ success, data, message }` 形式で応答します。

| メソッド | パス | 用途 | 権限 | 必須の引数 |
| --- | --- | --- | --- | --- |
| GET | `/social-login/providers` | 表示に使う、有効なプロバイダーとボタンのスタイル。 | 公開の読み取り、レート制限あり | – |
| GET | `/social-login/authorize/{provider}` | プロバイダーの認可 URL を作成し、state を発行します。 | 公開の読み取り、レート制限あり | `provider` |
| GET | `/social-login/callback` | プロバイダーからのリダイレクト先。 | 公開の読み取り、レート制限あり | – |
| POST | `/social-login/callback` | 手順を完了します：コードを交換し、ユーザーを特定し、ログインします。 | 公開の読み取り、レート制限あり | `code`、`state`、`provider` |
| POST | `/social-login/link` | ログイン中のアカウントにプロバイダーを連携します。 | ログイン中のユーザー | `provider`、`code`、`state` |
| DELETE | `/social-login/unlink/{provider}` | ログイン中のアカウントからプロバイダーの連携を解除します。 | ログイン中のユーザー | `provider` |
| GET | `/social-login/accounts` | ログイン中のユーザーの、連携済みのアカウント。 | ログイン中のユーザー | – |
| GET | `/social-login/settings` | シークレットを伏せた設定、プロバイダーごとの件数、コールバック URL。 | `manage_woocommerce` | – |
| PUT / PATCH / POST | `/social-login/settings` | 設定を更新します。シークレットは保存の前に暗号化されます。 | `manage_woocommerce` | – |

## WooCommerce との連携 {#woocommerce-integration}

| フック | モジュールの動作 |
| --- | --- |
| `woocommerce_login_form_end` | アカウントのログインフォームに、プロバイダーのボタンを表示します。 |
| `woocommerce_register_form_end` | 会員登録のフォームに、プロバイダーのボタンを表示します。 |
| `login_form` / `register_form` | WordPress のログインと登録の画面に、同じボタンを表示します。 |
| `woocommerce_before_checkout_form`（5） | 購入手続きのフォームの上に、ボタンを表示します。 |
| `woocommerce_account_menu_items`（20） | マイアカウントのメニューに **ソーシャルアカウント** を追加します。 |
| `woocommerce_account_social-accounts_endpoint` | 連携済みのアカウントのページを表示します。 |
| `woocommerce_account_dashboard` | アカウントのダッシュボードに、連携済みのアカウントのウィジェットを表示します。 |
| `init` | `social-accounts` のアカウントエンドポイントを登録します。 |

`AvatarService` は `get_avatar_url` と `pre_get_avatar_data` をフィルターし、連携したプロバイダーの画像をユーザーのアバターとして使えるようにします。

## データベーススキーマ {#database-schema}

| テーブル | 保存する内容 |
| --- | --- |
| `{prefix}aiowc_social_accounts` | プロバイダーとの連携ごとに1行：ユーザー ID、プロバイダー、プロバイダーのユーザー ID、メールアドレス、表示名、アバターの URL、暗号化されたアクセストークンとリフレッシュトークン、トークンの有効期限。プロバイダーとそのユーザー ID の組み合わせは重複しません。 |

## バックグラウンドジョブ {#background-jobs}

どちらも、単独の `wp_schedule_event` ではなく、プラグインのジョブキューで動きます。

| フック | 間隔 | 処理内容 |
| --- | --- | --- |
| `aiowc_sl_token_refresh` | 6時間 | 2時間以内に期限が切れるアクセストークンを更新します。 |
| `aiowc_sl_cleanup` | 毎日 | リフレッシュトークンのない期限切れのアカウント、対応する相手のない行、古い transient を削除します。 |

## 利用権による制限 {#entitlement-limits}

`social_login` はオンかオフかの利用権で、数の上限はありません。プラグインの側では、連携できるアカウントの数は無制限です。実際の制約になるのは、各プロバイダーのアプリ審査とレート制限です。

## ヘルスチェック {#health-check}

テーブルが見つからない場合、または4つのプロバイダーがどれも有効でない場合は、警告を報告します。それ以外の場合は、正常に動作していると報告します。

## 既知の制限 {#known-gaps}

- **Apple のトークン交換では、誤った認証情報が送信されます。** `OAuthService::getClientSecret()` は、Apple に `apple_team_id` を対応付け、`client_secret` として送信します。Apple が求めるのは、`.p8` の秘密鍵、その鍵の ID、Team ID から作成した署名付きの JWT です。モジュールにはその入力欄がなく、生成もしないため、現在のコードでは Apple の交換は成功しません（`includes/Modules/SocialLogin/Service/OAuthService.php` の `getClientSecret()`）。
- 誰が何を連携しているかを確認できる管理画面はありません。`GET /social-login/accounts` の対象は呼び出し元だけで、設定の応答に含まれるのはプロバイダーごとの件数だけです。
- 4つのプロバイダーのシークレットは、暗号化して保存されます。`GET /social-login/settings` では、それぞれを空にし、横に `<field>_set` という真偽値を追加します。そのため、画面はシークレットを受け取らずに、設定済みかどうかを表示できます。連携済みのアカウントの読み取りでも、保存済みのアクセストークンとリフレッシュトークンが同様に取り除かれます。

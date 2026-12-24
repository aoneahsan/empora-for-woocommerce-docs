---
id: referral-program
title: "紹介プログラム"
description: "すべてのお客様に紹介コードを渡し、そこから生まれた会員登録と注文を紹介者に結び付け、獲得した特典を記録し、ランキングで表示します。"
keywords:
  - woocommerce referral program
  - referral codes
  - customer rewards
  - referral leaderboard
format: md
---
## 目的 {#goal}

お客様それぞれに紹介コードを渡し、会員登録と注文を紹介者に結び付け、紹介者への特典を記録します。お客様が新しいお客様を呼び込む流れを作りたいストアに向いていて、ランキングと、任意で使えるランクも用意しています。

友だちを連れてくるお客様への特典ではなく、ショップを宣伝するパートナーに報酬を支払う場合は、[アフィリエイト](/modules/reference/affiliates-advanced) をお使いください。パートナーごとに、報酬の残高と支払い申請を管理します。

## 区分と利用権 {#tier-and-entitlement}

| 項目 | 値 |
| --- | --- |
| 区分 | プレミアム |
| 利用権キー | `referral-program` |
| 管理画面のタブ | `referrals` |
| モジュールキー | `referral-program` |
| 設定の接頭辞 | `aiowc_ref_` |

フックが登録されるのは、`aiowc_module_enabled_referral-program` が true で、ライセンスで `referral-program` の利用権が認められている場合だけです。

## 紹介の結び付け方 {#how-attribution-works}

1. 訪問者が `?ref=CODE` 付きでアクセスします。優先度5の `init` でクリックが記録され、コードが `aiowc_ref` Cookie に `cookie_duration` 日間保存されます。
2. `user_register` で、会員登録が Cookie のコードに結び付けて記録されます。`allow_self_referral` がオンでない限り、自分自身の紹介は拒否されます。
3. `woocommerce_checkout_order_processed` で、コードから紹介者が特定され、注文に対する紹介の行が作成されます。同じ注文と紹介者に対する保留中の紹介がすでにある場合、重複して作成されることはありません。
4. `woocommerce_order_status_completed` で、紹介が特典の対象になります。
5. 毎日の特典ジョブが、`min_order_total` と `require_approval` の条件に従って、対象の紹介に特典を付与します。

## 特典：付与の仕組み {#rewards--how-a-payout-is-delivered}

`Service/RewardService.php` は特典の行を書き込み、付与を試みます。特典が `issued` に、紹介が `paid` になるのは、**特典が実際に届いたことをリスナーが確認した場合だけ** です。特典の種類ごとに、外部のリスナー向けのアクションを実行し、続いて、付与に成功したかどうかを報告するフィルターを読み取ります。

| `reward_type` | 実行されるアクション | 付与を確認するフィルター | 応答するもの |
| --- | --- | --- | --- |
| `store_credit` | `aiowc_award_store_credit` | `aiowc_referral_store_credit_delivered` | **ウォレット** モジュール（有効な場合） |
| `coupon` | `aiowc_create_coupon_for_user` | `aiowc_referral_coupon_delivered` | 紹介プログラムモジュール自身 |
| `cash` | アクションは実行されません | — | なし。後述の説明をご覧ください |

`store_credit` の特典はお客様のウォレットに加算されるため、ウォレットモジュールを有効にする必要があります。ウォレットがオフの場合、フィルターに応答するものがなく、付与が確認されないため、特典は支払い済みにはならず、`pending` のままになります。どちらのフィルターにも、サイト独自のリスナーを用意できます。

`cash` に対応するものがないのは意図的です。自動の支払いはないため、担当者が支払いを記録するまで、特典は `pending` のまま、紹介も元の状態のままになります。

`redeemReward()` は、特典の行を `issued` から `redeemed` に変えるだけです。

## 設定 {#settings}

`ModuleSettings` を通じて、`aiowc_ref_` の接頭辞で読み取られます。既定値は `ReferralProgramModule::DEFAULTS` です。10個すべてが実際に使われます。

| 設定 | 既定値 | 意味 |
| --- | --- | --- |
| `enable_referrals` | `true` | 全体のスイッチ |
| `commission_type` | `percentage` | `commission_rate` の解釈の仕方 |
| `commission_rate` | `10.0` | 特典の大きさ。割合または固定額です |
| `reward_type` | `store_credit` | `store_credit`、`coupon`、`cash` のいずれか |
| `min_order_total` | `0.0` | 特典の対象になるために、紹介による注文が達する必要のある金額 |
| `cookie_duration` | `30` | `aiowc_ref` Cookie が有効な日数 |
| `require_approval` | `false` | 特典の付与の前に、紹介の承認を必須にするかどうか |
| `allow_self_referral` | `false` | ユーザーが自分のコードを使えるかどうか |
| `enable_tiers` | `true` | ランクの仕組みを使うかどうか |
| `show_leaderboard` | `true` | 公開ランキングを用意するかどうか |

## 管理画面 {#admin-screen}

管理画面のタブは `referrals` です。紹介を状態別に一覧表示し、プログラムの統計を表示し、設定フォームを備えています。

## データベーススキーマ {#database-schema}

`Schema/ReferralsSchema.php` がスキーマバージョン `1.0.0` で作成します。

| テーブル | 保存する内容 |
| --- | --- |
| `{prefix}aiowc_referral_codes` | 参加しているユーザーごとに1つのコード |
| `{prefix}aiowc_referrals` | 紹介者に結び付けた会員登録と注文。状態を含みます |
| `{prefix}aiowc_referral_rewards` | 特典の行。`reward_type` の既定値は `store_credit` で、状態は `issued` または `redeemed` です |
| `{prefix}aiowc_referral_tiers` | ランクの定義。ユーザーの現在のランクは、ユーザーメタ `_aiowc_referral_tier_id` に保存されます |

## REST エンドポイント {#rest-endpoints}

名前空間は `aiowc/v1` です。応答はすべて共通の形式です。

### 参加者用 {#participant}

| メソッド | パス | 用途 | 必須の引数 | 権限 |
| --- | --- | --- | --- | --- |
| GET | `/referrals/my-code` | ログイン中のユーザーの紹介コード | — | ログイン中 |
| GET | `/referrals/stats` | ログイン中のユーザー自身の実績 | — | ログイン中 |
| GET | `/referrals/rewards` | ログイン中のユーザーの特典 | — | ログイン中 |
| POST | `/referrals/redeem` | 特典を1つ使います | `reward_id` | ログイン中 |

### 公開 {#public}

| メソッド | パス | 用途 | 必須の引数 | 権限 |
| --- | --- | --- | --- | --- |
| GET | `/referrals/leaderboard` | 上位の紹介者。最大 `limit` 件です | — | 公開の読み取り、レート制限あり |
| POST | `/referrals/track-click` | コードのクリックを記録します | `code` | 公開の書き込み用の確認 |

### ショップ用 {#shop}

権限：管理。

| メソッド | パス | 用途 | 必須の引数 |
| --- | --- | --- | --- |
| GET | `/referrals/admin/referrals` | 紹介の一覧を取得します。`status` で絞り込め、ページ分割されます | — |
| GET | `/referrals/admin/stats` | プログラムの統計 | — |
| GET | `/referrals/settings` | 設定を取得します | — |
| PUT / PATCH / POST | `/referrals/settings` | 設定を更新します | — |

## WooCommerce・WordPress との連携 {#woocommerce-and-wordpress-integration}

| フック | 優先度 | 効果 |
| --- | --- | --- |
| `init` | 5 | リクエストの `?ref=` を読み取り、クリックを記録し、`aiowc_ref` Cookie を設定します |
| `user_register` | 10 | 会員登録を Cookie のコードに結び付けます |
| `woocommerce_checkout_order_processed` | 10 | 注文に対する紹介の行を作成します |
| `woocommerce_order_status_completed` | 10 | 紹介を特典の対象にします |

### ショートコード {#shortcode}

| ショートコード | 用途 |
| --- | --- |
| `[aiowc_referral_dashboard]` | 参加者自身のコード、統計、特典 |

ブロックは登録されません。

### 実行されるアクション {#emitted-actions}

| アクション | 実行されるタイミング |
| --- | --- |
| `aiowc_award_store_credit` | `store_credit` の特典が付与されるとき。ウォレットモジュールが有効な場合に受け取ります |
| `aiowc_create_coupon_for_user` | `coupon` の特典が付与されるとき。紹介プログラムモジュール自身が受け取ります |
| `aiowc_track_event`（`referral_reward_issued`） | 特典の行が書き込まれたとき |
| `aiowc_track_event`（`referral_reward_redeemed`） | 特典が使われたとき |

## バックグラウンドジョブ {#background-jobs}

3つとも WordPress の cron スケジューラーで毎日動きます。

| フック | 用途 |
| --- | --- |
| `aiowc_referral_process_rewards` | 対象の紹介に特典を付与します |
| `aiowc_referral_tier_updates` | 参加者それぞれのランクを計算し直し、`_aiowc_referral_tier_id` を書き込みます |
| `aiowc_referral_cleanup` | 保存期間を過ぎた紹介のデータを削除します |

## 利用権による制限 {#entitlement-limits}

`referral-program` の利用権は、モジュール全体の利用の可否を決めます。`min_order_total` と `commission_rate` はプログラムの設定で、ライセンスの制限ではありません。コード、紹介、特典の数にも上限はありません。

## 関連ドキュメント {#related-documentation}

- [モジュールのアーキテクチャ](/reference/architecture)

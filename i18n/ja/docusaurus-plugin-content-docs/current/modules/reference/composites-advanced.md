---
id: composites-advanced
title: "組み合わせ商品（高度）"
description: "選んだパーツから1つの WooCommerce 商品を組み立てます。構成パーツごとに数量の範囲、選べる商品、依存関係を設定でき、選んだ内容の価格が注文明細に反映されます。"
keywords:
  - woocommerce composite products
  - configurable products
  - product builder
  - component pricing
format: md
---
## 概要 {#overview}

組み合わせ商品モジュールは、選んだパーツから1つの商品を組み立てます。組み合わせ商品には構成パーツを定義します。パーツごとに、名前、必須フラグ、最小・最大の数量、選べる商品のリスト、任意で別のパーツへの依存関係を設定し、買い物客はそれぞれについて商品を選びます。選んだ内容は価格が計算され、カートに引き継がれ、注文明細に保存されます。

構成を選べる商品に向いています。フレーム、ホイール、サドルから組み立てる自転車、決まったリストから詰め合わせるギフト、必須と任意の部品がある機械などです。

## 利用条件 {#availability}

| 項目 | 値 |
| --- | --- |
| モジュールキー | `composites-advanced` |
| 区分 | プレミアム |
| 利用権キー | `composites-advanced` |
| 管理画面のタブ | `composite`（**商品ページ** の下） |
| 有効化のオプション | `aiowc_module_enabled_composites-advanced`（オンにするまではオフ） |
| REST 名前空間 | `aiowc/v1` |

`registerHooks()` は利用権を改めて確認し、利用権がなければすぐに処理を終えます。`onEnable()` も、テーブルを作成する前に同じ確認をします。アンインストールすると、3つのテーブルと設定の行が削除されます。

## 設定 {#settings}

1つにまとめたオプション行 `aiowc_cp_settings` に保存されます。

| 保存キー | 既定値 | 意味 |
| --- | --- | --- |
| `enable_composites` | `true` | 組み合わせ商品ビルダーの保存済みフラグ。 |

2026-09-14 からは、**設定** タブで `GET`/`PATCH /composites/settings` を通じて変更できます。

⚠️ **このページには以前、3つの設定を掲載し、どれにもルートがないと記載していました。** どちらも誤りでした。設定は3つではなく1つです。`allow_save_configs` と `allow_share_configs` は、モジュールのどこにも宣言されておらず、参照するコードもありません。2026-09-02 に行った、働いていない51個の設定の整理で削除されたことはほぼ確実で、このページの説明だけが残っていました。ストアで見つけられない設定を説明するのは、何も説明しないことよりも問題です。

## 価格の決め方 {#pricing-modes}

組み合わせ商品には `pricing_mode`、`base_price`、`discount_percent` があります。

| モード | 合計 |
| --- | --- |
| `fixed` | `base_price`。選んだ内容は影響しません。 |
| `sum` | 選んだ商品それぞれの単価に数量を掛けた額の合計。 |
| `sum_with_discount` | 上記の合計から、その `discount_percent` 分を引いた額。 |

`fixed` 以外はすべて合計として扱われます。割引が適用されるのは、`sum_with_discount` で、かつ割合が0より大きい場合だけです。

## 管理画面 {#admin-screens}

### プラグインの管理画面のタブ {#plugin-admin-tab}

**組み合わせ商品** タブには、組み合わせ商品が価格の決め方、基本価格、割引、状態とともに並び、削除の操作と、元の商品を編集するためのリンクがあります。作成フォームはありません。1つもない場合は、商品を作成して構成パーツを追加するよう案内が表示されます。

### 商品の編集画面 {#product-edit-screen}

WooCommerce の商品データパネルに **組み合わせ** タブが追加されます。このタブには「組み合わせ商品ですか？」のチェックボックスが表示され、組み合わせ商品に指定されている場合は、構成パーツの表（名前、必須、最小/最大、選べる商品、依存先）が表示専用で表示されます。

チェックボックスは表示されますが、保存されません。モジュールが `woocommerce_process_product_meta` のハンドラーを登録していないため、チェックを入れて商品を保存しても `_aiowc_is_composite` は変わりません。ストアフロントのビルダーはこのメタが `yes` の場合にのみ表示されるので、現時点では、この画面からビルダーをオンにすることはできません。

## REST API エンドポイント {#rest-api-endpoints}

すべてのルートは `aiowc/v1` にあります。

| メソッド | パス | 用途 | 必須の引数 | 権限 |
| --- | --- | --- | --- | --- |
| GET | `/composites` | 組み合わせ商品の一覧を取得します。 | – | 管理 |
| POST | `/composites` | 組み合わせ商品を作成します。`product_id`、`base_price`、`discount_percent`、`allow_save_config`、`is_active`、`components` を指定できます。 | `name`、`pricing_mode` | 管理 |
| GET | `/composites/{id}` | 組み合わせ商品を構成パーツとともに取得します。 | `id` | 公開の読み取り、レート制限あり |
| PATCH | `/composites/{id}` | 組み合わせ商品とその構成パーツを更新します。 | – | 管理 |
| DELETE | `/composites/{id}` | 組み合わせ商品を削除します。 | `id` | 管理 |
| GET / PATCH / PUT / POST | `/composites/settings` | モジュールの設定を読み書きします。 | – | 管理 |
| POST | `/composites/{id}/configure` | 選んだ内容を保存せずに検証し、価格を計算します。 | `id`、`selections` | 公開の書き込み |
| POST | `/configurations/save` | 現在のユーザーまたはゲストのセッションに、選んだ内容を保存します。`name` を指定できます。 | `composite_id`、`selections` | 公開の書き込み |
| GET | `/configurations/{share_token}` | 共有トークンで、保存した構成を読み込みます。 | `share_token` | 公開の読み取り、レート制限あり |

公開の読み取りは、呼び出し元ごとに1分あたり120リクエストに制限されます。公開の書き込みは1分あたり30リクエストに制限され、REST nonce が必要です。保存した構成は一意の共有トークンで識別され、ユーザー ID または WooCommerce のセッション ID に属します。

`configure` と `configurations/save` では、選んだ商品ごとに任意の `price` を指定でき、返したり保存したりする合計にその値が使われます。そのため、これらのルートが返す合計は、クライアントの影響を受けるプレビューであり、正式な価格ではありません。

## WooCommerce との連携 {#woocommerce-integration}

| フック | 優先度 | モジュールの動作 |
| --- | --- | --- |
| `woocommerce_single_product_summary` | 28 | 商品の `_aiowc_is_composite` メタが `yes` の場合にのみ、構成パーツのビルダーを表示します。 |
| `woocommerce_add_cart_item_data` | 10 | 送信された組み合わせ商品の ID と選んだ内容を読み取り、選んだ内容と組み合わせ商品のスナップショットをカートの商品に保存します。 |
| `woocommerce_get_cart_item_from_session` | 10 | セッションからカートを再構築するときに、そのデータを復元します。 |
| `woocommerce_before_calculate_totals` | 30 | 保存されたスナップショットと選んだ内容から明細の価格を計算し直し、カートの商品に設定します。 |
| `woocommerce_get_item_data` | 10 | カートと購入手続きの明細の下に、選んだ構成パーツを表示します。 |
| `woocommerce_checkout_create_order_line_item` | 10 | 構成を注文明細に保存します。 |
| `woocommerce_product_data_tabs` | 10 | 商品データパネルに「組み合わせ」タブを追加します。 |
| `woocommerce_product_data_panels` | 10 | そのパネルを表示します。 |

カートの処理では、送信された内容から `product_id` と `qty` だけを読み取り、価格はすべて商品から取得し直します。そのため、カート追加フォームを偽造しても価格を指定することはできません。一方、`woocommerce_add_to_cart_validation` のコールバックは登録されていません。構成パーツのルールに反する選択は、通知を表示して拒否されるのではなく、何も表示せずに取り除かれます。

### ショートコード {#shortcode}

| ショートコード | 表示内容 |
| --- | --- |
| `[aiowc_composite id="123"]` | 1つの組み合わせ商品のビルダーフォーム。有効な `id` がない場合は何も表示しません。 |

## データベーススキーマ {#database-schema}

| テーブル | 保存する内容 |
| --- | --- |
| `{prefix}aiowc_composites` | 組み合わせ商品の定義：名前、関連付けた商品、価格の決め方、基本価格、割引、有効フラグ。 |
| `{prefix}aiowc_composite_components` | 構成パーツ：必須フラグ、最小・最大の数量、並び順、選べる商品の ID、任意で別のパーツへの依存関係。 |
| `{prefix}aiowc_configurations` | 保存された選択内容と、そのユーザーまたはセッション、共有トークン、選んだ商品、名前、合計。 |

## バックグラウンドジョブ {#background-jobs}

このモジュールが登録するジョブはありません。

## 利用権による制限 {#entitlement-limits}

`composites-advanced` はオンかオフかの利用権で、モジュールを有効にするとき、`registerHooks()` の中、`onEnable()` の中でそれぞれ確認されます。ライセンス側には、組み合わせ商品、構成パーツ、保存した構成の数の上限はありません。組み合わせ商品ごとの制限は、構成パーツの `min_quantity` と `max_quantity` の値だけです。

## ヘルスチェック {#health-check}

テーブルが見つからない場合、または WooCommerce が有効でない場合は警告を報告し、それ以外の場合は正常に動作していると報告します。

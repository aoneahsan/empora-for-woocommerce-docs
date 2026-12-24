---
id: store-locator
title: "店舗検索：店舗、営業時間、店頭受け取り"
sidebar_label: "店舗検索"
description: "実店舗の住所、営業時間、受け取りの案内、店舗ごとの在庫を登録し、お客様がいる場所から一番近い店舗を見つけられるようにします。"
keywords:
  - woocommerce store locator
  - find a store
  - store finder map
  - per store inventory
format: md
---
## 概要 {#overview}

店舗検索は、お店の実店舗を登録し、お客様が一番近い店舗を探せるようにします。店舗には、住所、座標、連絡先、昼休みを含む営業時間、そして店頭受け取りに対応しているかどうかと、その案内を登録できます。

**店舗ごとの在庫** も管理します。どの店舗にどの商品がいくつあるかと、在庫わずかのしきい値を持ち、バックグラウンドジョブが更新します。商品ページで「どの店舗に在庫があるか」に答えられるのは、このためです。

住所は、ジオコーディングのジョブが座標に変換します。住所を入力するだけで店舗が地図に表示され、緯度や経度を入力する必要はありません。

実店舗、受け取り場所、取扱店を持つ小売店に向いています。

## 利用条件 {#availability}

| 項目 | 値 |
| --- | --- |
| モジュールキー | `store_locator` |
| 区分 | プレミアム |
| 利用権キー | `store_locator` |
| 管理画面のタブ | `store-locator` |
| 有効化のオプション | `aiowc_module_enabled_store_locator`（オンにするまではオフ） |
| REST 名前空間 | `aiowc/v1` |

モジュールを有効にすると、後述の3つのテーブルが作成され、ジオコーディングと在庫のジョブがスケジュールされます。

`registerHooks()` 自体はライセンスを確認しません。モジュールレジストリが、呼び出す前に利用権をまとめて確認します。

## 設定 {#settings}

オプション行 **`aiowc_storelocator_settings`** にまとめて保存されます。`aiowc_sl_settings` としていないのは意図的です。その接頭辞はソーシャルログインモジュールのもので、両方が同時に登録されることがあるためです。

| 保存されるキー | 既定値 | 意味 |
| --- | --- | --- |
| `google_maps_api_key` | `''` | Google マップのキー。**既定では空です**。後述の *ジオコーディング* をご覧ください。 |
| `default_zoom` | `12` | 地図の最初の拡大率。 |
| `default_radius` | `25` | 近くの店舗を探す範囲。 |
| `radius_unit` | `km` | 範囲の単位。 |
| `max_results` | `20` | 検索で返す店舗の数。 |
| `enable_inventory_check` | `true` | 店舗ごとの在庫を表示するかどうか。 |
| `show_store_hours` | `true` | 営業時間を表示するかどうか。 |
| `show_directions` | `true` | 道順のリンクを表示するかどうか。 |
| `sync_interval_hours` | `6` | 店舗ごとの在庫を更新する間隔。 |

## ジオコーディング {#geocoding}

住所は、ジオコーディングのジョブが座標に変換します。1つの店舗だけをその場で変換することもできます。

🔴 **Google マップの API キーは付属していませんが、キーがなくても動作します。** キーがあれば、Google の Geocoding API を使います。キーが空の場合は、OpenStreetMap の無料のジオコーダーである **Nominatim** を使います。

この切り替えのおかげで、モジュールは導入してすぐに使えます。ただし、知っておきたい点が2つあります。Nominatim はボランティアが運営するサービスで、利用規約が厳しく、レート制限も低いため、大きなチェーンの住所をまとめて変換するのには向かず、サービスにも負担をかけます。また、地図そのものはジオコーディングとは別の話です。Google の地図を表示したい場合は、いずれにしてもキーが必要です。

どちらの場合も、住所は第三者のジオコーディングサービスに送信されます。住所を座標に変える以上は避けられないことですが、後から気付くのではなく、納得したうえで選んでください。

## 店舗 {#stores}

| 項目 | 意味 |
| --- | --- |
| `name`、`slug`、`description` | 店舗の名前と説明。 |
| `address_line_1`、`_2`、`city`、`state`、`postal_code`、`country` | 住所。 |
| `latitude`、`longitude` | ジオコーディングで入力されます。どちらも小数点以下8桁です。 |
| `phone`、`email`、`website` | 連絡先。 |
| `is_active` | 店舗を一覧に表示するかどうか。 |
| `is_pickup_location` | お客様がここで受け取れるかどうか。**既定でオンです。** |
| `pickup_instructions` | 受け取りに来るお客様への案内。 |
| `meta_data` | JSON 形式の任意の追加データ。 |

## 営業時間 {#opening-hours}

営業時間は、店舗と曜日ごとに登録します。開店と閉店の時刻、営業しない日の休業の印、そして **休憩** の時間帯があります。昼に閉まる店舗も、2つの行に分けずに正しく表せます。

## 店舗ごとの在庫 {#per-store-inventory}

在庫の行には、ある店舗での商品またはバリエーションの数量、在庫わずかのしきい値、在庫の有無、最後に同期した日時が記録されます。数量は `aiowc_store_locator_inventory_quantity` フィルターを通るので、在庫を外部のシステムで管理しているストアは、保存された値の代わりに実際の数を渡せます。

## 管理画面 {#admin-screen}

**店舗検索** タブでは、店舗とその営業時間、在庫の管理、店舗のジオコーディングの実行、モジュールの9つの設定の編集を行えます。

## REST API エンドポイント {#rest-api-endpoints}

すべてのルートは `aiowc/v1` にあり、`{ success, data, message }` 形式で応答します。

| メソッド | パス | 用途 | 権限 | 必須の引数 |
| --- | --- | --- | --- | --- |
| GET | `/store-locator/stores` | すべての店舗。 | `manage_woocommerce` | – |
| GET / POST | `/store-locator/locations` | 店舗の一覧を取得し、作成します。 | `manage_woocommerce` | 作成時は `name` |
| PATCH / PUT / POST / DELETE | `/store-locator/locations/{id}` | 1つの店舗を管理します。 | `manage_woocommerce` | `id` |
| POST | `/store-locator/stores/{id}/geocode` | 1つの店舗を今すぐジオコーディングします。 | `manage_woocommerce` | `id` |
| GET / PATCH / PUT / POST | `/store-locator/stores/{id}/hours` | 営業時間を読み書きします。 | `manage_woocommerce` | `id` |
| GET / PATCH / PUT / POST | `/store-locator/stores/{id}/inventory` | 店舗ごとの在庫を読み書きします。 | `manage_woocommerce` | `id` |
| GET / PATCH / PUT / POST | `/store-locator/settings` | 設定を読み書きします。 | `manage_woocommerce` | – |
| GET | `/store-locator/nearby` | 指定した地点（`lat`、`lng`）の近くの店舗。 | 公開、レート制限あり | `lat`、`lng` |
| GET | `/store-locator/geocode` | 入力された場所を座標に変換します（`q`）。 | 公開、レート制限あり | `q` |

2つの公開ルートは、ストアの地図が使います。訪問者が場所を入力すると、`/geocode` が座標に変換し、`/nearby` が周辺の店舗を返します。どちらも外部のジオコーディングサービスへのリクエストを起こしうるため、レート制限が大切な役割を果たします。

## WooCommerce との連携 {#woocommerce-integration}

| フック | モジュールの動作 |
| --- | --- |
| `woocommerce_single_product_summary` | 表示中の商品の、店舗ごとの在庫状況を表示します。 |
| `wp_enqueue_scripts` | 地図のアセットを読み込みます。 |

**ショートコード** `[empora_store_locator]` は、地図、検索、結果を含む店舗検索を、どのページにも表示します。

このショートコードの接頭辞は `empora_` です。出店者管理の2つのショートコードも同じですが、ほかのモジュールは `aiowc_` を使います。

## データベーススキーマ {#database-schema}

| テーブル | 保存する内容 |
| --- | --- |
| `{prefix}aiowc_stores` | 店舗：名前、スラッグ、説明、住所、座標、連絡先、有効と受け取りの印、受け取りの案内、JSON 形式の任意のメタデータ。 |
| `{prefix}aiowc_store_hours` | 店舗と曜日ごとの営業時間。開店と閉店の時刻、休業の印、休憩の時間帯。 |
| `{prefix}aiowc_store_inventory` | 店舗ごとの在庫：商品またはバリエーション、数量、在庫わずかのしきい値、在庫の有無、最後に同期した日時。 |

## バックグラウンドジョブ {#background-jobs}

| フック | cron の間隔 | 処理内容 |
| --- | --- | --- |
| `aiowc_store_locator_geocode` | 1時間ごと | 住所があって座標のない店舗をジオコーディングします。 |
| `aiowc_store_locator_sync_inventory` | 1時間ごと | 店舗ごとの在庫を更新します。ただし、`sync_interval_hours` が過ぎている場合だけです。 |

どちらも WP-Cron で動き、同時に実行されないように、意図的に時間をずらしてあります。モジュールを有効にしてから、一方は5分後、もう一方は15分後に始まります。

在庫のジョブでは、スケジュールと **実際の** 更新の間隔が別のものです。cron のイベントは1時間ごとに発生しますが、ジョブは前回の同期からの経過時間を確認し、`sync_interval_hours` が過ぎるまでは **何もせずに終了します**。そのため、設定を変えると、cron のイベントを組み直さなくてもすぐに反映されます。設定とスケジュールの数字が違って見えるのは、このためです。

## 開発者向けのアクションフック {#action-hooks-for-integrators}

| フック | 用途 |
| --- | --- |
| `aiowc_store_locator_inventory_quantity` | フィルター。外部の在庫システムから実際の数量を渡します。 |
| `aiowc_track_event` | モジュールが有効または無効になったとき。 |

## 利用権による制限 {#entitlement-limits}

`store_locator` はオンかオフかの利用権で、店舗、営業時間、在庫の行の数に上限はありません。検索の範囲と結果の数は、ストアの設定です。

## ヘルスチェック {#health-check}

テーブルが見つからない場合、または WooCommerce が有効でない場合は警告を報告し、それ以外の場合は正常に動作していると報告します。 モジュールが無効の場合は、無効であると報告します。

## 既知の制限 {#known-gaps}

- **ジオコーディングでは、住所が第三者のサービスに送信されます。** キーがあれば Google、なければ Nominatim です。Nominatim の利用規約上、大きなチェーンの一括変換には向きません。
- ジオコーディングのジョブは1時間ごとに実行され、間隔の設定はありません。未変換の住所が多いストアでは、1時間ごとに少しずつ処理されます。
- ショートコードは `[empora_store_locator]` ですが、ほとんどのモジュールの接頭辞は `aiowc_` です（出店者管理の2つも `empora_` です）。記憶に頼ると間違えやすいところです。
- 店舗の一括取り込みはありません。チェーンの店舗は、1つずつ入力するか、REST ルートで登録します。
- 営業時間は毎週のパターンだけで、祝日や臨時休業には対応していません。

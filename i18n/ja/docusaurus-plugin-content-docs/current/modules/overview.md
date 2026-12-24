---
id: overview
title: モジュールの概要
description: "Empora の全モジュールをひと目で見渡せるカタログです。無料コアとプレミアムモジュールを、ストアフロント、マーケティング、配送、決済、バックオフィスの分野別に紹介します。"
keywords:
  - empora modules
  - woocommerce modules list
  - woocommerce features
  - woocommerce gift cards
  - woocommerce subscriptions
sidebar_position: 1
---

# モジュールの概要

Empora は、独立した **モジュール** で構成されています。モジュールはそれぞれ単独で完結した機能で、**Empora → モジュール** から個別に有効・無効を切り替えられます。無料コアのモジュールはライセンスなしで動作します。プレミアムモジュールには、そのモジュールを含むプランの有効なライセンスが必要です。

このページでは、モジュールを分野別に紹介します。正式な一覧は **[モジュールリファレンス](/modules/reference)** です。プラグイン自身のマニフェストから生成され、全82個のモジュールを検索でき、それぞれがどのプランに属するかもわかります。有効化の仕組みについては、[モジュールの設定](/modules/configuring-modules) をご覧ください。

1.0 では82個のモジュールすべてが登録され、オンにできます。どれを有効にできるかを決めるのはプランです。無料コアにライセンスは不要で、それ以外のモジュールはすべて有料プランに属します。

## 無料コア {#free-core}

ライセンスは不要で、無期限に使い続けられます。

| モジュール | キー | できること |
|---|---|---|
| **商品フィルター** | `product_filters` | 複数のフィルターの種類とカスタムタクソノミーに対応した、AJAX による商品の絞り込み。 |
| **レビュー機能の拡張** | `reviews` | 拡張されたレビューウィジェットと、購入確認済みの表示。 |
| **ほしい物リスト** | `wishlist` | お客様が保存する商品リスト。 |
| **商品比較** | `compare` | 商品を横に並べた比較。 |
| **ソーシャルメディア連携（高度）** | `social-advanced` | 共有ボタン、ソーシャルメタタグ、ソーシャルログイン。 |
| **SEO とスキーママークアップ** | `seo` | 商品スキーマ、メタタグ、サイトマップの補助機能。 |
| **動的な価格設定** | `dynamic_pricing` | 数量割引とパーセント割引のルール。 |
| **商品のインポート/エクスポート** | `import_export` | CSV または XML での商品の取り込みと書き出し。基本項目は無料、すべての項目は有料プランで利用できます。 |

詳しくは [無料コア](/modules/free-core) をご覧ください。

## 分野別のカタログ {#the-catalogue-by-area}

プラグインのマニフェストにあるすべてのモジュールを、[モジュールリファレンス](/modules/reference) と同じ分類で並べています。無料コアの8つのモジュールには **無料** と記載しています。それ以外はすべて、そのモジュールを含む有料プランが必要です。（プランごとの正確な利用可否は **Empora → プラン** で確認できます。[ライセンスの有効化](/getting-started/activating-your-license) を参照してください。）

### ストアフロントと商品探し {#storefront--discovery}

| モジュール | キー |
|---|---|
| 高度な商品フィルター | `filters-advanced` |
| AJAX ライブ検索 | `search` |
| 商品バッジとラベル | `badges` |
| 商品比較：**無料** | `compare` |
| 商品フィルター：**無料** | `product_filters` |
| 商品ギャラリー | `gallery` |
| 商品の質問と回答 | `qa` |
| 商品のおすすめ | `recommendations` |
| 最近見た商品 | `recently-viewed` |
| レビュー機能の拡張：**無料** | `reviews` |
| 販売ファネルとアップセル | `upsells` |
| SEO とスキーママークアップ：**無料** | `seo` |
| サイズガイドと採寸 | `size-guide` |
| スマート商品検索 | `smart-search` |
| ほしい物リスト：**無料** | `wishlist` |

### 商品構成 {#product-configuration}

| モジュール | キー |
|---|---|
| 予約とレンタル | `bookings` |
| 組み合わせ商品（高度） | `composites-advanced` |
| 商品の独自項目 | `custom-fields` |
| デジタルダウンロード（拡張） | `digital_downloads` |
| 商品バリエーション（拡張） | `variations-enhanced` |
| 会員資格とアクセス制御 | `membership` |
| 商品アドオン | `addons` |
| 商品セット | `bundles` |
| 商品セット（拡張） | `bundles-enhanced` |
| 商品デザイナー | `product-designer` |
| 商品オプション | `product_options` |
| 商品レンタル | `rentals` |
| 定期購入 | `subscriptions` |

### 価格設定とプロモーション {#pricing--promotions}

| モジュール | キー |
|---|---|
| オークション | `auctions` |
| カタログモードと見積もり依頼 | `catalog_mode` |
| 動的な価格設定：**無料** | `dynamic_pricing` |
| 動的な価格ルール | `dynamic-pricing-rules` |
| 最小/最大数量ルール | `quantity-rules` |
| 多通貨 | `multi_currency` |
| 見積もりを依頼 | `quotes` |
| 卸売 | `wholesale` |

### カート、購入手続き、注文 {#cart-checkout--orders}

| モジュール | キー |
|---|---|
| かご落ちの回復 | `abandoned_cart` |
| 購入手続きの独自項目 | `checkout` |
| 配送日と時間帯 | `delivery` |
| 複数ステップの購入手続き | `multi-step-checkout` |
| PDF 請求書と梱包明細書 | `invoicing` |
| 予約注文（高度） | `pre-orders-advanced` |
| 返品と返金（高度） | `returns-advanced` |

### 配送と出荷 {#shipping--fulfilment}

| モジュール | キー |
|---|---|
| 高度な配送ルール | `advanced_shipping` |
| 条件付き配送ルール | `shipping-rules` |
| ドロップシッピングの自動化 | `dropshipping` |
| 配送の追跡 | `shipment_tracking` |
| 料金表による配送 | `table-rate-shipping` |

### マーケティングとロイヤルティ {#marketing--loyalty}

| モジュール | キー |
|---|---|
| アフィリエイト（高度） | `affiliates-advanced` |
| メールと自動化 | `email_automation` |
| メールテンプレートの編集 | `email-customizer` |
| ギフトカードとストアクレジット | `gift_cards` |
| ギフトカードとギフト券 | `gift-cards-advanced` |
| ポップアップと離脱防止 | `popups` |
| 紹介プログラム | `referral-program` |
| 特典とポイント | `rewards_points` |
| セールのカウントダウン | `countdown-timer` |
| スマートクーポン（高度） | `smart-coupons-advanced` |
| SMS マーケティングと通知 | `sms-advanced` |
| ソーシャルログイン | `social_login` |
| ソーシャルメディア連携（高度）：**無料** | `social-advanced` |
| ストアクレジット | `store_credit` |
| ウォレット | `wallet` |
| WhatsApp Cloud メッセージ | `whatsapp-advanced` |

ウォレットとストアクレジットは、同じ機能の2つのバージョンではなく、別々の台帳です。ウォレットにはお客様が入金したお金が、ストアクレジットにはストアが発行した価値が入ります。購入手続きでは合算した残高が1つ表示され、ストアが発行したクレジットから先に使われます。[ウォレット](/modules/reference/wallet) と [ストアクレジット](/modules/reference/store-credit) をご覧ください。

### 在庫と業務 {#inventory--operations}

| モジュール | キー |
|---|---|
| 高度な在庫管理 | `inventory` |
| 高度なレポートと分析 | `reporting` |
| 高度な税金計算 | `tax-advanced` |
| 再入荷のお知らせ | `stock_alerts` |
| バーコードと SKU の管理 | `barcode` |
| 商品の一括編集 | `bulk_edit` |
| 商品のインポート/エクスポート：**無料** | `import_export` |
| 商品の入荷待ちリスト | `waitlist` |
| 店舗検索 | `store_locator` |
| 出店者管理 | `vendor_management` |

### 外部連携と決済 {#integrations--payments}

| モジュール | キー |
|---|---|
| Amazon アフィリエイト | `amazon-affiliates` |
| Google Listings & Ads | `google_listings_ads` |
| Google Shopping フィード | `google-shopping-feed` |
| Instagram Shop 連携（高度） | `instagram-shop-advanced` |
| Klaviyo 連携 | `klaviyo` |
| ライブチャットとお客様サポート | `livechat` |
| 決済ハブ | `payments_hub` |
| Square 同期 | `square` |

:::note
カタログは以上です。無料8個、プレミアム74個、合わせて82個のモジュールがあります。すべてのモジュールがどのプランにも含まれるわけではありません。**ご自身の** ライセンスで使えるモジュールは、常に **Empora → プラン** の利用権の一覧が正式な情報です。
:::

## 次に読むページ {#next}

- [無料コア](/modules/free-core)
- [プレミアムモジュール](/modules/premium)
- [モジュールの設定](/modules/configuring-modules)

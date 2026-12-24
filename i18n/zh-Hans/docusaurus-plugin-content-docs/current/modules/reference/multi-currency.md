---
id: multi-currency
title: "多币种：用更多货币标价"
sidebar_label: "多币种"
description: "用多种货币销售：定时更新的汇率、按货币设置的取整与加价、商品固定价、访客地理定位，以及按支付网关设置的限制。"
keywords:
  - woocommerce multi currency
  - currency switcher
  - exchange rates
  - geolocation currency
format: md
---
## 概述 {#overview}

多币种模块让商店以多种币种显示价格并收款。每种币种都是一行存储记录，带有符号、格式、汇率、取整方式和可选的加价；凡是 WooCommerce 显示价格的地方，模块都会进行换算。

换算只是其中一部分。币种可以根据访客所在的位置**检测**出来，也可以由顾客自行切换；某个商品在某种币种下，可以用**固定价格**取代换算结果；支付网关可以按币种限制；所选币种还会体现在结构化数据和规范 URL 中，这样搜索引擎看到的币种就不会与顾客看到的不同。

汇率按计划从汇率提供方获取，每次获取都会保存在历史表中。

它适合跨境销售的商店。

## 可用性 {#availability}

| 项目 | 值 |
| --- | --- |
| 模块键 | `multi_currency` |
| 层级 | 高级 |
| 权益键 | `multi_currency` |
| 管理标签页 | `multi-currency` |
| 启用选项 | `aiowc_module_enabled_multi_currency`（开启前为关闭） |
| REST 命名空间 | `aiowc/v1` |

启用模块会创建下文的三张表，并安排汇率更新任务和历史清理任务。

`registerHooks()` 本身不检查许可证；模块注册表会在调用它之前统一执行权益关卡检查。

## 设置 {#settings}

以 `aiowc_mc_` 为前缀存储。最重要的设置是 `rate_provider`，默认值为 **`open_exchange_rates`**。

## 币种 {#currencies}

| 字段 | 含义 |
| --- | --- |
| `code`、`name`、`symbol` | 币种本身，以及它的名称和标记符号。 |
| `symbol_position` | `left`、`right`、`left_space` 或 `right_space`。 |
| `decimal_separator`、`thousand_separator`、`decimals` | 金额的格式。 |
| `exchange_rate`、`rate_updated_at` | 相对于基础币种的汇率（精确到小数点后 10 位），以及设定的时间。 |
| `is_default`、`is_enabled`、`priority` | 哪种币种是基础币种、提供哪些币种，以及它们的排列顺序。 |
| `rounding_type`、`rounding_value` | `none`、`up`、`down` 或 `nearest`，以及取整的单位。 |
| `pricing_markup` | 换算时加上的百分比，用于覆盖跨境销售的成本。 |
| `flag_emoji` | 在切换器中显示的旗帜。 |

取整和加价能把生硬的换算结果变成合理的标价：换算出来的 18.47 可以显示为 18.99，而不是直接显示计算结果。

## 汇率 {#exchange-rates}

目前实现了两个提供方：**Open Exchange Rates**（默认）和 **ExchangeRate-API**。

🔴 **两者都需要 API 密钥，而插件没有附带任何密钥**。密钥为空时，提供方会报告自身尚未配置，因此没有密钥时，定时更新什么也获取不到。但这不是故障状态：模块仍然可以工作，因为每种币种的汇率都可以通过 `PUT /multi-currency/rates/{currency}` 或管理界面手动设置。没有密钥时，商店得不到的只是**自动**的汇率更新。

每次获取的汇率都会连同提供方和时间戳写入历史表，因此过去的每一次换算都有据可查。历史记录由专门的任务清理。

## 固定价格 {#fixed-prices}

可以按商品和币种取代换算：一行固定价格记录包含某个商品或变体在某种币种下的常规价格、促销价格和促销时段。只要存在固定价格，就会使用它而不进行换算，商店正是用这种方式设定整齐的本地价格，而不是换算出来的价格。

## 支付网关 {#payment-gateways}

支付网关可以按币种配置，`woocommerce_available_payment_gateways` 也会相应地被过滤。这样，无法以所选币种结算的网关根本不会出现，而不是等到结账最后一步才失败。

## 检测与切换 {#detection-and-switching}

顾客的币种保存在一个有效期为 30 天的 cookie 中。币种可以根据顾客所在的位置检测、向顾客建议，或由顾客明确切换，每种方式都有自己的公开路由。币种切换器既可以作为小工具使用，也可以通过 `[aiowc_currency_switcher]` 短代码使用。

## SEO 处理 {#seo-handling}

模块挂载了 `get_canonical_url`、`woocommerce_structured_data_product`，以及 Yoast 的 `wpseo_canonical` 和 `wpseo_sitemap_entry`。目的是让爬虫看到一个规范页面和一致的结构化数据，而不是每次访问都看到不同的价格。

## 管理界面 {#admin-screen}

**多币种**标签页用于管理币种（创建、编辑、批量操作、设置默认币种），显示概览，列出汇率提供方及其配置状态，手动设置汇率，触发汇率更新，按币种显示汇率历史，管理单个商品的固定价格，并按币种配置网关是否可用。

## REST API 端点 {#rest-api-endpoints}

所有路由都位于 `aiowc/v1` 下，并以 `{ success, data, message }` 封装格式响应。

### 管理员路由：`manage_woocommerce` {#administrator-routes--manage_woocommerce}

| 方法 | 路径 | 用途 |
| --- | --- | --- |
| GET / POST | `/multi-currency/currencies` | 列出和创建币种。 |
| GET / PATCH / PUT / POST / DELETE | `/multi-currency/currencies/{id}` | 管理单个币种。 |
| POST | `/multi-currency/currencies/{id}/set-default` | 把某种币种设为基础币种。 |
| POST | `/multi-currency/currencies/bulk` | 同时对多种币种执行操作。 |
| GET | `/multi-currency/overview` | 配置概况。 |
| GET | `/multi-currency/providers` | 汇率提供方，以及每个提供方是否已配置。 |
| PATCH / PUT / POST | `/multi-currency/rates/{currency}` | 手动设置汇率。 |
| GET | `/multi-currency/rates/history` | 某种币种的历史汇率。 |
| POST | `/multi-currency/rates/update` | 立即获取汇率。 |
| GET / POST | `/multi-currency/products/{product_id}/prices` | 读取和设置固定价格。 |
| DELETE | `/multi-currency/products/{product_id}/prices/{currency}` | 移除一个固定价格。 |
| GET | `/multi-currency/gateways` | 各币种下的网关可用情况。 |
| PATCH / PUT / POST | `/multi-currency/gateways/{gateway_id}` | 设置某个网关的模式。 |
| GET / PATCH / PUT / POST | `/multi-currency/settings` | 读取和写入设置。 |

### 店面路由：公开，有速率限制 {#storefront-routes--public-rate-limited}

| 方法 | 路径 | 用途 |
| --- | --- | --- |
| GET | `/public/currencies` | 提供的币种。 |
| GET | `/public/currency` | 访客当前的币种。 |
| POST | `/public/currency/switch` | 切换币种（`code`）。 |
| POST | `/public/currency/detect` | 根据位置检测币种。 |
| GET | `/public/currency/suggest` | 建议一种币种，但不切换。 |
| GET | `/public/currency/gateways` | 当前币种下可用的网关。 |
| GET | `/public/convert` | 换算单个价格（`price`）。 |
| POST | `/public/convert/batch` | 一次换算多个价格（`prices`）。 |

有了批量路由，商品目录页面只需一次请求就能完成换算，而不必每个商品各发一次请求。

## WooCommerce 集成 {#woocommerce-integration}

| 领域 | 钩子 |
| --- | --- |
| 币种 | `woocommerce_currency`、`woocommerce_currency_symbol`、`wc_price_args` |
| 商品价格 | `woocommerce_product_get_price`、`_get_regular_price`、`_get_sale_price`、对应的三个 `product_variation_get_*` 钩子、`woocommerce_variation_prices`、`woocommerce_get_variation_prices_hash` |
| 显示 | `woocommerce_get_price_html`、`woocommerce_cart_item_price`、`_cart_item_subtotal` |
| 购物车 | `woocommerce_before_calculate_totals`、`woocommerce_before_cart`、`woocommerce_add_to_cart_fragments`、`woocommerce_widget_shopping_cart_before_buttons` |
| 结账 | `woocommerce_before_checkout_form`、`_checkout_process`、`_checkout_create_order`、`_checkout_order_created` |
| 支付网关 | `woocommerce_available_payment_gateways` |
| 配送 | `woocommerce_package_rates` |
| 优惠券 | `woocommerce_coupon_get_amount` |
| 订单 | `woocommerce_admin_order_data_after_billing_address`、`woocommerce_email_order_meta_fields` |
| SEO | `get_canonical_url`、`woocommerce_structured_data_product`、`wpseo_canonical`、`wpseo_sitemap_entry` |
| 其他 | `widgets_init`、`wp_head`、`wp_enqueue_scripts`、`wp_ajax_aiowc_get_mini_cart` 及其对应的 `nopriv` 钩子 |

变体价格的**哈希**过滤器非常重要：没有它，WooCommerce 会缓存某一种币种的变体价格，并把它提供给所有人。

## 数据库结构 {#database-schema}

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_currencies` | 币种：代码、名称、符号及其位置、分隔符和小数位数、汇率及其设定时间、默认和启用标志、优先级、取整、加价、旗帜。 |
| `{prefix}aiowc_exchange_rate_history` | 获取过的每一个汇率：币种、基础币种、汇率、提供方和获取时间。 |
| `{prefix}aiowc_currency_fixed_prices` | 按商品、按币种设定的覆盖价格：常规价格、促销价格和促销时段。 |

## 后台任务 {#background-jobs}

| 钩子 | 执行的工作 |
| --- | --- |
| `aiowc_multi_currency_rate_update` | 从已配置的提供方获取汇率。 |
| `aiowc_multi_currency_history_cleanup` | 清理汇率历史。 |

它们运行在 Action Scheduler 上。模块注册了自己的一组时间间隔（每小时、每天两次、每天和每周），因此更新频率由商店自己选择，而不是固定的。

## 供集成方使用的动作钩子 {#action-hooks-for-integrators}

| 钩子 | 用途 |
| --- | --- |
| `aiowc_currency_changed` | 访客切换了币种。 |
| `aiowc_multi_currency_order_created` | 创建了一笔订单，并附带下单时使用的币种。 |
| `aiowc_mini_cart_fragments` | 过滤器：调整模块刷新的迷你购物车片段。 |
| `aiowc_track_event`、`aiowc_capture_error` | 模块生命周期和捕获到的错误。 |

这个模块还**提供** `aiowc_get_enabled_currencies` 和 `aiowc_get_exchange_rate`，[礼品卡与抵用金](/modules/reference/gift-cards)会读取它们，以顾客的币种为礼品卡定价。

## 权益限制 {#entitlement-limits}

`multi_currency` 是开关式的授权，不限制币种、汇率或固定价格的数量。

## 健康检查 {#health-check}

当模块的数据表缺失或 WooCommerce 未启用时，模块会报告警告；否则报告运行正常。

## 已知不足 {#known-gaps}

- **自动更新汇率需要两个提供方之一的 API 密钥，而插件没有提供密钥**。没有密钥时，定时任务什么也获取不到，汇率会悄无声息地停留在上一次设定的值。请手动设置汇率，或者添加密钥。提供方列表端点会报告哪些提供方已配置，因此这一点可以查证。
- 模块过滤商品价格时，使用的是与两个定价模块相同的 WooCommerce 钩子。把多币种与[动态定价](/modules/reference/dynamic-pricing)或[动态定价规则](/modules/reference/dynamic-pricing-rules)同时运行，就会有多个过滤器调整同一个价格，结果取决于过滤器的执行顺序。
- 加价和取整规则是按币种设置的，而不是按商品或分类，因此商店无法只给海外运费高的商品加价。
- 汇率历史按计划清理，但在其他币种选项旁边并没有提供保留期设置。

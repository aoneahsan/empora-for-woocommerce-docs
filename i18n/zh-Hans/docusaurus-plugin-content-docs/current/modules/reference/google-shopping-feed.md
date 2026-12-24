---
id: google-shopping-feed
title: "Google Shopping 商品 Feed"
description: "公开的商品数据源，每个商品都可设 GTIN、MPN、品牌和 Google 类别，支持分类对应、数据源验证，以及可选的 Content API 同步。"
keywords:
  - google shopping feed
  - product feed xml
  - gtin mpn
  - merchant feed
format: md
---
## 概述 {#overview}

Google Shopping 商品 Feed模块在一个公开 URL 上生成商品数据源，Google Merchant Center 或任何其他读取商品数据源的服务都可以定期抓取它。这是把商品目录送进 Google 的两种方式中较简单的一种，而且不需要 OAuth。

商品带有购物数据源所需的标识：**GTIN**、**MPN**、品牌和 Google 商品类别，都可以在 WooCommerce 的库存标签页中按商品编辑。一张对应表会把商店自己的分类和取值转换为 Google 的分类和取值。

可以单独把某个商品排除在数据源之外；每个商品都会记录上次同步的时间和遇到的错误。

提供商家 ID 和访问令牌后，模块还可以直接推送到 Content API，但请参阅限制部分中关于该令牌如何保存的说明。

它适合想要购物数据源、但不想建立 OAuth 连接的商店。

## 可用性 {#availability}

| 项目 | 值 |
| --- | --- |
| 模块键 | `google-shopping-feed` |
| 层级 | 高级 |
| 权益键 | `google-shopping-feed` |
| 管理标签页 | `google-shopping-feed` |
| 启用选项 | `aiowc_module_enabled_google-shopping-feed`（开启前为关闭） |
| REST 命名空间 | `aiowc/v1` |

启用模块会创建下文的三张表，写入默认值，并安排两个任务。

许可证没有授予 `google-shopping-feed` 时，`registerHooks()` 会提前返回。

## 设置 {#settings}

保存在合并的选项行 `aiowc_gs_settings` 中。

| 存储键 | 默认值 | 含义 |
| --- | --- | --- |
| `auto_sync` | `false` | 是否自动把商品推送到 API。**默认关闭**。 |
| `include_variations` | `true` | 变体是否作为单独的商品出现。 |
| `exclude_out_of_stock` | `true` | 是否排除缺货商品。**默认开启**。 |
| `default_brand` | `''` | 商品没有品牌时使用的品牌。 |
| `default_condition` | `new` | 为商品声明的新旧状况。 |
| `default_google_category` | `''` | 商品没有类别时使用的类别。 |
| `merchant_id` | `''` | Merchant Center 账户，用于 API 同步。 |
| `access_token` | `''` | API 令牌。**见下文的限制**。 |
| `feed_url` | `''` | 提供生成的数据源的地址。 |
| `feed_name` | `aiowc-google-shopping` | 数据源的名称。 |

## 按商品设置的数据 {#per-product-data}

每个商品都可以有自己的数据源标识，在 WooCommerce 商品界面的**库存**标签页中编辑：

| 字段 | 含义 |
| --- | --- |
| `gtin` | 全球贸易项目代码。 |
| `mpn` | 制造商部件号。 |
| `brand` | 覆盖 `default_brand`。 |
| `google_category` | 覆盖 `default_google_category`。 |
| `is_excluded` | 把商品排除在数据源之外。 |
| `last_synced_at`、`last_error` | 上次发出的时间，以及出了什么问题。 |

把这些字段放在库存标签页，而不是单独的界面里，意味着它们和 SKU 在同一个地方编辑，而维护商品标识的人本来就在那里工作。

## 公开数据源 {#the-public-feed}

数据源通过一个公开、有速率限制的路由提供，同时也由一个注册在 `template_redirect` 上、带有自己查询变量的前端处理程序提供，因此数据源有一个简洁的 URL 供 Google 定期抓取，而不只是一个 REST 路径。

数据源是公开的，因此其中的一切都是公开的：商品标题、价格、库存状态，以及上述标识。购物数据源本来就是为了这个，但对于不应上架的商品，值得认真设置 `is_excluded`。

## 验证 {#validation}

`POST /feeds/validate` 会抢在 Google 之前按要求检查数据源，商店因此无需等到 Merchant Center 拒绝，就能发现缺少的 GTIN 或尚未对应的分类。

## 管理界面 {#admin-screen}

**Google Shopping 商品 Feed**标签页列出数据源中的商品并编辑它们的标识，管理分类和取值的对应关系，生成数据源，运行同步，验证数据源，并查看运行日志。

## REST API 端点 {#rest-api-endpoints}

所有路由都位于 `aiowc/v1` 下，并以 `{ success, data, message }` 封装格式返回响应。

| 方法 | 路径 | 用途 | 权限 | 必需参数 |
| --- | --- | --- | --- | --- |
| GET | `/feeds/google-shopping` | 生成的数据源。 | 公开，有速率限制 | – |
| POST | `/feeds/generate` | 立即重新生成数据源。 | `manage_woocommerce` | – |
| POST | `/feeds/sync` | 推送到 Content API。 | `manage_woocommerce` | – |
| POST | `/feeds/validate` | 检查数据源中的问题。 | `manage_woocommerce` | – |
| GET | `/feeds/products` | 商品及其数据源标识。 | `manage_woocommerce` | – |
| PATCH | `/feeds/products/{product_id}` | 编辑一个商品的标识。 | `manage_woocommerce` | `product_id` |
| GET | `/feeds/mappings` | 某一类型的对应关系。 | `manage_woocommerce` | `type` |
| POST | `/feeds/mappings` | 创建对应关系。 | `manage_woocommerce` | `type`、`local_value`、`mapped_value` |
| DELETE | `/feeds/mappings/{id}` | 移除对应关系。 | `manage_woocommerce` | `id` |
| GET | `/feeds/logs` | 以往的生成和同步记录。 | `manage_woocommerce` | – |
| GET / PATCH / PUT / POST | `/feeds/settings` | 读取和写入模块设置。 | `manage_woocommerce` | – |

## WooCommerce 集成 {#woocommerce-integration}

| 钩子 | 模块的作用 |
| --- | --- |
| `woocommerce_product_options_inventory_product_data` | 在库存标签页中添加数据源标识字段。 |
| `woocommerce_process_product_meta` | 保存商品时保存这些字段。 |
| `init`、`query_vars`、`template_redirect` | 在数据源自己的 URL 上提供数据源。 |

## 数据库结构 {#database-schema}

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_feed_products` | 按商品的数据源数据：GTIN、MPN、品牌、Google 类别、排除标记、上次同步和上次错误。 |
| `{prefix}aiowc_feed_mappings` | 取值转换：对应类型、本地值，以及它对应的值。 |
| `{prefix}aiowc_feed_logs` | 每次运行：类型、状态、消息、商品数量、耗时和时间。 |

## 后台任务 {#background-jobs}

| 钩子 | 间隔 | 执行的工作 |
| --- | --- | --- |
| `aiowc_feeds_regenerate` | 每小时 | 重建数据源文件。 |
| `aiowc_feeds_sync_google` | 每天 | 在已配置的情况下推送到 Content API。 |

两个任务都运行在 WP-Cron 上，运行时间相互错开。

## 供集成方使用的动作钩子 {#action-hooks-for-integrators}

| 钩子 | 触发时机 |
| --- | --- |
| `aiowc_track_event` | 模块被启用或停用时。 |

模块不触发任何数据源或同步事件，因此集成方无法得知数据源何时重新生成，或同步何时失败。

## 权益限制 {#entitlement-limits}

`google-shopping-feed` 是开关式的授权，不限制商品、对应关系或日志行的数量。

## 健康检查 {#health-check}

当模块的数据表缺失或 WooCommerce 未启用时，模块会报告警告；否则报告运行正常。

## 已知不足 {#known-gaps}

- Content API 访问令牌**加密保存**（AES-256-GCM，密钥由网站的 `AUTH_KEY` 派生），读取设置时从不返回它，只返回一个 `access_token_set` 布尔值。早期版本以明文写入的令牌，会在第一次读取时迁移为加密形式。如果令牌因网站更换了密钥而无法解密，它会被拒绝使用：同步会报告缺少凭据，而不会发送一个已损坏的持有者令牌。
- 🔴 加密密钥由 `AUTH_KEY` 派生。**更改这个常量会让已保存的令牌无法读取**，必须重新粘贴。
- 这里没有 OAuth 流程：`access_token` 必须从别处获取后粘贴进来，而且没有任何机制会刷新它。因此令牌过期后 API 同步就会停止，失败显示为同步错误，而不是过期提示。
- **另一个功能重叠的模块也会向 Google 推送商品**：[Google Listings & Ads](/modules/reference/google-listings-ads)。同时运行两者，就意味着针对同一个 Merchant Center 账户有两套商品对应关系和两套同步计划。商店应当二选一。
- 模块不触发任何数据源或同步事件，因此只有查看日志才能发现失败。
- 数据源在设计上就是公开的；对于不想公开发布商品目录的商店，没有带签名或令牌的数据源 URL 可用。

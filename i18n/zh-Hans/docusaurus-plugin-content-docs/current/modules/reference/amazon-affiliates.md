---
id: amazon-affiliates
title: "Amazon 联盟"
description: "把 Amazon 商品作为联盟商品导入 WooCommerce，带上您的跟踪 ID、点击统计和披露声明。需要您自己的 Product Advertising API 密钥。"
keywords:
  - woocommerce amazon affiliate
  - amazon associates woocommerce
  - product advertising api
  - affiliate disclosure
format: md
---
## 概述 {#overview}

Amazon 联盟模块把 Amazon 商品作为外部（联盟）商品导入 WooCommerce。每个商品都会带着您的 Associates 跟踪 ID 链接到 Amazon，统计它带去的点击，显示价格及获取价格的时间，并附上 Amazon 要求的披露声明。

:::warning 需要您自己的 Amazon API 密钥
模块通过 **Product Advertising API** 与 Amazon 通信，使用的是**您自己的**访问密钥、私密密钥和 Associates 跟踪 ID。Amazon 只向已获批准且满足其销售要求的 Associates 账户开放 API 访问。Empora 不提供这些密钥。

在这三项全部保存之前，模块显示**未连接**：导入、搜索和价格刷新都会以 `not_connected` 响应拒绝，也不会向 Amazon 发送任何请求。
:::

这是一个高级模块。当您的许可证包含 `amazon-affiliates` 后，在 **Empora → 模块**中启用它；启用时会创建点击表，并安排两个任务。

这些链接会把顾客带到 Amazon。如果想付费给为您自己商店带来顾客的人，请看[运营自己的联盟计划](/modules/reference/affiliates-advanced)。

## 可用性 {#availability}

| 项目 | 值 |
| --- | --- |
| 模块键 | `amazon-affiliates` |
| 层级 | 高级（最低套餐：**Enterprise**） |
| 权益键 | `amazon-affiliates` |
| 启用选项 | `aiowc_module_enabled_amazon-affiliates`（启用前为关闭） |
| REST 命名空间 | `aiowc/v1` |

## 连接 {#connecting}

保存您的访问密钥、私密密钥和跟踪 ID，并选择您的 Amazon 站点（默认为 amazon.com）。两个密钥都加密保存，并且只能写入：读取设置时，只会告诉您每个密钥是否已设置，绝不会返回它的值。保存空白密钥不会改变已保存的密钥；断开连接会同时清除两个密钥。

如果 Amazon 拒绝这些密钥，模块会如实告知（`keys_rejected`），而不会报告已连接。

## 披露声明 {#the-disclosure}

Amazon 要求您告知访客：您会从符合条件的购买中赚取收入。模块会在每个导入商品的购买按钮旁显示这段披露声明，也可以把它显示在网站页脚中。

默认文本是：*"As an Amazon Associate we earn from qualifying purchases."* 您可以改写它，最长 300 个字符，但新文本仍必须提到 Amazon、表明您从中赚取收入（earn），并提到 qualifying purchases（符合条件的购买）或 commission（佣金）。不符合这些要求的文本在保存时会被拒绝。

## 设置 {#settings}

保存在合并的选项行 `aiowc_amz_settings` 中。

| 键 | 默认值 | 作用 |
| --- | --- | --- |
| `access_key` | — | 您的 API 访问密钥。只能写入，加密保存。 |
| `secret_key` | — | 您的 API 私密密钥。只能写入，加密保存。 |
| `partner_tag` | — | 您的 Associates 跟踪 ID。 |
| `marketplace` | `www.amazon.com` | 您的账户所属的 Amazon 站点。 |
| `button_text` | "Buy on Amazon" | 购买按钮上的文字。 |
| `show_disclosure_footer` | 关闭 | 同时在网站页脚中显示披露声明。 |
| `disclosure_text` | 标准文本 | 披露声明，按上文所述进行检查。 |
| `price_cache_hours` | `24` | 获取到的价格显示多久（1–24 小时）。 |
| `click_retention_days` | `90` | 点击记录保留多久（1–3,650 天）。 |

## 导入时保留的内容 {#what-an-import-keeps}

按 ASIN 导入（一次一个，或一次最多十个，每个单独报告结果），或者在 Amazon 上搜索，再从结果中导入。导入的商品会保留标题（可以编辑）、带有您跟踪 ID 的 Amazon 链接、主图地址、价格以及获取该价格的时间。图片直接从 Amazon 显示，不会复制到您的网站。

## 店面上的显示 {#on-the-storefront}

- **购买按钮**：先经过您的网站计入点击，再把访客送到该商品的 Amazon 页面。只会跳转到安全的 Amazon 站点地址。
- **价格**：与“Price checked”（价格查询于）及获取时间一起显示。一旦价格的获取时间超过 `price_cache_hours` 的设置，就会改为显示“在 Amazon 上查看当前价格”；Amazon 列为无货的商品会显示“Amazon 上暂时无货”。
- **图片**：商品没有自己的图片时，使用 Amazon 的图片。

## REST API 端点 {#rest-api-endpoints}

所有路由都需要管理员权限。标有**密钥**的路由在模块连接之前会返回 `409 not_connected`。

| 方法 | 路径 | 密钥 | 用途 |
| --- | --- | --- | --- |
| GET | `/amazon-affiliates/status` | | 是否已连接、哪些密钥已设置，以及所选的站点。 |
| DELETE | `/amazon-affiliates/credentials` | | 清除两个已保存的密钥。 |
| POST | `/amazon-affiliates/credentials/verify` |  | 向 Amazon 验证已保存的密钥。 |
| POST | `/amazon-affiliates/import` | 密钥 | 导入一个 ASIN（`asin`）或最多十个（`asins`）。 |
| DELETE | `/amazon-affiliates/products/{id}` |  | 移除已导入商品的 Amazon 链接。 |
| GET | `/amazon-affiliates/search` | 密钥 | 按关键词、品类和页码搜索 Amazon。 |
| GET | `/amazon-affiliates/products` | | 您已导入的商品。 |
| POST | `/amazon-affiliates/products/{id}/refresh` | 密钥 | 立即刷新某个商品的价格。 |
| GET | `/amazon-affiliates/report` | | 一段时间内每个商品的点击数。 |
| GET | `/amazon-affiliates/settings` | | 读取设置。 |
| PUT / PATCH / POST | `/amazon-affiliates/settings` | | 更新设置。 |

## 数据库结构 {#database-schema}

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_amazon_clicks` | 每次跳转到 Amazon 的点击记一行：商品、ASIN 和时间。 |

## 后台任务 {#background-jobs}

| 任务 | 作用 |
| --- | --- |
| `PriceRefreshJob` | 每小时运行一次，刷新最多十个价格已超出缓存时间窗口的商品。未连接时不执行任何操作。 |
| `ClickCleanupJob` | 删除早于 `click_retention_days` 的点击记录。 |

模块停用时，这两个任务都会被取消安排；已导入的商品和点击记录会保留。

## 权益限制 {#entitlement-limits}

该权益只是一个开关式的授权。没有 `amazon-affiliates`，模块就保持锁定，上述内容都不会加载。

---
id: google-listings-ads
title: "Google Listings & Ads"
description: "通过 OAuth 连接并同步 Google Merchant Center：增量推送商品，读回商品信息状态和验证问题，令牌加密保存。"
keywords:
  - google merchant center
  - woocommerce google shopping
  - product sync
  - google content api
format: md
---
## 概述 {#overview}

Google Listings & Ads模块通过 **OAuth** 把商店连接到 Google Merchant Center 账户，并通过 Content API 向它推送商品。每个商品都有一行对应记录，记下它的 Google offer ID、Google 报告的商品信息状态（待审核、已批准、未获批准或即将过期），以及 Google 提出的所有验证问题。

同步在设计上就是增量的：每条对应记录都带有一个**同步哈希**，因此每次运行只发送真正发生变化的内容，而不是整个商品目录。

每次同步都会写入一份日志，记录处理了什么、哪些失败了以及失败原因；模块还带有诊断功能和修复操作，用来纠正自身的状态。

它适合通过 Google 推广商品目录的商店。

## 可用性 {#availability}

| 项目 | 值 |
| --- | --- |
| 模块键 | `google_listings_ads` |
| 层级 | 高级 |
| 权益键 | `google_listings_ads` |
| 管理标签页 | `google-listings-ads` |
| 启用选项 | `aiowc_module_enabled_google_listings_ads`（开启前为关闭） |
| REST 命名空间 | `aiowc/v1` |

`registerHooks()` 只注册 REST 路由和任务。**这个模块不挂接 WooCommerce 的任何钩子**：它不过滤价格，不改动购物车，也不在店面上渲染任何内容。它只读取商品，并与 Google 通信。

## 设置 {#settings}

数据源设置和同步设置是分开的，各有自己的路由。

| 数据源设置 | 默认值 | 含义 |
| --- | --- | --- |
| `target_country` | `US` | 数据源面向的国家/地区。 |
| `content_language` | `en` | 数据源的语言。 |
| `channel` | `online` | `online` 或 `local`。 |
| `include_variations` | `true` | 是否把变体作为单独的商品发送。 |
| `include_out_of_stock` | `false` | 是否发送缺货商品。**默认关闭**。 |
| `shipping_settings`、`tax_settings`、`category_mappings` | – | 数据源配置，以结构化值存储。 |

## 连接 {#connecting}

模块实现了与 Google 之间完整的 OAuth 流程：

- `POST /google-listings-ads/connect` 发起流程。
- `GET /google-listings-ads/oauth/callback` 接收 Google 的重定向。它是一个**公开、有速率限制的**路由，因为 Google 是在用户的浏览器中调用它，而不是作为经过身份验证的请求。
- `POST /google-listings-ads/disconnect` 撤销令牌。

它请求 `content` 和 `userinfo.email` 两个权限范围；断开连接时，会通过 Google 的撤销端点撤销令牌，而不只是在本地丢弃令牌。

🔴 **令牌加密保存**。模块把令牌保存在一个专门的存储库中，写入前加密、读取时解密，而不是作为普通设置保存。这比同类的 [Google Shopping 商品 Feed](/modules/reference/google-shopping-feed)模块要好得多，详见该页面列出的限制。

## 同步 {#syncing}

同步分为 `full`、`incremental` 和 `single` 三种，每次运行都会写入一行日志，包括已处理和失败的项目数、开始和完成时间、错误信息和详情。

对应记录会带回 Google 自己的看法：`listing_status` 反映 Merchant Center 对这个商品的结论，`validation_issues` 保存它提出的异议。因此，被 Google 拒绝的商品无需登录 Merchant Center，就能在 WordPress 中看到。

## 管理界面 {#admin-screen}

**Google Listings & Ads**标签页用于管理连接，显示商家账户和概览，编辑数据源和同步设置，预览和下载生成的数据源，立即运行同步，显示同步状态和日志，列出商品对应记录，并运行诊断和修复操作。

## REST API 端点 {#rest-api-endpoints}

所有路由都位于 `aiowc/v1` 下，并以 `{ success, data, message }` 封装格式返回响应。除 OAuth 回调外，所有路由都需要 `manage_woocommerce` 权限。

| 方法 | 路径 | 用途 |
| --- | --- | --- |
| POST | `/google-listings-ads/connect` | 开始 OAuth 流程。 |
| GET | `/google-listings-ads/oauth/callback` | 接收 Google 的重定向。公开，有速率限制。 |
| POST | `/google-listings-ads/disconnect` | 撤销并丢弃令牌。 |
| GET | `/google-listings-ads/connection` | 商店是否已连接。 |
| GET | `/google-listings-ads/merchant` | 已连接的 Merchant Center 账户。 |
| GET | `/google-listings-ads/overview` | 商品信息和同步状态的汇总。 |
| GET / POST | `/google-listings-ads/feed/settings` | 读写数据源设置。 |
| GET | `/google-listings-ads/feed/preview` | 预览生成的数据源。 |
| GET | `/google-listings-ads/feed/download` | 下载数据源。 |
| GET / POST | `/google-listings-ads/sync/settings` | 读写同步设置。 |
| POST | `/google-listings-ads/sync/now` | 立即运行同步。 |
| GET | `/google-listings-ads/sync/status` | 同步是否正在运行。 |
| GET | `/google-listings-ads/sync/logs` | 以往的同步记录。 |
| GET | `/google-listings-ads/sync/logs/{id}` | 单次运行的详情。 |
| POST | `/google-listings-ads/sync/logs/clear` | 清空同步日志。 |
| GET | `/google-listings-ads/mappings` | 商品与 Google 的对应记录及其状态。 |
| GET | `/google-listings-ads/diagnostics` | 检测到的问题。 |
| POST | `/google-listings-ads/diagnostics/repair` | 修复这些问题。 |

## WooCommerce 集成 {#woocommerce-integration}

无。模块完全不注册任何 WooCommerce 钩子：它只在同步运行时通过 WooCommerce 自己的 API 读取商品，其他时候不介入请求。

## 数据库结构 {#database-schema}

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_google_feed_settings` | 数据源配置：目标国家/地区、语言、渠道、包含选项、配送、税费和分类对应关系。 |
| `{prefix}aiowc_google_product_mappings` | 每个商品一行：Google 商品 ID 和 offer ID、商品信息状态、上次同步时间、同步哈希，以及所有验证问题。 |
| `{prefix}aiowc_google_sync_logs` | 每次运行：类型、状态、已处理和失败的项目数、时间、错误信息和详情。 |

OAuth 令牌**不在**这些表中，而是保存在一个单独的加密选项里。

## 后台任务 {#background-jobs}

| 钩子 | 间隔 | 执行的工作 |
| --- | --- | --- |
| `aiowc_google_product_sync` | 可配置，每小时或更长 | 把发生变化的商品推送到 Merchant Center。 |
| `aiowc_google_sync_cleanup` | 每天 | 清理旧的同步日志。 |

同步间隔是一项设置，而不是常量，因此商品目录很大时，可以降低同步频率。

## 供集成方使用的动作钩子 {#action-hooks-for-integrators}

| 钩子 | 触发时机 |
| --- | --- |
| `aiowc_google_feed_settings_created` / `_updated` | 数据源设置发生变化时。 |
| `aiowc_google_mapping_created` / `_updated` / `_deleted` | 商品对应记录发生变化时。 |
| `aiowc_google_sync_log_created` / `_updated` | 同步运行开始或结束时。 |
| `aiowc_track_event` | 模块被启用或停用时。 |

## 权益限制 {#entitlement-limits}

`google_listings_ads` 是开关式的授权，不限制商品、对应记录或同步运行的次数。Google 那边仍适用 Merchant Center 自己的配额。

## 健康检查 {#health-check}

诊断路由报告模块自身的状态，包括连接、令牌和对应记录；修复操作会尽可能修复问题。

## 已知不足 {#known-gaps}

- **连接需要一个有 Merchant Center 访问权限的 Google 账户，以及一个 OAuth 客户端**。插件不附带这些，因此在商店于 Google 一侧完成设置之前，模块什么也不做。
- **另一个功能重叠的模块也会向 Google 推送商品**：[Google Shopping 商品 Feed](/modules/reference/google-shopping-feed)。两者各有各的表、设置和同步任务，也没有任何机制会检测到两者同时启用。商店应当二选一；这个模块是安全性更好的实现。
- 模块没有挂接 WooCommerce 的任何钩子，因此在后台编辑的商品要等到下一次计划同步时才会推送。有了同步哈希，变化会被检测到，但不是立即检测到。
- Google 的商品信息状态只反映上一次同步时的情况，因此两次运行之间 Google 作出的拒绝，要到下一次同步后才能看到。

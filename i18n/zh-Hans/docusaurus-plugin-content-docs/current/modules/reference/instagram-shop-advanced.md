---
id: instagram-shop-advanced
title: "Instagram 商店集成（高级版）"
description: "在商店中展示已连接 Instagram 账户的媒体网格，记录浏览和点击，并把商品推送到支撑 Instagram 商店的 Facebook 商品目录。"
keywords:
  - woocommerce instagram
  - instagram shop
  - facebook catalogue
  - social commerce
format: md
---
## 概述 {#overview}

Instagram 模块会把已连接 Instagram 账户的近期媒体拉取到商店中，以网格形式展示，记录这些帖子的浏览和点击，把 WooCommerce 商品推送到支撑 Instagram 商店的 Facebook 商品目录，还能在帖子的指定位置标记商品。

它适合已经通过 Instagram 销售、又想在自己的网站上展示同样的媒体、使用同一份商品目录的商店。

## 可用性 {#availability}

| 项目 | 值 |
| --- | --- |
| 模块键 | `instagram-shop-advanced` |
| 层级 | 高级 |
| 权益键 | `instagram-shop-advanced` |
| 管理标签页 | `instagram`，位于**集成**下 |
| 启用选项 | `aiowc_module_enabled_instagram-shop-advanced`（开启前为关闭） |
| REST 命名空间 | `aiowc/v1` |

`registerHooks()` 和 `onEnable()` 都会再次检查权益，没有权益时立即返回。

## 连接 {#connection}

模块的两部分工作都通过 Facebook Graph API 18.0 版完成：用 `<ig_user_id>/media` 读取动态、用 `<media_id>/product_tags` 标记帖子，用 `<catalog_id>/products` 把商品推送到商品目录。请求的超时时间为 10 秒；非 2xx 的响应会作为失败结果返回，而不是抛出异常。

连接信息由店主提供，保存在网站自己的选项中，也就是合并的设置行里。

## 设置 {#settings}

保存在合并的选项行 `aiowc_ig_settings` 中。

| 存储键 | 默认值 | 含义 |
| --- | --- | --- |
| `access_token` | 空 | 用于读取媒体和标记帖子的 Instagram Graph 凭据。 |
| `ig_user_id` | 空 | 要读取其媒体的 Instagram 账户。 |
| `facebook_access_token` | 空 | 推送商品目录时使用的凭据。 |
| `facebook_catalog_id` | 空 | 商品要推送到的目录。 |
| `show_feed_on_site` | `false` | 开启时，在网站页脚输出动态网格。 |
| `feed_count` | `12` | 默认显示的帖子数；限制在 1 到 50 之间。 |
| `auto_sync_catalog` | `true` | 为商品目录任务保存的标志。 |
| `auto_refresh_feed` | `true` | 为动态任务保存的标志。 |

没有保存凭据时，API 服务会报告自身尚未配置，抓取和推送都会直接失败，不再继续。这个模块没有设置 REST 路由，因此无法通过 API 修改这些值。

两个 `auto_*` 标志会被保存，但从不被读取：只要模块启用，两个任务就会被安排，并且不管这两个标志怎样都会运行。

## 管理界面 {#admin-screen}

**Instagram** 标签页只是一个占位界面。它显示一个标题、一个“立即同步”按钮、一个只读字段（显示的是固定的占位字符串，而不是凭据）、一个“重新连接 Instagram 账户”按钮，以及四个空白的图片格。界面上没有任何控件会发出请求。下文的路由只能通过直接调用 API 访问，连接设置也只能在数据库中修改。

## REST API 端点 {#rest-api-endpoints}

所有路由都位于 `aiowc/v1` 下。

| 方法 | 路径 | 用途 | 必需参数 | 权限 |
| --- | --- | --- | --- | --- |
| GET | `/instagram/feed` | 已保存的近期帖子；接受 `limit`。 | – | 公开读取，有速率限制 |
| POST | `/instagram/posts/{id}/track-click` | 让帖子的点击数加 1。帖子不存在时返回 404。 | `id` | 公开写入 |
| POST | `/instagram/sync` | 把商品推送到 Facebook 商品目录，每次运行最多 500 个。 | – | 管理 |
| POST | `/instagram/tag-products` | 在帖子的 `x`、`y` 坐标处标记一个商品。 | `post_id`、`product_id` | 管理 |
| DELETE | `/instagram/tags/{id}` | 移除一个标记。 | `id` | 管理 |
| GET | `/instagram/analytics` | 固定 30 天窗口内的浏览和点击数。 | – | 管理 |

“管理”表示需要 `manage_woocommerce` 权限；通过 cookie 进行身份验证的请求还需要 REST nonce。公开读取限制为每个调用方每分钟 120 次请求；公开写入限制为每分钟 30 次，并且需要 REST nonce。

分析窗口在控制器中固定为 30 天，不可配置。

## 店面输出 {#storefront-output}

| 钩子 | 模块的作用 |
| --- | --- |
| `wp_footer` | 输出动态网格，但仅在 `show_feed_on_site` 开启时输出。在 `wp-admin` 中不输出任何内容，没有保存任何帖子时也不输出。 |

这个网格是样式内联的响应式 CSS 网格，根据已保存的帖子行生成，而不是实时调用 API。

### 短代码 {#shortcodes}

| 短代码 | 显示内容 |
| --- | --- |
| `[aiowc_instagram_feed count="12"]` | 由近期帖子组成的网格。`count` 限制在 1 到 50 之间。 |
| `[aiowc_instagram_post]` | 单条已保存的帖子。 |

## 数据库结构 {#database-schema}

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_ig_posts` | 从账户拉取的媒体，以及各自的浏览和点击计数。 |
| `{prefix}aiowc_ig_products` | 每个 WooCommerce 商品推送到 Facebook 商品目录的状态。 |
| `{prefix}aiowc_ig_tags` | 帖子上标记的商品及其坐标。 |

## 后台任务 {#background-jobs}

| 钩子 | 计划 | 执行的工作 |
| --- | --- | --- |
| `aiowc_instagram_refresh_feed` | 每小时 | 把近期媒体抓取到帖子表中。 |
| `aiowc_instagram_sync_catalog` | 每天 | 把商品推送到 Facebook 商品目录。 |

两者都是 WP-Cron 事件，在模块启用时安排，停用时移除。没有保存凭据时，两个任务照常运行，但会直接失败，不写入任何内容。

## 权益限制 {#entitlement-limits}

`instagram-shop-advanced` 是开关式的授权，许可证一方没有配额。模块中的上限都是它自己设定的：每次同步商品目录最多 500 个商品，每次显示动态 1 到 50 条帖子，分析窗口为 30 天。在此之上还有 Facebook 自身的 API 速率限制，模块不对其进行管理。

## 健康检查 {#health-check}

当模块的数据表缺失或 WooCommerce 未启用时，模块会报告警告；否则报告运行正常。

---
id: recently-viewed
title: "最近浏览的商品"
description: "记录访客看过哪些 WooCommerce 商品并再次展示：已登录的顾客保存在账户中，未登录的访客保存在基于 Cookie 的会话中。"
keywords:
  - woocommerce recently viewed
  - browsing history
  - product recall
  - storefront widget
format: md
---
## 目标 {#goal}

记录访客看过哪些商品，并重新展示这些商品。浏览记录保存在服务器端：已登录用户按用户保存，访客则按 cookie 中保存的会话 ID 保存。因此，对于账户，这份列表可以跨设备保留；对于访客，则可以跨页面保留。

## 层级与权益 {#tier-and-entitlement}

| 字段 | 值 |
| --- | --- |
| 层级 | 高级 |
| 权益键 | `recently-viewed` |
| 管理标签页 | `recently-viewed` |
| 模块键 | `recently-viewed` |
| 设置前缀 | `aiowc_rv_` |

只有当 `aiowc_module_enabled_recently-viewed` 为 true，并且许可证允许 `recently-viewed` 权益时，钩子才会注册。

## 代码的实际作用 {#what-the-code-does}

- 显示单个商品页面时，会在 `template_redirect` 上记录一次浏览；也可以通过 REST 调用记录浏览。
- 已登录用户按用户 ID 跟踪。访客按保存在 `aiowc_rv_sid` cookie 中的匿名会话 ID 跟踪，并且只在 `anonymous_tracking` 开启时才跟踪。
- 列表显示在单个商品模板之后；`show_on_account` 开启时，也显示在“我的账户”的仪表盘上；还可以通过 `empora/recently-viewed` 区块或短代码放在任何地方。
- 访客可以清空自己的列表。
- 商店可以查看一段时间内浏览次数最多的商品。
- 每日任务会清理超过 90 天的浏览记录行。保留期是 `Jobs/CleanupJob.php` 中的一个常量，不是一项设置。

## 设置 {#settings}

与大多数模块不同，四个值都一起保存在**一个数组选项** `aiowc_rv_settings` 中，通过 `RecentlyViewedModule::getAllSettings()` 读取，并合并到 `DEFAULTS` 之上。更新时只接受 `DEFAULTS` 中存在的键，并把每个值转换为对应默认值的类型。

| 设置 | 默认值 | 含义 | 是否被读取 |
| --- | --- | --- | --- |
| `enable_tracking` | `true` | 记录和显示浏览的总开关 | 是：跟踪服务和显示服务都会读取 |
| `max_products` | `10` | 列表显示多少个商品 | 是：显示服务，最小为 1 |
| `anonymous_tracking` | `true` | 是否通过 cookie 跟踪访客 | 是：只有开启时，显示服务才会回退到 cookie 中的列表 |
| `show_on_account` | `true` | 在“我的账户”仪表盘上显示列表 | 是：挂载 `woocommerce_account_dashboard` |

列表会显示在单个商品模板之后、“我的账户”仪表盘上，以及放置了区块或短代码的任何位置。

## 管理界面 {#admin-screen}

管理标签页为 `recently-viewed`。它显示所选天数内浏览次数最多的商品，以及上述设置。

## 数据库结构 {#database-schema}

由 `Schema/RecentlyViewedSchema.php` 创建，结构版本为 `1.0.0`。

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_product_views` | 每次商品浏览一行，以用户 ID 或匿名会话 ID 为键 |

## REST 端点 {#rest-endpoints}

命名空间为 `aiowc/v1`。所有响应都使用共用的封装格式。

| 方法 | 路径 | 用途 | 必需参数 | 权限 |
| --- | --- | --- | --- | --- |
| POST | `/viewed/track` | 记录一次商品浏览 | `product_id` | 公开写入检查 |
| GET | `/viewed/recent` | 调用方最近浏览的商品，最多 `limit` 个 | — | 公开读取，有速率限制 |
| POST | `/viewed/clear` | 清空调用方的列表 | — | 公开写入检查 |
| GET | `/viewed/admin/top` | `days` 天内浏览次数最多的商品，最多 `limit` 个 | — | 管理 |
| GET | `/viewed/settings` | 读取设置 | — | 管理 |
| POST | `/viewed/settings` | 更新设置 | — | 管理 |

## WooCommerce 与 WordPress 集成 {#woocommerce-and-wordpress-integration}

| 钩子 | 优先级 | 效果 |
| --- | --- | --- |
| `template_redirect` | 默认 | 加载单个商品页面时记录一次浏览 |
| `woocommerce_after_single_product` | 20 | 显示最近浏览列表 |

### 短代码 {#shortcode}

| 短代码 | 用途 |
| --- | --- |
| `[aiowc_recently_viewed]` | 显示最近浏览列表 |

### 区块 {#block}

`empora/recently-viewed`（**最近浏览的商品**，位于 WooCommerce 区块类别中）通过短代码自己的渲染器在服务器端渲染，因此编辑器预览和店面显示的是同一份列表。它唯一的属性 `count` 默认为 4，并限制在 1 到 12 之间。短代码依然保留。

模块不挂载任何订单、购物车或邮件动作。

## 后台任务 {#background-jobs}

| 钩子 | 计划 | 用途 |
| --- | --- | --- |
| `aiowc_views_cleanup` | 每天，使用 WordPress 的 cron 调度器 | 清理超过 90 天的浏览记录行 |

## 隐私说明 {#privacy-note}

访客跟踪会写入一个 cookie（`aiowc_rv_sid`），并为每次商品浏览保存一行记录。关闭 `anonymous_tracking` 会停止这种针对访客的后备跟踪。

## 权益限制 {#entitlement-limits}

`recently-viewed` 权益控制整个模块。`max_products` 是显示设置，而不是许可证限制；除了 90 天的清理之外，没有对存储的浏览记录行设置任何上限。

## 相关文档 {#related-documentation}

- [模块架构](/reference/architecture)

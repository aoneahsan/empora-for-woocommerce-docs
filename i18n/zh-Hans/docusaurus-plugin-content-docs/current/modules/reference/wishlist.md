---
id: wishlist
title: "心愿单：收藏列表与降价提醒"
sidebar_label: "心愿单"
description: "顾客（包括未登录的访客）可以把 WooCommerce 商品收藏到多个列表，用链接分享列表，并在收藏的商品降价时收到邮件。"
keywords:
  - woocommerce wishlist
  - saved products
  - price drop alert
  - share wishlist
format: md
---
## 概述 {#overview}

心愿单模块让顾客把商品收藏起来留待以后购买，可以保存多个列表，通过链接分享列表，并在收藏的商品降价时收到邮件。访客也有心愿单，它与访客的 WooCommerce 会话关联，并在访客登录时合并到其账户中。

它适合顾客往往先逛很久才下单的商店；在这类商店里，收藏列表中的商品价格一有变动，就值得发一封邮件。

这是一个免费层级的模块：默认权益就包含它，因此无需许可证即可使用。

如果顾客在几件相似的商品之间犹豫，免费的[商品比较](/modules/reference/compare)模块可以把它们并排放在一起。

## 可用性 {#availability}

| 项目 | 值 |
| --- | --- |
| 模块键 | `wishlist` |
| 层级 | 免费 |
| 权益键 | `wishlist` |
| 管理标签页 | `wishlist`，位于**忠诚度与顾客**下 |
| 启用选项 | `aiowc_module_enabled_wishlist`（开启前为关闭） |
| REST 命名空间 | `aiowc/v1` |

启用模块会创建下文的两张表，写入默认值，并通过 Action Scheduler 在 `aiowc-wishlist` 组中安排两个任务。停用模块会取消这两个任务。前台处理程序不会在 `wp-admin` 中构造。

## 设置 {#settings}

保存在合并的选项行 `aiowc_wl_settings` 中；旧版按键存储的选项 `aiowc_wl_<key>` 会在首次读取时迁移过来。REST 层以驼峰式名称公开每个键，写入时再映射回原来的键。

| API 名称 | 存储键 | 默认值 | 含义 |
| --- | --- | --- | --- |
| `enableForGuests` | `enable_for_guests` | `true` | 允许未登录的顾客使用心愿单。 |
| `defaultPrivacy` | `default_privacy` | `private` | `private`、`shared`（通过链接）或 `public`。 |
| `buttonPosition` | `button_position` | `after_add_to_cart` | 收藏按钮在商品页面上的显示位置。 |
| `showCount` | `show_count` | `true` | 设置 API 会读取它，但没有任何前台处理程序读取，见[已知不足](#known-gaps)。 |
| `priceDropThreshold` | `price_drop_threshold` | `10` | 价格下降多少百分比算作降价。 |
| `priceDropEmail` | `price_drop_email` | `true` | 发送降价邮件。关闭后，任务不做检查就直接返回。 |
| `maxWishlistsPerUser` | `max_wishlists_per_user` | `5` | 每位顾客最多可以有几个列表。 |
| `cleanupDays` | `cleanup_days` | `90` | 被放弃的访客列表超过多少天后由清理任务删除。 |

> 设置前缀 `aiowc_wl_` 与[商品候补名单](/modules/reference/waitlist)模块共用，因此两个模块写入同一个 `aiowc_wl_settings` 行。见[已知不足](#known-gaps)。

## 身份：已登录顾客与访客 {#identity-signed-in-and-guest}

每个心愿单行要么带有 `user_id`，要么带有 `session_id`，从不同时带有两者。对于访客，会话 ID 就是 WooCommerce 的顾客 ID，因此即使没有账户，列表在页面之间也能保留。在 `wp_login` 时，模块会把该会话中的所有访客列表合并到已登录用户的列表中。

几乎每个路由都由 `wishlist_session_permission` 把关：它把速率限制为每分钟 120 次请求，要求 REST nonce，并在 `enableForGuests` 关闭时直接以 `aiowc_wishlist_login_required` 拒绝访客。

## 隐私与分享 {#privacy-and-sharing}

每个列表都有三种隐私设置之一。`GET /wishlists/{id}/share` 返回一个根据列表别名生成的分享 URL；`GET /wishlists/shared/{slug}` 是唯一的公开读取路由，不需要任何凭据，但有速率限制。

## 降价提醒 {#price-drops}

`PriceDropService::checkAndNotify()` 将每件收藏商品的 `price_at_add` 与当前价格比较，找出降幅至少为百分之 `priceDropThreshold` 的所有商品，按顾客分组，每位顾客发送一封邮件。发送成功后，它会改写 `price_at_add`，避免同一次降价被重复报告。

`priceDropEmail` 关闭时，整个任务会立即返回。

## 管理界面 {#admin-screen}

**心愿单与收藏**标签页只有一个界面：

- 四个统计卡片：心愿单、收藏商品、已登录顾客、访客心愿单。
- **收藏最多的商品**：一张表格，列出出现在最多列表中的商品。
- **店面设置**：一个用于编辑上述设置的表单，包括访客心愿单、收藏计数、降价邮件、默认隐私设置、按钮位置、降价阈值、列表上限和清理天数。

它调用 `GET /wishlists/overview`、`GET /wishlists/settings` 和 `PUT /wishlists/settings`。

## REST API 端点 {#rest-api-endpoints}

所有路由都位于 `aiowc/v1` 下，并以 `{ success, data, message }` 封装格式响应。除非另有说明，权限检查就是上文所述的会话检查。

| 方法 | 路径 | 用途 | 权限 | 必需参数 |
| --- | --- | --- | --- | --- |
| GET | `/wishlists` | 调用者的列表。 | 会话检查 | – |
| POST | `/wishlists` | 创建列表，可附带 `privacy`。 | 会话检查 | `title` |
| GET | `/wishlists/{id}` | 读取一个列表及其中的商品。 | 会话检查 | `id` |
| PUT / PATCH / POST | `/wishlists/{id}` | 重命名列表或更改其隐私设置。 | 会话检查 | `id` |
| DELETE | `/wishlists/{id}` | 删除列表。 | 会话检查 | `id` |
| POST | `/wishlists/{id}/items` | 添加商品，可附带 `variation_id` 和 `quantity`。 | 会话检查 | `id`、`product_id` |
| DELETE | `/wishlists/items/{item_id}` | 移除一件商品。 | 会话检查 | `item_id` |
| POST | `/wishlists/{id}/move-to-cart` | 把列表中的所有商品移入购物车。 | 会话检查 | `id` |
| GET | `/wishlists/{id}/share` | 列表的分享 URL。 | 会话检查 | `id` |
| POST | `/wishlists/quick-add` | 把商品添加到调用者的默认列表，必要时创建该列表。 | 会话检查 | `product_id` |
| GET | `/wishlists/shared/{slug}` | 按别名读取分享的列表。无需凭据。 | 公开读取，每分钟 120 次 | `slug` |
| GET | `/wishlists/overview` | 供管理界面使用的总计数据和收藏最多的商品。 | `manage_woocommerce` | – |
| GET | `/wishlists/settings` | 以驼峰式名称读取上述设置。 | `manage_woocommerce` | – |
| PUT / PATCH / POST | `/wishlists/settings` | 更新上述设置。 | `manage_woocommerce` | – |

## WooCommerce 集成 {#woocommerce-integration}

| 钩子 | 模块的作用 |
| --- | --- |
| `woocommerce_before_add_to_cart_button` / `woocommerce_after_add_to_cart_button` / `woocommerce_after_single_product_summary` | 在 `buttonPosition` 指定的位置显示收藏按钮。 |
| `woocommerce_after_shop_loop_item` (15) | 在商店的商品列表中显示收藏按钮。 |
| `woocommerce_cart_item_remove_link` | 在每个购物车行旁边添加一个“move to wishlist”（移至心愿单）链接。 |
| `wp_loaded` | 处理这次移动。 |
| `wp_login` | 把访客会话中的心愿单合并到账户中。 |
| `woocommerce_account_menu_items` | 在“我的账户”中添加 **Wishlists**（心愿单）。 |
| `woocommerce_account_wishlists_endpoint` | 显示心愿单页面。 |
| `init` | 注册 `wishlists` 账户端点。 |
| `the_title` | 设置该端点的页面标题。 |
| `wp_enqueue_scripts` | 加载前台资源。 |

## 数据库结构 {#database-schema}

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_wishlists` | 每个列表一行：用户 ID **或**会话 ID、标题、别名、默认标记、隐私设置。 |
| `{prefix}aiowc_wishlist_items` | 收藏的商品：商品、变体、数量、添加日期、备注、优先级以及收藏时的价格。列表、商品和变体的组合唯一。 |

## 后台任务 {#background-jobs}

| 钩子 | 间隔 | 组 | 执行的工作 |
| --- | --- | --- | --- |
| `aiowc_wishlist_price_drop_check` | 12 小时 | `aiowc-wishlist` | 找出降幅超过阈值的商品，并给收藏它们的顾客发邮件。 |
| `aiowc_wishlist_cleanup` | 每天 | `aiowc-wishlist` | 删除被放弃超过 `cleanupDays` 天的列表。 |

## 权益限制 {#entitlement-limits}

`wishlist` 在免费层级中即已授予，因此权益不施加任何限制。商店自己的限制是 `maxWishlistsPerUser`、`cleanupDays` 期限，以及受会话检查保护的路由每分钟 120 次请求的速率限制。

## 健康检查 {#health-check}

当模块的数据表缺失或 WooCommerce 未启用时，模块会报告警告；否则报告运行正常。

## 已知不足 {#known-gaps}

- **设置前缀与商品候补名单模块冲突**。两个模块都声明了 `SETTINGS_PREFIX = 'aiowc_wl_'`，也都保存到 `aiowc_wl_settings`。心愿单模块通过 `ModuleSettings` 读取设置，它会把自己的默认值与该行中的内容合并，因此心愿单仍能正常工作；但两个模块的键共用同一行，而只在该行为空时才写入默认值的商品候补名单模块，永远不会写入自己的键。
- **默认心愿单的隐私设置是从旧版选项中读取的**。`WishlistRepository::createDefault()` 调用的是 `get_option('aiowc_wl_default_privacy', 'private')`，而不是合并后的设置。合并的选项行一旦存在，迁移就会删除这个旧版键，因此无论 `defaultPrivacy` 如何设置，新建的默认列表始终是 `private`（`includes/Modules/Wishlist/Repository/WishlistRepository.php:143`）。
- **`showCount` 对店面没有任何效果**。它会被保存，由设置 API 返回，也出现在管理表单中，但没有任何前台处理程序读取它。
- 没有用于浏览或编辑单个心愿单的管理界面；概览只报告总计数据和收藏最多的商品。

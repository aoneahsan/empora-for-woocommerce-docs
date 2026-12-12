---
id: badges
title: "商品徽章与标签"
description: "在商品图片上显示促销、新品和缺货等标签，可以手动添加，也可以由规则添加，后台任务会对照商品目录重新评估这些规则。"
keywords:
  - woocommerce product badges
  - sale labels
  - product ribbons
  - badge rules
format: md
---
## 概述 {#overview}

徽章模块在商品图片上显示一个小标签，例如“Sale”、“New”、“Out of stock”，或商店自己定义的任何内容。徽章可以手动附加到商品上，也可以由规则自动附加，后台任务会对照商品目录重新评估这些规则。

它适合想在商店的商品列表和商品页面上标记商品、又不想修改主题模板的商店。

## 可用性 {#availability}

| 项目 | 值 |
| --- | --- |
| 模块键 | `badges` |
| 层级 | 高级 |
| 权益键 | `badges` |
| 管理标签页 | `badges`，位于**定价与促销**下 |
| 启用选项 | `aiowc_module_enabled_badges`（开启前为关闭） |
| REST 命名空间 | `aiowc/v1` |

启用模块会创建下文的三张表，写入默认值，并安排规则评估任务。停用模块会取消这个任务的安排。

## 设置 {#settings}

保存在合并的选项行 `aiowc_bdg_settings` 中；旧版按键存储的选项 `aiowc_bdg_<key>` 会在首次读取时迁移过来。

| API 名称 | 存储键 | 默认值 | 含义 |
| --- | --- | --- | --- |
| `enableOnShop` | `enable_on_shop` | `true` | 在商店和分类的商品列表中显示徽章。 |
| `enableOnSingle` | `enable_on_single` | `true` | 在单个商品页面上显示徽章。 |
| `maxBadgesPerProduct` | `max_badges_per_product` | `3` | 每个商品最多显示多少个徽章。 |
| `defaultPosition` | `default_position` | `top_left` | 徽章没有设置自己的位置时，显示在哪个角。 |
| `newProductDays` | `new_product_days` | `30` | 商品发布未满多少天时，`new` 规则条件把它视为新品。 |

两项显示设置都只在注册钩子时读取一次：关闭 `enableOnShop` 或 `enableOnSingle` 后，在该请求中根本不会创建对应的处理程序。

## 管理界面 {#admin-screen}

**徽章**标签页只是一个占位页面。它显示一个标题、一个“添加徽章”按钮，以及一个只有一行的表格，展示一个示例徽章“Hot Sale”。这些控件都没有连接到任何请求，页面也不调用任何端点；下文的徽章、规则和分配路由只能直接调用 API 来访问。

## 徽章记录 {#badge-records}

每个徽章行包含标题、类型（默认为 `text`）、要显示的文字、背景色和文字颜色、字号、圆角、位置，以及可选的图片 URL、可选的内联 SVG 和可选的 CSS 类。颜色默认为红底白字。

## 规则 {#rules}

规则会把徽章附加到所有符合条件的商品上。规则引擎支持八种条件类型，其他任何类型都视为不匹配：

| 条件类型 | 匹配依据 |
| --- | --- |
| `on_sale` | 商品正在促销。 |
| `new` | 发布日期在 `newProductDays` 天以内。 |
| `featured` | WooCommerce 的精选标记。 |
| `stock_status` | 库存状态。 |
| `price_range` | 价格与规则设定值的比较。 |
| `category` | 商品分类。 |
| `tag` | 商品标签。 |
| `custom_field` | 指定的商品元数据值。 |

除了条件类型和值，每条规则还有一个运算符和一个优先级。

## REST API 端点 {#rest-api-endpoints}

所有路由都位于 `aiowc/v1` 下，并且需要 `manage_woocommerce` 权限（通过 cookie 进行身份验证的请求还需要 REST nonce）。只有商品读取路由例外：它公开开放，速率限制为每分钟 120 次请求。

| 方法 | 路径 | 用途 | 必需参数 |
| --- | --- | --- | --- |
| GET | `/badges` | 列出徽章。 | – |
| POST | `/badges` | 创建徽章；接受 `title`、`type`、`text`、`position`。 | `title` |
| GET | `/badges/{id}` | 读取一个徽章。 | `id` |
| PUT / PATCH / POST | `/badges/{id}` | 更新徽章。 | `id` |
| DELETE | `/badges/{id}` | 删除徽章。 | `id` |
| GET | `/badges/overview` | 管理概览中的各项计数。 | – |
| GET | `/badges/settings` | 读取上述设置。 | – |
| PUT / PATCH / POST | `/badges/settings` | 更新上述设置。 | – |
| POST | `/badges/{badge_id}/assign` | 把徽章附加到商品上。 | `badge_id`、`product_id` |
| POST | `/badges/{badge_id}/unassign` | 把徽章从商品上移除。 | `badge_id`、`product_id` |
| GET | `/badges/{badge_id}/rules` | 列出某个徽章的规则。 | `badge_id` |
| POST | `/badges/{badge_id}/rules` | 创建规则；接受 `condition_value`、`operator`、`priority`。 | `badge_id`、`condition_type` |
| PUT / PATCH / POST | `/badges/rules/{rule_id}` | 更新规则。 | `rule_id` |
| DELETE | `/badges/rules/{rule_id}` | 删除规则。 | `rule_id` |
| GET | `/badges/product/{product_id}` | 当前适用于某个商品的徽章。公开读取，有速率限制。 | `product_id` |

## WooCommerce 集成 {#woocommerce-integration}

| 钩子 | 优先级 | 模块的作用 |
| --- | --- | --- |
| `woocommerce_before_shop_loop_item_title` | 9 | 在商品列表中显示商品的徽章（仅当 `enableOnShop` 开启时）。 |
| `woocommerce_sale_flash` | 10 | 过滤 WooCommerce 自带的促销标记。 |
| `woocommerce_before_single_product_summary` | 9 | 在商品页面上显示商品的徽章（仅当 `enableOnSingle` 开启时）。 |
| `wp_enqueue_scripts` | 10 | 加载徽章样式表。 |
| `wp_head` | 99 | 输出每个徽章的内联 CSS。 |

在 `wp-admin` 中，前台处理程序会被完全跳过。

## 数据库结构 {#database-schema}

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_badges` | 徽章定义：文字、颜色、大小、圆角、位置、图片或 SVG、CSS 类。 |
| `{prefix}aiowc_badge_rules` | 规则：每个徽章的条件类型、值、运算符和优先级。 |
| `{prefix}aiowc_badge_assignments` | 徽章与商品之间的直接关联。 |

## 后台任务 {#background-jobs}

| 钩子 | 间隔 | 组 | 执行的工作 |
| --- | --- | --- | --- |
| `aiowc_badge_rule_evaluate` | 6 小时 | `aiowc-badges` | 对照商品目录重新评估每条规则，并更新分配。 |

## 权益限制 {#entitlement-limits}

`badges` 是开关式的授权。许可证不限制徽章、规则或分配的数量；唯一的数值限制是 `maxBadgesPerProduct`，它是商店设置，而不是许可证限制。

## 健康检查 {#health-check}

当模块的数据表缺失或 WooCommerce 未启用时，模块会报告警告；否则报告运行正常。

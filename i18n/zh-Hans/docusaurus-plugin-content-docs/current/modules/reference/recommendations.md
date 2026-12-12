---
id: recommendations
title: "商品推荐"
description: "根据顾客在商店中的实际行为推荐商品：记录互动并按计划重新计算评分，而不是依靠人工挑选的列表。"
keywords:
  - woocommerce recommendations
  - related products
  - behavioural scoring
  - cross-sell
format: md
---
## 目标 {#goal}

根据顾客在商店中的实际行为，而不是人工挑选的追加销售列表，推荐顾客可能想要的商品。互动会被记录下来，评分按计划重新计算，三种策略融合为一个排名。

## 层级与权益 {#tier-and-entitlement}

| 字段 | 值 |
| --- | --- |
| 层级 | 高级 |
| 权益键 | `recommendations` |
| 管理标签页 | `recommendations` |
| 模块键 | `recommendations` |
| 设置前缀 | `aiowc_rec_` |

`registerHooks()` 设有两道防护：许可证不允许使用该模块时，它会提前返回；`enable_recommendations` 关闭时，也会提前返回。在这两道检查之前，注册表还会先执行自己的“已启用且已授权”检查。

## 排名的计算方式 {#how-the-ranking-works}

三个服务分别给出评分，由 `Service/RecommendationEngine.php` 按权重融合，并按最低分数过滤：

| 策略 | 服务 | 依据 |
| --- | --- | --- |
| 协同过滤 | `CollaborativeFilteringService` | 与这个商品有过互动的顾客，还与哪些商品有过互动 |
| 基于内容 | `ContentBasedService` | 商品属性和分类法的重合程度 |
| 热门趋势 | `TrendingAnalysisService` | 过去 24 小时内的互动量 |

每种策略都会被要求提供所需数量三倍的候选商品，结果按权重合并，低于 `min_score_threshold` 的候选会被丢弃，融合后的结果会缓存 `cache_duration` 秒。

## 设置 {#settings}

通过 `ModuleSettings` 以 `aiowc_rec_` 前缀读取；默认值为 `RecommendationsModule::DEFAULTS`。这些设置通过 `/recommendations/settings` 读取和写入（仅限管理员）。

| 设置 | 默认值 | 含义 | 是否被读取 |
| --- | --- | --- | --- |
| `enable_recommendations` | `true` | 总开关；关闭后不会注册任何钩子 | 是 |
| `collaborative_weight` | `40` | 协同过滤评分的权重 | 是 |
| `content_based_weight` | `30` | 基于内容评分的权重 | 是 |
| `trending_weight` | `30` | 热门趋势评分的权重 | 是 |
| `min_score_threshold` | `0.3` | 融合评分低于此值的候选会被丢弃 | 是 |
| `cache_duration` | `3600` | 融合结果缓存的秒数 | 是 |
| `interaction_days` | `90` | 互动记录行存在多少天后被清理 | 是：传给清理任务 |
| `show_on_product_page` | `true` | 是否显示商品页面上的推荐栏 | 是：决定是否添加这个钩子 |
| `show_on_cart` | `true` | 是否显示购物车中的交叉销售商品 | 是：决定是否添加这个钩子 |
| `max_recommendations` | `8` | 短代码列表的长度 | 是：在短代码没有提供 `limit` 时使用；商品页面上的推荐栏仍然使用 `8` |

## 管理界面 {#admin-screen}

管理标签页为 `recommendations`。它读取热门趋势端点和单个商品的推荐端点，并提供手动刷新操作。

## 数据库结构 {#database-schema}

由 `Schema/RecommendationsSchema.php` 创建，结构版本为 `1.0.0`。

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_recommendation_views` | 为各策略提供数据的商品浏览记录 |
| `{prefix}aiowc_recommendation_interactions` | 其他类型的互动，包括购买 |
| `{prefix}aiowc_recommendation_scores` | 重新计算任务写入的评分 |
| `{prefix}aiowc_recommendation_cache` | 缓存的融合结果，以算法为键 |

## REST 端点 {#rest-endpoints}

命名空间为 `aiowc/v1`。所有响应都使用共用的封装格式。

| 方法 | 路径 | 用途 | 必需参数 | 权限 |
| --- | --- | --- | --- | --- |
| GET | `/recommendations/{product_id}` | 某个商品的推荐，最多 `limit` 个 | `product_id` | 公开读取，有速率限制 |
| GET | `/recommendations/personalized` | 为调用方推荐的商品，最多 `limit` 个 | — | 公开读取，有速率限制 |
| GET | `/recommendations/trending` | 热门商品，最多 `limit` 个 | — | 公开读取，有速率限制 |
| POST | `/recommendations/track` | 记录一次指定 `type` 的互动 | `product_id`、`type` | 公开写入检查 |
| POST | `/recommendations/refresh` | 立即重新计算评分 | — | 管理 |
| GET / POST / PUT / PATCH | `/recommendations/settings` | 读取和写入上述设置 | — | 管理 |

## WooCommerce 集成 {#woocommerce-integration}

| 钩子 | 优先级 | 效果 |
| --- | --- | --- |
| `woocommerce_after_single_product_summary` | 15 | 显示两个推荐栏：“Frequently bought together”（经常一起购买）和“You may also like”（猜您喜欢），并记录一次浏览。只有 `show_on_product_page` 开启时才会添加 |
| `woocommerce_cart_collaterals` | 20 | 显示购物车中的交叉销售商品。只有 `show_on_cart` 开启时才会添加 |
| `woocommerce_order_status_completed` | 10 | 为订单中的商品记录一次 `purchase` 互动 |

### 短代码 {#shortcodes}

| 短代码 | 用途 |
| --- | --- |
| `[aiowc_recommendations]` | 显示一个推荐栏 |
| `[aiowc_trending]` | 显示热门趋势推荐栏 |

### 区块 {#block}

`empora/recommendations`（**商品推荐**，位于 WooCommerce 区块类别中）通过短代码的渲染器在服务器端渲染。属性如下：

| 属性 | 默认值 | 含义 |
| --- | --- | --- |
| `source` | `trending` | `trending` 显示热门趋势推荐栏；`product` 显示与某个商品相关的推荐。 |
| `productId` | `0` | `source: product` 时使用的商品。`0` 表示使用单个商品页面上正在浏览的商品。 |
| `count` | `4` | 显示多少个商品，限制在 1 到 12 之间。 |

两个短代码都依然保留。

## 后台任务 {#background-jobs}

三个任务都使用 WordPress 的 cron 调度器。

| 钩子 | 计划 | 用途 |
| --- | --- | --- |
| `aiowc_recommendations_calculate` | 每 6 小时，使用任务自己注册的 `aiowc_every_6_hours` 自定义间隔 | 根据最近 90 天的历史重新计算评分 |
| `aiowc_trending_update` | 每小时 | 在 24 小时的时间窗口内重新计算热门列表，把评分归一化，并缓存一小时 |
| `aiowc_recommendations_cleanup` | 每天 | 清理超过 `interaction_days` 天的互动记录行 |

重新计算任务使用的 90 天历史窗口是任务中的一个常量，与清理任务使用的 `interaction_days` 设置相互独立。

## 权益限制 {#entitlement-limits}

`recommendations` 权益控制这个模块，`registerHooks()` 在做任何事之前都会再次检查它。没有对记录的互动或生成的推荐实施任何配额。

## 相关文档 {#related-documentation}

- [模块架构](/reference/architecture)

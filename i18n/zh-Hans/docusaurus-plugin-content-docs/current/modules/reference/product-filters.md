---
id: product-filters
title: "商品筛选：免费的筛选面板"
sidebar_label: "商品筛选"
description: "免费核心的筛选面板：价格、分类、属性、标签、评分和库存，每个选项带数量，状态保存在 URL 中，筛选页不被索引。"
keywords:
  - woocommerce product filters
  - ajax filters
  - filter by attribute
  - faceted search
format: md
---
## 概述 {#overview}

商品筛选模块让顾客按价格、分类、属性、标签、评分和库存缩小商店的商品范围。它是免费核心版的八个模块之一。

它与简单的筛选小工具有两点不同。每个选项旁边的**结果计数**都经过计算和缓存，因此顾客在点击之前，就能看到每个选择会剩下多少商品。另外，筛选状态保存在 **URL** 中，使用可配置的参数前缀，因此筛选后的视图可以分享、加入书签，也可以随时返回。

它对搜索引擎也有明确的处理方式：筛选后的页面**默认不被索引**。这是正确的默认设置，可以避免成千上万个几乎重复的 URL 与规范的分类页面争夺排名。

它是免费核心版的筛选引擎，所有套餐都可以使用。

高级模块[高级商品筛选](/modules/reference/filters-advanced)是另一种工具：可放在任意位置的命名筛选组，并能分析顾客在筛选什么。

## 可用性 {#availability}

| 项目 | 值 |
| --- | --- |
| 模块键 | `product_filters` |
| 层级 | **免费**，属于免费核心版 |
| 权益键 | `product_filters` |
| 管理标签页 | `product-filters` |
| 启用选项 | `aiowc_module_enabled_product_filters`（开启前为关闭） |
| REST 命名空间 | `aiowc/v1` |

启用模块会创建下文的两张表，并安排缓存预热任务。

`registerHooks()` 本身不检查许可证；由于属于免费层级，权益关卡在所有套餐上都会放行它。

## 设置 {#settings}

保存在合并的选项行 `aiowc_pf_settings` 中。

| 存储键 | 默认值 | 含义 |
| --- | --- | --- |
| `enable_on_shop` | `true` | 筛选器是否显示在商店主页面上。 |
| `enable_on_archives` | `true` | 是否显示在分类和标签的归档页面上。 |
| `enable_ajax` | `true` | 筛选时是否无需重新加载页面就更新商品网格。 |
| `seo_index_filtered` | `false` | 筛选后的页面是否可以被索引。**默认关闭**。 |
| `cache_ttl` | `3600` | 计算出的计数缓存多长时间，单位为秒。 |
| `url_param_prefix` | `pf_` | URL 中每个筛选参数的前缀。 |
| `debounce_delay` | `300` | 应用更改之前等待的毫秒数，这样拖动滑块时，就不会每移动一个像素就发一次请求。 |
| `show_result_count` | `true` | 是否在每个选项旁边显示计数。 |
| `show_active_filters` | `true` | 是否在结果上方列出已应用的筛选条件。 |
| `scroll_to_results` | `true` | 筛选后页面是否滚动到商品网格。 |

## 筛选预设 {#filter-presets}

预设是一份保存下来的筛选配置：

| 字段 | 含义 |
| --- | --- |
| `name`、`slug`、`description` | 预设的名称、别名和描述。 |
| `context_type`、`context_value` | 适用的范围：默认为 `global`，也可以是某个指定的上下文。 |
| `filters_config` | 提供哪些筛选器，以 JSON 表示。 |
| `display_config` | 如何呈现这些筛选器，以 JSON 表示。 |
| `status` | 默认为 `draft`。**新建的预设要发布后才会生效**。 |
| `priority` | 多个预设同时适用时，哪一个优先。 |

## 缓存与失效 {#caching-and-invalidation}

计算计数的开销很大，因此计数会连同上下文哈希值和过期时间一起缓存，并由后台任务预热。

缓存不仅会随时间失效，还会**因事件而失效**：模块挂载了 `woocommerce_new_product`、`woocommerce_update_product` 和 `woocommerce_delete_product`，以及 `created_term`、`edited_term` 和 `delete_term`。因此，添加商品或重命名分类时，受影响的缓存会被丢弃，而不是让过时的计数一直留到过期。

## SEO 处理 {#seo-handling}

`seo_index_filtered` 关闭时（这是默认设置），模块会把筛选后的页面标记为不被索引，并让规范 URL 继续指向未筛选的页面。如果安装了 Yoast，模块会通过 `wpseo_canonical`、`wpseo_opengraph_url` 和 `wpseo_robots` 与它配合，这样两者对筛选后的 URL 该如何处理就不会有分歧。

## 管理界面 {#admin-screen}

**商品筛选**标签页用于管理预设（创建、编辑、复制、删除），显示概览，列出可用于筛选的商品属性，报告缓存统计并清空缓存，还可以编辑上述十项设置。

它还带有一个**查询解释**端点，会返回某个筛选组合生成的查询。这是一个真正有用的诊断工具：它能说明某个筛选为什么返回了这些结果，而不必靠猜测。

## REST API 端点 {#rest-api-endpoints}

所有路由都位于 `aiowc/v1` 下，并以 `{ success, data, message }` 封装格式响应。

| 方法 | 路径 | 用途 | 权限 | 必需参数 |
| --- | --- | --- | --- | --- |
| GET | `/product-filters/filter` | 与筛选组合匹配的商品。 | 公开，有速率限制 | – |
| GET | `/product-filters/counts` | 某个预设中各选项的计数。 | 公开，有速率限制 | `preset_id` |
| GET | `/product-filters/price-range` | 当前上下文的价格范围。 | 公开，有速率限制 | – |
| GET / POST | `/product-filters/presets` | 列出和创建预设。 | `manage_woocommerce` | 创建时需要 `name` |
| GET / PATCH / PUT / POST / DELETE | `/product-filters/presets/{id}` | 管理单个预设。 | `manage_woocommerce` | `id` |
| POST | `/product-filters/presets/{id}/duplicate` | 复制一个预设。 | `manage_woocommerce` | `id` |
| GET | `/product-filters/attributes` | 可用于筛选的属性。 | `manage_woocommerce` | – |
| GET | `/product-filters/overview` | 配置概况。 | `manage_woocommerce` | – |
| GET | `/product-filters/cache/stats` | 缓存大小和命中情况。 | `manage_woocommerce` | – |
| POST | `/product-filters/cache/clear` | 清空缓存。 | `manage_woocommerce` | – |
| GET | `/product-filters/debug/explain` | 筛选组合生成的查询。 | `manage_woocommerce` | – |
| GET / PATCH / PUT / POST | `/product-filters/settings` | 读取和写入设置。 | `manage_woocommerce` | – |

## WooCommerce 集成 {#woocommerce-integration}

| 钩子 | 模块的作用 |
| --- | --- |
| `pre_get_posts` | 把筛选条件应用到商品查询上。 |
| `posts_request` | 供查询解释诊断使用，捕获构建好的查询。 |
| `woocommerce_before_shop_loop` / `_after_shop_loop` | 显示筛选面板和已应用筛选条件的列表。 |
| `woocommerce_new_product`、`_update_product`、`_delete_product` | 使受影响的缓存失效。 |
| `created_term`、`edited_term`、`delete_term` | 分类法发生变化时使缓存失效。 |
| `wp_head`、`wpseo_canonical`、`wpseo_opengraph_url`、`wpseo_robots` | 让筛选后的页面不进入索引。 |
| `wp_enqueue_scripts` | 加载筛选所需的资源文件。 |

**短代码**：`[aiowc_product_filters]` 显示筛选面板，`[aiowc_filtered_products]` 显示结果网格，`[aiowc_active_filters]` 显示已应用的筛选条件列表，因此这三部分可以在自定义布局中分别放置。

## 数据库结构 {#database-schema}

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_filter_presets` | 预设：名称、别名、描述、上下文、以 JSON 表示的筛选和显示配置、状态、优先级、创建者。 |
| `{prefix}aiowc_filter_cache` | 缓存的计数和结果：缓存键和类型、值、上下文哈希值和过期时间。 |

## 后台任务 {#background-jobs}

| 钩子 | 执行的工作 |
| --- | --- |
| `aiowc_product_filters_cache_warmup` | 预先计算计数，这样第一位顾客就不必为此等待。 |

这个任务运行在 Action Scheduler 上。

## 供集成方使用的动作钩子 {#action-hooks-for-integrators}

| 钩子 | 触发时机 |
| --- | --- |
| `aiowc_track_event` | 模块被启用或停用时。 |
| `aiowc_capture_error` | 筛选过程中捕获到错误时。 |

模块没有提供用于添加自定义筛选类型的过滤器。

## 权益限制 {#entitlement-limits}

`product_filters` 在所有套餐上都会授予，包括 Free 套餐，并且不限制预设或缓存行的数量。

## 已知不足 {#known-gaps}

- **新建的预设是草稿**，发布之后才会生效。新建的预设没有出现在商店里时，很容易忽略这一点。
- **有三个模块会挂载 `pre_get_posts` 来修改商品查询**：本模块、[高级商品筛选](/modules/reference/filters-advanced)和[智能商品搜索](/modules/reference/smart-search)。同时运行其中多个，就会有多个模块改写同一个查询，结果取决于钩子的执行顺序。商店应当只选择一个筛选模块和一个搜索模块。
- 没有用于添加筛选类型的过滤器，因此价格、分类、属性、标签、评分和库存之外的任何筛选，都需要修改模块本身。
- 查询解释诊断只能通过 REST 使用；没有任何界面展示它。

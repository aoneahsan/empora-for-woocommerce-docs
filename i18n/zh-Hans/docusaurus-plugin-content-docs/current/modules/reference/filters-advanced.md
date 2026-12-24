---
id: filters-advanced
title: "高级商品筛选"
description: "带名称的筛选组，可以作为小工具或用短代码放置，也可以按别名获取；分析功能会记录顾客用了哪些筛选项，以及它们返回了什么。"
keywords:
  - woocommerce advanced filters
  - filter widget
  - filter analytics
  - filter sets
format: md
---
## 概述 {#overview}

高级商品筛选是高级版的筛选模块。**筛选组**是一套带名称、可放置的筛选项配置，有自己的别名：它可以作为小工具放进侧边栏，可以用短代码放置，也可以通过公开路由按别名获取，供自定义店面使用。

它的特色是**分析**：顾客应用的每个筛选项都会连同它产生的结果数量一起记录下来，每次搜索查询也会一并记录。这样就能回答筛选面板本身回答不了的问题：大家实际用的是哪些筛选项，哪些组合什么也找不到。

记录的数据会按保留期设置清理，而不是永久保存。

它适合想从顾客浏览商品目录的方式中有所收获的商店。

## 可用性 {#availability}

| 项目 | 值 |
| --- | --- |
| 模块键 | `filters-advanced` |
| 层级 | 高级 |
| 权益键 | `filters-advanced` |
| 管理标签页 | `filters-advanced` |
| 启用选项 | `aiowc_module_enabled_filters-advanced`（开启前为关闭） |
| REST 命名空间 | `aiowc/v1` |

启用模块会创建下文的三张表，写入默认值，并安排两个任务。

`registerHooks()` 有两处会提前返回：一处是许可证没有授予 `filters-advanced` 时，另一处是 `enable_filters` 关闭时。因此关闭这个设置后，REST 路由和所有钩子都会从请求中完全移除。

## 设置 {#settings}

保存在合并的选项行 `aiowc_flt_settings` 中。

| 存储键 | 默认值 | 含义 |
| --- | --- | --- |
| `enable_filters` | `true` | 总开关。关闭后没有钩子、没有路由，也没有筛选界面。 |
| `mobile_as_dropdown` | `true` | 在小屏幕上是否把面板折叠为下拉菜单。 |
| `enable_ajax` | `true` | 筛选时是否不重新加载页面就更新商品网格。 |
| `analytics_retention` | `90` | 筛选和搜索记录保留多少天。 |
| `count_cache_ttl` | `3600` | 选项计数缓存多长时间，以秒为单位。 |

## 筛选组 {#filter-sets}

| 字段 | 含义 |
| --- | --- |
| `name` | 筛选组的名称。 |
| `slug` | 它的固定标识符，也是店面获取它的依据。 |
| `config` | 它提供哪些筛选项，以及如何呈现。 |
| `placement` | 它预定显示的位置。默认为 `sidebar`。 |
| `is_active` | 是否提供这个筛选组。 |

筛选组可以**按别名公开读取**，因此定制主题的店面或无头店面，可以根据与小工具相同的配置渲染自己的筛选面板。

## 分析 {#analytics}

记录的内容有两类，每条都带有会话；如果顾客已登录，还带有用户：

- **筛选使用情况**：筛选组、所应用的筛选类型和值，以及产生的结果数量。
- **搜索查询**：输入的查询内容，以及返回了多少结果。

有用的是结果数量。一个经常被使用、却什么也找不到的筛选项，说明商品目录有问题，而这些数据正好能把它显示出来。

两类记录都由清理任务按 `analytics_retention` 天数清理。

## 管理界面 {#admin-screen}

**高级筛选**标签页用于管理筛选组，并呈现分析数据：哪些筛选项被使用，以及它们返回了什么。

## REST API 端点 {#rest-api-endpoints}

所有路由都位于 `aiowc/v1` 下，并以 `{ success, data, message }` 封装格式返回响应。

| 方法 | 路径 | 用途 | 权限 | 必需参数 |
| --- | --- | --- | --- | --- |
| GET | `/filters/sets` | 已启用的筛选组。 | 公开，有速率限制 | – |
| GET | `/filters/sets/{slug}` | 按别名获取一个筛选组，供店面渲染。 | 公开，有速率限制 | `slug` |
| GET | `/filters/sets/all` | 所有筛选组，包括未启用的。 | `manage_woocommerce` | – |
| POST | `/filters/sets` | 创建筛选组。 | `manage_woocommerce` | `name` |
| PATCH | `/filters/sets/{id}` | 更新筛选组。 | `manage_woocommerce` | – |
| DELETE | `/filters/sets/{id}` | 删除筛选组。 | `manage_woocommerce` | `id` |
| GET | `/filters/analytics` | 顾客按什么筛选和搜索过。 | `manage_woocommerce` | – |
| GET / PATCH / PUT / POST | `/filters/settings` | 读取和写入模块设置。 | `manage_woocommerce` | – |
| GET | `/products/filter` | 符合某个筛选组合的商品。 | 公开，有速率限制 | – |

请注意，`/filters/sets` 和 `/filters/sets/all` 是两个不同的路由，权限也不同：公开路由只返回已启用的筛选组，管理员路由则返回全部。

`GET /products/filter` 位于命名空间的顶层，而不是 `/filters/` 下，因此不会与[商品筛选](/modules/reference/product-filters)模块的 `/product-filters/filter` 冲突。

## WooCommerce 集成 {#woocommerce-integration}

| 钩子 | 模块的作用 |
| --- | --- |
| `pre_get_posts` | 把筛选条件应用到商品查询上。 |
| `widgets_init` | 注册筛选小工具。 |
| `wp_enqueue_scripts` | 加载筛选所需的资源。 |

**短代码** `[aiowc_filters]` 可以在任何页面上显示一个筛选组。

与免费的[商品筛选](/modules/reference/product-filters)模块相比，这个模块挂接的钩子要少得多。免费模块还会在商品列表中渲染内容，在商品和分类项变化时让缓存失效，并管理筛选结果页面的 SEO；这个模块这些都不做。

## 数据库结构 {#database-schema}

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_filter_sets` | 筛选组：名称、别名、配置、放置位置、启用标记。 |
| `{prefix}aiowc_filter_usage` | 每应用一次筛选一行：筛选组、筛选类型和值、结果数量、会话和用户。 |
| `{prefix}aiowc_search_queries` | 每次搜索一行：查询内容、结果数量、会话和用户。 |

`aiowc_search_queries` 是这个模块的表。独立的[智能商品搜索](/modules/reference/smart-search)模块用 `aiowc_smart_search_queries` 保存自己的查询日志，因此两者不共用任何一行，但记录的内容确有重叠。

## 后台任务 {#background-jobs}

| 钩子 | 间隔 | 执行的工作 |
| --- | --- | --- |
| `aiowc_filters_update_counts` | 每小时 | 刷新缓存的选项计数。 |
| `aiowc_filters_cleanup` | 每天 | 清理超过 `analytics_retention` 的使用记录和查询记录。 |

两个任务都运行在 WP-Cron 上，首次安排在模块启用一小时之后。

## 供集成方使用的动作钩子 {#action-hooks-for-integrators}

| 钩子 | 触发时机 |
| --- | --- |
| `aiowc_track_event` | 模块被启用或停用时。 |

模块不触发任何筛选或分析事件，因此集成方无法在筛选发生时实时观察，只能读取已记录的历史。

## 权益限制 {#entitlement-limits}

`filters-advanced` 是开关式的授权，不限制筛选组或记录行的数量。保留期是商店设置。

## 健康检查 {#health-check}

当模块的数据表缺失或 WooCommerce 未启用时，模块会报告警告；否则报告运行正常。模块被停用时，会报告它已停用。

## 已知不足 {#known-gaps}

- **计数按定时缓存，没有基于事件的失效机制**。与免费的[商品筛选](/modules/reference/product-filters)模块不同，这个模块在商品或分类变化时不会清除缓存，因此商品目录变化后，计数最多可能在 `count_cache_ttl` 时间内不准确。
- **这个模块不处理筛选结果页面的 SEO**。免费模块默认把这些页面标记为不可索引；这个模块不会，因此只运行这个模块的商店，可能会把大量筛选 URL 暴露给爬虫。
- **有三个模块挂接 `pre_get_posts` 来修改商品查询**：本模块、[商品筛选](/modules/reference/product-filters)和[智能商品搜索](/modules/reference/smart-search)。同时运行多个，就意味着几个模块在改写同一个查询。商店应当只选一个。
- 记录筛选使用情况时会带上会话 ID；顾客已登录时，还会带上用户 ID。这是关于可识别顾客的行为数据，默认保留 90 天，应当在商店的隐私声明中写明。
- 分析数据无法导出，只能在管理界面中查看。

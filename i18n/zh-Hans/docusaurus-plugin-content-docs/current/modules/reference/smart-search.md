---
id: smart-search
title: "智能商品搜索"
description: "挂接在主题自带搜索框上的自动补全，支持模糊匹配、手动编写的建议和热门建议，以及带命中计数的结果缓存。"
keywords:
  - woocommerce search autocomplete
  - smart search
  - trending searches
  - search suggestions
format: md
---
## 概述 {#overview}

智能商品搜索模块挂接到商店现有的搜索输入框上，并在它下方添加自动补全。建议来自一张混合了两种来源的表：管理员手动添加的条目，以及模块根据顾客实际搜索内容生成的条目。

它与众不同的地方在于**热门趋势**：一个后台任务会把当下搜索量大的词提升为建议，因此顾客看到的建议反映的是当下的需求，而不是一份固定不变的列表。

它还按搜索词缓存结果集，并记录命中次数，因此热门搜索直接从缓存返回，缓存本身也能显示哪些搜索词承担了主要流量。

它适合想要更好用的搜索框、又不想替换现有搜索表单的商店。

[AJAX 实时搜索](/modules/reference/search)则会替换搜索框，并用自己的全文索引给出结果，支持权重和同义词。

## 可用性 {#availability}

| 项目 | 值 |
| --- | --- |
| 模块键 | `smart-search` |
| 层级 | 高级 |
| 权益键 | `smart-search` |
| 管理标签页 | `smart-search` |
| 启用选项 | `aiowc_module_enabled_smart-search`（开启前为关闭） |
| REST 命名空间 | `aiowc/v1` |

启用模块会创建下文的三张表，写入默认设置，并安排两个任务。

许可证没有授予 `smart-search` 时，`registerHooks()` 会提前返回。

## 设置 {#settings}

保存在合并的选项行 `aiowc_ss_settings` 中。

| 存储键 | 默认值 | 含义 |
| --- | --- | --- |
| `enable_smart_search` | `true` | 是否使用本模块的搜索。 |
| `enable_autocomplete` | `true` | 顾客输入时是否显示建议。 |
| `enable_fuzzy` | `true` | 拼写错误时是否仍能匹配。 |
| `search_sku` | `true` | 是否搜索 SKU。 |
| `search_tags` | `true` | 是否搜索标签。 |
| `max_suggestions` | `8` | 提供多少条建议。 |
| `autocomplete_delay` | `200` | 每次按键后等待的毫秒数。 |
| `analytics_retention` | `90` | 搜索记录保留多少天。 |
| `input_selector` | `input[name="s"]` | **模块要挂接的搜索框所用的 CSS 选择器。** |

`input_selector` 决定了这个模块在某个主题上到底能不能工作。它默认指向 WordPress 的标准搜索输入框；如果主题使用了不同的名称或自定义组件，就需要修改选择器与之匹配。

## 搜索建议 {#suggestions}

| 字段 | 含义 |
| --- | --- |
| `suggestion` | 提供给顾客的文字。 |
| `weight` | 优先程度。 |
| `source` | 来源。默认为 `manual`；热门趋势任务会写入其他来源。 |
| `product_id` | 它指向的商品（如果指向某个商品）。 |
| `is_active` | 是否提供这条建议。 |

由于 `source` 区分了手动编写的建议和自动生成的建议，管理员添加的条目不会被任务生成的内容覆盖。

## 搜索记录与热门趋势 {#query-logging-and-trending}

每次搜索都会写入一行，包含搜索词、它的**规范化**形式、结果数量、被点击的商品（如有）、会话，以及已登录时的用户。

规范化很重要：有了它，“Red Shoes”和“red shoes”，或多了一个空格的同样几个词，在热门趋势任务排名时都算作同一个搜索词。

热门趋势任务每天运行一次，把这份记录转换成带权重的建议。记录只保留 `analytics_retention` 天。

## 缓存 {#caching}

一行缓存记录包含搜索词、结果和过期时间，另有一个**命中次数**，每使用一次就加一。这个计数确实有用：它能找出哪些搜索词承担了流量，而这些正是值得优化的部分。

## 管理界面 {#admin-screen}

**智能搜索**标签页分为三个部分：**搜索建议**管理建议列表，可以添加和删除条目；**顾客在搜什么**展示搜索记录；**设置**用于编辑上述全部九项设置，包括 `input_selector`。每个部分都保存在 URL 中，因此刷新后会回到同一个部分。

## REST API 端点 {#rest-api-endpoints}

所有路由都位于 `aiowc/v1` 下，并以 `{ success, data, message }` 封装格式响应。

| 方法 | 路径 | 用途 | 权限 | 必需参数 |
| --- | --- | --- | --- | --- |
| GET | `/smart-search/autocomplete` | 针对部分输入（`q`）的建议。 | 公开，有速率限制 | `q` |
| GET | `/smart-search/results` | 某个搜索词（`q`）的搜索结果。 | 公开，有速率限制 | `q` |
| GET | `/smart-search/suggestions` | 启用中的建议列表。 | 公开，有速率限制 | – |
| POST | `/smart-search/suggestions` | 添加一条建议（`text`）。 | `manage_woocommerce` | `text` |
| DELETE | `/smart-search/suggestions/{id}` | 删除一条建议。 | `manage_woocommerce` | `id` |
| GET | `/smart-search/analytics` | 搜索词、次数和点击率。 | `manage_woocommerce` | – |
| GET | `/smart-search/settings` | 上述九项设置。 | `manage_woocommerce` | – |
| PATCH | `/smart-search/settings` | 更新其中任意几项。 | `manage_woocommerce` | – |

这对设置路由是 2026年9月13日添加的；在此之前，这九项设置根本无法通过 REST 读取或写入。写入时只更新请求中发送的键，取值会限定在文档规定的范围内（`max_suggestions` 最大为 50，`autocomplete_delay` 最小为 50 毫秒），因此超出范围的值会被修正，而不是被拒绝。发送空的 `input_selector` 会恢复默认值，而不是保存一个什么都匹配不到的选择器。

## WooCommerce 集成 {#woocommerce-integration}

| 钩子 | 模块的作用 |
| --- | --- |
| `pre_get_posts` | 把模块的搜索应用到商品查询上。 |
| `wp_enqueue_scripts` | 加载自动补全的资源文件，并以 `input_selector` 进行配置。 |

这是有意保持的小范围接入：模块通过 JavaScript 挂接到主题现有的输入框上，而不是替换 WordPress 的搜索表单，所以它不像 [AJAX 实时搜索](/modules/reference/search)那样挂接 `get_search_form`。

模块**没有注册短代码**。

## 数据库结构 {#database-schema}

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_smart_search_queries` | 每一次搜索：搜索词及其规范化形式、结果数量、被点击的商品、会话、用户。 |
| `{prefix}aiowc_search_suggestions` | 建议：文字、权重、来源、可选的商品、启用标志。 |
| `{prefix}aiowc_search_cache` | 缓存的结果集：缓存键和搜索词、结果、命中次数和过期时间。 |

搜索记录表带有 `smart_search_` 前缀，因为更简单的表名 `aiowc_search_queries` 属于[高级商品筛选](/modules/reference/filters-advanced)模块。两者从不共用任何一行。

## 后台任务 {#background-jobs}

| 钩子 | 间隔 | 执行的工作 |
| --- | --- | --- |
| `aiowc_smart_search_index_rebuild` | 每小时 | 重建模块的搜索数据。 |
| `aiowc_search_trending` | 每天 | 把当前热门的搜索词提升为带权重的建议。 |

两个任务都运行在 WP-Cron 上，首次运行安排在模块启用一小时之后。

⚠️ 注意，热门趋势任务的钩子是 `aiowc_search_trending`，没有 `smart_search` 前缀，而同一模块的索引任务带有这个前缀。查看 cron 列表时最好知道这一点。

## 供集成方使用的动作钩子 {#action-hooks-for-integrators}

| 钩子 | 触发时机 |
| --- | --- |
| `aiowc_track_event` | 模块被启用或停用时。 |

模块不触发任何搜索事件，也没有提供相关度过滤器。

## 权益限制 {#entitlement-limits}

`smart-search` 是开关式的授权，不限制建议、搜索记录或缓存行的数量。保留期限和建议数量都是商店自己的设置。

## 健康检查 {#health-check}

当模块的数据表缺失或 WooCommerce 未启用时，模块会报告警告；否则报告运行正常。模块被停用时，会报告它已停用。

## 已知不足 {#known-gaps}

- `analytics_retention` 无法设为 `0`。热门趋势任务在文档中把 `0` 定义为“保留全部搜索历史”，并且实现了这一点，但路由的最小值是 `1`，因此任何管理界面都用不到这个例外选项。标签页提供的范围是 1 到 3650 天。
- **插件附带两个搜索模块，各自维护自己的数据**。本模块和 [AJAX 实时搜索](/modules/reference/search)各有一份独立的搜索记录和一个独立的重建任务。同时运行两者，会把商品目录索引两遍，并把顾客的搜索记录拆成两份。商店应当只选其中一个；另一个模块还额外提供同义词、点击跟踪和索引权重列。
- **有三个模块挂接 `pre_get_posts` 来修改商品查询**：本模块、[商品筛选](/modules/reference/product-filters)和[高级商品筛选](/modules/reference/filters-advanced)。同时运行其中多个，意味着多个模块在改写同一个查询。
- 搜索词会连同会话 ID 一起保存，对已登录的顾客还会保存用户 ID，默认保留 90 天。这一点应当写进商店的隐私声明。

## 2026年9月13日的变更 {#changed-on-2026-09-13}

- 🔴 **自动补全在任何主题上都从未正常工作过，原因是本页当时没有指出的一个问题**。前端请求的是 `aiowc/v1/search/autocomplete` 和 `.../search/results`，而这两个路由都不存在：本模块注册的是 `/smart-search/autocomplete` 和 `/smart-search/results`。无论主题或选择器如何，每个请求都返回 404。这个问题现在已经修复；模块之所以看起来毫无反应，原因很可能是它，而不是 `input_selector`。
- **`input_selector` 不再静默失败**。现在有一条写进文档的后备链，控制台警告会指出属于哪种情况：CSS 无效、换用了后备选择器，或者完全没有匹配到。警告只在开启了 `WP_DEBUG` 的网站上、并且只向能够管理 WooCommerce 的用户显示，因此它会送到能修复问题的人面前，而永远不会被顾客看到。每个后备选择器都要求 `name="s"`（WordPress 的搜索查询变量），因此这条后备链不会绑定到无关的输入框上。
- **九项设置先有了 REST 路由，随后又有了管理界面**。此前它们两者都没有，根本无法读取或写入。现在智能搜索页面上有一个**设置**标签页，和另外两个一样保存在 URL 中。保存后，它会根据存储的响应重新填充自身，因此之后您看到的是被限制后的值（或者在清空 `input_selector` 后恢复的默认值），而不是您输入的内容。

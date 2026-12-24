---
id: search
title: "AJAX 实时搜索"
description: "把 WooCommerce 搜索框换成由模块自己的索引提供的实时结果，支持同义词、拼写容错、权重和点击分析。"
keywords:
  - woocommerce ajax search
  - live product search
  - search synonyms
  - fuzzy search
format: md
---
## 概述 {#overview}

AJAX 实时搜索模块把 WooCommerce 的搜索框换成一个边输入边出结果的搜索框。结果来自模块**自己的索引表**，而不是对文章执行 `LIKE` 查询，因此匹配速度快，索引也可以设置权重。

有三点让它的匹配优于普通搜索。索引分别存储标题、内容、SKU 和分类项，因此商店可以决定搜索哪些内容。**同义词**把顾客输入的词对应到商品目录使用的词。**模糊匹配**可以容忍拼写错误，阈值可以配置。

每次搜索都会连同结果数量一起记录下来；点击某个结果时，这次点击会记到产生它的那次搜索名下，这样才能回答“大家搜了什么、有没有找到”。

它适合商品太多、难以逐一浏览的商店。

它会替换搜索框。[智能商品搜索](/modules/reference/smart-search)是另一个搜索模块：保留主题自带的搜索框，并加上自动补全和热门搜索。

## 可用性 {#availability}

| 项目 | 值 |
| --- | --- |
| 模块键 | `search` |
| 层级 | 高级 |
| 权益键 | `search` |
| 管理标签页 | `search` |
| 启用选项 | `aiowc_module_enabled_search`（开启前为关闭） |
| REST 命名空间 | `aiowc/v1` |

启用模块会创建下文的三张表，并安排索引重建和日志清理任务。

`registerHooks()` 本身不检查许可证；模块注册表会在调用它之前统一执行权益关卡检查。

## 设置 {#settings}

保存在合并的选项行 `aiowc_als_settings` 中。

| 存储键 | 默认值 | 含义 |
| --- | --- | --- |
| `min_chars` | `2` | 输入多少个字符后开始搜索。 |
| `max_results` | `10` | 下拉列表显示多少条结果。 |
| `search_in` | `title,content,sku` | 搜索哪些已索引的字段，以逗号分隔的列表表示。 |
| `fuzzy_enabled` | `true` | 相近但不完全一致的词是否仍算匹配。 |
| `fuzzy_threshold` | `70` | 相近程度至少要达到多少，以相似度百分比表示。 |
| `debounce_ms` | `300` | 每次按键后等待多少毫秒再搜索。 |
| `show_images` | `true` | 结果是否显示商品图片。 |
| `show_prices` | `true` | 结果是否显示价格。 |
| `show_categories` | `true` | 结果是否显示商品所属的分类。 |

`search_in` 是值得弄清楚的一项设置：去掉 `content` 后，搜索会严格得多，通常也更精确，因为一个词出现在长描述的某个角落，不再算作匹配。

## 索引 {#the-index}

每一行索引记录保存对象类型和 ID、标题、内容、SKU 和分类项，以及一个**权重**，因此无需修改商品内容，就能让它在结果中排得更靠前或更靠后。

匹配使用 MySQL 自带的**全文索引**，采用布尔模式，结果按全文相关度得分**乘以该行的权重**排序。SKU 查找和标题查找分别作为前缀查询和子串查询处理，因此顾客输入零件编号时，结果不会受制于基于词语的相关度。这也意味着，模块需要数据库的存储引擎支持在索引表上建立全文索引。

索引是增量维护的：模块挂接 `woocommerce_new_product`、`woocommerce_update_product`、`woocommerce_trash_product` 和 `before_delete_post`，因此在后台编辑过的商品会立即重新索引，而不必等待重建任务。重建任务只是安全网，不是主要机制。

## 同义词 {#synonyms}

一行同义词记录把一个词对应到一组替代词，以 JSON 存储。正是靠它，搜“衣柜”也能找到“衣橱”，顾客对某个商品的叫法也能找到厂家的叫法。同义词通过专门的路由管理。

## 搜索分析 {#search-analytics}

每次搜索都会写入一行，记录搜索词、结果数量、会话，以及已登录时的用户。随后 `POST /search/click` 记录从这次搜索中打开了哪个商品，把结果与搜索词关联起来。

有结果却没人点击的搜索，和没有结果的搜索，是两类不同的问题，在这里可以区分开来。

## 管理界面 {#admin-screen}

**搜索**标签页显示概览和搜索分析，管理同义词，报告索引统计数据，触发重建，并可编辑九项设置。

## REST API 端点 {#rest-api-endpoints}

所有路由都位于 `aiowc/v1` 下，并以 `{ success, data, message }` 封装格式响应。

| 方法 | 路径 | 用途 | 权限 | 必需参数 |
| --- | --- | --- | --- | --- |
| GET | `/search` | 搜索索引（`q`）。 | 公开，有速率限制 | `q` |
| GET | `/search/suggestions` | 针对部分输入的搜索建议。 | 公开，有速率限制 | – |
| POST | `/search/click` | 记录打开了哪个结果。 | 公开，有速率限制 | `log_id`、`product_id` |
| GET | `/search/analytics` | 搜索词、次数和点击率。 | `manage_woocommerce` | – |
| GET | `/search/overview` | 搜索活动摘要。 | `manage_woocommerce` | – |
| GET | `/search/index/stats` | 索引的大小和新鲜度。 | `manage_woocommerce` | – |
| POST | `/search/index/rebuild` | 立即重建索引。 | `manage_woocommerce` | – |
| GET | `/search/synonyms` | 所有同义词。 | `manage_woocommerce` | – |
| POST | `/search/synonyms` | 添加一条同义词。 | `manage_woocommerce` | `term`、`synonyms` |
| DELETE | `/search/synonyms/{id}` | 删除一条同义词。 | `manage_woocommerce` | `id` |
| GET / PATCH / PUT / POST | `/search/settings` | 读取和写入设置。 | `manage_woocommerce` | – |

`/search/click` 是公开写入，这并不常见，但很必要：点击发生在顾客的浏览器中，而且它只携带一个日志 ID 和一个商品 ID。

## WooCommerce 集成 {#woocommerce-integration}

| 钩子 | 模块的作用 |
| --- | --- |
| `get_search_form`、`get_product_search_form` | 用实时搜索表单替换原来的搜索表单。 |
| `woocommerce_before_shop_loop` | 在商品目录上方显示搜索框。 |
| `woocommerce_no_products_found` | 搜索没有结果时提供建议。 |
| `woocommerce_product_query_meta_query` | 把搜索应用到商品查询上。 |
| `woocommerce_new_product`、`_update_product`、`_trash_product`、`before_delete_post` | 让索引与商品目录保持同步。 |
| `the_title` | 显示结果时使用。 |
| `wp_enqueue_scripts`、`wp_footer` | 加载搜索的资源文件和结果容器。 |

模块**没有注册短代码**：搜索框是通过替换 WordPress 自带的搜索表单放置的，而不是插入到某个页面中。

## 数据库结构 {#database-schema}

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_search_index` | 每个商品的可搜索副本：类型和 ID、标题、内容、SKU、分类项，以及权重。 |
| `{prefix}aiowc_search_synonyms` | 词语到替代词的对应关系，以 JSON 存储。 |
| `{prefix}aiowc_search_log` | 每一次搜索：搜索词、结果数量、会话、用户，以及从中点击的商品。 |

## 后台任务 {#background-jobs}

| 钩子 | 执行的工作 |
| --- | --- |
| `aiowc_search_index_rebuild` | 重建整个索引，作为实时更新之外的安全网。 |
| `aiowc_search_log_cleanup` | 清理旧的搜索日志行。 |

两个任务都运行在 Action Scheduler 上。

## 供集成方使用的动作钩子 {#action-hooks-for-integrators}

| 钩子 | 触发时机 |
| --- | --- |
| `aiowc_track_event` | 模块被启用或停用时。 |
| `aiowc_capture_error` | 在索引或搜索过程中捕获到错误时。 |

模块没有提供用于调整相关度或结果排序的过滤器。

## 权益限制 {#entitlement-limits}

`search` 是开关式的授权，不限制索引、同义词或日志行的数量。

## 健康检查 {#health-check}

当模块的数据表缺失或 WooCommerce 未启用时，模块会报告警告；否则报告运行正常。模块被停用时，会报告它已停用。

## 已知不足 {#known-gaps}

- **插件附带两个搜索模块，各自维护自己的索引**。本模块和[智能商品搜索](/modules/reference/smart-search)各有一个独立的索引、一份独立的搜索日志和一个独立的重建任务。同时运行两者，意味着要把商品目录索引两遍，并收集到两份都不完整的顾客搜索记录。商店应当只选其中一个。
- 日志清理任务**没有保留期限设置**：[智能商品搜索](/modules/reference/smart-search)和[高级商品筛选](/modules/reference/filters-advanced)各有一个 `analytics_retention` 设置，而本模块的搜索日志保留多久，并没有作为选项开放出来。
- 搜索词会连同会话 ID 一起保存，对已登录的顾客还会保存用户 ID。这属于可识别个人身份的行为数据，应当写进商店的隐私声明。
- 没有相关度过滤器，因此只能通过每行索引的权重来影响结果排序。
- `weight` 位于索引行上，但没有用于设置它的路由或界面，因此要提升某个商品的排名，只能直接写入这张表。

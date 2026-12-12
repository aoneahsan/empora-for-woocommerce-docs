---
id: seo
title: "SEO 与结构化数据"
description: "按对象设置的元标题和元描述、商品结构化数据、Open Graph 标签、XML 站点地图，以及带 404 记录的重定向。属于免费核心版。"
keywords:
  - woocommerce seo
  - product schema
  - open graph
  - xml sitemap
format: md
---
## 目标 {#goal}

无需另装 SEO 插件，就能为 WooCommerce 商店提供 SEO 基础功能：按对象设置的元标题和元描述、商品结构化数据、Open Graph 标签、XML 站点地图、带 404 记录的重定向，以及指出缺少哪些内容的单页评分。

## 层级与权益 {#tier-and-entitlement}

| 字段 | 值 |
| --- | --- |
| 层级 | **免费核心版** |
| 权益键 | `seo` |
| 管理标签页 | `seo` |
| 模块键 | `seo` |
| 设置前缀 | `aiowc_seo_` |

它是这一组中随免费层级提供的五个模块之一。钩子仍然只在 `aiowc_module_enabled_seo` 为 true 时才会注册。

## 代码的实际作用 {#what-the-code-does}

### 元标签和标题 {#meta-tags-and-titles}

`Frontend/MetaTagHandler.php` 在优先级为 1 的 `wp_head` 上输出元标签，并在优先级 20 上同时通过 `pre_get_document_title` 和 `document_title_parts` 覆盖文档标题。元数据按对象保存，以对象类型和对象 ID 为键，因此商品、文章、页面或分类项都可以各有一套。

### 结构化数据 {#structured-data}

`Frontend/SchemaHandler.php` 在优先级为 5 的 `wp_head` 上输出 JSON-LD，包括 `Product`（内嵌 `Offer`、`Brand` 和 `AggregateRating`）、`Organization`、`WebSite` 和 `BreadcrumbList`。

**它会停用 WooCommerce 自带的同类输出**，以免页面上出现两套相互竞争的数据图：

```php
add_filter('woocommerce_structured_data_product', '__return_empty_array');
add_filter('woocommerce_structured_data_breadcrumblist', '__return_empty_array');
```

如果您还装有另一个同样输出商品结构化数据的 SEO 插件，启用本模块之前最好先了解这一点。

### 站点地图 {#sitemap}

两条重写规则，在 `init` 上添加，在 `template_redirect` 上提供内容：

| URL | 提供的内容 |
| --- | --- |
| `/aiowc-sitemap.xml` | 站点地图索引 |
| `/aiowc-sitemap-{type}-{page}.xml` | 每种对象类型一份分页的站点地图 |

包含哪些文章类型，由 `sitemap_post_types` 设置决定。缓存的站点地图会在 `save_post`、`delete_post`、`edited_term` 和 `delete_term` 上失效，优先级均为 20。

注意文件名：这是插件自己的站点地图，位于 `aiowc-sitemap.xml`，而不是 WordPress 核心的 `wp-sitemap.xml`。

### 重定向和 404 {#redirects-and-404s}

`Frontend/RedirectHandler.php` 在优先级为 1 的 `template_redirect` 上处理重定向，并在优先级 99 上记录 404。它监听 `post_updated`，让固定链接改变时可以生成重定向，并添加一个 `allowed_redirect_hosts` 过滤器，在配置了站外目标时允许跳转过去。每行重定向记录都有自己的 `redirect_type`，因此状态码按每条重定向设置，而不是全局统一。

### 评分 {#score}

`Service/ScoreService.php` 按满分 100 分为对象打分，并给出一个字母等级。检查项包括：元标题长度（30 到 60 个字符）、元描述长度（120 到 160）、是否设置了焦点关键词、关键词是否出现在标题、描述和正文中、正文长度、用于社交分享的特色图片、Open Graph 标签，以及是否有内部链接。

## 设置 {#settings}

通过 `ModuleSettings` 以 `aiowc_seo_` 前缀读取；默认值来自 `SeoModule::defaults()`。其中两项以 JSON 存储。

| 设置 | 默认值 | 含义 |
| --- | --- | --- |
| `enable_schema` | `true` | 输出 JSON-LD 结构化数据 |
| `enable_og` | `true` | 输出 Open Graph 标签 |
| `enable_sitemap` | `true` | 提供 XML 站点地图 |
| `enable_redirects` | `true` | 处理重定向并记录 404 |
| `default_og_image` | 空 | 对象没有图片时使用的图片 |
| `schema_organization` | JSON：网站名称、首页 URL 和一个空的徽标 | `Organization` 数据图节点 |
| `sitemap_post_types` | JSON：`["product","post","page"]` | 站点地图涵盖哪些类型 |
| `auto_redirect_404` | `false` | 记录下来的 404 是否自动变成重定向 |
| `replace_woo_schema` | `true` | 移除 WooCommerce 自带的商品和面包屑结构化数据，只保留本模块的结构化数据 |

## 管理界面 {#admin-screen}

管理标签页为 `seo`。它列出各对象的元数据及其评分，管理重定向，预览某个商品的结构化数据，触发站点地图重新生成，并提供设置表单。

## 数据库结构 {#database-schema}

由 `Schema/DatabaseSchema.php` 创建，结构版本为 `1.0.0`。

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_seo_meta` | 按对象保存的元标题、描述、焦点关键词和评分 |
| `{prefix}aiowc_seo_redirects` | 源 URL、目标 URL 和重定向类型 |

## REST 端点 {#rest-endpoints}

命名空间为 `aiowc/v1`。所有响应都使用共用的封装格式，每个路由都需要管理权限。

### 元数据与评分 {#meta-and-score}

| 方法 | 路径 | 用途 | 必需参数 |
| --- | --- | --- | --- |
| GET | `/seo/meta` | 列出元数据行，可按 `object_type` 筛选，支持分页 | — |
| GET | `/seo/meta/{object_type}/{object_id}` | 读取单个对象的元数据 | — |
| POST | `/seo/meta/{object_type}/{object_id}` | 保存单个对象的元数据 | — |
| DELETE | `/seo/meta/{object_type}/{object_id}` | 删除单个对象的元数据 | — |
| GET | `/seo/score/{object_type}/{object_id}` | 单个对象的评分和各检查项详情 | — |
| GET | `/seo/overview` | 管理界面概览用的汇总数据 | — |

### 重定向 {#redirects}

| 方法 | 路径 | 用途 | 必需参数 |
| --- | --- | --- | --- |
| GET | `/seo/redirects` | 列出重定向，支持分页 | — |
| POST | `/seo/redirects` | 创建一条重定向；`redirect_type` 可选 | `source_url`、`target_url` |
| PUT / PATCH / POST | `/seo/redirects/{id}` | 更新一条重定向 | — |
| DELETE | `/seo/redirects/{id}` | 删除一条重定向 | — |

### 结构化数据、站点地图与设置 {#schema-sitemap-and-settings}

| 方法 | 路径 | 用途 | 必需参数 |
| --- | --- | --- | --- |
| GET | `/seo/schema/preview/{product_id}` | 某个商品将会输出的 JSON-LD | — |
| POST | `/seo/sitemap/regenerate` | 立即重建站点地图 | — |
| GET | `/seo/settings` | 读取设置 | — |
| PUT / PATCH / POST | `/seo/settings` | 更新设置 | — |

## WordPress 与 WooCommerce 集成 {#wordpress-and-woocommerce-integration}

| 钩子 | 优先级 | 效果 |
| --- | --- | --- |
| `wp_head` | 1 | 元标签和 Open Graph |
| `wp_head` | 5 | JSON-LD 结构化数据 |
| `pre_get_document_title` | 20 | 替换文档标题 |
| `document_title_parts` | 20 | 调整标题的组成部分 |
| `woocommerce_structured_data_product` | — | 置空，使 WooCommerce 不再同时输出商品结构化数据 |
| `woocommerce_structured_data_breadcrumblist` | — | 置空，面包屑导航同理 |
| `template_redirect` | 1 | 应用匹配的重定向 |
| `template_redirect` | 99 | 记录 404 |
| `post_updated` | 10 | 察觉固定链接的变化 |
| `init` | — | 添加两条站点地图重写规则 |
| `query_vars` | — | 注册 `aiowc_sitemap` 和 `aiowc_sitemap_page` |
| `save_post` / `delete_post` / `edited_term` / `delete_term` | 20 | 让缓存的站点地图失效 |

没有注册短代码，也没有注册区块。

## 后台任务 {#background-jobs}

两个任务都通过 Action Scheduler 在 `aiowc-seo` 组中运行。

| 钩子 | 计划 | 用途 |
| --- | --- | --- |
| `aiowc_seo_sitemap_regenerate` | 每天，从午夜开始 | 重建站点地图 |
| `aiowc_seo_score_recalculate` | 每周，从周日午夜开始 | 重新计算所有对象的评分 |

## 权益限制 {#entitlement-limits}

`seo` 是免费层级的权益，因此无需高级许可证即可使用这个模块。没有对元数据行、重定向或站点地图条目实施任何上限；站点地图的大小通过分页处理。

## 相关文档 {#related-documentation}

- [模块架构](/reference/architecture)

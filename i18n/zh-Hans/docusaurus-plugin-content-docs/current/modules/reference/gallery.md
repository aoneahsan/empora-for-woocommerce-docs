---
id: gallery
title: "商品图库：视频与 360° 视图"
sidebar_label: "商品图库"
description: "把 WooCommerce 的商品图库换成支持视频和 360 度视图的图库，有自己的排序和替代文字，并可为每个商品选择布局。"
keywords:
  - woocommerce product gallery
  - product video
  - 360 product view
  - gallery layout
format: md
---
## 概述 {#overview}

商品图库模块用自己的图库替换 WooCommerce 的商品图库。新图库还能容纳视频和 360 度展示项目，保留自己的排序和替代文字，并且可以按商品设置布局。YouTube 和 Vimeo 的 URL 会被解析为嵌入代码和缩略图。

它适合商品媒体不止一排静态图片的商店：照片旁边配一段演示视频，一个旋转展示视图，或者某个商品采用与其他商品不同的布局。

## 可用性 {#availability}

| 项目 | 值 |
| --- | --- |
| 模块键 | `gallery` |
| 层级 | 高级 |
| 权益键 | `gallery` |
| 管理标签页 | `gallery`，位于**商品体验**下 |
| 启用选项 | `aiowc_module_enabled_gallery`（开启前为关闭） |
| REST 命名空间 | `aiowc/v1` |

启用模块会创建下文的两张表，写入默认值，并安排缩略图清理任务。

## 设置 {#settings}

全店默认值，保存在合并的选项行 `aiowc_gal_settings` 中；旧版按键存储的选项 `aiowc_gal_<key>` 会在首次读取时迁移过来。

| API 名称 | 存储键 | 默认值 | 含义 |
| --- | --- | --- | --- |
| `enableZoom` | `enable_zoom` | `true` | 主图支持放大。 |
| `enableLightbox` | `enable_lightbox` | `true` | 在灯箱中打开媒体。 |
| `enableVideo` | `enable_video` | `true` | 允许图库中包含视频项目。 |
| `enable360` | `enable_360` | `false` | 允许 360 度展示项目。 |
| `thumbnailPosition` | `thumbnail_position` | `bottom` | 缩略图条的位置：`bottom`、`top`、`left` 或 `right`。 |
| `galleryLayout` | `gallery_layout` | `slider` | 全店默认布局。 |
| `zoomType` | `zoom_type` | `inner` | `inner`、`window` 或 `lens`。 |
| `lightboxAnimation` | `lightbox_animation` | `fade` | `fade`、`slide` 或 `zoom`。 |
| `videoAutoplay` | `video_autoplay` | `false` | 嵌入的视频是否自动播放。 |
| `thumbnailsPerRow` | `thumbnails_per_row` | `4` | 缩略图条中每行显示的缩略图数量。 |

商品可以通过按商品设置的路由覆盖布局，并拥有自己的选项；这些记录保存在一张单独的表中，每个商品唯一对应一行。

## 媒体项目 {#media-items}

每个项目都属于一个商品，带有类型、媒体 URL、可选的缩略图 URL、替代文字、排序和一块 JSON 格式的选项数据。类型只能是 `image`、`video` 或 `360`，由列定义强制保证。

视频 URL 支持解析 YouTube（watch、embed、短链接和 Shorts 格式）和 Vimeo。服务会提取视频 ID，按请求的尺寸生成嵌入代码（可选自动播放），并为项目确定缩略图。

## 管理界面 {#admin-screens}

### 插件管理标签页 {#plugin-admin-tab}

**图库**标签页中是全店设置表单：布局、缩略图位置和数量、放大的开关及其类型、灯箱的开关及其动画、视频和 360 度支持，以及视频自动播放。它通过设置路由保存。

### 商品编辑界面 {#product-edit-screen}

模块会在商品编辑器的侧栏中添加一个**增强商品图库**元框，列出商品的媒体，并提供添加、移除和按商品设置布局的控件。它在 `save_post_product` 触发时保存。

## REST API 端点 {#rest-api-endpoints}

所有路由都位于 `aiowc/v1` 下，需要 `manage_woocommerce` 权限，通过 cookie 进行身份验证的请求还需要 REST nonce；唯一的例外是读取商品媒体的路由，它对外开放，并限制为每分钟 120 次请求。

| 方法 | 路径 | 用途 | 必需参数 |
| --- | --- | --- | --- |
| GET | `/gallery/products/{product_id}/media` | 商品的图库项目。公开读取。 | `product_id` |
| POST | `/gallery/products/{product_id}/media` | 添加项目；接受 `media_type`、`thumbnail_url`、`alt_text`、`sort_order`。 | `product_id`、`media_url` |
| PUT / PATCH / POST | `/gallery/media/{id}` | 更新项目的 URL、缩略图、替代文字或位置。 | `id` |
| DELETE | `/gallery/media/{id}` | 删除项目。 | `id` |
| PUT / PATCH / POST | `/gallery/products/{product_id}/reorder` | 重新排列商品的项目。 | `product_id`、`order` |
| GET | `/gallery/products/{product_id}/settings` | 读取商品自己的图库设置。 | `product_id` |
| POST | `/gallery/products/{product_id}/settings` | 更新这些设置；接受 `layout`。 | `product_id` |
| GET | `/gallery/settings` | 读取上述全店设置。 | – |
| POST | `/gallery/settings` | 更新上述全店设置。 | – |

## WooCommerce 集成 {#woocommerce-integration}

在 `wp-admin` 中会跳过店面处理程序，而管理处理程序只在那里运行。

| 钩子 | 优先级 | 模块的作用 |
| --- | --- | --- |
| `wp_enqueue_scripts` | 10 | 加载图库资源。 |
| `woocommerce_single_product_image_thumbnail_html` | 10 | 过滤 WooCommerce 自己的缩略图标记。 |
| `woocommerce_before_single_product_summary` | 5 | 用本模块的图库替换默认图库。 |
| `add_meta_boxes` | 10 | 在商品编辑器中添加图库元框。 |
| `save_post_product` | 10 | 保存元框内容。 |
| `admin_enqueue_scripts` | 10 | 加载元框所需的资源。 |

模块不注册任何短代码或区块。

## 数据库结构 {#database-schema}

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_gallery_media` | 图库项目：商品、类型（`image`、`video`、`360`）、媒体 URL、缩略图 URL、排序、替代文字、选项 JSON。 |
| `{prefix}aiowc_gallery_settings` | 按商品设置的布局和选项，每个商品一行。 |

## 后台任务 {#background-jobs}

| 钩子 | 间隔 | 组 | 执行的工作 |
| --- | --- | --- | --- |
| `aiowc_gallery_thumbnail_cleanup` | 24 小时 | `aiowc-gallery` | 删除没有任何图库项目引用的已生成缩略图。 |

## 权益限制 {#entitlement-limits}

`gallery` 是开关式的授权，许可证不限制媒体项目或商品的数量。`thumbnailsPerRow` 是显示设置，并不限制一个商品可以拥有多少媒体。

## 健康检查 {#health-check}

当模块的数据表缺失或 WooCommerce 未启用时，模块会报告警告；否则报告运行正常。

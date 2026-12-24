---
id: reviews
title: "评价增强"
description: "扩展 WooCommerce 评价，而不是取而代之：优点与缺点、分项评分、推荐标记和照片，都附加在 WordPress 评论上。"
keywords:
  - woocommerce reviews
  - verified purchase
  - review photos
  - sub-ratings
format: md
---
## 目标 {#goal}

扩展 WooCommerce 自带的商品评价，而不是取而代之。评价仍然是一条 WordPress 评论；这个模块给它附加结构化的额外内容（优点与缺点、分项评分、推荐标记、照片和视频、“有用”投票，以及商店回复），并在评价列表上方显示评分摘要。

## 层级与权益 {#tier-and-entitlement}

| 字段 | 值 |
| --- | --- |
| 层级 | **免费核心版** |
| 权益键 | `reviews` |
| 管理标签页 | `reviews` |
| 模块键 | `reviews` |
| 设置前缀 | `aiowc_rev_` |

它是这一组中随免费层级提供的五个模块之一，其余都属于高级模块。钩子仍然只在 `aiowc_module_enabled_reviews` 为 true 时才会注册。

## 代码的实际作用 {#what-the-code-does}

- 在 WooCommerce 评价表单中添加额外字段，并在 `comment_post` 时保存到这条评论上。
- 在商品的评价列表上方显示评分摘要。
- 通过 `comment_text` 过滤器，在评价正文中插入“已验证购买”徽章。
- 在每条评价的正文之后显示评价媒体和“有用”投票按钮。
- 按评价记录“有用”投票，并提供一个返回某个商品最有用评价的端点。
- 商店回复保存在评价上，带有自己的时间戳。
- 媒体审核：除非开启了 `auto_approve_media`，否则上传的媒体要等待批准；商店可以列出、批准或删除它们。
- 评价评论被删除时，模块为它保存的记录行也会一并删除（`delete_comment`）。

### 每条评价保存的结构化字段 {#structured-fields-stored-per-review}

`pros`、`cons`、`quality_rating`、`value_rating`、`features_rating` 和 `recommended`。

### 媒体上传的处理 {#media-upload-handling}

上传交给 WordPress 的媒体处理函数 `wp_handle_upload()`。类型检查用 `wp_check_filetype_and_ext()` 针对磁盘上的实际字节进行，而不是依据客户端提供的 `Content-Type`；只接受 `image/jpeg`、`image/png`、`image/gif`、`image/webp` 和 `video/mp4`。传给 WordPress 的是经过验证的类型。

## 设置 {#settings}

各自独立的选项，均以 `aiowc_rev_` 为前缀，在 `admin_init` 上注册到 `aiowc_reviews` 组中。默认值来自 `ReviewsModule::getDefaultSettings()`。

| 选项（`aiowc_rev_` + 键） | 默认值 | 含义 |
| --- | --- | --- |
| `enable_pros_cons` | `true` | 提供优点与缺点字段 |
| `enable_sub_ratings` | `true` | 提供质量、性价比和功能三项评分 |
| `enable_recommendations` | `true` | 提供“would recommend”（愿意推荐）标记 |
| `enable_voting` | `true` | 提供“有用”投票 |
| `enable_photos` | `true` | 接受照片上传 |
| `enable_videos` | `false` | 接受视频上传 |
| `auto_approve_media` | `false` | 上传的媒体无需审核即发布 |
| `max_photos` | `5` | 每条评价允许的照片数量 |
| `enable_reminders` | `true` | 发送评价提醒邮件 |
| `reminder_days` | `7` | 下单后多少天发送提醒 |
| `auto_hide_reports` | `5` | 举报达到多少次时自动隐藏评价 |
| `verified_badge_only` | `false` | 只显示已验证购买者的评价 |

## 管理界面 {#admin-screen}

管理标签页为 `reviews`。共有三个标签页，当前打开的标签页保存在 URL 哈希的 `reviewsTab` 中：

- **概览**：评价动态。
- **评价媒体**：媒体审核队列，可以批准和删除。
- **设置**：上述选项。

## 数据库结构 {#database-schema}

由 `Schema/DatabaseSchema.php` 创建，结构版本为 `1.0.0`。评价本身仍是 WordPress 评论；这些表只存放额外内容。

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_reviews_meta` | 优点、缺点、分项评分和推荐标记，以评论 ID 为键 |
| `{prefix}aiowc_reviews_votes` | “有用”投票和举报 |
| `{prefix}aiowc_reviews_media` | 上传的照片和视频，及其审核状态 |

## REST 端点 {#rest-endpoints}

命名空间为 `aiowc/v1`。这些端点直接返回响应主体，不使用共用的封装格式。

### 公开与顾客 {#public-and-customer}

| 方法 | 路径 | 用途 | 必需参数 | 权限 |
| --- | --- | --- | --- | --- |
| GET | `/products/{product_id}/reviews/summary` | 某个商品的评分摘要 | `product_id` | 公开读取，有速率限制 |
| GET | `/products/{product_id}/reviews/helpful` | 最有用的评价，最多 `limit` 条 | `product_id` | 公开读取，有速率限制 |
| GET | `/reviews/{id}` | 读取单条评价的额外内容 | `id` | 公开读取，有速率限制 |
| POST | `/reviews/{id}/vote` | 投一张“有用”票或提交一次举报；`reason` 可选 | `id`、`vote_type` | 公开写入检查 |
| POST | `/reviews/{id}/meta` | 保存优点、缺点、分项评分和推荐标记 | `id` | 评价作者 |
| POST | `/reviews/{id}/media` | 上传一张照片或一段视频 | `id` | 评价作者 |

### 商店 {#shop}

权限：管理员。

| 方法 | 路径 | 用途 | 必需参数 |
| --- | --- | --- | --- |
| POST | `/reviews/{id}/reply` | 发布商店对某条评价的回复 | `id`、`reply` |
| GET | `/reviews/media` | 媒体队列，可按 `status` 筛选，最多 `limit` 条 | — |
| POST | `/reviews/media/{id}/approve` | 批准一个媒体项目 | `id` |
| GET | `/reviews/summary` | 整个商店的评分汇总。 | — |
| DELETE | `/reviews/media/{id}` | 删除一个媒体项目 | `id` |
| GET | `/reviews/settings` | 读取设置 | — |
| POST | `/reviews/settings` | 更新设置 | — |

## WooCommerce 与 WordPress 集成 {#woocommerce-and-wordpress-integration}

| 钩子 | 效果 |
| --- | --- |
| `woocommerce_before_single_product_reviews` | 显示评分摘要 |
| `woocommerce_product_review_comment_form_args` | 调整评价表单的参数 |
| `comment_form_before_fields` | 在表单中加入扩展字段 |
| `comment_post` | 把扩展字段保存到新评论上 |
| `comment_text` | 添加“已验证购买”徽章 |
| `woocommerce_review_after_comment_text` | 显示评价媒体和投票按钮 |
| `wp_enqueue_scripts` | 加载模块的资源文件 |
| `delete_comment` | 删除已删除评价对应的模块记录行 |

没有注册短代码，也没有注册区块。

## 后台任务 {#background-jobs}

两个任务都通过 Action Scheduler 在 `aiowc-reviews` 组中运行。

| 钩子 | 计划 | 用途 |
| --- | --- | --- |
| `aiowc_reviews_moderation` | 每小时 | 隐藏举报次数达到 `auto_hide_reports` 的评价；发给商店的通知有频率限制，每条评价每天最多一次 |
| `aiowc_reviews_send_reminders` | 每天，首次运行在 10:00 | 在顾客下单 `reminder_days` 天后发邮件，请对方写评价 |

## 权益限制 {#entitlement-limits}

`reviews` 是免费层级的权益，因此无需高级许可证即可使用这个模块。`max_photos` 是每条评价的设置，而不是许可证限制；也没有对评价、投票或媒体总量实施任何上限。

## 相关文档 {#related-documentation}

- [模块架构](/reference/architecture)

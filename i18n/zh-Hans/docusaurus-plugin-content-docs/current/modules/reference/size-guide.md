---
id: size-guide
title: "尺码指南与测量"
description: "在商品页面显示尺码表，并根据顾客输入的身体尺寸推荐尺码，减少因尺码不合适造成的退货。"
keywords:
  - woocommerce size guide
  - size chart
  - fit recommendation
  - reduce returns
format: md
---
## 目标 {#goal}

在商品页面显示尺码表，并根据顾客输入的尺寸推荐尺码，减少因尺码不合适造成的退货。尺码指南按商品分类分配，以公制或英制单位保存，读取时再进行换算。

## 层级与权益 {#tier-and-entitlement}

| 字段 | 值 |
| --- | --- |
| 层级 | 高级 |
| 权益键 | `size-guide` |
| 管理标签页 | `size-guide` |
| 模块键 | `size-guide` |
| 设置前缀 | `aiowc_sg_` |

只有当 `aiowc_module_enabled_size-guide` 为 true，并且许可证允许 `size-guide` 权益时，钩子才会注册。

## 代码的实际作用 {#what-the-code-does}

- 尺码指南，每个都有名称、别名、分类、单位制和启用标志。
- 属于某个指南的尺码表：顾客查看的一行行尺寸数据。
- 尺码推荐：顾客提交身体尺寸，`Service/RecommendationService.php` 把它们统一换算成指南的单位制，为尺码表的每一行打分，并返回最接近的一行。
- 读取和推荐时都会在 `metric` 与 `imperial` 之间换算单位，因此用一种单位制编写的指南，也可以用另一种单位制显示。
- 推荐记录会关联到用户 ID 或会话 ID，分析端点报告的正是这些记录。
- 指南显示在商品摘要中，也可以通过短代码放在任何位置。

## 管理界面只是一个静态样稿 {#the-admin-screen-is-a-static-mock-up}

**尺码指南**标签页显示一个固定的标题、一个**创建尺码指南**按钮，以及一张只有一行的表格，其中是写死的值“Apparel (Standard)”（标准服装）和“T-Shirts, Hoodies, Jackets”（T 恤、连帽衫、夹克），还有一个**编辑表格**按钮。

这些都没有接通。该文件中没有 `onClick` 处理程序，没有 Effect，也没有 API 调用；管理应用中根本没有 `api/size-guide` 客户端。显示的那一行不是从数据库读取的，按钮也不起任何作用。模块清单把这一点记为 `admin page named inert by the August audit`。

下文的 REST 端点已经注册并且可以正常工作，店面和其他任何客户端都可以使用它们；但**在这个版本中，无法在插件的管理界面中创建或编辑尺码指南**。

## 设置 {#settings}

四项设置一起保存在一个数组选项 `aiowc_sg_settings` 中，只在激活时、且该选项为空时写入。四项都会被读取。

| 设置 | 默认值 | 含义 |
| --- | --- | --- |
| `enable_size_guide` | `true` | 商品页面尺码指南的总开关 |
| `show_popup` | `true` | 指南是否在商品页面上以弹窗形式打开。商品页面要显示指南，这一项和 `enable_size_guide` 都必须开启 |
| `enable_recommendations` | `true` | 是否提供基于尺寸的推荐 |
| `unit_system` | `metric` | 显示时默认使用的单位制 |

## 数据库结构 {#database-schema}

由 `Schema/SizeGuideSchema.php` 创建，结构版本为 `1.0.0`。

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_size_guides` | 指南本身：名称、别名、分类、单位制、启用标志 |
| `{prefix}aiowc_size_charts` | 属于某个指南的尺码表行 |
| `{prefix}aiowc_size_recommendations` | 已做出的推荐，以用户或会话为键 |

## REST 端点 {#rest-endpoints}

命名空间为 `aiowc/v1`。所有响应都使用共用的封装格式。

| 方法 | 路径 | 用途 | 必需参数 | 权限 |
| --- | --- | --- | --- | --- |
| GET | `/size-guides` | 列出指南，可按 `category_id` 筛选 | — | 公开读取，有速率限制 |
| GET | `/size-guides/{id}` | 读取单个指南及其尺码表，可选择换算为 `unit_system` | `id` | 公开读取，有速率限制 |
| POST | `/size-guides` | 创建一个指南；还接受 `slug`、`category_id`、`unit_system`、`is_active` | `name` | 管理 |
| PUT / PATCH / POST | `/size-guides/{id}` | 更新一个指南 | `id` | 管理 |
| DELETE | `/size-guides/{id}` | 删除一个指南 | `id` | 管理 |
| POST | `/size-guides/{id}/recommend` | 根据提交的尺寸推荐尺码 | `id`、`product_id` | 公开写入检查 |
| GET | `/size-guides/analytics` | 推荐的统计数据 | — | 管理 |

## WooCommerce 集成 {#woocommerce-integration}

| 钩子 | 优先级 | 效果 |
| --- | --- | --- |
| `woocommerce_single_product_summary` | 25 | 显示商品所属分类的尺码指南 |

### 短代码 {#shortcode}

| 短代码 | 用途 |
| --- | --- |
| `[aiowc_size_guide]` | 显示一个尺码指南 |

没有注册区块，模块也没有挂接任何订单、购物车或邮件动作。

## 后台任务 {#background-jobs}

| 钩子 | 计划 | 用途 |
| --- | --- | --- |
| `aiowc_size_guide_cleanup` | 每天，使用 WordPress 的 cron 调度器 | 清理超过 90 天的推荐记录行 |

任务自身的注释提到，它原本想按月运行；但 WordPress 没有内置的 `monthly` 计划，所以它改为每天运行，并按记录的存在时间清理。90 天的期限是一个常量，而不是设置。

## 权益限制 {#entitlement-limits}

`size-guide` 权益控制整个模块。除了 90 天的清理之外，没有对指南、尺码表或推荐实施任何上限。

## 相关文档 {#related-documentation}

- [模块架构](/reference/architecture)

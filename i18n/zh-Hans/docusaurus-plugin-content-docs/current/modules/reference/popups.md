---
id: popups
title: "弹窗与离开意图挽留"
description: "在店面上显示带有您自己内容的弹窗，设置离开意图等触发条件和定向规则，并统计每个弹窗的展示和转化。"
keywords:
  - woocommerce popups
  - exit intent
  - popup targeting
  - conversion tracking
format: md
---
## 目标 {#goal}

在店面上显示定向弹窗，并衡量它是否奏效。弹窗以记录的形式存储，各自带有内容、设计、一组触发条件和定向规则；店面会向插件查询哪些弹窗适用于当前页面，然后把它们显示出来。每一次展示和转化都会记录下来，同一个弹窗的两个变体还可以相互对比测试。

## 层级与权益 {#tier-and-entitlement}

| 字段 | 值 |
| --- | --- |
| 层级 | 高级 |
| 权益键 | `popups` |
| 管理标签页 | `popups` |
| 模块键 | `popups` |
| 设置前缀 | `aiowc_pop_` |

只有当 `aiowc_module_enabled_popups` 为 true，并且许可证允许 `popups` 权益时，钩子才会注册。

## 代码的实际作用 {#what-the-code-does}

- 弹窗记录，包含名称、类型、内容、设计数据、触发条件列表、定向规则，以及默认为 `draft` 的状态。
- 六种触发类型，白名单位于 `Service/TriggerService.php`：`exit_intent`、`time_delay`、`scroll_depth`、`click`、`page_load` 和 `inactivity`。每个触发条件都可以带一个整数值：对延迟或无操作时长来说是秒数，对滚动深度来说是百分比。
- 定向在服务器端由 `Service/TargetingService.php` 评估，依据五组规则：页面 URL 片段、商品或文章分类、设备、用户角色，以及排除的路径。排除规则先于包含规则执行，因此被排除的路径总是优先。
- 在购物车和结账页面屏蔽弹窗：`disable_on_cart_checkout` 开启时，凡是包含 `/cart` 或 `/checkout` 的 URL，都会在读取规则之前直接返回。
- 按调用方提供的会话 ID 记录展示和转化。
- A/B 测试：变体附属于某个弹窗，每天运行的任务会用比例的正态近似 z 检验、以 0.95 的置信度阈值选出胜出的变体，并结束落败的变体。

## 设置 {#settings}

通过 `ModuleSettings` 以 `aiowc_pop_` 前缀读取；默认值为 `PopupsModule::DEFAULTS`。

| 设置 | 默认值 | 含义 |
| --- | --- | --- |
| `enable_popups` | `true` | 店面弹窗显示的总开关 |
| `disable_on_cart_checkout` | `true` | 在购物车和结账 URL 上屏蔽所有弹窗 |
| `enable_mobile_popups` | `true` | 弹窗能否在移动设备上显示 |
| `frequency_days` | `7` | 同一访客再次看到弹窗之前相隔的天数 |
| `max_popups_per_session` | `1` | 一次访客会话中最多显示的弹窗数 |

## 管理界面 {#admin-screen}

管理标签页为 `popups`。这个界面管理弹窗列表和弹窗编辑器（内容、设计、触发条件和定向规则），并读取每个弹窗的分析端点。

## 数据库结构 {#database-schema}

由 `Schema/PopupsSchema.php` 创建，结构版本为 `1.0.0`。

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_popups` | 弹窗本身：`name`、`popup_type`、`content`、`design`、`triggers`、`rules`、`status` |
| `{prefix}aiowc_popup_displays` | 每次展示一行，用于统计展示次数 |
| `{prefix}aiowc_popup_conversions` | 每次转化一行，带有类型和可选的数据负载 |
| `{prefix}aiowc_popup_ab_tests` | 属于某个弹窗的变体，以及它们的结束时间戳 |

`content`、`design`、`triggers` 和 `rules` 以 JSON 文本形式存储。

## REST 端点 {#rest-endpoints}

命名空间为 `aiowc/v1`。所有响应都使用共用的封装格式。

### 管理 {#management}

权限：管理。

| 方法 | 路径 | 用途 | 必需参数 |
| --- | --- | --- | --- |
| GET | `/popups` | 列出弹窗，可按 `status` 和 `popup_type` 筛选，支持分页 | — |
| POST | `/popups` | 创建一个弹窗 | — |
| GET | `/popups/{id}` | 读取一个弹窗 | `id` |
| PUT / PATCH / POST | `/popups/{id}` | 更新一个弹窗 | `id` |
| DELETE | `/popups/{id}` | 删除一个弹窗 | `id` |
| POST | `/popups/{id}/ab-test` | 添加一个 A/B 变体 | `id`、`variant_name` |
| GET | `/popups/{id}/analytics` | 展示次数、转化次数和各变体的数据 | `id` |
| GET / PATCH / PUT / POST | `/popups/settings` | 读取和写入模块设置。 | — |

### 店面 {#storefront}

| 方法 | 路径 | 用途 | 必需参数 | 权限 |
| --- | --- | --- | --- | --- |
| GET | `/popups/active` | 与当前 `url`、`post_id` 和 `device` 匹配的弹窗 | — | 公开读取，有速率限制 |
| POST | `/popups/{id}/display` | 记录一次展示 | `id`、`session_id` | 公开写入检查 |
| POST | `/popups/{id}/convert` | 记录一次转化 | `id`、`session_id`、`conversion_type` | 公开写入检查 |

## WordPress 与 WooCommerce 集成 {#wordpress-and-woocommerce-integration}

| 钩子 | 效果 |
| --- | --- |
| `wp_enqueue_scripts` | 加载弹窗的资源文件 |
| `wp_footer` | 输出客户端脚本读取的引导数据 |

模块不挂载任何 WooCommerce 订单、商品或邮件动作，也不注册任何短代码或区块。它唯一与 WooCommerce 相关的行为，就是上文所述的在购物车和结账 URL 上屏蔽弹窗。

### 发出的动作 {#emitted-action}

| 动作 | 触发时机 |
| --- | --- |
| `aiowc_popup_ab_winner_picked` | 每日任务选出胜出的变体时；接收弹窗 ID 和胜出变体的 ID |

## 后台任务 {#background-jobs}

两个任务都通过 WordPress 的 cron 调度器每天运行一次。

| 钩子 | 用途 |
| --- | --- |
| `aiowc_popups_cleanup` | 清理超过 30 天的展示记录行。保留期是一个常量，不是一项设置 |
| `aiowc_popups_ab_winner` | 检查正在进行的 A/B 测试，一旦某个变体达到 0.95 的置信度，就结束落败的变体 |

## 权益限制 {#entitlement-limits}

`popups` 权益控制整个模块。按访客计算的上限（`frequency_days` 和 `max_popups_per_session`）属于设置，而不是许可证限制；模块对弹窗的数量也没有任何上限。

## 相关文档 {#related-documentation}

- [模块架构](/reference/architecture)

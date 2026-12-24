---
id: multi-step-checkout
title: "分步结账"
description: "把 WooCommerce 经典结账页拆成边填边保存的步骤，逐步验证，恢复未完成的进度，并可附带推荐一件商品。"
keywords:
  - woocommerce multi step checkout
  - checkout steps
  - save checkout progress
  - order bump
format: md
---
## 概述 {#overview}

分步结账模块把 WooCommerce 的单页结账拆分为一系列步骤，默认依次为 Cart（购物车）、Shipping（配送）、Payment（付款）和 Review（核对订单），顾客每完成一步，进度就会保存下来。顾客离开后再回来，会回到之前到达的步骤，已经填写的内容也都还在。

由于每个步骤都单独验证，顾客会在出问题的那一步就得到提示，而不是在提交时一下子看到所有错误。

模块还带有两项提升转化的功能：在付款步骤旁显示的信任徽章，以及**结账加购**，即在结账过程中推荐的单个商品。

它适合结账流程较长的商店，在这种情况下，一张长表单很容易让顾客中途离开。

## 可用性 {#availability}

| 项目 | 值 |
| --- | --- |
| 模块键 | `multi-step-checkout` |
| 层级 | 高级 |
| 权益键 | `multi-step-checkout` |
| 管理标签页 | `multi-step-checkout` |
| 启用选项 | `aiowc_module_enabled_multi-step-checkout`（开启前为关闭） |
| REST 命名空间 | `aiowc/v1` |

启用模块会创建下文的两张表，写入默认设置，并安排会话清理任务。

当许可证没有授予 `multi-step-checkout` 时，`registerHooks()` 会提前返回。

## 设置 {#settings}

保存在合并的选项行 `aiowc_msc_settings` 中。

| 存储键 | 默认值 | 含义 |
| --- | --- | --- |
| `enable_multi_step` | `true` | 是否把结账拆分为多个步骤。 |
| `step_labels` | `['Cart','Shipping','Payment','Review']` | 进度指示器中显示的四个步骤名称。 |
| `show_trust_badges` | `true` | 是否显示信任徽章。 |
| `trust_badges` | Secure Checkout（lock） | 徽章本身：每个徽章各有一个标签和一个图标名称。 |
| `order_bump_product_id` | `0` | 作为结账加购推荐的商品。`0` 表示不推荐。 |
| `session_ttl_days` | `30` | 已保存的结账会话保留多少天。 |

## 步骤与进度保存 {#steps-and-saved-progress}

顾客每完成一步，这一步就会保存到模块的会话表中，以会话 ID 为键；如果顾客已登录，还会以其用户 ID 为键。`GET /checkout/restore` 返回的正是保存下来的步骤数据和到达的最后一步，因此进度指示器和表单都会回到顾客离开时的位置。

会话带有根据 `session_ttl_days` 计算出的过期时间，过期后由清理任务删除。

## 步骤字段 {#step-fields}

模块有自己的字段表，因此可以把字段分配到特定的步骤，每个字段都有自己的标签、类型、必填标志、选项、验证规则和排序。正是靠这一点，才能让一个字段出现在第 2 步，而不是结账表单原本会放它的位置。

## 结账加购 {#order-bump}

当 `order_bump_product_id` 指定了一个商品时，该商品会通过 `woocommerce_review_order_before_payment` 推荐出来，也就是出现在付款区旁边、顾客即将下单的那一刻。只有一个商品，而不是一份列表。

## 管理界面 {#admin-screen}

**分步结账**标签页用于编辑步骤名称、信任徽章、结账加购商品和会话保留时长，并管理各个步骤的字段。

## REST API 端点 {#rest-api-endpoints}

所有路由都位于 `aiowc/v1` 下，并以 `{ success, data, message }` 封装格式响应。

| 方法 | 路径 | 用途 | 权限 | 必需参数 |
| --- | --- | --- | --- | --- |
| GET | `/checkout/steps/fields` | 所有步骤字段的定义。 | `manage_woocommerce` | – |
| POST | `/checkout/steps/fields` | 创建一个步骤字段。 | `manage_woocommerce` | – |
| PATCH | `/checkout/steps/fields/{id}` | 更新一个步骤字段。 | `manage_woocommerce` | `id` |
| DELETE | `/checkout/steps/fields/{id}` | 删除一个步骤字段。 | `manage_woocommerce` | `id` |
| GET / PATCH / PUT / POST | `/checkout/steps/settings` | 读取和写入模块设置。 | `manage_woocommerce` | – |
| POST | `/checkout/save-step` | 保存顾客在某一步的进度。 | 需要 nonce，有速率限制 | – |
| POST | `/checkout/validate-step` | 验证单个步骤，但不提交订单。 | 需要 nonce，有速率限制 | – |
| GET | `/checkout/restore` | 恢复已保存会话的步骤和数据。 | 公开，有速率限制 | – |

这些路由位于 `/checkout/steps/` 之下，另外就是三个步骤动词路由；而独立的[自定义结账字段](/modules/reference/checkout)模块拥有 `/checkout/fields` 和 `/checkout/settings`，因此两者互不遮蔽。

## WooCommerce 集成 {#woocommerce-integration}

| 钩子 | 模块的作用 |
| --- | --- |
| `woocommerce_before_checkout_form` | 在表单上方绘制步骤进度指示器。 |
| `woocommerce_checkout_fields` | 把配置好的字段分配到各自的步骤。 |
| `woocommerce_checkout_process` | 跨所有步骤验证提交的内容。 |
| `woocommerce_review_order_before_payment` | 显示信任徽章和结账加购商品。 |
| `wp_enqueue_scripts` | 加载步骤导航和进度保存所需的资源文件。 |

## 数据库结构 {#database-schema}

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_checkout_sessions` | 保存的进度：会话 ID、已登录时的顾客、步骤数据、到达的最后一步，以及过期时间。 |
| `{prefix}aiowc_msc_checkout_fields` | 步骤字段定义：键、标签、类型、所属步骤、必填标志、选项、验证规则、排序、启用标志。 |

字段表带有 `msc_` 前缀，因为更简单的那个表名属于独立的[自定义结账字段](/modules/reference/checkout)模块。

## 后台任务 {#background-jobs}

| 钩子 | 间隔 | 执行的工作 |
| --- | --- | --- |
| `aiowc_checkout_cleanup_sessions` | 每天 | 删除已过期的保存会话。 |

这个任务运行在 WP-Cron 上，首次运行安排在模块启用一小时之后。

## 供集成方使用的动作钩子 {#action-hooks-for-integrators}

| 钩子 | 触发时机 |
| --- | --- |
| `aiowc_track_event` | 模块被启用或停用时。 |

## 权益限制 {#entitlement-limits}

`multi-step-checkout` 是开关式的授权，不限制步骤字段或已保存会话的数量。结账加购只有**一个**商品，这是有意的设计，而不是许可证施加的限制。

## 健康检查 {#health-check}

当模块的数据表缺失或 WooCommerce 未启用时，模块会报告警告；否则报告运行正常。模块被停用时，会报告它已停用。

## 已知不足 {#known-gaps}

- **有两个模块会过滤 `woocommerce_checkout_fields`**：本模块和[自定义结账字段](/modules/reference/checkout)。两者都启用时，它们会修改同一个字段数组，而没有任何机制协调结果，也不会提示两者同时处于启用状态。
- 步骤数由默认名称固定为四个；这项设置只能重命名步骤，不能增加或删除步骤。
- 结账加购只是一个商品 ID，没有任何定向条件：无论购物车里有什么，都会向每位顾客推荐它。
- 已保存的会话会存储顾客填写的内容，直到过期为止，默认为 30 天。这是静态存储的结账数据，商店在确定自己的数据保留和隐私做法时，应当把它考虑在内。

## 2026年12月12日的变更 {#changed-on-2026-12-12}

`Money-Back Guarantee` 信任徽章不再作为默认徽章提供；默认只有 **Secure Checkout**。

---
id: dynamic-pricing
title: "动态定价：免费的价格规则"
sidebar_label: "动态定价"
description: "免费核心的定价引擎，三种工具合一：改变商品价格的规则、整个购物车的折扣，以及满足条件后添加的赠品。"
keywords:
  - woocommerce dynamic pricing
  - cart discount rules
  - free gift rule
  - automatic discounts
format: md
---
## 概述 {#overview}

动态定价是免费核心版的八个模块之一。它应用改变顾客付款金额的规则，方式有三种，各不相同：调整**商品价格**、应用**购物车级别的折扣**，或者在满足规则条件时向购物车添加**免费赠品**。

这三种是真正不同的机制。商品价格规则会过滤 WooCommerce 的价格读取函数，因此新价格会出现在所有显示价格的地方：商品列表、商品页面、变体价格、购物车行。购物车折扣是购物车合计中的一笔负费用。赠品规则把商品放进购物车，并按模块的条件、而不是顾客的意愿让它留在那里。

它是免费核心版的定价引擎，所有套餐都可以使用。

如需按顾客角色设置数量阶梯，并带有折扣徽章和价格缓存，高级模块[动态定价规则](/modules/reference/dynamic-pricing-rules)做得更深入，但只作用于商品价格。

## 可用性 {#availability}

| 项目 | 值 |
| --- | --- |
| 模块键 | `dynamic_pricing` |
| 层级 | **免费**，属于免费核心版 |
| 权益键 | `dynamic_pricing` |
| 管理标签页 | `dynamic-pricing` |
| 启用选项 | `aiowc_module_enabled_dynamic_pricing`（开启前为关闭） |
| REST 命名空间 | `aiowc/v1` |

启用模块会创建下文的两张表，并安排清理任务。

`registerHooks()` 自己不检查许可证，也不读取任何启用设置：它会无条件注册 REST 路由、三个应用器、前端处理程序和任务监听器。由于属于免费层级，权益检查本来就会在所有套餐上授予它。

## 设置 {#settings}

两项模块级设置合并保存在选项 `aiowc_dyp_settings` 中，首次加载时写入默认值：

| 键 | 默认值 | 作用 |
| --- | --- | --- |
| `conflict_strategy` | `highest_priority` | 多条规则同时匹配时如何协调：`highest_priority`、`first`、`best_discount` 或 `stack_all`。 |
| `usage_retention_days` | `90` | 使用记录保留多长时间，范围为 7–3650 天，之后再经过 `aiowc_dynamic_pricing_usage_retention_days` 过滤。 |

它们可以在管理界面的**设置**标签页中编辑，也可以通过 `/dynamic-pricing/settings` 编辑。其他一切都按规则设置，这也是为什么规则记录本身带有排他、促销商品和使用次数限制等字段。

## 规则类型 {#rule-types}

| `rule_type` | 作用 |
| --- | --- |
| `product_price` | 通过 WooCommerce 的价格过滤器改变商品价格。 |
| `cart_discount` | 以负费用的形式对购物车应用折扣。 |
| `free_gift` | 条件满足时，免费向购物车添加一个商品。 |

| `discount_type` | 含义 |
| --- | --- |
| `percentage` | 按百分比减价。 |
| `fixed` | 减去固定金额。 |
| `fixed_product` | 为商品设定固定价格，而不是减去某个金额。 |

规则的状态为 `active`、`draft`、`scheduled` 或 `expired`；清理任务会把已过结束日期的规则改为已过期。

## 规则 {#rules}

| 字段 | 含义 |
| --- | --- |
| `conditions` | 规则何时适用，以 JSON 存储。 |
| `discount_config` | 规则适用时做什么，以 JSON 存储。 |
| `priority` | 多条规则匹配时哪一条胜出。 |
| `start_date`、`end_date` | 规则生效的时间范围。 |
| `usage_limit` | 规则总共可以使用多少次。 |
| `usage_limit_per_user` | 每位顾客可以使用多少次。 |
| `is_exclusive` | 设置后，这条规则单独应用，其他规则都不能与它叠加。 |
| `exclude_sale_items` | 不处理已在促销的商品。 |
| `created_by` | 创建这条规则的管理员。 |

每次应用都会记录到使用表中，包括规则、订单、顾客和折扣金额；使用次数限制就是靠它执行的，每条规则的统计数据也是据此计算的。

## 免费赠品 {#free-gifts}

赠品规则会把它的商品加入购物车。这一行由模块掌管：模块会覆盖这一行的价格、名称、数量控件和移除链接；当顾客移除它，或者购物车的变化使规则不再适用时，模块也会作出相应处理。这就是模块要挂接这么多购物车项目显示钩子的原因：如果顾客可以给赠品改价，或在不再符合条件后仍能保留它，那就算不上赠品了。

## 规则之间的冲突 {#conflicts-between-rules}

多条规则可能同时匹配一个商品或一个购物车。排他规则单独胜出；否则，冲突解析器会应用已保存的 `conflict_strategy`，而某两条规则能否叠加，则交给 `aiowc_dynamic_pricing_can_stack_rules` 过滤器决定。模块无法识别的条件类型会传给 `aiowc_dynamic_pricing_evaluate_condition`，因此商店无需修改模块，就能添加自己的条件类型。

## 管理界面 {#admin-screen}

**动态定价**标签页列出所有规则，并概览规则的数量和应用次数；可以创建、编辑和复制规则，批量删除，并显示每条规则的统计数据。**预览**端点可以在保存之前为假设的规则计算价格。**设置**标签页用于编辑冲突策略和使用记录的保留时长。

## REST API 端点 {#rest-api-endpoints}

所有路由都位于 `aiowc/v1` 下，以 `{ success, data, message }` 封装格式返回响应，并且需要 `manage_woocommerce` 权限。

| 方法 | 路径 | 用途 | 必需参数 |
| --- | --- | --- | --- |
| GET | `/dynamic-pricing/rules` | 所有规则。 | – |
| POST | `/dynamic-pricing/rules` | 创建规则。 | `name`、`rule_type` |
| GET | `/dynamic-pricing/rules/{id}` | 单条规则。 | `id` |
| PATCH / PUT / POST | `/dynamic-pricing/rules/{id}` | 更新规则。三种方法都已注册。 | `id` |
| DELETE | `/dynamic-pricing/rules/{id}` | 删除规则。 | `id` |
| POST | `/dynamic-pricing/rules/{id}/duplicate` | 复制规则。 | `id` |
| GET | `/dynamic-pricing/rules/{id}/stats` | 规则应用过多少次、优惠了多少金额。 | `id` |
| POST | `/dynamic-pricing/bulk` | 对多条规则同时执行一项操作。 | `action`、`ids` |
| GET | `/dynamic-pricing/overview` | 概览中显示的各项计数。 | – |
| POST | `/dynamic-pricing/preview` | 计算规则的价格，但不保存。 | `rule_type` |
| GET | `/dynamic-pricing/settings` | 设置组，已做类型转换和范围限制。 | – |
| POST / PUT / PATCH | `/dynamic-pricing/settings` | 只写入发送的键；返回实际保存的内容。 | – |

每个路由都仅限管理员使用；店面通过 WooCommerce 的过滤器获得价格，而不是调用 API。

## WooCommerce 集成 {#woocommerce-integration}

在所有定价模块中，这个模块挂接的钩子最多，因为要让价格的改变令人信服，就必须在每个显示价格的地方都改变它。

| 领域 | 钩子 |
| --- | --- |
| 商品价格 | `woocommerce_product_get_price`、`_get_regular_price`、`_get_sale_price`、`_is_on_sale`，以及对应的三个 `product_variation_get_*` 过滤器，另外还有 `woocommerce_variation_prices_price` |
| 价格显示 | `woocommerce_get_price_html`、`woocommerce_after_shop_loop_item_title`、`woocommerce_single_product_summary` |
| 购物车合计 | `woocommerce_before_calculate_totals`、`woocommerce_cart_calculate_fees`、`woocommerce_cart_totals_before_order_total`、`woocommerce_review_order_before_order_total` |
| 购物车行 | `woocommerce_cart_item_price`、`_subtotal`、`_name`、`_quantity`、`_remove_link`、`_removed` |
| 购物车生命周期 | `woocommerce_add_to_cart`、`woocommerce_cart_updated`、`woocommerce_cart_loaded_from_session` |
| 优惠券 | `woocommerce_applied_coupon`、`woocommerce_removed_coupon`，以便规则对优惠券的使用作出反应 |
| 订单 | `woocommerce_checkout_create_order`、`woocommerce_checkout_order_processed`、`woocommerce_order_status_completed`，用于记录使用情况 |
| 订单显示 | `woocommerce_order_details_after_order_table`、`woocommerce_admin_order_data_after_billing_address` |

## 数据库结构 {#database-schema}

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_pricing_rules` | 规则本身：名称、别名、描述、类型、状态、优先级、以 JSON 存储的条件和折扣配置、时间范围、使用次数限制和计数、排他设置、促销商品排除、创建者。 |
| `{prefix}aiowc_rule_usage` | 每次应用一行：规则、订单、顾客和折扣金额。 |

`aiowc_pricing_rules` 是这个模块的表。高级的[动态定价规则](/modules/reference/dynamic-pricing-rules)模块用 `dpr_` 前缀保存自己的表，因此免费模块和高级模块从不共用任何一行。

## 后台任务 {#background-jobs}

| 钩子 | 执行的工作 |
| --- | --- |
| `aiowc_dynamic_pricing_cleanup` | 把已过结束日期的规则标记为已过期，并清理旧的使用记录。 |

这个任务运行在 Action Scheduler 上。

## 供集成方使用的动作钩子 {#action-hooks-for-integrators}

| 钩子 | 用途 |
| --- | --- |
| `aiowc_dynamic_pricing_evaluate_condition` | 过滤器：评估模块不认识的条件类型。 |
| `aiowc_dynamic_pricing_can_stack_rules` | 过滤器：决定两条匹配的规则能否合并。 |
| `aiowc_dynamic_pricing_usage_retention_days` | 过滤器：使用记录保留多长时间。 |
| `aiowc_track_event` | 模块被启用或停用时。 |
| `aiowc_capture_error` | 评估或应用规则时捕获到错误。 |

## 权益限制 {#entitlement-limits}

包括免费套餐在内的所有套餐都会授予 `dynamic_pricing`，并且不限制规则数量。使用次数限制是每条规则的设置，而不是许可证限制。

## 健康检查 {#health-check}

当模块的数据表缺失或 WooCommerce 未启用时，模块会报告警告；否则报告运行正常。模块被停用时，会报告它已停用。

## 已知不足 {#known-gaps}

- **有两个模块过滤 `woocommerce_product_get_price`**：本模块和高级的[动态定价规则](/modules/reference/dynamic-pricing-rules)。两者都启用时，它们会调整同一个价格，却互不知情，因此最终价格取决于过滤器的执行顺序，而不是任何一个模块的冲突解析。商店应当二选一。
- 设置中没有关闭店面效果的总开关：模块要么带着全部钩子开启，要么完全停用。
- 规则由后台任务标记为过期，而不是在读取时检查，因此在任务下次运行之前，规则可能会在结束日期之后短暂地继续生效。
- 预览端点单独为一条规则计算价格，不会显示它与其他已生效规则之间的相互作用。

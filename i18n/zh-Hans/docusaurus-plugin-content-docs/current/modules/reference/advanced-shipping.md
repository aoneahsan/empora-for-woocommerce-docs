---
id: advanced-shipping
title: "高级配送规则"
description: "以 WooCommerce 配送方式的形式提供按条件计算的运费：带条件的规则、六种费率类型，以及多条规则同时匹配一个购物车时可选的五种策略。"
keywords:
  - woocommerce advanced shipping
  - conditional shipping rates
  - shipping rules engine
  - tiered shipping
format: md
---
## 概述 {#overview}

高级配送规则为 WooCommerce 添加一种配送方式，它的运费由规则决定，而不是由固定的费率表决定。每条规则包含一组条件（购物车总额、重量、目的地、顾客角色、日期），以及一份费率配置，说明这些条件成立时收取多少运费。

一个购物车可能同时匹配多条规则。这时由冲突处理策略决定结果：采用优先级最高的规则、采用最便宜的、采用最贵的，或者把它们全部叠加。标记为独占的规则会完全覆盖这些策略：优先级最高的独占规则单独生效。

它适合运费无法用统一费率或按重量的费率表来表示的商店。

另有两个模块以不同方式处理配送：[表格费率配送](/modules/reference/table-rate-shipping)在阶梯中查找运费，[条件配送规则](/modules/reference/shipping-rules)则调整其他配送方式算出的运费。

## 可用性 {#availability}

| 项目 | 值 |
| --- | --- |
| 模块键 | `advanced_shipping` |
| 层级 | 高级 |
| 权益键 | `advanced_shipping` |
| 管理标签页 | `advanced-shipping` |
| 启用选项 | `aiowc_module_enabled_advanced_shipping`（开启前为关闭） |
| REST 命名空间 | `aiowc/v1` |
| 配送方式 | `aiowc_advanced_shipping` |

启用模块会创建下文的三张表，并安排清理任务。

`registerHooks()` 本身不检查许可证，也不需要检查：模块注册表只会为既已启用、又获得许可证授权的模块调用它，因此权益关卡会在任何模块注册任何内容之前，统一检查一次。

## 设置 {#settings}

模块级设置是一个设置包，保存在选项 `aiowc_ash_settings` 中，首次加载时写入：

| 键 | 默认值 | 作用 |
| --- | --- | --- |
| `conflict_strategy` | `highest_priority` | 如何处理多条匹配的规则，取值为下文五种策略之一。 |
| `usage_retention_days` | `365` | 使用记录行保留多少天，范围为 7–3650 天。下文的保留期过滤器仍会在此基础上生效。 |

这些设置在管理界面的**设置**标签页中编辑，也可以通过 `/shipping-rules/settings` 修改。

其余配置分别在另外两个地方：

- **每条规则**都是一行数据库记录，通过管理界面或 REST 路由创建和编辑。
- **配送方式实例**在 **WooCommerce → 设置 → 配送**中按配送区域配置，共有四个字段：方式标题、税费状态、没有规则匹配时使用的后备运费，以及当前生效规则的只读摘要。

也就是说，商店在 WooCommerce 自己的界面中把这种配送方式添加到某个区域，再在 Empora 的界面中编写规则。

## 规则 {#rules}

每条规则都有状态、优先级、费率类型和一组条件。

| 状态 | 含义 |
| --- | --- |
| `active` | 可以参与匹配。 |
| `draft` | 已保存，但从不参与匹配。 |
| `scheduled` | 等待开始日期。 |
| `expired` | 已过结束日期。由清理任务设置。 |

| 费率类型 | 收费方式 |
| --- | --- |
| `flat` | 固定金额。 |
| `percentage` | 购物车金额的一定百分比。 |
| `per_item` | 每件商品收取一笔金额。 |
| `per_weight` | 每单位重量收取一笔金额。 |
| `tiered` | 从规则自身的阶梯中读取的金额。 |
| `free` | 不收费。 |

## 条件 {#conditions}

条件按组划分，每组都有一个匹配类型，因此规则既可以要求满足全部条件，也可以只要求满足其中任意一个。

模块会评估十三种条件类型：`cart_total`、`cart_quantity`、`cart_weight`、`product_in_cart`、`category_in_cart`、`user_role`、`user_order_count`、`shipping_country`、`shipping_state`、`shipping_postcode`、`shipping_class`、`date_range` 和 `time_range`。其他任何类型都会交给 `aiowc_advanced_shipping_evaluate_condition` 过滤器处理，因此商店无需改动模块，就能添加自己的条件类型。

运算符有 `=`、`!=`、`>`、`>=`、`<`、`<=`、`between`、`contains`、`not_contains`、`in`、`not_in` 和 `starts_with`。`user_role` 会把访客当作一个独立的角色来匹配，而不是直接跳过。

## 多条规则同时匹配时 {#resolving-several-matching-rules}

`ConflictResolver` 采用 `conflict_strategy` 中保存的策略，默认是最高优先级：

| 策略 | 结果 |
| --- | --- |
| `highest_priority` | 优先级最高的规则。**默认值。** |
| `first` | 第一个匹配的规则，按规则返回的顺序。 |
| `lowest_rate` | 计算出的运费最低的规则；运费相同时按优先级决定。 |
| `highest_rate` | 计算出的运费最高的规则；运费相同时按优先级决定。 |
| `stack_all` | 所有非独占规则的运费相加。 |

独占规则会跳过上述所有处理：只要有任何一条匹配的规则被标记为独占，就由优先级最高的独占规则单独生效。两条规则能否叠加，还会经过 `aiowc_advanced_shipping_can_stack_rules` 过滤器判断。

## 管理界面 {#admin-screen}

**高级配送**标签页下有三个子标签页和一个测试工具。

- **概览**统计规则总数、生效中的规则数，以及已执行的运费计算次数。
- **规则**是分页的规则列表，可以创建、编辑、复制和删除规则，还提供批量操作和每条规则的统计数据。新建规则时先从菜单中选择费率类型，表单打开时就已经按固定、百分比、按件、按重量、阶梯或免运费的形式准备好了。
- **设置**用于编辑上面的两项设置：冲突策略和使用记录的保留期。
- **运费计算测试**把一个示例购物车（总额、数量、重量、国家/地区、州/省、邮编和区域）提交到 `/shipping-rules/test`，显示规则会对它收取多少运费，不会真的下单。

## REST API 端点 {#rest-api-endpoints}

所有路由都位于 `aiowc/v1` 下，以 `{ success, data, message }` 封装格式返回响应，并且需要 `manage_woocommerce` 权限。

| 方法 | 路径 | 用途 | 必需参数 |
| --- | --- | --- | --- |
| GET | `/shipping-rules` | 分页的规则列表；可按 `status` 和 `rate_type` 筛选。 | – |
| POST | `/shipping-rules` | 创建规则，包括条件和阶梯。 | `name`、`rate_config` |
| GET | `/shipping-rules/{id}` | 单条规则。 | `id` |
| PATCH / PUT / POST | `/shipping-rules/{id}` | 更新规则。三种方法都已注册。 | `id` |
| DELETE | `/shipping-rules/{id}` | 删除规则。 | `id` |
| POST | `/shipping-rules/{id}/duplicate` | 复制规则。 | `id` |
| GET | `/shipping-rules/{id}/stats` | 规则被应用的次数。 | `id` |
| POST | `/shipping-rules/bulk` | 对多条规则同时执行一项操作。 | `action`、`ids` |
| GET | `/shipping-rules/overview` | 概览标签页上显示的计数。 | – |
| POST | `/shipping-rules/test` | 用规则为示例购物车计算运费。 | – |
| GET | `/shipping-rules/settings` | 设置包，已做类型转换和范围限制。 | – |
| POST / PUT / PATCH | `/shipping-rules/settings` | 只写入请求中发送的键；响应中返回实际保存的值。 | – |

`/shipping-rules/{id}` 上三种不同的写入方法都会调用同一个更新回调，因此客户端可以任选一种。

## WooCommerce 集成 {#woocommerce-integration}

| 钩子 | 模块的作用 |
| --- | --- |
| `woocommerce_shipping_init` | 加载配送方式类。 |
| `woocommerce_shipping_methods` | 注册 `aiowc_advanced_shipping`，使它可以被添加到配送区域。 |
| `woocommerce_cart_updated` | 购物车变化时重新评估规则。 |
| `woocommerce_checkout_create_order_shipping_item` | 在订单上记录是哪条规则算出了运费。 |
| `woocommerce_checkout_order_processed` | 写入统计数据所依据的使用记录行。 |
| `woocommerce_admin_order_item_headers` | 在订单界面的配送项目中添加规则列。 |
| `woocommerce_update_options_shipping_*` | 保存配送方式的实例设置。 |

## 数据库结构 {#database-schema}

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_advanced_shipping_rules` | 规则本身：名称、别名、描述、状态、优先级、条件和费率配置、是否独占、后备运费、开始和结束日期，以及适用的配送区域。 |
| `{prefix}aiowc_shipping_rate_tiers` | 属于阶梯规则的各个阶梯。 |
| `{prefix}aiowc_shipping_rule_usage` | 规则每算出一次运费就记一行，每条规则的统计数据就是据此计算的。 |

规则表命名为 `aiowc_advanced_shipping_rules` 而不是 `aiowc_shipping_rules`，因为后者这个更简单的名称属于另一个独立的模块[条件配送规则](/modules/reference/shipping-rules)。每个模块都拥有自己的表，互不读取对方的表。

## 后台任务 {#background-jobs}

| 钩子 | 计划 | 执行的工作 |
| --- | --- | --- |
| `aiowc_advanced_shipping_cleanup` | 每天，从凌晨 1 点开始 | 把已过结束日期的规则标记为已过期，删除超出保留期的使用记录行，并清除过时的运费缓存。 |

这个任务运行在 **Action Scheduler** 上，而不是 WP-Cron，并被安排在 `aiowc-advanced-shipping` 组中。如果 Action Scheduler 不可用，安排任务的调用会直接返回、什么也不做，因此任务只是不会运行，不会报任何错误。

使用记录行的保留天数为 `usage_retention_days`（默认 **365**），这个值随后还会经过 `aiowc_advanced_shipping_usage_retention_days` 过滤器。

## 供集成方使用的动作钩子 {#action-hooks-for-integrators}

| 钩子 | 用途 |
| --- | --- |
| `aiowc_advanced_shipping_evaluate_condition` | 过滤器，用于评估模块不认识的条件类型。 |
| `aiowc_advanced_shipping_can_stack_rules` | 过滤器，用于决定两条匹配的规则能否相加。 |
| `aiowc_advanced_shipping_usage_retention_days` | 过滤器，决定使用记录行保留多久。 |
| `aiowc_track_event` | 模块被启用或停用时。 |
| `aiowc_capture_error` | 评估规则时捕获到错误。 |

## 权益限制 {#entitlement-limits}

`advanced_shipping` 是开关式的授权，不限制规则、阶梯或使用记录行的数量。

## 健康检查 {#health-check}

当模块的数据表缺失或 WooCommerce 未启用时，模块会报告警告；否则报告运行正常。模块被停用时，会报告它已停用。

## 已知不足 {#known-gaps}

- 运费缓存按计划清除，而不是在编辑规则时清除，因此在每日任务运行之前，顾客看到的运费可能仍来自缓存。
- 清理任务依赖 WooCommerce 自带的 Action Scheduler；在没有 Action Scheduler 的网站上，这个任务永远不会运行，过期的规则也永远不会被标记，而健康检查不会发出任何警告。

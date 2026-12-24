---
id: bundles-enhanced
title: "商品组合（增强版）"
description: "顾客在现有商品上自行搭配的套装，接受前先用规则表检查，可采用动态价或固定价，也可通过短代码放置。"
keywords:
  - woocommerce bundle builder
  - configurable bundles
  - dynamic bundle pricing
  - bundle rules
format: md
---
## 概述 {#overview}

商品组合（增强版）把一个组合附加到现有的 WooCommerce 商品上，让顾客在加入购物车之前自行配置。定价方式有两种：**动态**定价，即所选内容的总和，可另加百分比折扣；或者整个组合使用**固定**价格，不论包含什么内容。

它与较简单的[商品组合](/modules/reference/bundles)模块的区别在于规则表：组合可以带有规则，限制可以配置的内容，构建器服务会在接受配置之前评估这些规则。

除了商品页面，组合还可以通过短代码放置，因此不必局限于常规的商品模板。

它适合组合需要顾客自行配置、而不是直接购买的商店。

## 可用性 {#availability}

| 项目 | 值 |
| --- | --- |
| 模块键 | `bundles-enhanced` |
| 层级 | 高级 |
| 权益键 | `bundles-enhanced` |
| 管理标签页 | `bundles-enhanced` |
| 启用选项 | `aiowc_module_enabled_bundles-enhanced`（开启前为关闭） |
| REST 命名空间 | `aiowc/v1` |

启用模块会创建下文的三张表，写入默认值，并安排库存同步任务。

`registerHooks()` 有两处会提前返回：一处是许可证没有授予 `bundles-enhanced` 时，另一处是 `enable_bundles` 关闭时。因此关闭这个设置后，REST 路由和所有钩子都会从请求中完全移除。它还会**在每次请求时核对同步任务**：`sync_inventory_hourly` 开启时安排任务，关闭时取消安排，因此修改这项设置后无需其他操作即可生效。

## 设置 {#settings}

保存在合并的选项行 `aiowc_pb_settings` 中。

| 存储键 | 默认值 | 含义 |
| --- | --- | --- |
| `enable_bundles` | `true` | 总开关。关闭后没有钩子、没有路由，也没有组合界面。 |
| `sync_inventory_hourly` | `true` | 是否运行每小时一次的库存同步。每次请求时都会核对。 |

## 组合 {#bundles}

| 字段 | 含义 |
| --- | --- |
| `name` | 组合的名称。 |
| `product_id` | 组合所附加的 WooCommerce 商品。 |
| `pricing_mode` | `dynamic`（默认）或固定价格。 |
| `fixed_price` | 整个组合的价格，在固定定价模式下使用。 |
| `discount_percent` | 百分比折扣，在动态定价模式下应用。 |
| `allow_variable_quantity` | 顾客能否更改各项的数量。默认开启。 |
| `track_inventory` | 组合的可购状态是否由组件库存推算。 |
| `is_active` | 是否提供这个组合。 |

每一项都指定一个商品，并可指定一个变体，同时设有默认、最小和最大数量、可选标记、自己的折扣百分比以及排序。

## 规则 {#rules}

组合可以在自己的表中带有规则，每条规则由规则类型和存储的值组成。提交配置时，构建器服务会评估这些规则，因此违反规则的配置在进入购物车之前就会被拒绝，而不是事后再纠正。

## 管理界面 {#admin-screen}

**商品组合**标签页分页列出所有组合，可以创建和编辑组合，并管理每个组合中的各项。删除之前会先确认；列表有明确的空状态、加载中状态和错误状态，加载时不会只显示一张空白表格。

模块还会在 WooCommerce 的**商品编辑界面**中添加一个面板，因此可以在组合所属的商品上直接配置它。

## REST API 端点 {#rest-api-endpoints}

所有路由都位于 `aiowc/v1` 下，并以 `{ success, data, message }` 封装格式返回响应。

| 方法 | 路径 | 用途 | 权限 | 必需参数 |
| --- | --- | --- | --- | --- |
| GET | `/bundles-enhanced` | 所有组合。 | `manage_woocommerce` | – |
| POST | `/bundles-enhanced` | 创建组合。 | `manage_woocommerce` | `name`、`pricing_mode` |
| GET | `/bundles-enhanced/{id}` | 单个组合及其各项。由店面读取。 | 公开，有速率限制 | `id` |
| PATCH | `/bundles-enhanced/{id}` | 更新组合。 | `manage_woocommerce` | – |
| DELETE | `/bundles-enhanced/{id}` | 删除组合。 | `manage_woocommerce` | `id` |
| GET / PATCH / PUT / POST | `/bundles-enhanced/settings` | 读取和写入模块设置。 | `manage_woocommerce` | – |
| POST | `/bundles-enhanced/{id}/configure` | 为一个配置计算价格并验证，但不加入购物车。 | 需要 nonce，有速率限制 | `id`、`selections` |
| POST | `/bundles-enhanced/add-to-cart` | 把配置好的组合加入购物车。 | 需要 nonce，有速率限制 | `bundle_id`、`selections` |

有了 `/configure`，构建器就能在顾客选择时实时显示价格，而不必把任何东西放进购物车。

## WooCommerce 集成 {#woocommerce-integration}

| 钩子 | 模块的作用 |
| --- | --- |
| `woocommerce_single_product_summary` | 在商品页面上显示组合构建器。 |
| `woocommerce_add_to_cart_validation` | 拒绝违反组合规则的配置。 |
| `woocommerce_add_cart_item_data` | 把配置记录到购物车项目中。 |
| `woocommerce_get_cart_item_from_session` | 从会话重建购物车时恢复配置。 |
| `woocommerce_before_calculate_totals` | 按组合的定价方式计算价格。 |
| `woocommerce_get_item_data` | 在购物车行下方列出所选内容。 |
| `woocommerce_checkout_create_order_line_item` | 把配置写入订单行。 |
| `woocommerce_product_data_tabs` / `_panels` | 在商品编辑界面添加组合面板。 |

**短代码** `[aiowc_bundle]` 可以在网站的任何位置显示组合构建器。

## 数据库结构 {#database-schema}

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_pb_bundles` | 组合本身：名称、所附加的商品、定价方式、固定价格、折扣百分比、数量和库存标记、启用标记。 |
| `{prefix}aiowc_pb_bundle_items` | 组合内容：商品和变体，默认、最小和最大数量，可选标记，单项折扣，排序。 |
| `{prefix}aiowc_bundle_rules` | 组合的约束：规则类型及其存储的值。 |

前两张表带有 `pb_` 前缀，因为更简单的表名属于另一个独立的模块[商品组合](/modules/reference/bundles)。每个模块都拥有自己的表，互不读取对方的表。

## 后台任务 {#background-jobs}

| 钩子 | 间隔 | 执行的工作 |
| --- | --- | --- |
| `aiowc_bundles_sync_inventory` | 每小时 | 让组合的可购状态重新与组件库存保持一致。 |

这个任务运行在 WP-Cron 上，每次请求时都会根据 `sync_inventory_hourly` 安排或取消安排。

## 供集成方使用的动作钩子 {#action-hooks-for-integrators}

| 钩子 | 触发时机 |
| --- | --- |
| `aiowc_track_event` | 模块被启用或停用时。 |

模块没有提供用于组合定价或添加规则类型的过滤器。

## 权益限制 {#entitlement-limits}

`bundles-enhanced` 是开关式的授权，不限制组合、组合项或规则的数量。

## 健康检查 {#health-check}

当模块的数据表缺失或 WooCommerce 未启用时，模块会报告警告；否则报告运行正常。模块被停用时，会报告它已停用。

## 已知不足 {#known-gaps}

- **插件包含两个组合模块，而且可以同时开启。** 本模块和[商品组合](/modules/reference/bundles)都挂接购物车，也都为组合定价。没有任何机制会检测到两者同时启用，因此商店应当二选一。
- 组合可以带有的规则类型以自由格式的“类型 + 值”行保存，没有可用于扩展的过滤器，因此构建器尚未实现的约束，只有修改模块才能添加。
- `track_inventory` 是每个组合单独的标记，但同步是按整个模块、以固定的每小时周期运行的，因此可购状态最多可能比实际库存晚一个小时。
- 组合没有复制操作，因此相似的组合也只能从头创建。

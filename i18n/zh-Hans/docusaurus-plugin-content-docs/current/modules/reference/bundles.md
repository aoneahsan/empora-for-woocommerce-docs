---
id: bundles
title: "商品组合：固定搭配或自选搭配"
sidebar_label: "商品组合"
description: "套装本身就是一个商品：固定的一组，或由顾客自选，支持按百分比、固定金额或单件折扣，各行始终放在一起。"
keywords:
  - woocommerce product bundles
  - mix and match
  - product kits
  - bundle discount
format: md
---
## 概述 {#overview}

商品组合模块把多个商品作为一次购买出售。组合分两种：**固定**组合，即顾客一起购买的一份固定商品清单；**自选**组合，即顾客从一组商品中挑选，件数以组合设定的上限为准。

折扣设置在组合上：按百分比减价、减去固定金额，或按件减价。每次计算购物车总额时，组合内容都会重新定价，因此优惠会随商品价格变化，而不是只写入一次。

购物车把组合当作一个整体：子行与父行绑定，删除父行就会一并删除子行，组合自己的数量控件控制整组的数量。

它适合销售套装、礼篮和自选组合的商店。

[商品组合（增强版）](/modules/reference/bundles-enhanced)是另一个套装模块：顾客在现有商品上搭配套装，并由规则检查。

套装本身就是一个商品。如果想在商品旁、购物车下方或结账时多推荐一件商品，请使用[销售漏斗与追加销售](/modules/reference/upsells)。

## 可用性 {#availability}

| 项目 | 值 |
| --- | --- |
| 模块键 | `bundles` |
| 层级 | 高级 |
| 权益键 | `bundles` |
| 管理标签页 | `bundles` |
| 启用选项 | `aiowc_module_enabled_bundles`（开启前为关闭） |
| REST 命名空间 | `aiowc/v1` |

启用模块会创建下文的三张表，写入默认值，并安排库存同步任务。

`registerHooks()` 本身不检查许可证；模块注册表在调用它之前会统一执行权益关卡。

## 设置 {#settings}

保存在合并的选项行 `aiowc_bun_settings` 中。

| 存储键 | 默认值 | 含义 |
| --- | --- | --- |
| `enable_quantity_editing` | `true` | 顾客能否更改组合内各项的数量。 |
| `default_pricing_type` | `per_item` | 新组合的初始折扣类型。 |
| `show_savings` | `true` | 是否在组合价格旁显示优惠金额。 |
| `min_discount_display` | `5` | 值得显示的最小优惠；低于这个值时不显示优惠。 |

## 组合 {#bundles}

| 字段 | 含义 |
| --- | --- |
| `title`、`slug`、`description` | 组合的名称和描述。 |
| `bundle_type` | `fixed` 或 `mix_match`。 |
| `discount_type` | `percentage`、`fixed` 或 `per_item`。 |
| `discount_value` | 应用的数额，按折扣类型解读。 |
| `min_quantity`、`max_quantity` | 对自选组合而言，必须选择和最多可选的件数。`0` 表示不设上限。 |
| `is_active` | 是否提供这个组合。 |

每个组合项都指定一个商品，并可指定一个变体，设有默认数量、自己的最小和最大数量、可选的单项折扣覆盖值，以及该项是否为**可选**：可选项可以由顾客从组合中去掉。

对于自选组合，顾客可以挑选的商品池保存在单独的表中，与固定的组合项列表分开。

## 库存 {#stock}

组合的可购状态由其内容推算：模块带有一个库存服务，用来计算现有组件实际能组成多少组合，后台任务则让这一结果与商品库存保持一致。`woocommerce_check_cart_items` 会再次检查购物车，因此组合加入购物车后如果某个组件售罄，会在付款前被发现。

## 管理界面 {#admin-screen}

**组合**标签页列出所有组合，每个组合名称下方列出它的**展示页面**，并可创建、编辑和删除组合。模块的四项设置也在同一个界面中编辑。

### 组合内容 {#bundle-contents}

组合对话框用于编辑上面的设置，另外还有两个部分。

**内容**是一个最多 **50 项**的列表。每一项需要设置：

- 商品：边输入边搜索来选择（最多显示 20 条结果，并有一行说明还有多少条匹配）；
- 变体：只有可变商品才需要选择；
- 默认、最小和最大数量：须满足最小 ≤ 默认 ≤ 最大，最大值为 0 表示不设上限；
- 可选的单项折扣，单位与组合的折扣单位相同；留空则使用组合折扣；
- 该项是否为**可选**。

拖动手柄可以调整各项的顺序；也可以用方向键移动某一项，并会播报移动结果。删除某一项后会提供**撤销**，另有一行显示按默认数量计算的组合价格。

**展示页面**用于选择显示这个组合优惠的商品页面。点击一个链接，即可添加组合中已有商品的页面。

### 保存时的检查 {#checks-on-save}

保存时会运行所有检查，并显示一份可以点击的摘要，每个字段旁也会显示提示信息，随着您的修改实时更新。出现以下情况时，组合会被拒绝保存：

- 没有任何项，或者某一项的商品已被删除或无法识别；
- 某个变体属于其他商品；
- 数量的大小顺序不对，或者某个必选项的最小数量为 0；
- 百分比折扣超过 100%，或者固定金额的单项折扣高于该项的价格；
- **启用**开关已打开，但**展示页面**中没有任何商品页面。

## REST API 端点 {#rest-api-endpoints}

所有路由都位于 `aiowc/v1` 下，并以 `{ success, data, message }` 封装格式返回响应。除购物车路由外，每个路由都需要 `manage_woocommerce` 权限。

| 方法 | 路径 | 用途 |
| --- | --- | --- |
| GET | `/bundles` | 所有组合。 |
| POST | `/bundles` | 创建组合。 |
| GET | `/bundles/{id}` | 单个组合及其各项。 |
| PATCH / PUT / POST | `/bundles/{id}` | 更新组合。三种方法都已注册。 |
| DELETE | `/bundles/{id}` | 删除组合。 |
| GET / PATCH / PUT / POST | `/bundles/{id}/contents` | 读取和保存组合中的商品。 |
| GET | `/bundles/products/{id}/variations` | 某个商品的变体。 |
| GET | `/bundles/product-search` | 查找可以放入组合的商品。 |
| POST | `/bundles/{id}/items` | 向组合添加一项。 |
| PATCH / PUT / POST | `/bundles/items/{id}` | 更新组合项。 |
| DELETE | `/bundles/items/{id}` | 删除组合项。 |
| GET / POST | `/bundles/settings` | 读写模块的设置。 |
| POST | `/bundles/{id}/cart` | 把配置好的组合加入购物车。需要 nonce，有速率限制。 |

## WooCommerce 集成 {#woocommerce-integration}

| 钩子 | 模块的作用 |
| --- | --- |
| `woocommerce_before_add_to_cart_form` / `_after_add_to_cart_form` | 在“加入购物车”表单周围显示组合构建器。 |
| `woocommerce_before_calculate_totals` | 对成组的行应用组合折扣。 |
| `woocommerce_get_price_html` | 显示组合价格；优惠达到 `min_discount_display` 时同时显示优惠金额。 |
| `woocommerce_before_shop_loop_item_title` | 在商店列表中标记组合。 |
| `woocommerce_cart_item_class` | 把父行和子行作为一组来设置样式。 |
| `woocommerce_cart_item_quantity` | 为整组提供一个数量控件，并遵循 `enable_quantity_editing`。 |
| `woocommerce_cart_item_remove_link` / `_removed` | 删除父行时删除整个组合。 |
| `woocommerce_check_cart_items` | 再次检查能否用现有库存组成该组合。 |
| `woocommerce_get_item_data` | 在购物车行下方列出组合内容。 |
| `woocommerce_checkout_create_order_line_item` | 把组合结构写入订单。 |
| `woocommerce_order_item_name`、`_display_meta_key`、`_hidden_order_itemmeta`、`_after_order_itemmeta` | 在订单中展示组合，同时不暴露其内部元数据键。 |

## 数据库结构 {#database-schema}

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_bundles` | 组合本身：名称、别名、描述、折扣类型和数额、最小和最大数量、组合类型、启用标记。 |
| `{prefix}aiowc_bundle_items` | 组合内容：商品和变体，默认、最小和最大数量，折扣覆盖值，可选标记，排序。 |
| `{prefix}aiowc_bundle_products` | 自选组合可供挑选的商品池。 |

这些表名属于本模块。独立的[商品组合（增强版）](/modules/reference/bundles-enhanced)模块使用不同前缀的自有表，因此两者从不共用任何一行数据。

## 后台任务 {#background-jobs}

| 钩子 | 间隔 | 执行的工作 |
| --- | --- | --- |
| `aiowc_bundle_inventory_sync` | 6 小时 | 让每个组合的可购状态重新与组件库存保持一致。 |

这个任务运行在 Action Scheduler 上。

## 供集成方使用的动作钩子 {#action-hooks-for-integrators}

| 钩子 | 触发时机 |
| --- | --- |
| `aiowc_track_event` | 模块被启用或停用时。 |
| `aiowc_capture_error` | 定价或组装组合时捕获到错误。 |

模块没有提供用于覆盖组合定价的过滤器。

## 权益限制 {#entitlement-limits}

`bundles` 是开关式的授权，不限制组合或组合项的数量。

## 健康检查 {#health-check}

当模块的数据表缺失或 WooCommerce 未启用时，模块会报告警告；否则报告运行正常。模块被停用时，会报告它已停用。

## 已知不足 {#known-gaps}

- **插件包含两个组合模块，而且可以同时开启。** 本模块和[商品组合（增强版）](/modules/reference/bundles-enhanced)都挂接购物车，也都为组合定价，各有各的表和管理界面。没有任何机制会检测到两者同时启用，也不会协调它们的行为，因此商店应当二选一。
- 组合的可购状态按六小时周期刷新，而不是在组件库存变化时刷新，因此组件售罄后，组合最多可能在六小时内仍显示为可购买。真正防止超卖的是购物车的再次检查。
- 没有用于组合定价的过滤器，因此三种折扣类型都无法表达的折扣，只能通过修改模块来实现。
- 删除组合不会影响已下的订单，这些订单保留着各自的组合结构副本。

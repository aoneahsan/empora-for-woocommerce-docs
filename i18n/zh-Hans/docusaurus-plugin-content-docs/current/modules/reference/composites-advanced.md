---
id: composites-advanced
title: "组合商品（高级版）"
description: "用可选部件组成一个 WooCommerce 商品：各组件有数量限制、可选商品和依赖关系，每项选择的价格都写入订单行。"
keywords:
  - woocommerce composite products
  - configurable products
  - product builder
  - component pricing
format: md
---
## 概述 {#overview}

组合商品模块用选定的部件组成一件商品。一个组合商品定义若干组件，每个组件都有名称、必选标记、最小和最大数量、允许选择的商品列表，还可以依赖另一个组件；顾客为每个组件各选一件商品。这组选择会被计价、带入购物车，并保存在订单行上。

它适合可配置的商品：由车架、车轮和车座组装的自行车，从固定清单里挑选搭配的礼篮，由必选和可选部件组成的机器。

## 可用性 {#availability}

| 项目 | 值 |
| --- | --- |
| 模块键 | `composites-advanced` |
| 层级 | 高级 |
| 权益键 | `composites-advanced` |
| 管理标签页 | `composite`，位于**商品体验**下 |
| 启用选项 | `aiowc_module_enabled_composites-advanced`（开启前为关闭） |
| REST 命名空间 | `aiowc/v1` |

`registerHooks()` 会再次检查权益，缺少权益时立即返回；`onEnable()` 在创建表之前也会做同样的检查。卸载时会删除这三张表和设置行。

## 设置 {#settings}

保存在合并的选项行 `aiowc_cp_settings` 中。

| 存储键 | 默认值 | 含义 |
| --- | --- | --- |
| `enable_composites` | `true` | 组合商品构建器的存储标记。 |

自 2026年9月14日起，可以在**设置**标签页中通过 `GET`/`PATCH /composites/settings` 编辑它。

⚠️ **本页以前列出了三项设置，还说它们都没有路由**。这两点都不对。设置只有一项，而不是三项：`allow_save_configs` 和 `allow_share_configs` 在模块中没有任何声明，也没有任何代码引用它们，因此几乎可以肯定它们已在 2026年9月2日清理 51 项无效设置时被移除，而本页却一直在描述它们。记录一项商店找不到的设置，比什么都不记录更糟。

## 定价方式 {#pricing-modes}

每个组合商品都带有 `pricing_mode`、`base_price` 和 `discount_percent`。

| 方式 | 总价 |
| --- | --- |
| `fixed` | `base_price`，不管选了什么。 |
| `sum` | 每项所选商品的单价乘以数量，再全部相加。 |
| `sum_with_discount` | 上述总和，再减去其中 `discount_percent` 所占的部分。 |

除 `fixed` 以外的任何值都按求和处理；只有在 `sum_with_discount` 方式下、并且百分比大于零时，才会应用折扣。

## 管理界面 {#admin-screens}

### 插件管理标签页 {#plugin-admin-tab}

**组合商品**标签页列出各个组合商品及其定价方式、基础价格、折扣和状态，提供删除操作，以及编辑对应商品的链接。它没有创建表单：空状态会引导用户先创建商品，再添加组件。

### 商品编辑界面 {#product-edit-screen}

模块在 WooCommerce 的商品数据面板中添加一个**组合商品**标签页。它显示一个“是否为组合商品？”复选框；商品被标记后，还会显示一张只读的组件表（名称、必选、最小/最大数量、允许的商品、依赖项）。

这个复选框会显示，但不会保存：模块没有注册 `woocommerce_process_product_meta` 处理程序，因此勾选后保存商品，`_aiowc_is_composite` 也不会改变。店面上的构建器只在该元数据为 `yes` 时显示，所以目前无法在这个界面上开启构建器。

## REST API 端点 {#rest-api-endpoints}

所有路由都位于 `aiowc/v1` 下。

| 方法 | 路径 | 用途 | 必需参数 | 权限 |
| --- | --- | --- | --- | --- |
| GET | `/composites` | 列出组合商品。 | – | 管理 |
| POST | `/composites` | 创建组合商品；接受 `product_id`、`base_price`、`discount_percent`、`allow_save_config`、`is_active`、`components`。 | `name`、`pricing_mode` | 管理 |
| GET | `/composites/{id}` | 读取一个组合商品及其组件。 | `id` | 公开读取，有速率限制 |
| PATCH | `/composites/{id}` | 更新组合商品及其组件。 | – | 管理 |
| DELETE | `/composites/{id}` | 删除组合商品。 | `id` | 管理 |
| GET / PATCH / PUT / POST | `/composites/settings` | 读取和写入模块设置。 | – | 管理 |
| POST | `/composites/{id}/configure` | 验证一组选择并计价，但不保存。 | `id`、`selections` | 公开写入 |
| POST | `/configurations/save` | 为当前用户或访客会话保存一组选择；接受 `name`。 | `composite_id`、`selections` | 公开写入 |
| GET | `/configurations/{share_token}` | 通过分享令牌加载已保存的配置。 | `share_token` | 公开读取，有速率限制 |

公开读取限制为每个调用方每分钟 120 次请求；公开写入限制为每分钟 30 次，并且需要 REST nonce。已保存的配置以唯一的分享令牌为键，归属于一个用户 ID 或一个 WooCommerce 会话 ID。

`configure` 和 `configurations/save` 接受每项选择上可选的 `price`，并用它计算返回和保存的总价。因此，这两个路由报告的总价只是受客户端影响的预览，并不是权威价格。

## WooCommerce 集成 {#woocommerce-integration}

| 钩子 | 优先级 | 模块的作用 |
| --- | --- | --- |
| `woocommerce_single_product_summary` | 28 | 显示组件构建器，但仅限商品的 `_aiowc_is_composite` 元数据为 `yes` 时。 |
| `woocommerce_add_cart_item_data` | 10 | 读取提交的组合商品 ID 和各项选择，把这些选择连同组合商品的快照一起保存到购物车项目上。 |
| `woocommerce_get_cart_item_from_session` | 10 | 从会话重建购物车时恢复这些数据。 |
| `woocommerce_before_calculate_totals` | 30 | 根据保存的快照和选择重新计算行价格，并设置到购物车项目上。 |
| `woocommerce_get_item_data` | 10 | 在购物车和结账页面的商品行下方显示所选组件。 |
| `woocommerce_checkout_create_order_line_item` | 10 | 把配置保存到订单行项目上。 |
| `woocommerce_product_data_tabs` | 10 | 在商品数据面板中添加组合商品标签页。 |
| `woocommerce_product_data_panels` | 10 | 显示该面板。 |

购物车流程只从提交的选择中读取 `product_id` 和 `qty`，每个价格都从商品本身重新取得，因此伪造的加入购物车表单无法设定价格。它也没有注册 `woocommerce_add_to_cart_validation` 回调，所以违反组件规则的选择会被悄悄丢弃，而不是显示提示并拒绝。

### 短代码 {#shortcode}

| 短代码 | 显示内容 |
| --- | --- |
| `[aiowc_composite id="123"]` | 一个组合商品的构建器表单。没有有效的 `id` 时不显示任何内容。 |

## 数据库结构 {#database-schema}

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_composites` | 组合商品定义：名称、关联商品、定价方式、基础价格、折扣、启用标记。 |
| `{prefix}aiowc_composite_components` | 组件：必选标记、最小和最大数量、排序、允许的商品 ID、对另一个组件的可选依赖。 |
| `{prefix}aiowc_configurations` | 已保存的选择组合，以及对应的用户或会话、分享令牌、所选内容、名称和总价。 |

## 后台任务 {#background-jobs}

模块没有注册任何后台任务。

## 权益限制 {#entitlement-limits}

`composites-advanced` 是开关式的授权，启用模块时检查一次，在 `registerHooks()` 中再检查一次，在 `onEnable()` 中又检查一次。许可证不限制组合商品、组件或已保存配置的数量。每个组合商品仅有的限制是组件的 `min_quantity` 和 `max_quantity` 值。

## 健康检查 {#health-check}

当模块的数据表缺失或 WooCommerce 未启用时，模块会报告警告；否则报告运行正常。

---
id: variations-enhanced
title: "商品变体增强"
description: "用色板代替属性下拉框，在表单下方显示所选变体的价格、库存和描述，并支持批量编辑变体。"
keywords:
  - woocommerce variation swatches
  - variable products
  - bulk edit variations
  - colour swatches
format: md
---
## 概述 {#overview}

商品变体增强模块为 WooCommerce 的可变商品做三件事：用色板代替属性下拉框；在变体表单下方显示所选变体的价格、库存和描述；以及允许批量编辑变体字段，而不必逐个变体修改。

它适合商品按颜色、材质或尺码区分的商店：在这类商店里，一排色块比一个 `<select>` 下拉框更直观，而且商品目录中的变体多到无法逐个编辑。

色板附加在属性的**分类项**上，而不是商品上，因此一个色板定义会作用于使用该分类项的所有商品。

## 可用性 {#availability}

| 项目 | 值 |
| --- | --- |
| 模块键 | `variations-enhanced` |
| 层级 | 高级 |
| 权益键 | `variations-enhanced` |
| 管理标签页 | `variations-enhanced`，位于**商品体验**下 |
| 启用选项 | `aiowc_module_enabled_variations-enhanced`（开启前为关闭） |
| REST 命名空间 | `aiowc/v1` |

启用模块会创建下文的两张表，并写入默认值。卸载时会删除这些数据表和设置行。许可证没有授予 `variations-enhanced` 时，`registerHooks()` 会立即返回。

## 设置 {#settings}

保存在合并的选项行 `aiowc_ve_settings` 中。

| 存储键 | 默认值 | 含义 |
| --- | --- | --- |
| `enable_swatches` | `true` | 注册色板渲染器。关闭后，WooCommerce 的下拉框保持不变。 |
| `swatch_size` | `medium` | 应用于所渲染色板的尺寸类名。 |
| `enable_tooltips` | `true` | 鼠标悬停时显示色板的提示文字。 |
| `show_variation_stock` | `true` | 在表单下方显示所选变体的库存情况。 |
| `show_variation_price` | `true` | 在表单下方显示所选变体的价格。 |
| `enable_bulk_update` | `true` | 在商品编辑界面注册批量更新控件。 |

`enable_swatches` 和 `enable_bulk_update` 只在注册钩子时读取一次。`show_variation_stock` 和 `show_variation_price` 都关闭时，详情区块根本不会输出。

## 色板类型 {#swatch-types}

| 类型 | 显示为 | 使用的字段 |
| --- | --- | --- |
| `color` | 色块。 | `color_value`，按 3 位或 6 位十六进制值验证。 |
| `image` | 缩略图。 | `image_url` |
| `button` | 带文字的按钮。 | `button_label` |
| `label` | 文字标签。 | `button_label` |

每个色板还带有可选的提示文字和排序值，并且属性别名加分类项 ID 的组合是唯一的。

## 管理界面 {#admin-screen}

**商品变体增强**标签页有两个子标签页。之所以有这个标签页，是因为模块的管理员路由此前没有任何调用方。

**色板**用于为某个属性创建、编辑和删除色板，对应 `/variations/swatches` 上的 `POST`、`PATCH` 和 `DELETE`。

**变体数据**用于编辑变体元数据：单个变体使用 `PATCH /variations/{id}/meta`，多个变体使用 `POST /variations/bulk-update`。

色板也可以在分类项所在的地方编辑：模块会在每个 WooCommerce 商品属性分类法的添加分类项和编辑分类项表单中添加色板字段，因此创建颜色分类项时就可以同时设置颜色色板。

## 批量更新 {#bulk-update}

`POST /variations/bulk-update` 接收一组更新，只应用以下字段；更新中的其他内容都会被忽略：

`price`、`regular_price`、`sale_price`、`stock_quantity`、`stock_status`、`sku`、`description`、`weight`、`dimensions`、`custom_meta`。

`stock_status` 接受 `instock`、`outofstock` 或 `onbackorder`。自定义元数据写入模块自己的变体元数据表，而不是写入文章元数据（post meta）。

## REST API 端点 {#rest-api-endpoints}

所有路由都位于 `aiowc/v1` 下，并以 `{ success, data, message }` 封装格式响应。

| 方法 | 路径 | 用途 | 权限 | 必需参数 |
| --- | --- | --- | --- | --- |
| GET | `/variations/{id}/meta` | 读取变体的额外元数据。 | 公开读取，每分钟 120 次 | `id` |
| PATCH | `/variations/{id}/meta` | 写入变体的额外元数据。 | `edit_products` | `id`、`fields` |
| POST | `/variations/bulk-update` | 在多个变体上应用允许的字段。 | `edit_products` | `updates` |
| GET | `/variations/swatches/{attribute_slug}` | 列出某个属性上的色板。 | 公开读取，每分钟 120 次 | `attribute_slug` |
| POST | `/variations/swatches` | 创建色板。 | `manage_woocommerce` | `attribute_slug`、`term_id`、`swatch_type` |
| PATCH | `/variations/swatches/{id}` | 更新色板。 | `manage_woocommerce` | `id` |
| DELETE | `/variations/swatches/{id}` | 删除色板。 | `manage_woocommerce` | `id` |
| GET / PATCH / PUT / POST | `/variations/settings` | 读取和写入模块设置。 | `manage_woocommerce` | – |

变体数据的两个写入路由需要的是 `edit_products`，而不是 `manage_woocommerce`，因此有权编辑商品的商店经理或编辑也可以使用它们。

## WooCommerce 集成 {#woocommerce-integration}

| 钩子 | 模块的作用 |
| --- | --- |
| `woocommerce_dropdown_variation_attribute_options_html` | 当属性有色板时，用色板替换属性下拉框。 |
| `woocommerce_after_variations_form` | 输出价格、库存和描述区块，由 `found_variation` 事件填充内容。 |
| `wp_enqueue_scripts` | 加载色板样式表和脚本，仅在商品页面加载。 |
| `admin_init` | 把色板字段附加到每个商品属性分类法的分类项表单上。 |
| `created_pa_*` / `edited_pa_*` | 随分类项一起保存色板字段。 |
| `woocommerce_product_options_general_product_data` | 在商品编辑界面显示批量更新控件。 |
| `admin_enqueue_scripts` | 加载该控件的资源。 |

没有色板的属性保持原样：过滤器会原封不动地返回 WooCommerce 自己的标记。

## 数据库结构 {#database-schema}

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_variation_swatches` | 每个属性分类项一行：类型、颜色、图片 URL、按钮文字、提示文字、排序值。属性别名加分类项 ID 的组合唯一。 |
| `{prefix}aiowc_variation_meta` | 每个变体的额外元数据，以键值对保存，变体 ID 加键的组合唯一。 |

## 后台任务 {#background-jobs}

无。模块没有任何计划任务，`onDisable()` 只记录这一事件。

## 权益限制 {#entitlement-limits}

`variations-enhanced` 是开关式的授权，没有数量上限。色板、变体或批量更新的数量都不受限制。

## 健康检查 {#health-check}

当模块的数据表缺失或 WooCommerce 未启用时，模块会报告警告；否则报告运行正常。

## 已知不足 {#known-gaps}

- 变体详情区块由一段绑定到 WooCommerce `found_variation` jQuery 事件的内联脚本填充，因此依赖默认的变体表单；替换了该表单的主题无法让它显示内容。
- `swatch_size` 作为类名传给渲染器；模块只附带一个样式表，此外不会验证这个值。

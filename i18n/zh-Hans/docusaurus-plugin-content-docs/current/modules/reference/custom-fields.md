---
id: custom-fields
title: "自定义商品字段"
description: "由商店而不是顾客填写的商品数据：ISBN、材质、供应商编码。只需定义一次，按商品或变体填写，并可通过 REST 搜索。"
keywords:
  - woocommerce custom fields
  - product attributes
  - product metadata
  - searchable product fields
format: md
---
## 概述 {#overview}

自定义商品字段模块为商品添加由商店自己掌握的结构化字段，例如 ISBN、材质、保修期、供应商代码。与[商品附加项](/modules/reference/addons)不同，这些字段不是向顾客提出的问题，也不会改变价格：它们是商品本身的属性，由编辑商品的人填写。

每个字段只需定义一次，包括键、类型和验证规则，然后在商品编辑界面的面板中按商品填写。字段值可以显示在商品页面上，也可以通过 WooCommerce 商品 REST 查询来搜索。

它适合商品目录里有些数据在 WooCommerce 中找不到对应字段的商店。

## 可用性 {#availability}

| 项目 | 值 |
| --- | --- |
| 模块键 | `custom-fields` |
| 层级 | 高级 |
| 权益键 | `custom-fields` |
| 管理标签页 | `custom-fields` |
| 启用选项 | `aiowc_module_enabled_custom-fields`（开启前为关闭） |
| REST 命名空间 | `aiowc/v1` |

启用模块会创建下文的两张表，并写入默认值。

许可证没有授予 `custom-fields` 时，`registerHooks()` 会提前返回。REST 路由和商品编辑面板总会注册；两个可选的处理程序只有在对应设置开启时才会注册。

## 设置 {#settings}

保存在合并的选项行 `aiowc_cf_settings` 中。

| 存储键 | 默认值 | 含义 |
| --- | --- | --- |
| `allow_frontend_display` | `true` | 是否在单个商品页面上显示标记为可显示的字段。 |
| `search_custom_fields` | `true` | 是否把标记为可搜索的字段纳入 WooCommerce 商品 REST 查询。 |

每项设置都会开启或关闭整个处理程序，因此关闭一项设置会把它的钩子从请求中移除，而不是之后再隐藏输出。

## 字段 {#fields}

字段定义包含：

| 字段 | 含义 |
| --- | --- |
| `name`、`label` | 内部名称，以及向填写者显示的标签。 |
| `field_key` | 存储和查询字段值时使用的固定键。 |
| `field_type` | 使用的控件。默认为 `text`。 |
| `options` | 选项，适用于带选项的字段类型。 |
| `validation_rules` | 对提交的值应用的规则。 |
| `is_searchable` | 字段值是否参与商品搜索。 |
| `is_frontend_display` | 字段值是否显示在商品页面上。默认开启。 |
| `scope` | 字段附加到什么对象上。默认为 `product`。 |
| `applies_to` | 把字段限定于特定商品或分类。 |
| `sort_order` | 字段在编辑面板中的显示顺序。 |

字段值按商品存储，也可以按变体存储，因此可变商品的每个变体都可以有不同的值。

## 管理界面 {#admin-screen}

**自定义字段**标签页用于定义字段：创建、编辑、删除和批量编辑。字段值本身在别处填写：模块会在 WooCommerce 的**商品编辑界面**中添加自己的标签页和面板，并在 `woocommerce_process_product_meta` 触发时保存在那里输入的内容。

## REST API 端点 {#rest-api-endpoints}

所有路由都位于 `aiowc/v1` 下，并以 `{ success, data, message }` 封装格式返回响应。

| 方法 | 路径 | 用途 | 权限 | 必需参数 |
| --- | --- | --- | --- | --- |
| GET | `/custom-fields` | 所有字段定义。 | `manage_woocommerce` | – |
| POST | `/custom-fields` | 创建字段定义。 | `manage_woocommerce` | `name`、`key`、`label`、`field_type` |
| PATCH | `/custom-fields/{id}` | 更新字段定义。 | `manage_woocommerce` | `id` |
| DELETE | `/custom-fields/{id}` | 删除字段定义及其值。 | `manage_woocommerce` | – |
| POST | `/custom-fields/bulk` | 对多个定义同时执行一项操作。 | `manage_woocommerce` | – |
| GET / PATCH / PUT / POST | `/custom-fields/settings` | 读取和写入模块设置。 | `manage_woocommerce` | – |
| GET | `/products/{id}/fields` | 一个商品的字段值。 | 公开，有速率限制 | `id` |
| PUT | `/products/{id}/fields` | 写入一个商品的字段值。 | `edit_products` | `id` |

写入路由要求的是 `edit_products`，而不是 `manage_woocommerce`，因此有权编辑商品的商店编辑人员无需获得完整的商店管理权限，也能填写字段值。

## WooCommerce 集成 {#woocommerce-integration}

| 钩子 | 模块的作用 |
| --- | --- |
| `woocommerce_product_data_tabs` | 在商品编辑界面中添加自定义字段标签页。 |
| `woocommerce_product_data_panels` | 在该标签页中绘制字段。 |
| `woocommerce_process_product_meta` | 保存商品时保存输入的值。 |
| `woocommerce_product_meta_end` | 在单个商品页面上输出可显示的值。 |
| `woocommerce_rest_product_object_query` | 扩展商品 REST 查询，以便按可搜索字段筛选。 |

## 数据库结构 {#database-schema}

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_custom_fields` | 字段定义：名称、键、标签、类型、选项、验证规则、可搜索和显示标记、作用范围、适用对象、排序。 |
| `{prefix}aiowc_custom_field_values` | 字段值：所属字段、商品、可选的变体，以及值本身。 |

## 后台任务 {#background-jobs}

这个模块不安排任何后台任务。

## 供集成方使用的动作钩子 {#action-hooks-for-integrators}

| 钩子 | 触发时机 |
| --- | --- |
| `aiowc_track_event` | 模块被启用或停用时。 |

## 权益限制 {#entitlement-limits}

`custom-fields` 是开关式的授权，不限制字段定义或字段值的数量。

## 健康检查 {#health-check}

当模块的数据表缺失或 WooCommerce 未启用时，模块会报告警告；否则报告运行正常。模块被停用时，会报告它已停用。

## 已知不足 {#known-gaps}

- 删除字段定义会连同其已存储的值一起删除；删除前不会归档，也不会先导出。
- `is_searchable` 只作用于 WooCommerce 的 **REST** 商品查询，不会扩展店面上普通的搜索框，因此标记为可搜索的字段，顾客在网站搜索框里输入时不一定能找到。
- 模块没有提供用于添加自定义字段类型或验证规则的过滤器。
- 没有批量填写功能：字段值只能在编辑界面中逐个商品输入，或通过 REST 一次写入一个商品。

---
id: checkout
title: "自定义结账字段"
description: "为 WooCommerce 结账页面添加带条件逻辑和验证的字段，字段值随订单保存，并显示在订单界面、账户页面和邮件中。"
keywords:
  - woocommerce checkout fields
  - custom checkout
  - checkout validation
  - conditional checkout fields
format: md
---
## 概述 {#overview}

自定义结账字段为 WooCommerce 的结账页面添加字段，例如配送说明、增值税号、采购订单编号，或顾客需要收货的日期。每个字段都声明了自己所在的位置、是否必填、如何验证，以及在什么条件下才会出现。

字段值保存在模块自己的表中，与订单关联，并显示在订单出现的每个地方：管理后台的订单界面、顾客的订单详情页面，以及订单邮件。

布局可以保存下来，这样结账表单的排列方式本身就是一项可以保存、可以切换的配置，而不只是一组单独的字段位置。

它适合需要收集 WooCommerce 结账页面没有询问的信息的商店。

## 可用性 {#availability}

| 项目 | 值 |
| --- | --- |
| 模块键 | `checkout` |
| 层级 | 高级 |
| 权益键 | `checkout` |
| 管理标签页 | `checkout` |
| 启用选项 | `aiowc_module_enabled_checkout`（开启前为关闭） |
| REST 命名空间 | `aiowc/v1` |

启用模块会创建下文的三张表，写入默认值，并安排清理任务。

`registerHooks()` 本身不检查许可证；模块注册表在调用它之前会统一执行权益关卡。

## 设置 {#settings}

保存在合并的选项行 `aiowc_co_settings` 中。默认值由一个方法生成，而不是声明为常量，因为其中一个默认值要在运行时编码为 JSON。

| 存储键 | 默认值 | 含义 |
| --- | --- | --- |
| `field_positions` | `["billing","shipping","order"]` | 字段可以放置的区域，以 JSON 字符串保存。 |
| `enable_field_validation` | `true` | 是否应用模块自己的验证规则。 |
| `enable_conditional_logic` | `true` | 是否评估条件规则。 |

## 字段 {#fields}

| 字段 | 含义 |
| --- | --- |
| `field_key` | 保存字段值所用的固定键。 |
| `label` | 向顾客显示的标签。 |
| `field_type` | 使用的控件。默认为 `text`。 |
| `placeholder` | 控件的占位文字。 |
| `required` | 缺少此字段时是否阻止结账。 |
| `section` | `billing`、`shipping` 或 `order`。默认为 `billing`。 |
| `position` | 字段在该区域中的位置。默认为 `after_billing_form`。 |
| `priority` | 字段出现的顺序。 |
| `options` | 对有选项的字段类型而言，可供选择的选项。以 JSON 保存。 |
| `conditional_rules` | 字段何时显示。以 JSON 保存。 |
| `validation_rules` | 如何检查提交的值。以 JSON 保存。 |
| `enabled` | 字段是否出现在表单上。 |

## 布局 {#layouts}

布局是结账表单的一种已命名、已保存的排列方式，由 `is_active` 决定哪一个生效。**默认情况下没有任何布局处于启用状态**，因此尚未选择布局的商店使用的是各字段各自的位置，而不是某个布局。

## 验证 {#validation}

验证在 `woocommerce_after_checkout_validation` 上运行，因此未通过验证的值会与 WooCommerce 自己的其他结账错误一起报告，而不是单独再报一轮。模块还提供 `POST /checkout/validate`，用于在提交之前检查某个值，表单正是靠它在顾客输入时就提示问题。

## 管理界面 {#admin-screen}

**结账**标签页用于定义字段（创建、编辑、删除和排序）、管理布局，以及编辑模块的设置。一个概览端点为当前配置的摘要提供数据，每个字段收集到的值也可以在同一个界面中查看。

## REST API 端点 {#rest-api-endpoints}

所有路由都位于 `aiowc/v1` 下，并以 `{ success, data, message }` 封装格式返回响应。除 `/checkout/validate` 外，每个路由都需要 `manage_woocommerce` 权限。

| 方法 | 路径 | 用途 |
| --- | --- | --- |
| GET | `/checkout/fields` | 所有字段定义。 |
| POST | `/checkout/fields` | 创建字段。 |
| GET | `/checkout/fields/{id}` | 单个字段。 |
| PATCH / PUT / POST | `/checkout/fields/{id}` | 更新字段。三种方法都已注册。 |
| DELETE | `/checkout/fields/{id}` | 删除字段。 |
| GET | `/checkout/fields/{id}/values` | 某个字段收集到的值。 |
| POST | `/checkout/fields/reorder` | 调整字段顺序。 |
| GET | `/checkout/overview` | 已配置结账的摘要。 |
| GET / PATCH / PUT / POST | `/checkout/settings` | 读写模块的设置。 |
| POST | `/checkout/validate` | 在提交之前验证某个值。需要 nonce，有速率限制。 |

这些路由位于 `/checkout/` 下，而独立的[分步结账](/modules/reference/multi-step-checkout)模块拥有 `/checkout/steps/` 及其自己的步骤路由，因此两者不会互相遮蔽。

## WooCommerce 集成 {#woocommerce-integration}

| 钩子 | 模块的作用 |
| --- | --- |
| `woocommerce_checkout_fields` | 把配置好的字段加入结账表单。 |
| `woocommerce_billing_fields` / `woocommerce_shipping_fields` | 把字段放进这两个区域。 |
| `woocommerce_before_checkout_form` / `_after_checkout_form` | 显示位于标准区域之外的字段。 |
| `woocommerce_after_checkout_validation` | 与 WooCommerce 自己的验证一起应用验证规则。 |
| `woocommerce_checkout_create_order` | 把提交的值与订单关联保存。 |
| `woocommerce_admin_order_data_after_billing_address` / `_shipping_address` | 在管理后台的订单界面显示这些值。 |
| `woocommerce_order_details_after_order_table` | 在顾客的订单页面显示这些值。 |
| `woocommerce_email_after_order_table` | 把这些值加入订单邮件。 |
| `wp_enqueue_scripts`、`wp_footer` | 加载条件逻辑和验证所需的资源文件。 |

## 数据库结构 {#database-schema}

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_checkout_fields` | 字段定义：键、标签、类型、占位文字、必填标记、区域和位置、优先级、选项、以 JSON 保存的条件规则和验证规则、启用标记。 |
| `{prefix}aiowc_checkout_layouts` | 已命名的表单布局，其中一个可以处于启用状态，排列方式保存为它的配置。 |
| `{prefix}aiowc_checkout_field_values` | 每个收集到的值占一行：字段、订单和值。 |

字段表名为 `aiowc_checkout_fields`。独立的[分步结账](/modules/reference/multi-step-checkout)模块使用带 `msc_` 前缀的自有字段表，因此两者从不共用任何一行数据。

## 后台任务 {#background-jobs}

| 钩子 | 间隔 | 执行的工作 |
| --- | --- | --- |
| `aiowc_checkout_field_cleanup` | 每天 | 删除其**字段定义**已不存在的已收集值。 |

这个任务运行在 Action Scheduler 上，位于 `aiowc` 组中。

## 供集成方使用的动作钩子 {#action-hooks-for-integrators}

| 钩子 | 触发时机 |
| --- | --- |
| `aiowc_track_event` | 模块被启用或停用时。 |

模块没有提供用于添加字段类型或验证规则的过滤器。

## 权益限制 {#entitlement-limits}

`checkout` 是开关式的授权，不限制字段、布局或已保存值的数量。

## 健康检查 {#health-check}

当模块的数据表缺失或 WooCommerce 未启用时，模块会报告警告；否则报告运行正常。模块被停用时，会报告它已停用。

## 已知不足 {#known-gaps}

- **有两个模块都会过滤 `woocommerce_checkout_fields`**：本模块和[分步结账](/modules/reference/multi-step-checkout)。两者都启用时，会同时修改同一个字段数组，而没有任何机制协调结果，也不会提示两者同时启用。
- 默认情况下没有任何布局处于启用状态，因此在明确选择一个布局之前，布局功能不起任何作用，这很容易被误以为功能坏了。
- 没有用于字段类型或验证规则的过滤器，因此模块尚未实现的任何功能都只能通过修改模块来添加。
- **删除字段会同时删除该字段下收集到的值**，包括属于已完成订单的值，因此过去顾客填写的内容会随字段定义一起丢失。删除前既不会就这一后果进行确认，也不会先导出数据。
- 把订单移到回收站**不会**删除它的结账字段值；永久删除订单才会。这是有意为之：回收站中的订单可以恢复，而这些值一旦删除就无法找回，如果移到回收站时就删除，会毁掉商店以为自己还保留着的数据。清空回收站时会删除这些值。

## 2026年9月13日的变更 {#changed-on-2026-09-13}

本页此前记录：**删除订单不会删除它的结账字段值**。当时仓储类中有一个按订单删除的方法，但没有任何调用方；清理任务也只删除因**字段**被删除而成为孤立数据的值，那是另一个问题。现在，永久删除订单会删除这些值，无论订单保存在 `wp_posts` 中还是 HPOS 表中。之所以在这里写明，而不是悄悄删掉原来的说法，是因为本页曾经发布过它，而且它会改变关于数据保留的回答。

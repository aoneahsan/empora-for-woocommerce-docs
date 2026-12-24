---
id: product-options
title: "商品选项：可重复使用的选项组"
sidebar_label: "商品选项"
description: "一组选项，例如刻字或装裱，可分配给许多商品、分类或标签，支持条件字段、文件，以及固定或按公式计算的价格。"
keywords:
  - woocommerce product options
  - option sets
  - configurable products
  - formula pricing
format: md
---
## 概述 {#overview}

商品选项模块把可配置的输入项归入**选项组**，选项组可以附加到商品、分类、标签上，也可以一次附加到所有商品。[商品附加项](/modules/reference/addons)是逐个定义每个输入项，而选项组是一个可复用的整体，例如“刻字”“礼品包装”“装裱”，适用到哪里就分配到哪里，并且只需在一处编辑。

选项组的字段连同其条件逻辑，以 JSON 形式存储在选项组本身上，因此给选项组添加一个字段，就会改变附加了这个选项组的每一个商品。定价支持固定金额、百分比，以及根据商品价格和输入值计算的**公式**。

它适合同一种配置在整个商品目录中反复出现的商店。

## 可用性 {#availability}

| 项目 | 值 |
| --- | --- |
| 模块键 | `product_options` |
| 层级 | 高级 |
| 权益键 | `product_options` |
| 管理标签页 | `product-options` |
| 启用选项 | `aiowc_module_enabled_product_options`（开启前为关闭） |
| REST 命名空间 | `aiowc/v1` |

启用模块会创建下文的三张表，并安排文件清理任务。

`registerHooks()` 本身不检查许可证；模块注册表会在调用它之前统一执行权益关卡检查。

## 设置 {#settings}

两项全店通用的上传设置合并保存在选项 `aiowc_popt_settings` 中，首次加载时写入默认值：

| 键 | 默认值 | 作用 |
| --- | --- | --- |
| `max_upload_mb` | `5` | 顾客可以上传的最大文件，1 到 50 MB。字段自己的 `max_size` 规则仍在这个范围内生效。 |
| `allow_pdf_uploads` | `true` | 除图片类型之外，是否也接受 PDF。 |

这两项设置在管理界面的**设置**标签页中编辑，也可以通过 `/product-options/settings` 修改。其余一切都按选项组配置；两个过滤器如何叠加在这两项设置之上，见下文“上传”一节。

## 选项组 {#option-sets}

| 字段 | 含义 |
| --- | --- |
| `name`、`slug` | 选项组的名称，以及它的稳定标识符。 |
| `description` | 内部备注。 |
| `is_global` | 无论如何分配，选项组是否都适用于每一个商品。 |
| `priority` | 多个选项组作用于同一个商品时的应用顺序。 |
| `status` | `draft`、`active` 或 `archived`。**新建的选项组默认为 `draft`**。 |
| `fields` | 选项组的字段，以 JSON 存储。 |
| `conditional_logic` | 根据其他回答显示或隐藏字段的规则，以 JSON 存储。 |

选项组在被启用之前一直处于 `draft` 状态，因此仅仅创建并分配选项组，还不足以让它出现在店面上。

## 分配 {#assignments}

分配会把选项组附加到一个目标上：

| `target_type` | 选项组附加到 |
| --- | --- |
| `product` | 按 ID 指定的单个商品。 |
| `category` | 某个分类中的每一个商品。 |
| `tag` | 带有某个标签的每一个商品。 |
| `all` | 每一个商品。 |

分配有自己的优先级，因此商品级的分配可以排在分类级的分配之前。

## 字段验证 {#field-validation}

每个字段都带有验证规则，在顾客提交时执行：`required`、最小值和最大值、最小长度和最大长度，以及正则表达式 `pattern`。没有分隔符的模式在使用前会自动补上分隔符，因此直接写出的普通表达式也能照常生效。

## 定价 {#pricing}

| 类型 | 效果 |
| --- | --- |
| `fixed` | 加上一个固定金额。 |
| `percent` | 加上商品价格的一定百分比。 |
| `formula` | 计算一个算术表达式。 |

公式可以使用占位符 `{base_price}`、`{value}` 和 `{qty}`，以及运算符 `+`、`-`、`*`、`/` 和括号。公式会被解析为词法单元，由模块自己计算，**而不是**交给 PHP 的求值器；词法分析器只接受数字、小数点、这四个运算符、括号和空白字符，因此无法利用公式执行代码。除以零得到 `0.0`，而不是报错；非数字的输入值按 `0` 处理。

## 上传 {#uploads}

文件字段会提交到 `/product-options/upload`。上传接受 `image/jpeg`、`image/png`、`image/gif` 和 `image/webp`，`allow_pdf_uploads` 开启时还接受 `application/pdf`，大小上限为 `max_upload_mb`（默认 **5 MB**）。得到的类型列表和字节上限随后会经过 `aiowc_product_options_allowed_mime_types` 和 `aiowc_product_options_max_upload_bytes` 过滤，因此仍可以用代码片段调整其中任何一项。

上传的文件会记在访客的会话名下，并带有过期时间；结账完成时，由订单认领。始终没有被认领的文件会由清理任务删除。

## 管理界面 {#admin-screen}

**商品选项**标签页列出选项组，可以创建、编辑、复制和删除选项组，编辑每个选项组的字段和条件逻辑，并管理决定选项组作用于哪些商品的分配。**设置**标签页用于编辑上传大小上限，以及是否接受 PDF。

## REST API 端点 {#rest-api-endpoints}

所有路由都位于 `aiowc/v1` 下，并以 `{ success, data, message }` 封装格式响应。

| 方法 | 路径 | 用途 | 权限 | 必需参数 |
| --- | --- | --- | --- | --- |
| GET | `/product-options/option-sets` | 所有选项组。 | `manage_woocommerce` | – |
| POST | `/product-options/option-sets` | 创建一个选项组。 | `manage_woocommerce` | `name` |
| GET | `/product-options/option-sets/{id}` | 单个选项组。 | `manage_woocommerce` | `id` |
| PATCH / PUT / POST | `/product-options/option-sets/{id}` | 更新一个选项组。三个动词都已注册。 | `manage_woocommerce` | `id` |
| DELETE | `/product-options/option-sets/{id}` | 删除一个选项组。 | `manage_woocommerce` | `id` |
| POST | `/product-options/option-sets/{id}/duplicate` | 复制一个选项组及其字段。 | `manage_woocommerce` | `id` |
| GET | `/product-options/option-sets/{id}/assignments` | 选项组的分配。 | `manage_woocommerce` | `id` |
| POST | `/product-options/option-sets/{id}/assignments` | 把选项组附加到一个目标上。 | `manage_woocommerce` | `id`、`target_type` |
| DELETE | `/product-options/assignments/{id}` | 移除一项分配。 | `manage_woocommerce` | `id` |
| GET | `/product-options/products/{id}/option-sets` | 适用于某个商品的选项组。 | 公开，有速率限制 | `id` |
| POST | `/product-options/upload` | 为文件字段上传文件。 | 上传检查 | – |
| DELETE | `/product-options/upload/{fileId}` | 在结账前丢弃一个上传文件。 | 上传检查 | `fileId` |
| GET | `/product-options/settings` | 设置数据，经过类型转换和范围限制。 | `manage_woocommerce` | – |
| POST / PUT / PATCH | `/product-options/settings` | 只写入发送过来的键；以实际保存的内容响应。 | `manage_woocommerce` | – |

## WooCommerce 集成 {#woocommerce-integration}

| 钩子 | 模块的作用 |
| --- | --- |
| `woocommerce_before_add_to_cart_button` | 在商品页面上绘制选项字段。 |
| `woocommerce_add_to_cart_validation` | 必填字段为空或规则不满足时，拒绝加入购物车。 |
| `woocommerce_add_cart_item_data` | 把回答记录到购物车项目中。 |
| `woocommerce_cart_item_key` | 让回答成为购物车项目标识的一部分，这样同一商品的两份不同配置会保持为两个独立的行。 |
| `woocommerce_before_calculate_totals` | 应用定价。 |
| `woocommerce_get_item_data` | 在购物车和结账页面显示回答。 |
| `woocommerce_checkout_create_order_line_item` | 把回答写入订单行。 |
| `woocommerce_checkout_order_processed` | 为订单认领上传的文件。 |
| `woocommerce_order_item_name` / `_meta_end` | 在订单上显示配置。 |
| `woocommerce_before_order_itemmeta` | 在后台订单界面上显示配置。 |
| `wp_enqueue_scripts` | 加载选项字段所需的资源文件。 |

## 数据库结构 {#database-schema}

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_option_sets` | 选项组：名称、别名、描述、全局标志、优先级、状态，以及以 JSON 存储的字段和条件逻辑。 |
| `{prefix}aiowc_option_set_assignments` | 哪些选项组作用于哪些目标：选项组、目标类型和 ID、优先级。 |
| `{prefix}aiowc_uploaded_files` | 等待订单认领的文件：文件 ID、会话、选项组和字段、原始文件名、大小和 MIME 类型、认领它的订单，以及过期时间。 |

`fields` 和 `conditional_logic` 列是 MySQL `JSON` 类型，因此这个模块需要支持该类型的数据库。

## 后台任务 {#background-jobs}

| 钩子 | 执行的工作 |
| --- | --- |
| `aiowc_product_options_file_cleanup` | 删除已过期、且未被任何订单认领的上传文件。 |

## 供集成方使用的动作钩子 {#action-hooks-for-integrators}

| 钩子 | 用途 |
| --- | --- |
| `aiowc_product_options_max_upload_bytes` | 过滤器：以字节为单位的上传大小上限，在 `max_upload_mb` 之后应用。 |
| `aiowc_product_options_allowed_mime_types` | 过滤器：接受的 MIME 类型。 |
| `aiowc_product_options_set_created` | 创建了一个选项组。 |
| `aiowc_product_options_set_updated` | 更新了一个选项组。 |
| `aiowc_product_options_set_deleted` | 删除了一个选项组。 |
| `aiowc_product_options_set_duplicated` | 复制了一个选项组。 |
| `aiowc_product_options_assignment_created` | 选项组被附加到一个目标上。 |
| `aiowc_product_options_assignment_deleted` | 移除了一项分配。 |
| `aiowc_product_options_delete_file` | 丢弃了一个未被认领的上传文件。 |
| `aiowc_track_event`、`aiowc_capture_error` | 模块生命周期事件和捕获到的错误。 |

在各个商品配置类模块中，这个模块为集成方提供的钩子最丰富；商店无需轮询，就能对选项组和分配的每一次变化作出响应。

## 权益限制 {#entitlement-limits}

`product_options` 是开关式的授权，不限制选项组、字段或分配的数量。

## 健康检查 {#health-check}

当模块的数据表缺失或 WooCommerce 未启用时，模块会报告警告；否则报告运行正常。模块被停用时，会报告它已停用。

## 已知不足 {#known-gaps}

- **新建的选项组是草稿**，而草稿状态的选项组不会在店面上生效。仅仅创建并分配选项组还不够，还必须把它启用，这一点很容易被忽略。
- 除了列出的四种图片类型之外，其他类型只能通过 MIME 过滤器添加；设置只能开关 PDF。
- 设置中没有店面的总开关：模块要么连同所有钩子一起开启，要么完全停用。
- 有两个模块可以给同一个商品附加输入项：本模块和[商品附加项](/modules/reference/addons)，它们使用各自的表、各自的管理界面和各自的订单行数据。没有任何机制协调两者，也不会提示两者同时处于启用状态。

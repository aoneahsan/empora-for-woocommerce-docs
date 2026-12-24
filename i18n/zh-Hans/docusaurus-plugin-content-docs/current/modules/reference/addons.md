---
id: addons
title: "商品附加项：可加价的商品字段"
sidebar_label: "商品附加项"
description: "在商品上询问刻字内容、礼品留言或文件，把每项回答的价格加到商品上，并一路从购物车带到完成的订单。"
keywords:
  - woocommerce product addons
  - product custom fields
  - product personalisation
  - addon pricing
format: md
---
## 概述 {#overview}

商品附加项为商品添加额外的输入项，例如刻字内容、礼品留言、表面处理的下拉选择或上传的文件，并把顾客的填写内容经由购物车一直带到最终的订单上。每个附加项都可以调整价格，所以一个输入项既是在向顾客提问，也是一笔额外的收入。

附加项可以是全局的（在每个商品上提供），也可以只针对指定的商品和分类，并可设置排除列表。顾客的填写内容会记录到购物车项目中，其价格只计入该项目一次，在购物车中展示给顾客，并在结账完成时写入订单行项目。

它适合销售可配置商品或个性化商品的商店。

每个附加项都单独设置。要在许多商品上重复使用同一组字段，请看[商品选项](/modules/reference/product-options)；如果是由商店而不是顾客填写的数据，请看[自定义商品字段](/modules/reference/custom-fields)。

## 可用性 {#availability}

| 项目 | 值 |
| --- | --- |
| 模块键 | `addons` |
| 层级 | 高级 |
| 权益键 | `addons` |
| 管理标签页 | `product-addons` |
| 启用选项 | `aiowc_module_enabled_addons`（开启前为关闭） |
| REST 命名空间 | `aiowc/v1` |

启用模块会创建下文的三张表，写入默认值，并安排清理任务。

当许可证没有授予 `addons` 时，`registerHooks()` 会提前返回。**REST 路由在检查 `enable_addons` 之前就已注册**，因此关闭这个设置会移除店面上的行为（商品页表单、购物车计价、订单记录），而管理员路由仍会响应。正因如此，即使商店关闭了面向顾客的功能，管理界面依然可以使用。

## 设置 {#settings}

保存在合并的选项行 `aiowc_pa_settings` 中。

| 存储键 | 默认值 | 含义 |
| --- | --- | --- |
| `enable_addons` | `true` | 店面开关。关闭后 REST 路由仍然有效，但不会注册任何 WooCommerce 钩子。 |
| `allow_file_upload` | `true` | 文件类型的附加项是否接受上传。 |
| `max_file_size` | `5242880` | 允许上传的最大文件大小，以字节计，即 5 MB。下限为 1024 字节。 |
| `show_price_adjustments` | `true` | 是否在商品页面的每个选项旁显示价格变动。 |

## 字段类型 {#field-types}

`field_type` 既决定商品页面上显示的控件，也决定如何验证填写内容。可以显示的类型共十种：`text`、`textarea`、`number`、`checkbox`、`select`、`multi_select`、`radio`、`color`、`date` 和 `file`；其他任何值，包括无法识别的存储值，都按 `text` 处理。

| 类型 | 验证方式 |
| --- | --- |
| `select`、`radio` | 必须是该附加项自身存储的选项之一。 |
| `multi_select` | 提交的每个值都必须是已存储的选项之一。 |
| `number` | 数字。 |
| `date` | 可以解析的日期。 |
| `color` | 三位或六位的十六进制颜色值，按 `#rgb`/`#rrggbb` 匹配。 |
| `checkbox` | `0`、`1`、`true`、`false`、`on`、`off` 之一，或者为空。 |
| 其他所有类型 | 按文本接受。`text`、`textarea` 和 `file` 都属于这一类。 |

必填的附加项如果没有填写，会被拒绝。条件规则可以根据另一个字段的填写内容显示或隐藏某个附加项，可用的运算符有 `equals`、`not_equals`、`contains`、`not_empty` 和 `empty`。

## 定价 {#pricing}

`price_adjustment_type` 决定填写内容如何收费：

| 类型 | 效果 |
| --- | --- |
| `flat` | 加上固定金额。 |
| `percent` | 加上商品价格的一定百分比。 |
| `per_char` | 用金额乘以输入的字符数。 |
| `none` | 附加项只收集填写内容，不改变价格。 |

单个选项可以有自己的价格调整：模块会把它与提交的值进行匹配，并用它代替附加项本身的金额。

## 上传 {#uploads}

附加项的文件随“加入购物车”表单一起提交，保存在本网站自己的上传文件夹中。文件大于 `max_file_size`，或从内容判断不是 JPEG、PNG、GIF、WebP 或 PDF 时，会被拒绝并显示提示，购物车中不会加入任何商品。

`allow_file_upload` 在上传路由上和绘制表单时都会生效：关闭这个设置后，`file` 附加项的输入框会被**完全跳过**，而不是显示为禁用，因为一个既被禁用又是必填的输入框永远无法填写，会导致无法结账。

进入订单的文件会保留，其地址写在订单行中。始终没有进入订单的文件会在 30 天后删除。

## 管理界面 {#admin-screen}

**商品附加项**标签页下还有两个子标签页，当前打开的子标签页记录在 URL 中，刷新后会回到它。

- **附加项**列出所有附加项，并通过四个 `/addons` 路由创建、编辑和删除它们。
- **文件上传**对 `/addons/upload` 进行检查，用来确认这家商店的上传功能可以正常工作。

## REST API 端点 {#rest-api-endpoints}

所有路由都位于 `aiowc/v1` 下，并以 `{ success, data, message }` 封装格式返回响应。

| 方法 | 路径 | 用途 | 权限 | 必需参数 |
| --- | --- | --- | --- | --- |
| GET | `/addons` | 列出所有附加项。 | `manage_woocommerce` | – |
| POST | `/addons` | 创建附加项及其选项。 | `manage_woocommerce` | `name`、`label`、`field_type` |
| PATCH | `/addons/{id}` | 更新附加项。 | `manage_woocommerce` | – |
| DELETE | `/addons/{id}` | 删除附加项。 | `manage_woocommerce` | – |
| GET / PATCH / PUT / POST | `/addons/settings` | 读取和写入模块设置。 | `manage_woocommerce` | – |
| GET | `/addons/for-product/{product_id}` | 获取适用于某个商品的附加项。 | 公开，有速率限制 | – |
| POST | `/addons/calculate-price` | 计算一组选择的价格，不影响购物车。 | 公开，有速率限制 | `product_id`、`selections` |
| POST | `/addons/upload` | 为文件类型的附加项上传文件。 | 上传检查 | – |

这两个公开读取路由设有速率限制，而不是完全开放，因为店面会替未登录的访客调用它们。

## WooCommerce 集成 {#woocommerce-integration}

| 钩子 | 模块的作用 |
| --- | --- |
| `woocommerce_before_add_to_cart_button` | 在商品页面上显示附加项表单。 |
| `woocommerce_add_to_cart_validation` | 必填的附加项填写之前，拒绝加入该商品。 |
| `woocommerce_add_cart_item_data` | 把提交的填写内容和文件记录到购物车项目中。 |
| `woocommerce_get_cart_item_from_session` | 从会话重建购物车时，恢复这些填写内容。 |
| `woocommerce_before_calculate_totals` | 通过 `CartPrice` 把附加项的价格计入该行，只计一次。 |
| `woocommerce_get_item_data` | 在购物车和结账页面的商品下方显示填写内容。 |
| `woocommerce_checkout_create_order_line_item` | 把每项填写内容写入订单行，并以附加项的标签标明。 |
| `woocommerce_product_data_tabs` / `_panels` | 在商品编辑界面添加附加项面板。 |

**短代码** `[aiowc_addons_for product_id="123"]` 输出适用于某个商品的附加项只读列表。缺少 ID 或没有适用的附加项时，不输出任何内容。

## 数据库结构 {#database-schema}

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_addons` | 附加项本身：名称、标签、字段类型、必填和全局标记、商品和分类定向及排除项、定价、条件规则、排序、启用标记。 |
| `{prefix}aiowc_addon_options` | 下拉、单选或多选附加项的可选项：值、标签、自身的价格调整、排序。 |
| `{prefix}aiowc_addon_uploads` | 尚未进入订单的文件：地址和保存时间。 |

订单行以文本形式保存附加项的标签和填写内容，因此以后重命名附加项，也不会改写过去订单中记录的购买内容。

## 后台任务 {#background-jobs}

| 钩子 | 间隔 | 执行的工作 |
| --- | --- | --- |
| `aiowc_addons_cleanup_uploads` | 每日 | 删除超过 30 天仍未进入订单的文件。 |

## 供集成方使用的动作钩子 {#action-hooks-for-integrators}

| 钩子 | 触发时机 |
| --- | --- |
| `aiowc_track_event` | 模块被启用或停用时，以及每次清理运行之后。 |

## 权益限制 {#entitlement-limits}

`addons` 是开关式的授权，不限制附加项或选项的数量。数值上的限制来自商店设置（上传大小），以及两个公开读取路由的速率限制。

## 健康检查 {#health-check}

当模块的数据表缺失或 WooCommerce 未启用时，模块会报告警告；否则报告运行正常。模块被停用时，会报告它已停用。

## 已知不足 {#known-gaps}

- 附加项列表没有批量操作；附加项只能逐个创建、编辑和删除。
- 无论 `enable_addons` 是否开启，附加项的 REST 路由都会注册，但在开关关闭期间，两个**公开**读取路由（`for-product`、`calculate-price`）现在会以 `addons_disabled` 拒绝请求。**管理**路由有意保持可用：重新开启模块要靠它们，而一个连自身控制都一并关掉的开关，就再也无法恢复。
- 清理任务的 30 天保留期是任务中的常量，不是一项设置。

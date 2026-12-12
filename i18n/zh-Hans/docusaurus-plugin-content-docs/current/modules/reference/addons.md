---
id: addons
title: "商品附加项"
description: "为商品添加可配置的输入项，例如刻字内容、礼品留言或上传的文件，把它们计入商品价格，并把顾客的填写内容一直带到订单中。"
keywords:
  - woocommerce product addons
  - product custom fields
  - product personalisation
  - addon pricing
format: md
---
## 概述 {#overview}

商品附加项为商品添加额外的输入项，例如刻字内容、礼品留言、表面处理的下拉选择或上传的文件，并把顾客的填写内容经由购物车一直带到最终的订单上。每个附加项都可以调整价格，所以一个输入项既是在向顾客提问，也是一笔额外的收入。

附加项可以是全局的（在每个商品上提供），也可以只针对指定的商品和分类，并可设置排除列表。顾客的填写内容会记录到购物车项目中，每次计算总额时重新应用，在购物车中展示给顾客，并在结账完成时写入订单行项目。

它适合销售可配置商品或个性化商品的商店。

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

文件类型的附加项会提交到 `/addons/upload`。服务会拒绝大于 `max_file_size` 的文件，接受 `image/jpeg`、`image/png`、`image/gif`、`image/webp`、`application/pdf` 和 `text/plain`，以及其他任何 `image/*` 类型。MIME 类型会根据文件名重新推断，而不是直接相信上传时声明的类型。

`allow_file_upload` 在绘制表单时生效：关闭这个设置后，`file` 附加项的输入框会被**完全跳过**，而不是显示为禁用，因为一个既被禁用又是必填的输入框永远无法填写，会导致无法结账。这个设置控制的是表单，而不是路由，见下文的限制。

如果商店接入了文件存储，上传的文件会通过 `aiowc_fileshub_store_file` 过滤器和 `aiowc_fileshub_store` 动作交给它；否则由 WordPress 自带的 `wp_handle_upload()` 保存。始终没有进入订单的上传文件会由清理任务删除。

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
| GET | `/addons/for-product/{product_id}` | 获取适用于某个商品的附加项。 | 公开，有速率限制 | – |
| POST | `/addons/calculate-price` | 计算一组选择的价格，不影响购物车。 | 公开，有速率限制 | `product_id`、`selections` |
| POST | `/addons/upload` | 为文件类型的附加项上传文件。 | 上传检查 | – |

这两个公开读取路由设有速率限制，而不是完全开放，因为店面会替未登录的访客调用它们。

## WooCommerce 集成 {#woocommerce-integration}

| 钩子 | 模块的作用 |
| --- | --- |
| `woocommerce_before_add_to_cart_button` | 在商品页面上显示附加项表单。 |
| `woocommerce_add_cart_item_data` | 把提交的填写内容记录到购物车项目中。 |
| `woocommerce_get_cart_item_from_session` | 从会话重建购物车时，恢复这些填写内容。 |
| `woocommerce_before_calculate_totals` | 以优先级 20 应用价格调整。 |
| `woocommerce_get_item_data` | 在购物车和结账页面的商品下方显示填写内容。 |
| `woocommerce_checkout_create_order_line_item` | 把填写内容和收取的金额写入订单行。 |
| `woocommerce_product_data_tabs` / `_panels` | 在商品编辑界面添加附加项面板。 |

**短代码** `[aiowc_addons_for product_id="123"]` 输出适用于某个商品的附加项只读列表。缺少 ID 或没有适用的附加项时，不输出任何内容。

## 数据库结构 {#database-schema}

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_addons` | 附加项本身：名称、标签、字段类型、必填和全局标记、商品和分类定向及排除项、定价、条件规则、排序、启用标记。 |
| `{prefix}aiowc_addon_options` | 下拉、单选或多选附加项的可选项：值、标签、自身的价格调整、排序。 |
| `{prefix}aiowc_addon_values` | 每条记录下来的填写内容占一行：所属的订单和订单项目、附加项及其当时的标签、填写的值以及计入的价格。 |

每条填写内容都会在附加项 ID 之外另存一份 `addon_label`，因此以后重命名附加项，也不会改写过去订单中记录的购买内容。

## 后台任务 {#background-jobs}

| 钩子 | 间隔 | 执行的工作 |
| --- | --- | --- |
| `aiowc_addons_cleanup_uploads` | 每天 | 删除超过 7 天、始终没有进入订单的已记录值，并请求存储服务删除对应的文件。 |

## 供集成方使用的动作钩子 {#action-hooks-for-integrators}

| 钩子 | 触发时机 |
| --- | --- |
| `aiowc_fileshub_store` | 上传的文件被交给文件存储时。 |
| `aiowc_fileshub_store_file` | 过滤器，让存储服务接管上传文件并返回它的存储 URL。 |
| `aiowc_fileshub_delete` | 清理任务丢弃一个被遗弃的上传文件时。 |
| `aiowc_track_event` | 模块被启用或停用时，以及每次清理运行之后。 |

## 权益限制 {#entitlement-limits}

`addons` 是开关式的授权，不限制附加项、选项或已记录值的数量。数值上的限制来自商店设置（上传大小），以及两个公开读取路由的速率限制。

## 健康检查 {#health-check}

当模块的数据表缺失或 WooCommerce 未启用时，模块会报告警告；否则报告运行正常。模块被停用时，会报告它已停用。

## 已知不足 {#known-gaps}

- 附加项列表没有批量操作；附加项只能逐个创建、编辑和删除。
- 无论 `enable_addons` 是否开启，附加项的 REST 路由都会注册，但在开关关闭期间，两个**公开**读取路由（`for-product`、`calculate-price`）现在会以 `addons_disabled` 拒绝请求。**管理**路由有意保持可用：重新开启模块要靠它们，而一个连自身控制都一并关掉的开关，就再也无法恢复。
- 清理任务的 7 天保留期是任务中的常量，不是一项设置。

## 2026年9月13日的变更 {#changed-on-2026-09-13}

本页此前记录：**`allow_file_upload` 只隐藏字段，并不关闭路由**，因此即使关闭了这个设置，直接提交到 `/addons/upload` 的请求仍会被接受。现在，这个设置会在路由的权限回调中检查，在读取或保存任何文件之前就以 `addon_upload_disabled` 拒绝请求。因此这道检查默认拒绝，隐藏输入框也不再是设置与上传之间唯一的屏障。

同一天发布的本页早期版本随后又记录：在 `enable_addons` 关闭期间，两个公开读取路由仍会响应。现在它们会以 `addons_disabled` 拒绝请求，原因相同：模块自身的开关应当决定服务器如何响应，而不只是决定店面显示什么。管理路由被有意排除在外。

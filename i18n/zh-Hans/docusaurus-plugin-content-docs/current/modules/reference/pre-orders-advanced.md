---
id: pre-orders-advanced
title: "预售（高级版）"
description: "在到货之前销售 WooCommerce 商品：结账时收取定金，用独立的状态跟踪每笔预购，发售时再收取余款。"
keywords:
  - woocommerce pre-orders
  - deposit payment
  - balance capture
  - release date
format: md
---
## 目标 {#goal}

在商品有库存之前就开始销售，结账时收取定金，商品发售时再收取尾款。预售记录根据顾客的订单创建，用自己的状态进行跟踪，并由定时任务通过商店现有的 WooCommerce 支付网关完成结算。

## 层级与权益 {#tier-and-entitlement}

| 字段 | 值 |
| --- | --- |
| 层级 | 高级 |
| 权益键 | `pre-orders-advanced` |
| 管理标签页 | `pre-orders` |
| 模块键 | `pre-orders-advanced` |
| 设置前缀 | `aiowc_po_` |

只有当 `aiowc_module_enabled_pre-orders-advanced` 为 true，并且许可证允许 `pre-orders-advanced` 权益时，钩子才会注册。

## 代码的实际作用 {#what-the-code-does}

- 两个商品元数据字段用于把商品标记为预售，并为其设定预计的发售日期。
- 被标记为预售的商品会通过 `woocommerce_product_is_in_stock` 报告为有库存，因此在缺货时仍然可以购买，并在商品摘要区显示一个徽章。
- 订单处理时，其中每个预售行项目都会成为一条预售记录，包含商品、变体、顾客、订单、定金类型和金额、商品价格以及发售日期。
- 收取尾款时，模块会取出顾客在该订单所用网关下默认保存的 WooCommerce 支付令牌，并调用该网关自己的 `process_payment`。插件本身不附带任何支付服务商；它驱动的是商店已有的网关。
- 无法进行的扣款会把预售标记为 `failed`，并注明原因：`wc_unavailable`、`order_missing`、`no_customer_or_gateway`、`no_token`、`gateway_unavailable`、`gateway_failed` 或 `exception`。
- 按每笔预售记录的顾客通知，通过 `wp_mail` 发送。类型有 `confirmation`、`reminder`、`charge_due`、`charged`、`shipping_soon`、`shipped` 和 `failed`。
- 一个短代码，顾客可以用它查看自己预售订单的状态。

## 设置 {#settings}

通过 `ModuleSettings` 以 `aiowc_po_` 前缀读取；默认值为 `PreOrdersAdvancedModule::DEFAULTS`。设置端点只接受以下六个键。

| 设置 | 默认值 | 含义 |
| --- | --- | --- |
| `enable_pre_orders` | `true` | 预售功能的总开关 |
| `require_deposit` | `false` | 是否只收取定金，而不是全款 |
| `deposit_type` | `percentage` | 如何解读 `deposit_amount` |
| `deposit_amount` | `50.0` | 定金金额，根据类型按百分比或固定金额计算 |
| `auto_charge_on_release` | `true` | 每日扣款任务是否自动结清尾款 |
| `notify_before_days` | `7` | 在发售日期前多少天发送提醒 |

## 商品字段 {#product-fields}

通过 `woocommerce_product_options_advanced` 显示在 WooCommerce 商品编辑器中，并在 `woocommerce_process_product_meta` 上保存。保存处理程序会检查 `edit_product` 权限，并自行验证商品元数据的 nonce，而不是依赖 WooCommerce 已经验证过。

| 元数据键 | 字段 | 含义 |
| --- | --- | --- |
| `_aiowc_po_enabled` | 启用预售（复选框） | 存储为 `yes` 或 `no` |
| `_aiowc_po_availability` | 发售日期（`YYYY-MM-DD`） | 预计的发售日期 |

## 管理界面 {#admin-screen}

管理标签页为 `pre-orders`。它按状态列出预售，提供 REST 层开放的单条记录操作（扣款、取消、履约和发送通知），以及设置表单。

## 数据库结构 {#database-schema}

由 `Schema/PreOrdersSchema.php` 创建，结构版本为 `1.0.0`。

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_pre_orders` | 每个预售行项目一行，包括定金、应付尾款、状态和发售日期 |
| `{prefix}aiowc_pre_order_notifications` | 为预售发送的通知日志 |

## REST 端点 {#rest-endpoints}

命名空间为 `aiowc/v1`。所有响应都使用共用的封装格式。

| 方法 | 路径 | 用途 | 必需参数 | 权限 |
| --- | --- | --- | --- | --- |
| GET | `/pre-orders` | 列出预售，可按 `status` 筛选，支持分页 | — | 管理 |
| POST | `/pre-orders` | 创建一条预售记录 | `product_id`、`order_id` | 管理 |
| GET | `/pre-orders/{id}` | 读取一笔预售 | `id` | 本人记录或管理 |
| POST | `/pre-orders/{id}/charge` | 立即收取未付的尾款 | `id` | 管理 |
| POST | `/pre-orders/{id}/cancel` | 取消预售 | `id` | 管理 |
| POST | `/pre-orders/{id}/fulfill` | 把预售标记为已履约 | `id` | 管理 |
| POST | `/pre-orders/{id}/notify` | 发送一条指定 `type` 的通知 | `id`、`type` | 管理 |
| GET | `/pre-orders/my` | 已登录顾客的预售 | — | 已登录 |
| GET | `/pre-orders/settings` | 读取设置 | — | 管理 |
| PUT / PATCH / POST | `/pre-orders/settings` | 更新设置 | — | 管理 |

`POST /pre-orders` 还接受 `variation_id`、`user_id`、`deposit_type`、`deposit_amount`、`product_price` 和 `availability_date`。

## WooCommerce 集成 {#woocommerce-integration}

| 钩子 | 优先级 | 效果 |
| --- | --- | --- |
| `woocommerce_product_options_advanced` | 默认 | 显示两个商品字段 |
| `woocommerce_process_product_meta` | 10 | 保存两个商品字段 |
| `woocommerce_product_is_in_stock` | 10 | 把预售商品报告为有库存 |
| `woocommerce_single_product_summary` | 24 | 输出预售徽章 |
| `woocommerce_checkout_order_processed` | 30 | 根据订单的行项目创建预售记录 |

### 短代码 {#shortcode}

| 短代码 | 用途 |
| --- | --- |
| `[aiowc_pre_order_status]` | 显示当前顾客的预售状态 |

没有注册任何区块。

### 发出的动作 {#emitted-actions}

| 动作 | 触发时机 |
| --- | --- |
| `aiowc_pre_order_charged` | 尾款扣款成功，或者已没有需要收取的款项时 |
| `aiowc_track_event`（带 `pre_order_charged`） | 网关扣款成功时 |

## 后台任务 {#background-jobs}

两个任务都通过 WordPress 的 cron 调度器每天运行一次。

| 钩子 | 用途 |
| --- | --- |
| `aiowc_pre_orders_charge` | `auto_charge_on_release` 开启时，为已发售的预售收取尾款 |
| `aiowc_pre_orders_notify` | 在发售日期前 `notify_before_days` 天发送发售提醒 |

## 权益限制 {#entitlement-limits}

`pre-orders-advanced` 权益控制整个模块。模块的代码没有对预售商品或预售记录的数量设置任何上限。

## 相关文档 {#related-documentation}

- [模块架构](/reference/architecture)

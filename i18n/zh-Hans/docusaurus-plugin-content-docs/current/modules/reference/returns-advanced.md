---
id: returns-advanced
title: "退货与退款（高级版）"
description: "在“我的账户”中为顾客提供退货申请表，为商店提供一个处理队列：批准或拒绝、登记寄回物流、给顾客发消息、退款。"
keywords:
  - woocommerce returns
  - rma
  - refund workflow
  - return requests
format: md
---
## 目标 {#goal}

在“我的账户”中为顾客提供退货申请表，并为商店提供一个待处理队列：批准或拒绝申请、登记退货寄回的物流、与顾客往来消息，以及通过 WooCommerce 退款。每个申请都有编号，并通过自己的状态跟踪进度。

## 层级与权益 {#tier-and-entitlement}

| 字段 | 值 |
| --- | --- |
| 层级 | 高级 |
| 权益键 | `returns-advanced` |
| 管理标签页 | `rma` |
| 模块键 | `returns-advanced` |
| 设置前缀 | `aiowc_rma_` |

只有当 `aiowc_module_enabled_returns-advanced` 为 true，并且许可证允许 `returns-advanced` 权益时，钩子才会注册。

## 申请的生命周期 {#the-request-lifecycle}

顾客针对自己的某个订单提出申请，选择原因和涉及的商品。`Service/RMAService.php` 使用的状态有 `pending`、`approved`、`rejected`、`shipped` 和 `received`，另外还有已退款这个最终状态。

- 如果订单已超过 `return_window_days` 天，申请会被拒绝。
- 开启 `require_approval` 时，申请的初始状态为 `pending`，由商店批准或拒绝。批准后，顾客有 `ship_back_window_days` 天的时间把商品寄回。
- 为申请登记物流跟踪信息后，申请会变为 `shipped`，随后变为 `received`。
- 退款通过 WooCommerce 自带的 `wc_create_refund()` 创建。开启 `auto_refund` 时自动退款；否则由商店手动发起。
- `restocking_fee_default` 在创建申请时计入。

每个申请都会得到一个格式为 `RMA-<date>-<random>` 的编号。`rma_number_prefix` 设置可以更改第一部分。

## 标签与换货 {#what-is-not-wired}

商店还可以对申请执行两项操作：

| 服务 | 作用 | 路由 |
| --- | --- | --- |
| `Service/LabelService.php` | 把可打印的 HTML 退货标签写入上传目录 | `POST /rma/{id}/label` |
| `Service/ExchangeService.php` | 以换货而不是退款来完成退货 | `POST /rma/{id}/exchange` |

`allow_exchange` 和 `allow_store_credit` 决定顾客可以选择哪些处理方式。退款始终可选。

## 设置 {#settings}

通过 `ModuleSettings` 以 `aiowc_rma_` 前缀读取；默认值为 `ReturnsAdvancedModule::DEFAULTS`。

| 设置 | 默认值 | 含义 | 是否被读取 |
| --- | --- | --- | --- |
| `return_window_days` | `30` | 下单后多少天内可以申请退货 | 是 |
| `ship_back_window_days` | `14` | 批准后多少天内寄回商品 | 是 |
| `require_approval` | `true` | 申请是否要等商店处理后才能继续 | 是 |
| `auto_refund` | `false` | 退款是否无需手动操作 | 是 |
| `refund_via_gateway` | `true` | 退款是否同时通过支付网关退回 | 是 |
| `restocking_fee_default` | `0.0` | 创建申请时计入的费用 | 是 |
| `allow_exchange` | `true` | 提供换货这种处理方式 | 是 |
| `allow_store_credit` | `true` | 提供抵用金这种处理方式 | 是 |
| `notify_admin_email` | 空 | 接收待处理申请每日提醒的邮箱 | 是 |
| `rma_number_prefix` | `RMA` | 申请编号的第一部分 | 是 |

## 管理界面 {#admin-screens}

共有两个。

- **插件的管理标签页 `rma`**。它按状态列出申请，可以打开某个申请阅读并回复其消息线程，批准、拒绝、登记物流跟踪信息并发起退款，管理退货原因，并提供设置表单。
- **一个独立的 WordPress 管理菜单页面**，由 `Frontend/AdminHandler.php` 在 `admin_menu` 上注册，有自己的表单，提交到 `admin_post_aiowc_rma_action`。

## 数据库结构 {#database-schema}

由 `Schema/ReturnsSchema.php` 创建，结构版本为 `1.0.0`。

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_returns_adv_requests` | 申请本身：订单、顾客、RMA 编号、原因、处理方式、状态 |
| `{prefix}aiowc_returns_adv_items` | 要退回的订单行 |
| `{prefix}aiowc_returns_adv_messages` | 顾客与商店之间的消息线程 |
| `{prefix}aiowc_returns_adv_reasons` | 可配置的退货原因 |

## REST 端点 {#rest-endpoints}

命名空间为 `aiowc/v1`。所有响应都使用共用的封装格式。

### 顾客 {#customer}

| 方法 | 路径 | 用途 | 必需参数 | 权限 |
| --- | --- | --- | --- | --- |
| POST | `/rma/create` | 提出申请；还接受 `reason_id`、`resolution`、`customer_note` | `order_id`、`items` | 已登录 |
| GET | `/rma/my` | 顾客自己的申请 | — | 已登录 |
| GET | `/rma/{id}` | 读取单个申请 | `id` | 所有者或管理员 |
| POST | `/rma/{id}/message` | 在消息线程中发一条消息 | `id`、`message` | 所有者或管理员 |
| GET | `/rma/reasons` | 列出启用的退货原因 | — | 公开读取，有速率限制 |

### 商店 {#shop}

权限：管理。

| 方法 | 路径 | 用途 | 必需参数 |
| --- | --- | --- | --- |
| GET | `/rma/admin/requests` | 列出申请，可按 `status` 筛选，支持分页 | — |
| POST | `/rma/{id}/approve` | 批准申请，可附带 `note` | `id` |
| POST | `/rma/{id}/reject` | 拒绝申请，可附带 `note` | `id` |
| POST | `/rma/{id}/tracking` | 登记退货寄回的物流 | `id`、`carrier`、`number` |
| POST | `/rma/{id}/refund` | 发起 WooCommerce 退款 | `id` |
| POST | `/rma/{id}/label` | 创建可打印的退货标签。 | `id` |
| POST | `/rma/{id}/exchange` | 以换货完成退货。 | `id` |
| POST | `/rma/reasons` | 创建一个原因；还接受 `slug`、`requires_evidence`、`sort_order`、`is_active` | `label` |
| PATCH | `/rma/reasons/{id}` | 更新一个原因 | `id` |
| DELETE | `/rma/reasons/{id}` | 删除一个原因 | `id` |
| GET | `/rma/settings` | 读取设置 | — |
| PUT / PATCH / POST | `/rma/settings` | 更新设置 | — |

## WooCommerce 与 WordPress 集成 {#woocommerce-and-wordpress-integration}

### 我的账户 {#my-account}

| 钩子 | 效果 |
| --- | --- |
| `init` | 注册 `aiowc-returns` 账户端点 |
| `query_vars` | 注册该端点的查询变量 |
| `woocommerce_account_menu_items` | 添加 Returns（退货）菜单项 |
| `woocommerce_account_aiowc-returns_endpoint` | 显示退货标签页；列出可退货的订单时会遵循 `return_window_days` |

### 管理 {#admin}

| 钩子 | 效果 |
| --- | --- |
| `admin_menu` | 注册独立的 WordPress 管理页面 |
| `admin_post_aiowc_rma_action` | 处理该页面的表单提交 |

### 短代码 {#shortcode}

| 短代码 | 用途 |
| --- | --- |
| `[aiowc_returns]` | 在“我的账户”之外显示退货界面 |

没有注册区块。退款通过 WooCommerce 自带的 `wc_create_refund()` 进行，因此由订单当初使用的支付网关处理；插件本身不附带任何支付服务。

## 后台任务 {#background-jobs}

两个任务都使用 WordPress 的 cron 调度器，每天运行一次。

| 钩子 | 用途 |
| --- | --- |
| `aiowc_rma_expire` | 关闭寄回期限已过的申请 |
| `aiowc_rma_reminders` | 按照自己的天数阈值，提醒一直待处理的申请，以及已批准但尚未寄出的申请 |

## 权益限制 {#entitlement-limits}

`returns-advanced` 权益控制整个模块。退货期限和寄回期限是商店的设置，而不是许可证限制；也没有对申请数量实施任何上限。

## 相关文档 {#related-documentation}

- [模块架构](/reference/architecture)

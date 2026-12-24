---
id: quotes
title: "询价报价：询价篮与报价"
sidebar_label: "询价报价"
description: "顾客把需要议价的商品放进询价篮，留言给商店，收到报价，接受后报价即成为 WooCommerce 订单。"
keywords:
  - woocommerce request a quote
  - quote basket
  - b2b quoting
  - negotiated pricing
format: md
---
## 目标 {#goal}

对于价格需要协商的商品，把“加入购物车”换成“申请报价”。访客把商品放进询价清单，提交询价请求，与商店互发消息，然后收到商店给出的报价。被接受的报价单会转换为真正的 WooCommerce 订单。它适合行业、批发和按订单定制的商店。

如果商店只需要隐藏价格并接收咨询，不需要带价格的报价，[目录模式](/modules/reference/catalog-mode)是更轻便的模块。

如果批发客户始终支付同样的优惠价，就没有什么可议的：[批发](/modules/reference/wholesale)会在他们登录后立即显示该价格。

## 层级与权益 {#tier-and-entitlement}

| 字段 | 值 |
| --- | --- |
| 层级 | 高级 |
| 权益键 | `quotes` |
| 管理标签页 | `quotes` |
| 模块键 | `quotes` |
| 设置前缀 | `aiowc_qt_` |

只有当 `aiowc_module_enabled_quotes` 为 true，并且许可证允许 `quotes` 权益时，钩子才会注册。

## 代码的实际作用 {#what-the-code-does}

- 每位访客各有一个询价清单，由三个 admin-ajax 动作驱动，这些动作对已登录和未登录的访客都会注册。
- 在单个商品页面和商店的商品列表中，“加入购物车”按钮之后显示的 **Add to Quote**（加入询价清单）按钮。
- 询价请求，包含顾客的邮箱地址、姓名、电话、公司和备注，以及所询价的商品。
- 每张报价单都有一个消息线程，顾客和商店都可以在其中留言。
- 商店按商品逐项设定报价，并为顾客提供接受报价的操作。
- 通过 `wc_create_order()` 把被接受的报价单转换为 WooCommerce 订单。
- 在 WooCommerce 的“我的账户”区域添加一个 **Quotes**（报价）端点，带有自己的菜单项和页面标题。
- 六封通过 `wp_mail` 发送的事务邮件，由模块自己的动作触发，而不是由 WooCommerce 的邮件系统触发。

### 报价单状态 {#quote-statuses}

`updateStatus()` 只接受六种状态：`pending`、`replied`、`accepted`、`declined`、`expired` 和 `converted`。其他任何值都会被拒绝。

## 设置 {#settings}

通过 `ModuleSettings` 以 `aiowc_qt_` 前缀读取；默认值为 `QuotesModule::DEFAULTS`。

| 设置 | 默认值 | 含义 |
| --- | --- | --- |
| `enable_for_guests` | `true` | 未登录的访客能否申请报价 |
| `require_login` | `false` | 提交询价请求是否需要账户 |
| `quote_validity_days` | `14` | 报价单的有效天数，过期后由到期任务关闭 |
| `notification_email` | 空 | 商店副本的收件地址 |
| `enable_negotiations` | `true` | 是否提供消息线程 |
| `min_quote_amount` | `0` | 询价请求必须达到的最低清单金额 |
| `show_on_all_products` | `false` | 报价按钮是显示在每个商品上，还是只显示在选定的一组商品上 |
| `basket_page_id` | `0` | 放置询价清单短代码的页面 |
| `reminder_days_before` | `3` | 在到期前多少天发送提醒 |

## 管理界面 {#admin-screen}

管理标签页为 `quotes`。它列出报价单，并提供状态和搜索筛选；可以打开一张报价单，阅读并回复其消息线程，设定报价，更改状态，把被接受的报价单转换为订单，还会显示概览数据。

## 数据库结构 {#database-schema}

由 `Schema/DatabaseSchema.php` 创建，结构版本为 `1.0.0`。

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_quotes` | 询价请求本身：顾客信息、状态、备注和有效期 |
| `{prefix}aiowc_quote_items` | 所询价的商品、数量和报价 |
| `{prefix}aiowc_quote_messages` | 顾客与商店之间的消息线程 |

## REST 端点 {#rest-endpoints}

命名空间为 `aiowc/v1`。所有响应都使用共用的封装格式。

### 顾客 {#customer}

| 方法 | 路径 | 用途 | 必需参数 | 权限 |
| --- | --- | --- | --- | --- |
| POST | `/quotes` | 提交询价请求；还接受 `name`、`phone`、`company`、`customer_notes` | `email`、`items` | 公开写入检查 |
| GET | `/quotes/my-quotes` | 顾客自己的报价单，支持分页 | — | 顾客 |
| GET | `/quotes/{id}` | 读取一张报价单 | `id` | 顾客 |
| POST | `/quotes/{id}/accept` | 接受报价 | `id` | 顾客 |
| GET | `/quotes/{id}/messages` | 读取消息线程 | `id` | 顾客 |
| POST | `/quotes/{id}/messages` | 发送一条顾客消息 | `id`、`message` | 顾客 |

### 商店 {#shop}

权限：管理。

| 方法 | 路径 | 用途 | 必需参数 |
| --- | --- | --- | --- |
| GET | `/quotes/admin` | 列出报价单，可按 `status` 和 `search` 筛选，支持分页 | — |
| GET | `/quotes/overview` | 管理概览的汇总数据 | — |
| POST | `/quotes/{id}/offer` | 为报价单中的商品设定报价 | `id`、`prices` |
| POST | `/quotes/{id}/reply` | 发送一条商店消息 | `id`、`message` |
| PUT / PATCH / POST | `/quotes/{id}/status` | 更改状态；可以同时记录 `notes` | `id`、`status` |
| POST | `/quotes/{id}/convert` | 根据报价单创建 WooCommerce 订单 | `id` |
| GET | `/quotes/settings` | 读取设置 | — |
| PUT / PATCH / POST | `/quotes/settings` | 更新设置 | — |

## WooCommerce 与 WordPress 集成 {#woocommerce-and-wordpress-integration}

### 店面 {#storefront}

| 钩子 | 优先级 | 效果 |
| --- | --- | --- |
| `woocommerce_after_add_to_cart_button` | 默认 | 在商品页面上显示报价按钮 |
| `woocommerce_after_shop_loop_item` | 15 | 在商品列表中显示报价按钮 |
| `wp_enqueue_scripts` | 默认 | 加载模块的资源文件 |

### 我的账户 {#my-account}

| 钩子 | 优先级 | 效果 |
| --- | --- | --- |
| `init` | 默认 | 注册 `quotes` 账户端点 |
| `woocommerce_account_menu_items` | 默认 | 添加 Quotes 菜单项 |
| `woocommerce_account_quotes_endpoint` | 默认 | 显示报价单页面 |
| `the_title` | 10 | 提供端点的页面标题 |

### 询价清单 {#basket}

| 钩子 | 效果 |
| --- | --- |
| `wp_ajax_aiowc_add_to_quote_basket` / `wp_ajax_nopriv_…` | 向清单中添加一个商品 |
| `wp_ajax_aiowc_remove_from_quote_basket` / `wp_ajax_nopriv_…` | 移除一个商品 |
| `wp_ajax_aiowc_update_quote_basket` / `wp_ajax_nopriv_…` | 更新数量 |

### 短代码 {#shortcode}

| 短代码 | 用途 |
| --- | --- |
| `[aiowc_quote_basket]` | 显示询价清单 |

没有注册任何区块。

### 邮件及其背后的动作 {#emails-and-the-actions-behind-them}

通知服务监听模块自己的四个动作，并通过 `wp_mail` 发送邮件。

| 动作 | 发送的邮件 |
| --- | --- |
| `aiowc_quote_created` | 商店通知、顾客确认邮件 |
| `aiowc_quote_status_changed` | 发给顾客的已接受、已拒绝、已过期或已转换通知 |
| `aiowc_quote_admin_reply` | 发给顾客的回复通知 |
| `aiowc_quote_customer_message` | 发给商店的消息通知 |

## 后台任务 {#background-jobs}

三个任务都使用 WordPress 的 cron 调度器。

| 钩子 | 计划 | 用途 |
| --- | --- | --- |
| `aiowc_raq_check_expiration` | 每小时 | 让超过 `quote_validity_days` 的报价单过期 |
| `aiowc_quote_reminder` | 每天两次 | 在到期前 `reminder_days_before` 天发送提醒 |
| `aiowc_raq_cleanup` | 每天 | 删除陈旧的报价单数据 |

## 权益限制 {#entitlement-limits}

`quotes` 权益控制整个模块。`min_quote_amount` 是商店为询价请求配置的下限，而不是许可证限制；模块既不限制报价单的数量，也不限制一张报价单中的商品数量。

## 相关文档 {#related-documentation}

- [模块架构](/reference/architecture)

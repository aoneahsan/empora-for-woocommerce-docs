---
id: wholesale
title: "批发：批发角色与专属价格"
sidebar_label: "批发"
description: "为通过审核的批发客户提供专属价格：带折扣和免税的批发角色，以及按角色设置、支持数量阶梯的商品价格。"
keywords:
  - woocommerce wholesale
  - b2b pricing
  - trade prices
  - quantity tiers
format: md
---
## 概述 {#overview}

批发模块为通过审核的批发客户提供专属价格。它定义批发角色，每个角色有自己的折扣，并可选择免税；它保存按商品、按角色设置并带数量阶梯的价格；它过滤 WooCommerce 的价格，让已登录的批发客户看到并支付批发价；它还接收由管理员审批的 B2B 申请。

它适合用同一个商品目录同时面向普通顾客和批发客户销售的商店。

## 可用性 {#availability}

| 项目 | 值 |
| --- | --- |
| 模块键 | `wholesale` |
| 层级 | 高级 |
| 权益键 | `wholesale` |
| 管理标签页 | `wholesale`，位于**忠诚度与顾客**下 |
| 启用选项 | `aiowc_module_enabled_wholesale`（开启前为关闭） |
| REST 命名空间 | `aiowc/v1` |

启用模块会创建下文的三张表，写入默认值，并通过 Action Scheduler 在 `aiowc-wholesale` 组中安排价格同步任务。停用模块会取消这个任务。

## 设置 {#settings}

保存在合并的选项行 `aiowc_ws_settings` 中。

| 存储键 | 默认值 | 含义 |
| --- | --- | --- |
| `enable_registration` | `true` | 接受 B2B 申请。 |
| `registration_approval` | `true` | 申请提交后状态为 `pending`；关闭后会当场批准。 |
| `min_order_amount` | `0` | 全店范围内订单必须达到的最低金额；角色可以设置自己的最低金额。 |
| `hide_prices_guests` | `false` | 对未登录的访客隐藏价格并禁止购买。 |
| `tax_exempt_roles` | `[]` | 在购物车中被视为免缴增值税的角色。 |

## 角色、价格与规则 {#roles-prices-and-rules}

三个概念，按价格解析程序查询它们的顺序排列：

1. **按商品设置、带数量阶梯的价格**：以商品、变体、角色和最低数量为键的一行。对于购物车中的数量，最优的一行胜出。
2. **分类规则**：角色上一条类型为 `category_discount` 的规则行，其 JSON 数据指定 `category_ids`、`discount_type` 和 `discount_value`。所有匹配的规则都会被计算，最优价格胜出。
3. **角色自身的折扣**：`percentage` 或 `fixed`，作用于商品的常规价格。折扣为零的角色不产生任何影响。

三者中第一个得出价格的会被采用；如果都没有得出价格，顾客按普通价格付款。

批发客户是指批发状态元数据为 `approved`、并且已分配角色的 WordPress 用户。申请、批准和拒绝都记录在用户元数据中，而不是数据表中。

## 管理界面 {#admin-screen}

**批发**标签页通过三个子标签页（**角色**、**注册申请**和**设置**），显示带有各自定价的批发角色，以及等待审批的客户。

## REST API 端点 {#rest-api-endpoints}

所有路由都位于 `aiowc/v1` 下，并以 `{ success, data, message }` 封装格式响应。除了两个另有标注的注册路由，其余都需要 `manage_woocommerce` 权限（通过 cookie 进行身份验证的请求还需要 REST nonce）。

### 角色 {#roles}

| 方法 | 路径 | 用途 | 必需参数 |
| --- | --- | --- | --- |
| GET | `/wholesale/roles` | 列出角色。 | – |
| POST | `/wholesale/roles` | 创建角色；接受 `discount_type`、`discount_value`、`min_order_amount`、`tax_exempt`。 | `role_key`、`name` |
| PUT / PATCH / POST | `/wholesale/roles/{id}` | 更新角色。 | `id` |
| DELETE | `/wholesale/roles/{id}` | 删除角色。 | `id` |

### 价格与规则 {#prices-and-rules}

| 方法 | 路径 | 用途 | 必需参数 |
| --- | --- | --- | --- |
| GET | `/wholesale/prices` | 价格，可按 `product_id` 和 `role_id` 筛选。 | – |
| POST | `/wholesale/prices` | 创建或更新一行价格，可附带 `variation_id` 和 `min_quantity`。 | `product_id`、`role_id`、`price` |
| DELETE | `/wholesale/prices/{id}` | 删除一行价格。 | `id` |
| GET | `/wholesale/rules` | 规则，可按 `role_id` 筛选。 | – |
| POST | `/wholesale/rules` | 创建规则。 | `role_id`、`rule_type`、`rule_data` |
| PUT / PATCH / POST | `/wholesale/rules/{id}` | 更新规则。 | `id` |
| DELETE | `/wholesale/rules/{id}` | 删除规则。 | `id` |

### 注册申请、概览与设置 {#registrations-overview-and-settings}

| 方法 | 路径 | 用途 | 权限 | 必需参数 |
| --- | --- | --- | --- | --- |
| POST | `/wholesale/register` | 提交申请，包括公司名称、税号、电话、地址和留言。 | 已登录用户 | `role_id` |
| GET | `/wholesale/register/status` | 调用者自己的申请状态。 | 已登录用户 | – |
| GET | `/wholesale/registrations` | 等待审核的申请。 | `manage_woocommerce` | – |
| POST | `/wholesale/registrations/{user_id}/approve` | 批准申请，并分配所申请的角色。 | `manage_woocommerce` | `user_id` |
| POST | `/wholesale/registrations/{user_id}/reject` | 拒绝申请，可附带 `reason`。 | `manage_woocommerce` | `user_id` |
| GET | `/wholesale/overview` | 供管理员概览使用的统计数量。 | `manage_woocommerce` | – |
| GET | `/wholesale/settings` | 读取上述设置。 | `manage_woocommerce` | – |
| PUT / PATCH / POST | `/wholesale/settings` | 更新上述设置。 | `manage_woocommerce` | – |

## WooCommerce 集成 {#woocommerce-integration}

| 钩子 | 优先级 | 模块的作用 |
| --- | --- | --- |
| `woocommerce_product_get_price` | 99 | 替换为批发价。 |
| `woocommerce_product_get_regular_price` | 99 | 为批发客户替换常规价格。 |
| `woocommerce_product_variation_get_price` | 99 | 对变体执行同样的操作。 |
| `woocommerce_product_variation_get_regular_price` | 99 | 对变体执行同样的操作。 |
| `woocommerce_get_price_html` | 99 | 改写显示的价格。 |
| `woocommerce_get_price_html` | 100 | `hide_prices_guests` 开启时，对访客隐藏价格。 |
| `woocommerce_is_purchasable` | 100 | 在同一设置下禁止访客购买。 |
| `woocommerce_before_calculate_totals` | 99 | 在购物车中应用批发价。 |
| `woocommerce_check_cart_items` | 10 | 强制执行最低订单金额。 |
| `woocommerce_cart_totals_before_order_total` 和 `woocommerce_review_order_before_order_total` | 10 | 显示顾客节省的金额。 |
| `woocommerce_customer_is_vat_exempt` | 10 | 应用角色的免税设置。 |
| `woocommerce_cart_item_name` | 10 | 把购物车行标记为按批发价计价。 |
| `woocommerce_account_menu_items` | 10 | 在“我的账户”中添加批发注册页面。 |
| `woocommerce_account_wholesale-register_endpoint` | 10 | 显示该页面。 |
| `woocommerce_register_form` | 10 | 在注册表单中添加批发字段。 |
| `woocommerce_created_customer` | 10 | 处理注册时提交的批发申请。 |
| `wp_loaded` | 10 | 处理独立注册表单的 POST 请求。 |

注册处理程序不会在 `wp-admin` 中注册；价格和购物车处理程序则总是会注册。

## 数据库结构 {#database-schema}

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_wholesale_roles` | 角色：键（唯一）、名称、折扣类型和折扣值、最低订单金额、免税标记、启用标记。 |
| `{prefix}aiowc_wholesale_prices` | 按商品设置的价格：商品、变体、角色、价格、最低数量。这些字段的组合唯一。 |
| `{prefix}aiowc_wholesale_rules` | 角色规则：类型、JSON 数据、启用标记、优先级。 |

申请资料、所申请的角色、审批状态以及拒绝原因都保存在**用户元数据**中，而不是数据表中。

## 后台任务 {#background-jobs}

| 钩子 | 间隔 | 组 | 执行的工作 |
| --- | --- | --- | --- |
| `aiowc_wholesale_price_sync` | 6 小时 | `aiowc-wholesale` | 对于可变商品，在变体没有角色价格时，把父商品的角色价格下推到变体；并删除商品或变体已被移除的价格行。 |

## 权益限制 {#entitlement-limits}

`wholesale` 是开关式的授权，不限制角色、价格或批发客户的数量。数值上的限制来自商店设置：全店范围和按角色设置的最低订单金额。

## 健康检查 {#health-check}

当模块的数据表缺失或 WooCommerce 未启用时，模块会报告警告；否则报告运行正常。

## 已知不足 {#known-gaps}

- 没有设置商品批发价的界面，因此价格必须直接提交到 `/wholesale/prices`。
- `rule_type` 在数据表中是自由字符串，创建路由也接受任何值，但价格解析程序只会查找 `category_discount`。其他任何类型的规则都会被保存，但永远不会被用到。

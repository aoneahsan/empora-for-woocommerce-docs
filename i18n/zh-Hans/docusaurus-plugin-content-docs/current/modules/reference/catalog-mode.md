---
id: catalog-mode
title: "目录模式与询价"
description: "隐藏价格和“加入购物车”按钮，改为接受询价，适合以报价代替公开标价的批发、定制和行业商店。"
keywords:
  - woocommerce catalog mode
  - hide prices
  - quote request
  - enquiry form
format: md
---
## 概述 {#overview}

目录模式模块把 WooCommerce 商店变成一份可浏览的目录：它可以隐藏价格、移除“加入购物车”按钮，并在原处提供询价表单。询价会被保存下来，在管理界面中回复，并通过邮件发给双方。

它适合以报价代替公开标价的批发、定制和行业商店，也适合想开放商品目录、同时关闭结账的商店。

这里的咨询只是一条消息。如果商店需要发出带价格的报价，由顾客接受并转为订单，那是[询价报价](/modules/reference/quotes)。

## 可用性 {#availability}

| 项目 | 值 |
| --- | --- |
| 模块键 | `catalog_mode` |
| 层级 | 高级 |
| 权益键 | `catalog_mode` |
| 管理标签页 | `catalog-mode`，位于**定价与促销**下 |
| 启用选项 | `aiowc_module_enabled_catalog_mode`（开启前为关闭） |
| REST 命名空间 | `aiowc/v1` |

启用模块会创建下文的两张表，写入默认值，并安排清理任务。所有店面行为默认都是关闭的：启用模块后，在 `hide_prices`、`hide_add_to_cart` 或 `enable_inquiry_form` 至少有一项开启之前，顾客看到的内容不会有任何变化。

## 设置 {#settings}

保存在合并的选项行 `aiowc_cm_settings` 中；旧版按键存储的选项 `aiowc_cm_<key>` 会在首次读取时迁移过来。

| API 名称 | 存储键 | 默认值 | 含义 |
| --- | --- | --- | --- |
| `hidePrices` | `hide_prices` | `false` | 注册价格过滤器。 |
| `hideAddToCart` | `hide_add_to_cart` | `false` | 注册购物车按钮过滤器。 |
| `enableInquiryForm` | `enable_inquiry_form` | `false` | 注册询价按钮、弹窗和提交处理程序。 |
| `inquiryEmail` | `inquiry_email` | 网站管理员邮箱 | 新询价的通知地址，也是回复邮件的发件地址。 |
| `showCallForPrice` | `show_call_for_price` | `true` | 在原本显示价格的位置显示替代文字。 |
| `replacementText` | `replacement_text` | "Contact us for pricing" | 代替价格显示的文字。 |
| `applyToRoles` | `apply_to_roles` | `[]`（所有用户） | 设置后，只有拥有这些角色的用户才受目录模式影响。 |
| `applyToCategories` | `apply_to_categories` | `[]`（所有商品） | 设置后，目录模式只适用于这些分类中的商品。 |
| `cleanupDays` | `cleanup_days` | `180` | 已关闭的询价存在多少天后被删除。`0` 或更小的值会关闭清理。 |

三个开关只在注册钩子时读取一次，因此修改会在下一个请求中生效，而不是在当前请求中途生效。

## 规则 {#rules}

除了模块级开关，目录模式还可以通过规则限定范围。每条规则都有类型、一组目标 ID、自己的 `hide_price`、`hide_cart` 和 `show_inquiry` 标记、可选的替代文字、优先级和启用标记。

规则按具体程度从高到低解析：先是 `product`，然后是 `role`、`category`，最后是 `global`；同一类型中，优先级数字较小的规则胜出。每个商品和访客只会有一条规则胜出；在一次请求中，结果按商品和角色缓存。

## 管理界面 {#admin-screen}

**目录模式**标签页有三个子标签页，当前打开的子标签页记录在 URL 中：

| 子标签页 | 提供的功能 |
| --- | --- |
| **规则** | 通过规则编辑对话框创建、编辑和删除目录规则。 |
| **询价** | 询价队列、详情对话框、状态更改、管理员备注和回复。 |
| **设置** | 包含上述模块设置的表单。 |

## REST API 端点 {#rest-api-endpoints}

所有路由都位于 `aiowc/v1` 下。管理操作需要 `manage_woocommerce` 权限；通过 cookie 进行身份验证的请求还需要 REST nonce。提交路由接受访客请求，但需要 REST nonce，并限制为每分钟 30 次请求。

| 方法 | 路径 | 用途 | 必需参数 | 权限 |
| --- | --- | --- | --- | --- |
| POST | `/catalog-mode/inquire` | 提交询价；接受 `customer_phone` 和 `message`。 | `product_id`、`customer_name`、`customer_email` | 公开写入 |
| GET | `/catalog-mode/inquiries` | 列出询价；接受 `status`、`page`、`per_page`。 | – | 管理 |
| GET | `/catalog-mode/inquiries/{id}` | 读取一条询价。 | `id` | 管理 |
| PUT / PATCH / POST | `/catalog-mode/inquiries/{id}` | 更新状态或管理员备注。 | `id` | 管理 |
| DELETE | `/catalog-mode/inquiries/{id}` | 删除一条询价。 | `id` | 管理 |
| POST | `/catalog-mode/inquiries/{id}/reply` | 通过邮件回复顾客并记录下来；接受 `admin_notes`。 | `id`、`reply_text` | 管理 |
| GET | `/catalog-mode/rules` | 列出规则；接受 `limit`、`offset`。 | – | 管理 |
| POST | `/catalog-mode/rules` | 创建规则；接受 `target_ids`、`hide_price`、`hide_cart`、`show_inquiry`、`replacement_text`、`priority`、`is_active`。 | `rule_type` | 管理 |
| PUT / PATCH / POST | `/catalog-mode/rules/{id}` | 更新规则。 | `id` | 管理 |
| DELETE | `/catalog-mode/rules/{id}` | 删除规则。 | `id` | 管理 |
| GET | `/catalog-mode/settings` | 读取上述设置。 | – | 管理 |
| PUT / PATCH / POST | `/catalog-mode/settings` | 更新上述设置。 | – | 管理 |

## WooCommerce 集成 {#woocommerce-integration}

在 `wp-admin` 中会跳过前台处理程序，每一组钩子只在对应开关开启时才会注册。

### 隐藏价格（`hide_prices`） {#hiding-prices-hide_prices}

| 过滤器 | 优先级 |
| --- | --- |
| `woocommerce_get_price_html` | 100 |
| `woocommerce_cart_item_price` | 100 |
| `woocommerce_cart_item_subtotal` | 100 |
| `woocommerce_variable_price_html` | 100 |

### 隐藏购物车按钮（`hide_add_to_cart`） {#hiding-the-cart-button-hide_add_to_cart}

| 钩子 | 优先级 | 效果 |
| --- | --- | --- |
| `woocommerce_loop_add_to_cart_link` | 100 | 替换商品列表中的按钮。 |
| `woocommerce_is_purchasable` | 100 | 把商品标记为不可购买。 |
| `woocommerce_single_product_summary` | 1 | 移除单个商品页面上的“加入购物车”输出。 |
| `woocommerce_add_to_cart_validation` | 100 | 拒绝直接加入购物车的尝试。 |

由于“是否可购买”和“加入购物车验证”都经过了过滤，被隐藏的商品无法通过直接向购物车 URL 提交请求的方式加入购物车。

### 询价表单（`enable_inquiry_form`） {#enquiry-form-enable_inquiry_form}

| 钩子 | 效果 |
| --- | --- |
| `woocommerce_single_product_summary`（35） | 在商品页面上显示询价按钮。 |
| `woocommerce_after_shop_loop_item`（15） | 在商品列表中显示询价按钮。 |
| `wp_footer` | 输出询价弹窗。 |
| `wp_ajax_aiowc_submit_inquiry`、`wp_ajax_nopriv_aiowc_submit_inquiry` | 处理已登录用户和访客提交的表单。 |
| `wp_enqueue_scripts` | 加载询价所需的资源文件。 |

因此，表单既可以通过 admin-ajax 提交，也可以通过 `POST /catalog-mode/inquire` 提交。

### 邮件 {#email}

新询价会通过邮件发送到 `inquiry_email`；该地址为空时，改发到网站管理员地址。回复邮件也从同一地址发给顾客。两者都通过 `wp_mail` 发送，因此使用的是网站现有的邮件发送配置。

## 数据库结构 {#database-schema}

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_catalog_mode_rules` | 规则：类型、目标 ID、每条规则的隐藏标记、替代文字、优先级和启用状态。 |
| `{prefix}aiowc_catalog_inquiries` | 询价：商品、顾客姓名、邮箱、电话、留言、状态、管理员备注和回复。 |

## 后台任务 {#background-jobs}

| 钩子 | 间隔 | 执行的工作 |
| --- | --- | --- |
| `aiowc_catalog_inquiry_cleanup` | 24 小时 | 删除早于 `cleanupDays` 的已关闭询价。该设置为 `0` 或更小时立即返回。 |

## 权益限制 {#entitlement-limits}

`catalog_mode` 是开关式的授权，许可证方面对规则或询价没有配额。询价数量受公开写入速率限制约束（每个调用方每分钟 30 次请求），询价的保留时长由 `cleanupDays` 决定。

## 健康检查 {#health-check}

当模块的数据表缺失或 WooCommerce 未启用时，模块会报告警告；否则报告运行正常。

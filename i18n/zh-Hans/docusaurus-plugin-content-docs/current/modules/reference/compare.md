---
id: compare
title: "商品比较：并排查看的列表"
sidebar_label: "商品比较"
description: "顾客把 WooCommerce 商品收进一个列表，并排查看价格、评分、库存、属性和尺寸。属于免费核心，无需许可证。"
keywords:
  - woocommerce compare products
  - comparison table
  - free woocommerce module
  - product comparison
format: md
---
## 概述 {#overview}

商品比较模块让顾客把几个商品加入比较列表，并排查看它们的价格、描述、评分、SKU、库存、重量、尺寸和共有属性。一个浮动工具栏显示列表中的商品，比较表格可以用短代码放在任何页面上。

它是免费层级中的商品体验模块：不需要许可证，也不需要任何外部服务。

## 可用性 {#availability}

| 项目 | 值 |
| --- | --- |
| 模块键 | `compare` |
| 层级 | **免费核心版** |
| 权益键 | `compare` |
| 管理标签页 | `compare`，位于**商品体验**下 |
| 启用选项 | `aiowc_module_enabled_compare`（开启前为关闭） |
| REST 命名空间 | `aiowc/v1` |

属于免费层级，意味着 `compare` 权益默认就会授予，因此无需许可证密钥即可启用这个模块。不过在您开启之前，它仍然是关闭的。启用模块会创建下文的数据表，并安排清理任务。

## 设置 {#settings}

保存在合并的选项行 `aiowc_cmp_settings` 中；旧版按键存储的选项 `aiowc_cmp_<key>` 会在首次读取时迁移过来。

| API 名称 | 存储键 | 默认值 | 含义 |
| --- | --- | --- | --- |
| `maxProducts` | `max_products` | `4` | 一个列表最多可以容纳多少个商品。超出后再添加会被拒绝。 |
| `compareFields` | `compare_fields` | `price`, `description`, `rating`, `sku`, `stock`, `weight`, `dimensions` | 比较表格中提供的字段。 |
| `showButtonPosition` | `show_button_position` | `after_add_to_cart` | 按钮在商品页面上的位置（见下文）。 |
| `enableForGuests` | `enable_for_guests` | `true` | 没有账户的访客能否创建列表。 |
| `comparePageId` | `compare_page_id` | `0` | 工具栏和按钮所链接的完整比较页面。 |

`showButtonPosition` 接受 `before_add_to_cart`、`after_add_to_cart` 和 `after_summary`。其他任何值都不会在单个商品页面上显示按钮；商品列表中的按钮则无论如何都会添加。

只有当请求既没有已登录用户、也没有 WooCommerce 会话 ID 时，才会参考 `enableForGuests`。拥有 WooCommerce 会话的普通访客能通过这项检查，因此实际上关闭这项设置并不能阻止大多数访客。

## 管理界面 {#admin-screen}

**商品比较**标签页上有一个小型设置表单，包含三个控件：允许访客比较、最大商品数，以及在商店中显示按钮。

这个表单提交的是 `guest_compare`、`max_items` 和 `show_on_shop`。而设置路由只接受 `maxProducts`、`compareFields`、`showButtonPosition`、`enableForGuests` 和 `comparePageId`，其他内容一律忽略，因此目前在这个界面上保存，不会改变已存储的设置。设置路由本身可以正常工作，只是界面的字段名与它不匹配。

## 列表与身份 {#lists-and-identity}

列表要么属于已登录用户的 ID，要么属于访客的 WooCommerce 会话 ID。每次读写时，`getOrCreate` 都会为当前访客找到对应的列表。服务和仓储类中有一个合并例程，可以把访客列表转移到账户名下，但没有任何地方调用它，因此访客登录后，原来的列表不会随之转移。

## REST API 端点 {#rest-api-endpoints}

所有路由都位于 `aiowc/v1` 下。

| 方法 | 路径 | 用途 | 必需参数 | 权限 |
| --- | --- | --- | --- | --- |
| GET | `/compare` | 当前访客的列表。 | – | 公开读取，有速率限制 |
| GET | `/compare/data` | 当前列表的比较矩阵。 | – | 公开读取，有速率限制 |
| POST | `/compare/add` | 向列表添加商品。 | `product_id` | 公开写入（需要 nonce，有速率限制） |
| POST | `/compare/remove` | 从列表中移除商品。 | `product_id` | 公开写入（需要 nonce，有速率限制） |
| DELETE | `/compare/clear` | 清空列表。 | – | 公开写入（需要 nonce，有速率限制） |
| GET | `/compare/overview` | 管理概览中的各项计数。 | – | 管理（`manage_woocommerce`） |
| GET | `/compare/settings` | 读取上述设置。 | – | 管理 |
| PUT / PATCH / POST | `/compare/settings` | 更新上述设置。 | – | 管理 |

公开读取限制为每个调用方每分钟 120 次请求；公开写入限制为每分钟 30 次，并且需要 REST nonce。

## WooCommerce 集成 {#woocommerce-integration}

在 `wp-admin` 中会跳过前台处理程序。

| 钩子 | 优先级 | 模块的作用 |
| --- | --- | --- |
| `woocommerce_before_add_to_cart_button` | 10 | 当 `showButtonPosition` 为 `before_add_to_cart` 时显示比较按钮。 |
| `woocommerce_after_add_to_cart_button` | 10 | 当 `showButtonPosition` 为 `after_add_to_cart` 时显示比较按钮。 |
| `woocommerce_after_single_product_summary` | 6 | 当 `showButtonPosition` 为 `after_summary` 时显示比较按钮。 |
| `woocommerce_after_shop_loop_item` | 16 | 在商品列表中显示比较按钮。 |
| `wp_enqueue_scripts` | 10 | 加载比较功能所需的资源文件。 |
| `wp_footer` | 10 | 只在商品、商店、分类、标签和比较页面上显示浮动工具栏。 |
| `template_redirect` | 10 | 查询字符串中有 `aiowc-compare` 时，把比较表格挂接到页面内容中。 |
| `the_content` | 10 | 插入比较表格，仅限主查询。 |

### 短代码 {#shortcode}

| 短代码 | 显示内容 |
| --- | --- |
| `[aiowc_compare]` | 完整的比较表格。 |

## 数据库结构 {#database-schema}

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_compare_lists` | 每个用户或访客会话一个列表，包括其中的商品 ID。 |

## 后台任务 {#background-jobs}

| 钩子 | 间隔 | 组 | 执行的工作 |
| --- | --- | --- | --- |
| `aiowc_compare_cleanup` | 24 小时 | `aiowc-compare` | 删除超过 30 天的访客列表。30 天写死在任务中，不是一项设置。 |

## 权益限制 {#entitlement-limits}

`compare` 在免费层级中就已授予，因此实际上既没有许可证关卡，也没有配额。顾客唯一会遇到的限制是商店设置 `maxProducts`，默认为 4。

## 健康检查 {#health-check}

当模块的数据表缺失或 WooCommerce 未启用时，模块会报告警告；否则报告运行正常。

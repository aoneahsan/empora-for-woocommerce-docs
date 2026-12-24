---
id: vendor-management
title: "商家管理"
description: "把一家商店变成多商家市场：商家拥有自己的商品，订单按商家拆分，订单完成时计算佣金，结算由管理员执行。"
keywords:
  - woocommerce marketplace
  - multi vendor
  - vendor commission
  - vendor payouts
format: md
---
## 概述 {#overview}

商家管理模块把一家商店变成多商家市场。商家拥有自己的商品；订单在下单时按商家拆分成多行；订单完成时计算佣金；应付给商家的余额，通过管理员发起并标记为已完成的结算来支付。

每个商家都有一个位于 `/vendor/{slug}/` 的公开店铺页面、“我的账户”中的一个 **Vendor dashboard**（商家仪表盘）页面，以及其商品上的一行“sold by”（销售方）信息。可以通过短代码接收入驻申请，再由管理员批准。

它适合销售他人货品的商店。资金流动只做记录，不实际执行：模块发起一笔结算，记录交易参考号，并把它标记为已完成或失败；模块不附带任何支付服务商。

## 可用性 {#availability}

| 项目 | 值 |
| --- | --- |
| 模块键 | `vendor_management` |
| 层级 | 高级 |
| 权益键 | `vendor_management` |
| 管理标签页 | `vendors`，位于**运营**下 |
| 启用选项 | `aiowc_module_enabled_vendor_management`（开启前为关闭） |
| REST 命名空间 | `aiowc/v1` |

启用模块会创建下文的五张表，写入默认值，添加 `aiowc_vendor` 角色，安排两个任务，并标记在下一次 `init` 时刷新重写规则。停用模块会取消这些任务的安排。

## 商家角色 {#the-vendor-role}

`onEnable()` 会添加一个 `aiowc_vendor` WordPress 角色，拥有 `read`、`edit_products`、`delete_products` 和 `upload_files` 权限，并且明确**不包含** `publish_products`、`edit_posts`、`delete_posts` 或 `view_woocommerce_reports`。因此，商家可以起草和编辑商品，但不能发布；审核正是因为这一点才有意义。

## 设置 {#settings}

保存在合并的选项行 `aiowc_vm_settings` 中；旧版按键存储的选项会在首次读取时迁移过来。

| 存储键 | 默认值 | 含义 |
| --- | --- | --- |
| `enable_registration` | `true` | 接受商家入驻申请。 |
| `registration_approval` | `true` | 新商家以 `pending` 状态进入，必须经过批准。 |
| `default_commission_rate` | `10` | 商家或商品没有自己的佣金率时使用的佣金率。 |
| `commission_type` | `percentage` | `percentage`、`fixed` 或 `tiered`。 |
| `minimum_payout_amount` | `50` | 余额低于此金额的商家会在结算周期中被跳过。 |
| `payout_schedule` | `monthly` | `weekly`、`biweekly` 或 `monthly`：结算任务何时认为结算已到期。 |
| `auto_approve_products` | `false` | 分配的商品是否立即生效。关闭时，商品处于 `pending` 状态，在激活之前不会为商家带来任何收益。 |
| `vendor_dashboard_page` | `0` | 放置仪表盘短代码的页面 ID。 |
| `enable_vendor_ratings` | `true` | 把已批准的商品评价计入商家评分。 |
| `show_vendor_on_product` | `true` | 在商品页面显示“sold by”（销售方）行。 |
| `vendor_store_page_enabled` | `true` | 提供 `/vendor/{slug}/` 店铺归档页面。 |

最后两项只在注册钩子时读取一次：关闭其中任何一项，对应的钩子就根本不会挂接。

## 管理界面 {#admin-screen}

**多商家管理**标签页是一个包含两张表格的界面。

**商家**列出所有商家及其店铺、佣金率、待结算收入和状态，提供批准、暂停、发起结算和移除操作，另有一个**添加商家**对话框，可填写邮箱、联系人姓名、店铺名称和可选的佣金率。

**待处理的结算**列出尚未完成的结算，可以填写交易参考号将其标记为已完成，或将其标记为失败。

## 订单流程 {#order-flow}

1. **`woocommerce_checkout_order_processed`**：订单中每件属于商家的商品，都会拆分为一行商家订单。
2. **`woocommerce_order_status_completed`**：再次执行拆分（拆分是幂等的），并为每个待处理的行计算佣金：佣金金额和商家收入会写入该行和佣金表，同时更新商家的累计数据。
3. **对账**：每小时运行的任务最多检查 100 个仍标记为待处理的行，逐一查找对应订单，然后计算佣金（订单已完成）或将其作废（订单已取消、已退款、失败或已移入回收站）。作废会撤回已记入的收入，并把这些行标记为已取消，已经结算付款的部分则跳过。

作废只在每小时一次的对账中进行。模块没有挂接 `woocommerce_order_status_cancelled` 或 `_refunded`，因此已取消订单的佣金要到下一次对账时才会撤回，而不是立即撤回。

## 结算 {#payouts}

`createPayout()` 为商家的未付余额发起一笔结算。`runPayoutCycle()` 逐一检查余额达到或超过 `minimum_payout_amount` 的商家，跳过已有待处理结算的商家，为其余每个商家各发起一笔结算。之后，结算可以填写交易参考号标记为已完成，或者附上备注标记为失败；两种操作都会记录执行操作的管理员和时间。

结算任务每天运行，但只在 `payout_schedule` 表明结算已到期时才会执行操作，判断时以网站时区中的上次运行时间为准。

## REST API 端点 {#rest-api-endpoints}

所有路由都位于 `aiowc/v1` 下。商家的增删改查路由直接返回**原始数据**，不使用封装格式；其余路由使用 `{ success, data, message }`。

| 方法 | 路径 | 用途 | 权限 | 必需参数 |
| --- | --- | --- | --- | --- |
| GET | `/vendors` | 列出商家；可按 `status`、`search`、`page`、`per_page` 筛选。 | `manage_woocommerce` | – |
| POST | `/vendors` | 创建商家。 | `manage_woocommerce` | `store_name` |
| GET | `/vendors/{id}` | 读取一个商家。 | `manage_woocommerce` | `id` |
| PUT / PATCH / POST | `/vendors/{id}` | 更新商家。 | `manage_woocommerce` | `id` |
| DELETE | `/vendors/{id}` | 删除商家。 | `manage_woocommerce` | `id` |
| POST | `/vendors/{id}/status` | 设置商家的状态：批准申请或暂停商家都通过它完成。 | `manage_woocommerce` | `id`、`status` |
| GET | `/vendors/{id}/products` | 分配给商家的商品。 | `manage_woocommerce` | `id` |
| POST | `/vendors/{id}/products` | 分配商品，可同时设置该商品自己的佣金率和类型。 | `manage_woocommerce` | `id`、`product_id` |
| DELETE | `/vendors/{id}/products/{product_id}` | 取消分配商品。 | `manage_woocommerce` | `id`、`product_id` |
| GET | `/vendors/{id}/orders` | 商家的订单行。 | `manage_woocommerce` | `id` |
| GET | `/vendors/{id}/payouts` | 商家的结算。 | `manage_woocommerce` | `id` |
| POST | `/vendors/{id}/payouts` | 为商家发起一笔结算。 | `manage_woocommerce` | `id` |
| GET | `/vendors/payouts` | 所有结算；可按 `status`、`vendor_id`、`page`、`per_page` 筛选。 | `manage_woocommerce` | – |
| POST | `/vendors/payouts/{id}/complete` | 用 `transaction_id` 把结算标记为已完成。 | `manage_woocommerce` | `id` |
| POST | `/vendors/payouts/{id}/fail` | 用 `notes` 把结算标记为失败。 | `manage_woocommerce` | `id` |
| GET | `/vendors/settings` | 读取上述设置。 | `manage_woocommerce` | – |
| PUT / PATCH / POST | `/vendors/settings` | 更新上述设置。 | `manage_woocommerce` | – |
| GET | `/vendors/me` | 已登录商家自己的仪表盘数据。 | 已登录用户 | – |

## WooCommerce 集成 {#woocommerce-integration}

| 钩子 | 优先级 | 模块的作用 |
| --- | --- | --- |
| `woocommerce_checkout_order_processed` | 10 | 把订单拆分为按商家划分的行。 |
| `woocommerce_order_status_completed` | 10 | 为该订单待处理的行计算佣金。 |
| `woocommerce_single_product_summary` | 7 | 显示“sold by”（销售方）行（`show_vendor_on_product` 开启时）。 |
| `woocommerce_account_menu_items` | 10 | 在“我的账户”中添加 **Vendor dashboard**（商家仪表盘）。 |
| `woocommerce_account_vendor-dashboard_endpoint` | 10 | 在“我的账户”中显示仪表盘。 |
| `template_redirect` | 10 | 处理提交的商家注册表单。 |
| `pre_get_posts` / `posts_join` | 10 | 把 `/vendor/{slug}/` 归档页面限定为该商家的商品。 |
| `woocommerce_archive_description` | 10 | 在该归档页面上显示店铺头部信息。 |
| `init` | 10 | 注册账户端点和两条 `/vendor/{slug}/` 重写规则。 |

**短代码**

| 短代码 | 显示内容 |
| --- | --- |
| `[empora_vendor_dashboard]` | 已登录商家的仪表盘。 |
| `[empora_vendor_register]` | 商家入驻申请表单。 |

## 数据库结构 {#database-schema}

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_vendors` | 商家：用户 ID、店铺名称和别名、描述、标志和横幅、佣金率和类型、状态、累计销售额和收入总额、评分、收款方式和详情、地址、电话、社交链接。用户 ID 和店铺别名各自唯一。 |
| `{prefix}aiowc_vendor_products` | 哪些商品属于哪个商家，可附带按商品设置的佣金。 |
| `{prefix}aiowc_vendor_orders` | 每个商家的每个订单项一行：数量、行总额、佣金金额、商家收入、状态、佣金状态、结算 ID。 |
| `{prefix}aiowc_vendor_payouts` | 结算：金额、方式、详情、交易 ID、状态、备注、处理人和处理时间。 |
| `{prefix}aiowc_vendor_commissions` | 每一行背后的佣金记录：佣金率、类型、金额、收入、状态、结算 ID、计算时间和支付时间。 |

## 后台任务 {#background-jobs}

| 钩子 | 间隔 | 执行的工作 |
| --- | --- | --- |
| `aiowc_vendor_commissions_reconcile` | 每小时 | 计算或作废实时钩子遗漏的待处理订单行，每次最多 100 行。 |
| `aiowc_vendor_payouts_process` | 每天 | 在 `payout_schedule` 表明已到期时运行结算周期，并记录运行时间。 |

## 供集成方使用的动作钩子 {#action-hooks-for-integrators}

| 钩子 | 触发时机 |
| --- | --- |
| `aiowc_vendor_registered` | 创建商家记录时，附带其状态。 |
| `aiowc_vendor_status_changed` | 商家的状态发生变化时。 |
| `aiowc_vendor_commission_calculated` | 某一行的佣金计算完成时。 |
| `aiowc_vendor_payout_created` | 发起一笔结算时。 |
| `aiowc_vendor_payout_completed` | 结算被标记为已完成时。 |
| `aiowc_vendor_payout_failed` | 结算被标记为失败时。 |

## 权益限制 {#entitlement-limits}

`vendor_management` 是开关式的授权，不限制商家、商品或结算的数量。数值上的限制来自商店设置和常量：最低结算金额、结算周期，以及每批 100 行的对账。

## 健康检查 {#health-check}

当模块的数据表缺失或 WooCommerce 未启用时，模块会报告警告；否则报告运行正常。

## 已知不足 {#known-gaps}

- **不会执行任何付款**。完成结算只是记录管理员提供的交易参考号，不会向任何支付服务商发送任何内容。
- `commission_type` 接受 `tiered`，商家记录和商品记录也各自带有类型，但没有阶梯表：阶梯佣金率无处定义它的各个区间。
- 没有用于给商家分配商品或浏览商家订单行的管理界面；这两项只能通过 REST 完成。

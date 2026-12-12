---
id: upsells
title: "销售漏斗与追加销售"
description: "在四个位置推荐加购商品：结账加购、购买后推荐、经常一起购买，以及购物车交叉销售，并支持 A/B 测试。"
keywords:
  - woocommerce upsells
  - order bump
  - post purchase offer
  - cross-sell
format: md
---
## 概述 {#overview}

追加销售模块在购物流程的四个位置推荐额外的商品：结账页订单核对区域中的加购项、感谢页面上的购买后推荐、商品页面上的“frequently bought together”（经常一起购买）区块，以及购物车表格下方的交叉销售区块。

每个推荐都会记录自己的展示次数、转化次数和收入；两个推荐还可以作为 A/B 测试相互对比，积累足够流量后，由每天运行的任务判定结果。

它适合想提高客单价、又不想另装销售漏斗插件的商店。推荐保存在插件自己的数据表中，而不是作为 WooCommerce 商品保存。

## 可用性 {#availability}

| 项目 | 值 |
| --- | --- |
| 模块键 | `upsells` |
| 层级 | 高级 |
| 权益键 | `upsells` |
| 管理标签页 | `upsells`，位于**定价与促销**下 |
| 启用选项 | `aiowc_module_enabled_upsells`（开启前为关闭） |
| REST 命名空间 | `aiowc/v1` |

启用模块会创建下文的三张表，写入默认值，并通过 Action Scheduler 安排两个任务。停用模块会取消这两个任务。

## 设置 {#settings}

保存在合并的选项行 `aiowc_up_settings` 中；旧版按键存储的选项 `aiowc_up_<key>` 会在首次读取时迁移过来，而 `registerHooks()` 会在读取任何设置之前触发这次迁移。

| 存储键 | 默认值 | 含义 |
| --- | --- | --- |
| `enable_order_bumps` | `true` | 注册结账加购处理程序。 |
| `enable_post_purchase` | `true` | 注册感谢页面处理程序。 |
| `enable_fbt` | `true` | 注册“经常一起购买”处理程序。 |
| `fbt_algorithm` | `manual` | 由设置路由记录并返回；建议的商品来自匹配的推荐。 |
| `default_discount_type` | `percentage` | 新推荐默认使用的折扣类型。 |
| `ab_test_min_sample` | `100` | 每个变体至少需要多少次展示，A/B 测试才能判定结果。 |

三项 `enable_*` 设置只在注册钩子时读取一次：关闭其中一项，对应的处理程序在该次请求中就根本不会被构造。购物车交叉销售处理程序没有开关，总是会被注册。

## 推荐类型 {#offer-types}

| 类型 | 显示位置 |
| --- | --- |
| `order_bump` | 结账页面，提交按钮之前。 |
| `post_purchase` | 下单后的感谢页面。 |
| `fbt` | 单个商品页面，商品摘要下方。 |
| `cross_sell` | 购物车表格下方。 |

每个推荐都包含触发商品 ID、推荐商品 ID、折扣类型（`percentage`、`fixed` 或 `free`）和折扣值、优先级、显示位置、一段 JSON 格式的条件数据以及状态。展示次数、转化次数和收入累计在推荐行上。

## A/B 测试 {#ab-tests}

一个测试把两个推荐 ID 配成变体 A 和变体 B，并设定流量分配比例，默认为 50。`AbTestEvaluationJob` 每天运行一次，当每个变体都至少获得 `ab_test_min_sample` 次展示后判定测试结果，并把胜出者 ID 和完成时间写入测试行。

## 管理界面 {#admin-screen}

**追加销售**标签页显示三个汇总卡片和一张推荐表格，并调用 `GET /upsells/offers`。点击**创建推荐**会打开编辑器：推荐在这里创建，并由追加销售模块保存。

## REST API 端点 {#rest-api-endpoints}

所有路由都位于 `aiowc/v1` 下，需要 `manage_woocommerce` 权限（通过 cookie 进行身份验证的请求还需要 REST nonce），并以 `{ success, data, message }` 封装格式响应。

| 方法 | 路径 | 用途 | 必需参数 |
| --- | --- | --- | --- |
| GET | `/upsells/offers` | 分页列出推荐；可按 `type` 和 `status` 筛选，另可传入 `page` 和 `per_page`。 | – |
| POST | `/upsells/offers` | 创建推荐。 | – |
| GET | `/upsells/offers/{id}` | 读取一个推荐。 | – |
| PUT / PATCH / POST | `/upsells/offers/{id}` | 更新推荐。 | – |
| DELETE | `/upsells/offers/{id}` | 删除推荐。 | – |
| GET | `/upsells/ab-tests` | 列出 A/B 测试。 | – |
| POST | `/upsells/ab-tests` | 基于两个推荐变体创建 A/B 测试。 | – |
| GET | `/upsells/ab-tests/{id}` | 单个测试的结果。 | – |
| GET | `/upsells/analytics` | 所有推荐的展示次数、转化次数和收入。 | – |
| GET | `/upsells/settings` | 读取上述设置。 | – |
| PUT / PATCH / POST | `/upsells/settings` | 更新上述设置。 | – |

## WooCommerce 集成 {#woocommerce-integration}

| 钩子 | 优先级 | 模块的作用 |
| --- | --- | --- |
| `woocommerce_review_order_before_submit` | 20 | 在结账页面显示加购项。 |
| `woocommerce_checkout_order_processed` | 10 | 把顾客接受的加购项添加到订单中。 |
| `woocommerce_thankyou` | 5 | 显示购买后推荐。 |
| `woocommerce_after_single_product_summary` | 15 | 显示“经常一起购买”区块。 |
| `woocommerce_after_cart_table` | 10 | 显示购物车交叉销售区块。 |
| `wp_enqueue_scripts` | 10 | 加载各个处理程序的资源。 |

接受或拒绝推荐都通过 `admin-ajax.php` 处理，这些动作同时为已登录顾客和访客注册：

| AJAX 动作 | 效果 |
| --- | --- |
| `aiowc_accept_order_bump` | 接受结账加购。 |
| `aiowc_accept_post_purchase` | 接受购买后推荐。 |
| `aiowc_decline_post_purchase` | 拒绝购买后推荐。 |
| `aiowc_add_fbt_bundle` | 把一组“经常一起购买”的商品加入购物车。 |

## 数据库结构 {#database-schema}

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_upsell_offers` | 推荐：标题、类型、触发商品和推荐商品 ID、折扣、优先级、位置、条件、状态，以及持续累计的展示、转化和收入计数。 |
| `{prefix}aiowc_upsell_ab_tests` | 测试：推荐 ID、两个变体 ID、流量分配比例、状态、胜出者和时间戳。 |
| `{prefix}aiowc_upsell_logs` | 每次展示、接受和拒绝各一行，记录变体和收入。 |

读取的推荐会缓存在以 `aiowc_up_offer_*` 为键的 transient 中，缓存一小时。

## 后台任务 {#background-jobs}

| 钩子 | 间隔 | 执行的工作 |
| --- | --- | --- |
| `aiowc_upsell_ab_evaluate` | 每天 | 判定各变体展示次数都已超过 `ab_test_min_sample` 的 A/B 测试。 |
| `aiowc_upsell_log_cleanup` | 每周 | 删除超过 180 天的日志行，保留天数可通过 `aiowc_upsell_log_retention_days` 过滤器修改。 |

## 权益限制 {#entitlement-limits}

`upsells` 是开关式的授权，没有数量上限。模块中的数值限制来自商店设置和常量：A/B 测试的最小样本量、180 天的日志保留期，以及一小时的推荐缓存。

## 健康检查 {#health-check}

当模块的数据表缺失或 WooCommerce 未启用时，模块会报告警告；否则报告运行正常。

## 已知不足 {#known-gaps}

- **创建推荐**会打开一个用于创建推荐的表单；但管理界面无法编辑或删除推荐，也没有 A/B 测试或分析界面。
- `fbt_algorithm` 会被保存和返回，但并不选择任何算法：无论它的值是什么，“经常一起购买”的建议都来自触发商品匹配的推荐。

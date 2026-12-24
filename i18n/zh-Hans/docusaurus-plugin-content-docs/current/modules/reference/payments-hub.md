---
id: payments-hub
title: "支付中心：先买后付"
sidebar_label: "支付中心"
description: "一个先买后付支付网关：把订单拆分为按计划支付的多期款项，并提供资格规则、推广信息和每个分期计划的事件日志。"
keywords:
  - woocommerce bnpl
  - buy now pay later
  - installment payments
  - payment plans
format: md
---
## 概述 {#overview}

支付中心模块为 WooCommerce 添加一个**先买后付**支付网关。结账时，符合条件的顾客可以把一笔订单拆分为多期付款（默认分 4 期，每两周一期），模块会创建分期计划，安排各期款项，并一直跟踪到全部付清或违约为止。

围绕这个网关的，是先买后付服务所需的各个部分：**资格规则**决定向谁提供这个选项；**推广信息**显示在商品页面和购物车中，让顾客在结账之前就能看到这个选项；此外还有一份日志，记录每个分期计划上发生的每一个事件。

🔴 **在正式运营的商店上启用之前，请先阅读下文的“收款”一节**。分期计划的安排功能已经完整；但首期之后各期款项的扣款功能并不完整，而且模块发布时默认开启测试模式。

## 可用性 {#availability}

| 项目 | 值 |
| --- | --- |
| 模块键 | `payments_hub` |
| 层级 | 高级 |
| 权益键 | `payments_hub` |
| 管理标签页 | `payments-hub` |
| 启用选项 | `aiowc_module_enabled_payments_hub`（开启前为关闭） |
| REST 命名空间 | `aiowc/v1` |
| 网关 | 通过 `woocommerce_payment_gateways` 注册 |

`registerHooks()` 会注册 REST 路由和网关，然后**在模块未启用时提前返回**。因此，即使模块处于关闭状态，网关也已在 WooCommerce 中注册，而前端处理程序和任务则不会注册。

## 设置 {#settings}

设置通过 `GET`/`PUT /payments-hub/settings` 读取和写入。最重要的一项是 **`testMode`，其默认值为 `true`**。

网关凭据单独保存，通过 `/payments-hub/credentials` 管理；另有一个状态路由，只报告凭据是否存在，而不返回凭据本身。

## 分期计划 {#the-plan}

| 字段 | 含义 |
| --- | --- |
| `plan_id` | 分期计划的标识符。 |
| `total_amount` | 被分摊的订单总额。 |
| `installment_amount` | 每期的金额。 |
| `installments_count` | 共分多少期。**默认为 4 期**。 |
| `installments_paid` | 已记录为付清的期数。 |
| `payment_frequency` | `weekly`、`biweekly` 或 `monthly`。默认每两周一期。 |
| `status` | `active`、`completed`、`cancelled` 或 `defaulted`。 |
| `next_payment_date` | 下一期款项的到期日。 |

每一期款项都是单独的一行，包含到期日、付款日期、状态（`pending`、`paid`、`failed` 或 `refunded`）、重试次数、最近一次错误，以及网关的交易 ID。

## 资格规则 {#eligibility}

资格规则决定向哪些顾客、哪些购物车提供分期付款，例如设定最低订单金额。`POST /payments-hub/eligibility/test` 会用当前规则评估一个假设的情形，这样商店可以在顾客看到之前，先确认分期选项会出现在预期的地方。

## 收款 {#taking-payment}

上线之前，必须先弄清楚这一部分。

**创建分期计划是正常的**。结账时，网关会建立分期计划，安排每一期款项并记录下来。

**每期款项的扣款有三条路径**，而默认的那条并不会收钱：

1. **测试模式：默认路径**。`testMode` 出厂即为 `true`，在测试模式下，每次扣款都会立即返回成功，并附带一个生成的 `test_…` 标识符。不会向任何网关发送请求。
2. **由过滤器处理**。`aiowc_bnpl_process_gateway_payment` 才是真正的集成点。实现了这个过滤器的商店，可以通过自己的网关对已保存的令牌扣款并返回结果，模块会采用这个结果。
3. 🔴 **没有过滤器、测试模式已关闭：回退路径**。模块会检查订单所用的网关是否存在、是否支持令牌化，然后**添加一条订单备注，生成一个虚构的交易 ID，触发 `aiowc_bnpl_installment_charged`，并返回成功**。它**不会**调用网关。这一期款项被标记为 `paid`，已付期数随之增加，分期计划最终显示为完成，**而首期付款之后并没有收到任何款项**。

源代码对此并不讳言：扣款路径的注释写明了它是模拟的。

**围绕这个缺口，模块确实做对了哪些事**，也值得说明，因为这表明缺少的真的只是扣款调用本身，而不是周边的设计。已保存的支付令牌会从订单元数据中查出，通过 `WC_Payment_Tokens` 解析，并在使用前**确认它属于该订单自己的顾客**，因此令牌的处理是可靠的。网关是否支持令牌化也会被检查。管道都已铺好；唯独缺了真正转移资金的那一次调用。

**在正式运营的商店上启用之前**，请针对您的网关实现 `aiowc_bnpl_process_gateway_payment`，否则就不要把分期付款作为一种付款方式提供给顾客。

## 管理界面 {#admin-screen}

**支付中心**标签页显示概览和交易记录，可以打开单个分期计划查看其各期款项，管理凭据和设置，编辑并测试资格规则，配置推广信息，列出可用的网关，查看事件日志，还可以运行一笔测试交易。

## REST API 端点 {#rest-api-endpoints}

所有路由都位于 `aiowc/v1` 下，以 `{ success, data, message }` 封装格式响应，并且需要 `manage_woocommerce` 权限。

| 方法 | 路径 | 用途 |
| --- | --- | --- |
| GET | `/payments-hub/overview` | 分期计划的数量和总额。 |
| GET | `/payments-hub/transactions` | 所有分期计划。 |
| GET | `/payments-hub/transactions/{id}` | 单个分期计划及其各期款项。 |
| GET / PUT | `/payments-hub/settings` | 读取和写入设置。 |
| POST / DELETE | `/payments-hub/credentials` | 保存和移除网关凭据。 |
| GET | `/payments-hub/credentials/status` | 凭据是否存在。 |
| GET / PUT | `/payments-hub/eligibility/rules` | 读取和写入资格规则。 |
| POST | `/payments-hub/eligibility/test` | 用这些规则评估一个假设的顾客。 |
| GET / PUT | `/payments-hub/promo/settings` | 店面上显示的推广信息。 |
| GET | `/payments-hub/gateways` | 可用于扣款的网关。 |
| GET | `/payments-hub/logs` | 分期计划的事件日志。 |
| GET | `/payments-hub/diagnostics` | 模块自身的健康详情。 |
| POST | `/payments-hub/test-transaction` | 创建一个测试分期计划。 |

凭据状态路由有意只报告凭据是否存在，而不返回凭据的值。

## WooCommerce 集成 {#woocommerce-integration}

| 钩子 | 模块的作用 |
| --- | --- |
| `woocommerce_payment_gateways` | 注册先买后付网关。 |
| `woocommerce_update_options_payment_gateways_*` | 保存网关的设置。 |
| `woocommerce_review_order_before_payment` | 在结账时显示分期选项。 |
| `woocommerce_review_order_before_order_total` / `woocommerce_cart_totals_before_order_total` | 在合计中显示分期明细。 |
| `wp_ajax_aiowc_bnpl_calculate_plan` 及其对应的 `nopriv` 钩子 | 顾客更改选项时，重新计算分期计划。 |
| `wp_enqueue_scripts` | 加载分期计算器所需的资源文件。 |

之所以有 `nopriv` AJAX 处理程序，是因为正在结账的访客也必须能看到自己的分期计划。

## 数据库结构 {#database-schema}

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_bnpl_transactions` | 分期计划：订单和顾客、计划 ID、总额和每期金额、期数和已付期数、频率、状态、币种、下一期付款日期。 |
| `{prefix}aiowc_bnpl_installments` | 每一期款项：期号、金额、到期日和付款日期、状态、重试次数、最近一次错误、网关交易 ID。 |
| `{prefix}aiowc_bnpl_logs` | 分期计划上的事件：类型、消息和上下文。 |

## 后台任务 {#background-jobs}

| 钩子 | 执行的工作 |
| --- | --- |
| `aiowc_bnpl_process_due_installments` | 找出到期的各期款项，并为每一期安排处理。 |
| `aiowc_bnpl_process_installment` | 处理一期款项。 |
| 逾期付款任务 | 处理未支付的各期款项，直至判定违约。 |

它们运行在 Action Scheduler 上。批量任务为每一期款项单独安排一个操作，这样设计是对的：某一笔扣款缓慢或失败，不会拖累其余的扣款。

## 供集成方使用的动作钩子 {#action-hooks-for-integrators}

| 钩子 | 用途 |
| --- | --- |
| `aiowc_bnpl_process_gateway_payment` | 🔴 **过滤器：真正为每期款项扣款的集成点**。返回一个结果数组即可收款；返回 `null`，模块就会转入上文所述的空操作路径。 |
| `aiowc_bnpl_installment_charged` | 一期款项被记录为已扣款。 |
| `aiowc_bnpl_plan_defaulted` | 一个分期计划违约。 |

## 权益限制 {#entitlement-limits}

`payments_hub` 是开关式的授权，不限制分期计划或分期款项的数量。分期期数和频率属于商店设置。

## 健康检查 {#health-check}

模块的诊断路由会报告它的配置状态，包括凭据是否存在。

## 已知不足 {#known-gaps}

- 🔴 **在默认配置下，首期之后的各期款项实际上并不会扣款**。`testMode` 开启时（这是默认设置），每次扣款都是模拟的成功。关闭测试模式、又没有实现 `aiowc_bnpl_process_gateway_payment` 过滤器时，模块会写一条订单备注，编造一个交易 ID，并把这一期标记为已付，**而根本没有调用网关**。商店必须先实现这个过滤器，才能把分期付款用于真实的收款。
- 模块提供分期付款，但不做信用评估；资格只是商店自己针对订单金额和顾客设定的规则，并不是还款能力审核。在许多司法辖区，这会涉及消费信贷方面的监管问题，需要由商店自行解决。
- 网关在启用检查之前就已在 WooCommerce 中注册，因此即使模块本身处于关闭状态，它也可能出现在 WooCommerce 的付款设置列表中。
- 逾期处理路径会把分期计划标记为 `defaulted`；但没有任何机制去追收未付余额，也不会撤销订单。

---
id: tax-advanced
title: "高级税费计算"
description: "按顾客设置的免税、基于符合有效欧盟格式的增值税号的欧盟反向征收，以及根据真实订单汇总的月度税务报表。"
keywords:
  - woocommerce tax
  - eu vat reverse charge
  - vat validation
  - tax report
format: md
---
## 概述 {#overview}

税费模块为 WooCommerce 补上了三项它自身不具备的功能：按顾客设置的免税、基于符合有效欧盟格式的增值税号的欧盟反向征收，以及根据真实订单汇总的月度税务报表。

它还维护一张自己的基于地点的税费规则表，并提供一个应用这些规则的计算端点。这个规则引擎可以通过 REST 调用，只用于计算端点，并不会取代购物车中 WooCommerce 自己的税率表，见[已知不足](#known-gaps)。

它适合面向企业客户销售或跨欧盟国家销售的商店：这类商店的部分顾客不应被收税，商店也需要留下可审计的记录，说明不收税的原因。

月度报表只包含税费。销售、顾客和库存数据在[高级报表与分析](/modules/reference/reporting)中。

## 可用性 {#availability}

| 项目 | 值 |
| --- | --- |
| 模块键 | `tax-advanced` |
| 层级 | 高级 |
| 权益键 | `tax-advanced` |
| 管理标签页 | `tax`，位于**运营**下 |
| 启用选项 | `aiowc_module_enabled_tax-advanced`（开启前为关闭） |
| REST 命名空间 | `aiowc/v1` |

启用模块会创建下文的三张表，写入默认值，并安排报表任务。停用模块会取消这个任务的安排。卸载时会删除这些数据表和设置行。

许可证没有授予 `tax-advanced` 时，`registerHooks()` 会立即返回，因此在没有该权益的商店中，过滤器和路由都不存在。

## 设置 {#settings}

保存在合并的选项行 `aiowc_tx_settings` 中。

| 存储键 | 默认值 | 含义 |
| --- | --- | --- |
| `enable_engine` | `true` | 注册购物车、结账和“我的账户”的处理程序。关闭后，这些处理程序都不会被构造。 |
| `eu_reverse_charge` | `false` | 允许对持有已批准增值税证明的欧盟跨境顾客适用反向征收。 |
| `store_country` | `''` | 商店自己的 ISO 国家/地区代码，用于判断是否“跨境”。留空时，使用 WooCommerce 的商店所在国家/地区。 |
| `auto_exempt_roles` | `[]` | 无需提交证明即可免税的 WordPress 角色。 |
| `enable_reports` | `true` | 月度报表任务是否生成内容。 |

## 管理界面 {#admin-screen}

**税费自动化**标签页有两个子标签页。

**设置**包含税费引擎开关、欧盟反向征收开关、月度报表开关、商店国家/地区字段，以及用于自动免税的角色选择器。它调用 `GET /tax/settings` 和 `PUT /tax/settings`。

**免税证明**列出顾客提交的证明，可以按“待审核”、“已批准”、“已拒绝”或“全部”筛选，并逐一批准或拒绝。对于拥有 `manage_woocommerce` 权限的用户，`GET /tax/certificates` 会扩大到返回所有证明，因此同一个路由既服务于这个界面，也服务于顾客自己的列表。

## 免税 {#exemptions}

满足以下任一条件时，顾客即可免税：

1. 顾客的某个 WordPress 角色在 `auto_exempt_roles` 中。
2. 顾客有一条有效的免税记录，且税率类别和国家/地区都匹配。

一条免税记录包含类型（默认为 `permanent`）、适用范围和范围值、可选的证明 ID 以及可选的到期时间。免税记录由管理员通过 REST 创建和撤销。

## 证明与欧盟反向征收 {#certificates-and-eu-reverse-charge}

顾客可以在“我的账户”的 **Tax Certificates**（税务证明）页面中提交证明，也可以通过 REST 提交；证明包括证明编号、国家/地区、增值税号、企业名称和一个可选的证据 URL。提交后状态为 `pending`，由管理员批准或拒绝。

只有以下条件全部满足时，才适用反向征收，并且每次计算时都会检查：

- `eu_reverse_charge` 已开启；
- 商店所在国家/地区（`store_country`，留空时为 WooCommerce 的商店所在国家/地区）是欧盟成员国；
- 顾客所在国家是欧盟成员国，并且不是商店所在国家；
- 顾客持有该国家的**已批准**证明，且其中的增值税号符合有效的欧盟格式。

结账时，账单信息部分会添加一个 **VAT Number**（增值税号）字段。提交的值以 `_aiowc_tx_vat_number` 保存在订单上；满足上述条件时，订单还会被标记 `_aiowc_tx_reverse_charge`。

## 税费规则 {#tax-rules}

一条规则包含名称、国家/地区、州/省和邮编、税率类别、税率、标签、复合标记和运费标记、优先级以及启用标记。`TaxCalculationService::calculateTaxForLine()` 为某个地点和税率类别选出有效的规则并加总：非复合规则作用于净价，复合规则作用于净价加上此前累计的税额。不适用于运费的规则，在计算运费行时会被跳过。结果会报告税额、应用了哪些规则，以及该行是否免税和免税原因。

## REST API 端点 {#rest-api-endpoints}

所有路由都位于 `aiowc/v1` 下，并以 `{ success, data, message }` 封装格式响应。

| 方法 | 路径 | 用途 | 权限 | 必需参数 |
| --- | --- | --- | --- | --- |
| POST | `/tax/calculate` | 针对净价、税率类别和地址运行规则引擎。 | 公开读取，有速率限制 | – |
| GET | `/tax/rules` | 列出税费规则。 | `manage_woocommerce` | – |
| POST | `/tax/rules` | 创建规则。 | `manage_woocommerce` | `name` |
| PUT / PATCH / POST | `/tax/rules/{id}` | 更新规则。 | `manage_woocommerce` | `id` |
| DELETE | `/tax/rules/{id}` | 删除规则。 | `manage_woocommerce` | `id` |
| GET | `/tax/exemptions` | 列出免税记录。 | `manage_woocommerce` | – |
| POST | `/tax/exemptions` | 创建免税记录。 | `manage_woocommerce` | `user_id` |
| DELETE | `/tax/exemptions/{id}` | 撤销免税记录。 | `manage_woocommerce` | `id` |
| GET | `/tax/certificates` | 双重作用范围：管理员获取所有证明，附带提交者的姓名和邮箱，可按 `status` 筛选；其他已登录用户只能获取自己的证明。 | 已登录用户 | – |
| POST | `/tax/certificates` | 提交证明。 | 已登录用户 | `certificate_number`、`country`、`business_name` |
| POST | `/tax/certificates/{id}/approve` | 批准证明。 | `manage_woocommerce` | `id` |
| POST | `/tax/certificates/{id}/reject` | 拒绝证明，可附带 `reason`。 | `manage_woocommerce` | `id` |
| GET | `/tax/report` | 按 `year` 和 `month` 获取月度报表。 | `manage_woocommerce` | – |
| GET | `/tax/settings` | 读取上述设置。 | `manage_woocommerce` | – |
| PUT / PATCH / POST | `/tax/settings` | 更新上述设置。 | `manage_woocommerce` | – |

## WooCommerce 集成 {#woocommerce-integration}

仅在 `enable_engine` 开启时注册。

| 钩子 | 模块的作用 |
| --- | --- |
| `woocommerce_product_get_tax_class` | 为免税的已登录顾客返回空的税率类别。 |
| `woocommerce_calc_taxes` | 为免税的已登录顾客返回 `false`，WooCommerce 因此不计算税费。 |
| `woocommerce_checkout_fields` | 以优先级 125 添加 **VAT Number**（增值税号）账单字段。 |
| `woocommerce_checkout_create_order` | 保存增值税号，并在适用时保存反向征收标记。 |
| `woocommerce_account_menu_items` | 在“我的账户”的**订单**之后添加 **Tax Certificates**（税务证明）。 |
| `woocommerce_account_aiowc-tax-certificates_endpoint` | 显示证明页面；页面的 POST 会验证 nonce。 |

月度报表通过 `wc_get_orders()` 和 `WC_Order` API 读取订单，因此在两种订单存储模式（包括 HPOS）下都能得出正确结果。每份报表读取的订单数量有上限，达到上限时，结果中会记录下来。

## 数据库结构 {#database-schema}

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_tax_rules` | 基于地点的规则：国家/地区、州/省、邮编、税率类别、税率、标签、复合标记和运费标记、优先级。 |
| `{prefix}aiowc_tax_exemptions` | 按用户的免税记录：类型、适用范围、范围值、证明 ID、到期时间。 |
| `{prefix}aiowc_tax_certificates` | 提交的证明：编号（唯一）、国家/地区、增值税号、企业名称、证据 URL、状态、到期时间。 |

## 后台任务 {#background-jobs}

| 钩子 | 间隔 | 执行的工作 |
| --- | --- | --- |
| `aiowc_tax_reports_generate` | `monthly`（模块注册的 30 天间隔） | 把上个月的订单汇总到 `aiowc_tx_report_YYYY_MM` 中，并触发 `aiowc_tax_report_ready`。`enable_reports` 关闭时什么也不做。 |

## 供集成方使用的动作钩子 {#action-hooks-for-integrators}

| 钩子 | 触发时机 |
| --- | --- |
| `aiowc_tax_certificate_submitted` | 顾客提交证明时。 |
| `aiowc_tax_certificate_approved` | 证明被批准时。 |
| `aiowc_tax_certificate_rejected` | 证明被拒绝时，附带原因。 |
| `aiowc_tax_report_ready` | 月度报表已保存时。 |

## 权益限制 {#entitlement-limits}

`tax-advanced` 是开关式的授权，没有数量上限。模块中唯一的限制是单份月度报表读取的订单数量，报表结果会如实报告这一点，而不是把它隐藏起来。

## 已知不足 {#known-gaps}

- **规则表不影响 WooCommerce 的购物车总额**。`CalcHandler` 只为免税顾客取消税费，并不会把模块自己的税率注入 WooCommerce 的计算中，因此商店仍需在 WooCommerce 的标准税率表中维护税率。规则引擎只响应 `POST /tax/calculate`，别无他用。
- 规则表没有管理界面。规则只能通过 REST 创建、编辑和删除。
- 增值税号只检查**格式**。没有任何机制通过 VIES 或其他登记系统核验号码。
- 月度报表按月保存，每月一个选项行（`aiowc_tx_report_YYYY_MM`），没有记录已有哪些报表的索引；调用 `GET /tax/report` 时必须指定具体的年份和月份。

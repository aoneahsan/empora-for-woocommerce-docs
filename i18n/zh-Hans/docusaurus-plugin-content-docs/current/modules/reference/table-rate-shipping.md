---
id: table-rate-shipping
title: "表格费率配送"
description: "一种按价格、重量或数量区间查表计算运费的配送方式，可按目的地细分，并支持以 CSV 导入承运商的费率表。"
keywords:
  - woocommerce table rate shipping
  - shipping rate table
  - weight based shipping
  - csv shipping rates
format: md
---
## 概述 {#overview}

表格费率配送模块添加一种 WooCommerce 配送方式，它的运费从一张区间表中查出。一个表格费率指定按什么来衡量（价格、重量或数量），并包含若干行，规定在最小值和最大值之间收取多少运费，还可以限定到某个国家/地区、州/省或邮编。

每一行都可以同时设置固定费用和按件费用，因此一个区间可以先收一笔基础费用，再按其中的每件商品加收一笔。表格算出运费之后，还会再加上手续费。

这些行可以手动输入，也可以从 CSV 导入；承运商公布的费率表通常就是以这种格式提供的。

它适合运费来自一张公布的费率表、而不是一条规则的商店。

如果运费取决于条件而不是阶梯，[高级配送规则](/modules/reference/advanced-shipping)就是用规则来决定运费的配送方式。

## 可用性 {#availability}

| 项目 | 值 |
| --- | --- |
| 模块键 | `table-rate-shipping` |
| 层级 | 高级 |
| 权益键 | `table-rate-shipping` |
| 管理标签页 | `table-rate-shipping` |
| 启用选项 | `aiowc_module_enabled_table-rate-shipping`（开启前为关闭） |
| REST 命名空间 | `aiowc/v1` |
| 配送方式 | 通过 `woocommerce_shipping_methods` 注册 |

启用模块会创建下文的两张表，并写入默认值。许可证没有授予 `table-rate-shipping` 时，`registerHooks()` 会提前返回。

## 设置 {#settings}

保存在合并的选项行 `aiowc_tr_settings` 中。

| 存储键 | 默认值 | 含义 |
| --- | --- | --- |
| `enable_method` | `true` | 是否向 WooCommerce 注册这种配送方式。 |

关闭 `enable_method` 后，这种配送方式根本不会注册，因此会从所有配送区域中消失；但 REST 路由仍会响应，管理界面因此仍然可用。费率的其他一切（区间、适用范围、费用）都是表中的数据，而不是设置。

## 表格费率 {#table-rates}

表格费率是这种配送方式针对某个配送区域的配置：

| 字段 | 含义 |
| --- | --- |
| `name` | 顾客在结账时看到的名称。 |
| `zone_id` | 所属的 WooCommerce 配送区域。为空表示适用于所有配送区域。 |
| `calculation_method` | 区间衡量的对象：`price`、`weight` 或 `quantity`。默认为 `price`。 |
| `priority` | 多个费率同时适用时，哪一个优先。 |
| `handling_fee` | 加在匹配区间算出的运费之上。 |
| `is_active` | 是否提供该费率。 |

## 费率区间 {#bands}

每个区间行都属于一个表格费率：

| 字段 | 含义 |
| --- | --- |
| `min_value` / `max_value` | 该行覆盖的价格、重量或数量范围。 |
| `cost` | 该行匹配时收取的固定金额。 |
| `per_item_cost` | 每件商品额外收取的金额。 |
| `country_code`、`state_code`、`postcode` | 把该行限定到某个目的地。为空则匹配任何地方。 |
| `label` | 该行的可选标签。 |
| `sort_order` | 各行被依次考虑的顺序。 |

## CSV 导入 {#csv-import}

`POST /shipping/import-rates` 接收 CSV 内容，为一个表格费率**添加和更新**区间。除非把 `replace_existing` 设为 true 发送，否则它不会删除任何内容。

**表头行根据它自身的内容识别，而不是默认假定存在**。至少有一个单元格是已知列名，**并且**没有任何单元格是数字时，这一行才算作表头；第二个条件保护的是真正的区间，因为 `min`、`max` 和 `cost` 总是数字。存在表头时，各列**按名称**对应，因此调整列的顺序是安全的，无法识别的列会被忽略，也不会导致其他列错位。模块接受常见的别名（`min_value`、`per_item_cost`、`country_code`、`zip`），因此模块自己的字段名也可以直接用作列名。

没有表头时，各列按位置依次读取，顺序如下：

```text
min, max, cost, per_item, country, state, postcode, label
```

空单元格会成为空值，而不是零；但 `cost` 和 `per_item` 例外，它们会回退为 `0`。空行会被跳过。没有费用列的表头会被拒绝，而不会导入一堆零。

**有效的行会被导入；无效的行会被报告并跳过**，每条错误都会注明它在文件中的行号，并计入 `skipped_count`。响应中还包含 `updated_count`、`header_detected` 和 `replaced`。

🔴 **`replace_existing: true` 会先删除该费率上已有的所有区间**。管理编辑器保存整张费率表时用的就是这种方式，导入时也可以使用，但它不再是导入的默认行为。它受一条安全规则约束：**如果文件中有任何无效行，替换操作将不写入任何内容**，因为只应用能读取的那一半，会把损坏的那一半本应承载的区间一并删掉。

## 管理界面 {#admin-screen}

**表格费率配送**标签页列出各个表格费率，可以创建、编辑和复制费率，并把一个区间 CSV 导入到选定的费率中。测试工具会把一个示例购物车提交到 `/shipping/test-rate`，显示匹配了哪个区间以及会收取多少运费。

## REST API 端点 {#rest-api-endpoints}

所有路由都位于 `aiowc/v1` 下，以 `{ success, data, message }` 封装格式响应，并且都需要 `manage_woocommerce` 权限。

| 方法 | 路径 | 用途 | 必需参数 |
| --- | --- | --- | --- |
| GET | `/shipping/table-rates` | 所有表格费率。 | – |
| POST | `/shipping/table-rates` | 创建表格费率。 | `name` |
| PATCH / PUT / POST | `/shipping/table-rates/{id}` | 更新表格费率。三种请求方法都已注册。 | `id` |
| DELETE | `/shipping/table-rates/{id}` | 删除表格费率及其区间。 | `id` |
| POST | `/shipping/table-rates/{id}/clone` | 复制表格费率及其区间。 | `id` |
| GET / PATCH / PUT / POST | `/shipping/table-rates/settings` | 读取和写入模块设置。 | – |
| POST | `/shipping/import-rates` | 把区间 CSV 导入表格费率。 | – |
| POST | `/shipping/test-rate` | 按各张费率表为示例购物车计算运费。 | – |

这些路由与[条件配送规则](/modules/reference/shipping-rules)共用 `/shipping/` 前缀，但两个模块使用不同的子路径（`/shipping/table-rates` 和 `/shipping/rules`），因此不会相互覆盖。

## WooCommerce 集成 {#woocommerce-integration}

| 钩子 | 模块的作用 |
| --- | --- |
| `woocommerce_shipping_init` | 加载配送方式类。 |
| `woocommerce_shipping_methods` | 注册这种配送方式，使它可以添加到配送区域中。 |
| `woocommerce_update_options_shipping_*` | 保存配送方式的实例设置。 |

## 数据库结构 {#database-schema}

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_table_rates` | 费率本身：名称、配送区域、区间衡量的对象、优先级、手续费、启用标记。 |
| `{prefix}aiowc_rate_conditions` | 区间：最小值和最大值、费用、按件费用、目的地限定、标签、排序。 |

## 后台任务 {#background-jobs}

这个模块不安排任何后台任务。费率在结账时读取，由管理员写入，没有什么需要定时运行。

## 供集成方使用的动作钩子 {#action-hooks-for-integrators}

| 钩子 | 触发时机 |
| --- | --- |
| `aiowc_track_event` | 模块被启用或停用时。 |

## 权益限制 {#entitlement-limits}

`table-rate-shipping` 是开关式的授权，不限制表格费率或区间的数量。

## 健康检查 {#health-check}

当模块的数据表缺失或 WooCommerce 未启用时，模块会报告警告；否则报告运行正常。模块被停用时，会报告它已停用。

## 已知不足 {#known-gaps}

- 没有导出功能，因此导入的费率表无法再下载出来。
- `replace_existing` 导入仍然没有确认步骤，也无法撤销。它需要主动开启，而不是默认行为，这就是唯一的保护措施，没有第二道。

## 2026年9月13日的变更 {#changed-on-2026-09-13}

本页此前记录的四项 CSV 导入行为已经修复。前三项可能在不报告任何问题的情况下损坏或毁掉商家的费率表：

- **第一行不再被无条件跳过**。表头根据内容识别，因此以真实数据开头的文件会保留这一行，而不会悄无声息地丢掉它。
- **存在表头时，各列按名称对应**，因此调整过列顺序的文件不会再在通过验证的同时，把每个值导入错误的字段。
- 🔴 **导入不再默认替换所有区间**。它只添加和更新；要删除整张费率表，必须显式指定 `replace_existing: true`。以前导入一个不完整的 CSV，会丢弃其中没有包含的所有区间。
- 错误的行不再导致整个文件被拒绝：有效的行会被导入，每个无效行都会连同行号一起报告。

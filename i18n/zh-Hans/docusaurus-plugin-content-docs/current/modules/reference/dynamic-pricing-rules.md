---
id: dynamic-pricing-rules
title: "动态定价规则"
description: "高级版数量定价引擎：按商品、分类或顾客角色设置阶梯规则，带折扣徽章、划线原价和价格缓存。"
keywords:
  - woocommerce bulk pricing
  - tiered pricing
  - role based pricing
  - quantity discounts
format: md
---
## 概述 {#overview}

动态定价规则是高级版的定价引擎，主要用于按数量定价：买得越多，单价越低。一条规则包含若干阶梯、一种折扣类型和一个目标，目标可以是特定的商品、分类或顾客角色，每种各有自己的表；计算出的价格会被缓存，这样商品目录页面就不必在每次请求时为每个商品重新评估每条规则。

免费的[动态定价](/modules/reference/dynamic-pricing)模块涵盖商品价格、购物车折扣和免费赠品；这个模块则专注于商品价格，并在这方面做得更多：文字可配置的折扣徽章，带删除线显示的原价，明确的叠加选项，以及有效期可配置的缓存。

它适合大批量销售、价格取决于购买数量和购买者身份的商店。

## 可用性 {#availability}

| 项目 | 值 |
| --- | --- |
| 模块键 | `dynamic-pricing-rules` |
| 层级 | 高级 |
| 权益键 | `dynamic-pricing-rules` |
| 管理标签页 | `pricing-rules` |
| 启用选项 | `aiowc_module_enabled_dynamic-pricing-rules`（开启前为关闭） |
| REST 命名空间 | `aiowc/v1` |

启用模块会创建下文的六张表，写入默认值，并安排两个任务。

`registerHooks()` 有两处会提前返回：一处是许可证没有授予 `dynamic-pricing-rules` 时，另一处是 `enable_dynamic_pricing` 关闭时。因此关闭这个设置后，REST 路由和所有价格过滤器都会从请求中完全移除。

## 设置 {#settings}

保存在合并的选项行 `aiowc_dpr_settings` 中。

| 存储键 | 默认值 | 含义 |
| --- | --- | --- |
| `enable_dynamic_pricing` | `true` | 总开关。关闭后没有钩子、没有路由，也不会改变任何价格。 |
| `show_discount_badge` | `true` | 是否在打折商品上显示徽章。 |
| `badge_text` | `Save {amount}!` | 徽章的文字。`{amount}` 会被替换为节省的金额。 |
| `show_original_price` | `true` | 是否在新价格旁边显示折扣前的价格。 |
| `apply_to_sale_products` | `false` | 是否对已在促销的商品再打折。**默认关闭**。 |
| `stack_rules` | `false` | 多条匹配的规则是叠加，还是只应用最优的一条。**默认关闭**。 |
| `cache_duration` | `3600` | 计算出的价格缓存多长时间，以秒为单位，即一小时。 |

最后三项会在模块启动时传给价格服务，因此修改它们改变的是价格的计算方式，而不仅仅是显示方式。

## 规则 {#rules}

| 字段 | 含义 |
| --- | --- |
| `rule_type` | 规则的种类。默认为 `bulk`。 |
| `discount_type` | `percentage` 或 `fixed`。默认为百分比。 |
| `discount_value` | 折扣数额，保存到小数点后四位。 |
| `tiers` | “数量阶梯”规则的各个阶梯：起始、截止和折扣。 |
| `priority` | 多条规则匹配时优先使用哪一条。 |
| `stack_rules` | 针对单条规则覆盖模块级的叠加设置。 |
| `apply_to_sale_products` | 针对单条规则覆盖模块级的促销商品设置。 |
| `date_from`、`date_to` | 规则生效的时间范围。 |
| `status` | 默认为 `active`。与免费模块不同，这里新建的规则会立即生效。 |

定向采用关联表而不是 JSON：规则的商品、分类和角色各自保存在单独的表中，因此一条规则可以指定多个商品、分类和角色，匹配时做的是表连接，而不是解码一整块数据。

## 规则何时生效 {#when-a-rule-starts}

| 触发条件 | 您填写的内容 | 生效时机 |
| ------------------------- | ---------------------------------------------------- | -------------------------------------------------------------------------- |
| 购买达到一定数量 | 起始数量 | 购物车中的某一行达到该数量 |
| 数量阶梯 | 阶梯：从多少件起，以及各自的折扣 | 购物车中的某一行达到某个阶梯；以达到的最高阶梯为准 |
| 购物车总额 | 从多少总额起 | 购物车中的商品达到该金额，不计折扣、附加费、运费和税费 |
| 商品组合 | 至少两个商品 ID | 列出的每个商品都在购物车中；折扣计入这些商品 |
| 商品分类 | 至少一个分类 ID | 商品属于其中之一 |
| 顾客的角色 | 至少一个角色 | 顾客拥有其中之一 |
| 日期范围 | 开始日期、结束日期，或两者 | 从开始日期当天起，到结束日期当天结束为止 |

缺少相应数值的规则在保存时会被拒绝，因为它会让店里的每件商品都打折。

## 价格如何确定 {#how-a-price-is-chosen}

模块为商品收集候选规则，按优先级排序，然后根据叠加设置，要么**只应用最优的一条**，要么**全部叠加**。结果会以由商品、变体、基础价格和请求上下文派生的键缓存起来，因此角色不同的两位顾客不会共用同一个缓存价格。

缓存由后台任务刷新，也可以直接让它失效。创建、更新或删除规则时，缓存都会随之失效，TTL 则保留为兜底（见下文记录的变更）。

## 管理界面 {#admin-screen}

**定价规则**标签页列出所有规则，可以创建和编辑规则及其阶梯和定向，并显示每条规则的使用情况。模块的七项设置也在同一个界面中编辑。

## REST API 端点 {#rest-api-endpoints}

所有路由都位于 `aiowc/v1` 下，并以 `{ success, data, message }` 封装格式返回响应。

| 方法 | 路径 | 用途 | 权限 | 必需参数 |
| --- | --- | --- | --- | --- |
| GET | `/pricing-rules` | 所有规则。 | `manage_woocommerce` | – |
| POST | `/pricing-rules` | 创建规则。 | `manage_woocommerce` | – |
| PUT, PATCH, POST | `/pricing-rules/{id}` | 更新规则。 | `manage_woocommerce` | `id` |
| DELETE | `/pricing-rules/{id}` | 删除规则。 | `manage_woocommerce` | `id` |
| GET | `/pricing-rules/{id}/usage` | 规则应用过多少次。 | `manage_woocommerce` | `id` |
| GET / PATCH / PUT / POST | `/pricing-rules/settings` | 读取和写入模块设置。 | `manage_woocommerce` | – |
| POST | `/pricing-rules/calculate` | 按当前规则计算商品价格。 | 公开，有速率限制 | `product_id` |

`/calculate` 是公开的，有速率限制，这样顾客更改数量时，商品页面就能实时显示阶梯价格。

## WooCommerce 集成 {#woocommerce-integration}

| 钩子 | 模块的作用 |
| --- | --- |
| `woocommerce_product_get_price` | 返回按规则调整后的商品价格。 |
| `woocommerce_product_variation_get_price` | 对变体做同样的处理。 |
| `woocommerce_before_calculate_totals` | 把调整后的价格应用到购物车各行。 |
| `woocommerce_get_price_html` | 在新价格旁边显示徽章和原价。 |

与免费模块相比，它有意只做很少的事：只改变价格及其显示方式，不改动购物车和订单的显示。

## 数据库结构 {#database-schema}

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_dpr_pricing_rules` | 规则本身：名称、类型、折扣类型和数值、阶梯、优先级、两项覆盖设置、时间范围、状态。 |
| `{prefix}aiowc_pricing_rule_conditions` | 规则的条件：类型、运算符和值。 |
| `{prefix}aiowc_pricing_rule_products` | 规则针对的商品。 |
| `{prefix}aiowc_pricing_rule_categories` | 规则针对的分类。 |
| `{prefix}aiowc_pricing_rule_roles` | 规则针对的顾客角色。 |
| `{prefix}aiowc_pricing_rule_usage` | 每次应用一行：规则、顾客、订单和折扣金额。 |

规则表带有 `dpr_` 前缀，因为更简单的 `aiowc_pricing_rules` 属于免费的[动态定价](/modules/reference/dynamic-pricing)模块。两个模块从不共用任何一行。

## 后台任务 {#background-jobs}

| 钩子 | 间隔 | 执行的工作 |
| --- | --- | --- |
| `aiowc_pricing_cache_refresh` | 每小时 | 重建计算价格的缓存。 |
| `aiowc_pricing_rules_cleanup` | 每天 | 清理已过期的规则和旧的使用记录。 |

两个任务都运行在 WP-Cron 上，首次安排在模块启用一小时之后。

## 供集成方使用的动作钩子 {#action-hooks-for-integrators}

| 钩子 | 触发时机 |
| --- | --- |
| `aiowc_track_event` | 模块被启用或停用时。 |

与免费模块不同，这个模块**没有**提供用于添加条件类型或覆盖叠加方式的过滤器：这些是设置，而不是扩展点。

## 权益限制 {#entitlement-limits}

`dynamic-pricing-rules` 是开关式的授权，不限制规则、阶梯或目标的数量。

## 健康检查 {#health-check}

当模块的数据表缺失或 WooCommerce 未启用时，模块会报告警告；否则报告运行正常。模块被停用时，会报告它已停用。

## 已知不足 {#known-gaps}

- **有两个模块过滤 `woocommerce_product_get_price`**：本模块和免费的[动态定价](/modules/reference/dynamic-pricing)。两者都启用时，它们会调整同一个价格，却互不知情，因此结果取决于过滤器的执行顺序。商店应当二选一。
- 没有预览或测试工具；规则的效果只能通过查看商品来确认。
- `badge_text` 只支持 `{amount}` 占位符，因此徽章无法写出带来这笔节省的数量或阶梯。

## 2026年9月13日的变更 {#changed-on-2026-09-13}

- 🔴 **编辑规则现在会立即生效**。价格缓存原先只基于时间，因此一项更改最多可能要等 `cache_duration`（默认一小时）才会显示出来。现在，创建、更新或删除规则都会让缓存失效，TTL 则保留为兜底。这个问题还有第二层：在任何不支持按组清空的对象缓存上，失效方法本身什么也不做，因为它删除的是一个从未被写入的键。现在它会递增一个并入缓存键的版本号，在任何缓存后端上都有效。
- **更新路由现在除了 `PUT`，也接受 `PATCH` 和 `POST`**，与同类模块保持一致。按这些方法编写的客户端，现在无需修改就能在这里使用。

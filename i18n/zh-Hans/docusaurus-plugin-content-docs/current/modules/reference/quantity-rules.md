---
id: quantity-rules
title: "最小/最大数量规则"
description: "按商品、变体、分类、顾客角色或整个购物车设置最小、最大和倍数数量，在数量输入框和每次购物车变动时生效。"
keywords:
  - woocommerce minimum quantity
  - maximum order quantity
  - step quantity
  - wholesale minimums
format: md
---
## 概述 {#overview}

最小/最大数量规则模块限制顾客可以放入购物车的数量：最小值、最大值，以及让数量按倍数变化的步长。一条规则可以针对某个商品、变体、分类、顾客角色，或整个购物车。

限制在两个关键的地方生效。商品页面上的数量输入框会带上规则的上下限，因此控件本身不会提供不允许的数字；购物车在加入商品和更新时也会重新检查，因此通过其他途径提交的数量同样会被拒绝。

它适合按包销售、设有批发起订量或对每位顾客设有购买上限的商店。

## 可用性 {#availability}

| 项目 | 值 |
| --- | --- |
| 模块键 | `quantity-rules` |
| 层级 | 高级 |
| 权益键 | `quantity-rules` |
| 管理标签页 | `quantity-rules` |
| 启用选项 | `aiowc_module_enabled_quantity-rules`（开启前为关闭） |
| REST 命名空间 | `aiowc/v1` |

启用模块会创建下文的表，并写入默认设置。

`registerHooks()` 本身不检查许可证；模块注册表会在调用它之前统一执行权益关卡检查。

## 设置 {#settings}

保存在选项行 `aiowc_mm_settings` 中。

| 存储键 | 默认值 | 含义 |
| --- | --- | --- |
| `enable_quantity_rules` | `true` | 总开关。关闭后，任何数量都被允许。 |
| `show_validation_messages` | `true` | 数量被拒绝时，是否用一条提示说明原因。 |
| `enforce_step_quantity` | `true` | 是否强制执行步长规则，还是只检查最小值和最大值。 |

与大多数模块不同，这些默认值是在模块启用时直接写入选项行的，而不是通过共用的设置辅助类。只有当这一行尚不存在时才会写入，因此重新启用模块不会覆盖商店已经做出的选择。

## 规则 {#rules}

| 字段 | 含义 |
| --- | --- |
| `rule_type` | 规则针对的对象：`product`、`variation`、`category`、`role` 或 `cart`。 |
| `target_id` | 商品、变体或分类的 ID。这三种类型必须提供。 |
| `target_key` | 角色键。`role` 规则必须提供。 |
| `min_qty` | 允许的最小数量。`0` 表示没有最小值。 |
| `max_qty` | 允许的最大数量。`0` 表示没有最大值。 |
| `step_qty` | 数量必须是这个值的倍数。默认为 `1`。 |
| `message` | 规则拒绝某个数量时显示的提示。 |
| `priority` | 多条规则同时适用时，哪一条优先。 |
| `is_active` | 是否执行这条规则。 |

如果规则的类型需要目标、却没有提供目标，创建时就会被拒绝：`product`、`variation` 和 `category` 规则需要一个正数的 `target_id`，`role` 规则需要一个 `target_key`。自定义提示有最大长度限制，超出长度的提示会被拒绝，而不是被截断。

## 管理界面 {#admin-screen}

**数量规则**标签页列出规则，可以创建、编辑和删除规则，还可以对多条规则执行批量操作。它还带有一个**测试工具**：输入一个商品和一个数量，它会报告规则是否允许这个数量，商店可以借此在顾客遇到之前确认规则是否正确。测试工具会遵循模块自己的总开关：`enable_quantity_rules` 关闭时，任何数量都会被报告为允许，因为店面也会这样处理。

## REST API 端点 {#rest-api-endpoints}

所有路由都位于 `aiowc/v1` 下，并以 `{ success, data, message }` 封装格式响应。

| 方法 | 路径 | 用途 | 权限 | 必需参数 |
| --- | --- | --- | --- | --- |
| GET | `/quantity-rules` | 所有规则。 | `manage_woocommerce` | – |
| POST | `/quantity-rules` | 创建一条规则。 | `manage_woocommerce` | `rule_type` |
| GET | `/quantity-rules/{id}` | 单条规则。 | `manage_woocommerce` | `id` |
| PATCH / PUT / POST | `/quantity-rules/{id}` | 更新一条规则。三个动词都已注册。 | `manage_woocommerce` | `id` |
| DELETE | `/quantity-rules/{id}` | 删除一条规则。 | `manage_woocommerce` | `id` |
| POST | `/quantity-rules/bulk` | 同时对多条规则执行一项操作。 | `manage_woocommerce` | – |
| GET / PATCH / PUT / POST | `/quantity-rules/settings` | 读取和写入模块设置。 | `manage_woocommerce` | – |
| POST | `/quantity-rules/validate` | 查询某个数量是否被允许。 | 公开，有速率限制 | `product_id` |

`/validate` 是公开的，并且有速率限制，因为商品页面会为未登录的访客调用它；管理界面的测试工具使用的也是它。

## WooCommerce 集成 {#woocommerce-integration}

| 钩子 | 模块的作用 |
| --- | --- |
| `woocommerce_quantity_input_args` | 在数量控件上设置最小值、最大值和步长，让输入框本身执行规则。 |
| `woocommerce_add_to_cart_validation` | 拒绝违反规则的加入购物车操作。 |
| `woocommerce_update_cart_validation` | 拒绝违反规则的购物车更新。 |
| `woocommerce_check_cart_items` | 重新检查整个购物车；只有这一步才能发现违反购物车级规则的情况，以及当初有效、现在已经无效的购物车。 |
| `wp_enqueue_scripts` | 加载数量控件背后的资源文件。 |

限制既作用于控件，**也**作用于每一条写入路径，因此在界面之外提交的数量同样会被拒绝。

## 数据库结构 {#database-schema}

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_quantity_rules` | 每条规则一行：类型、目标 ID 或角色键、最小值、最大值和步长、自定义提示、优先级、启用标志。 |

## 后台任务 {#background-jobs}

这个模块不安排任何后台任务。规则在需要它们的请求中当场评估。

## 供集成方使用的动作钩子 {#action-hooks-for-integrators}

| 钩子 | 触发时机 |
| --- | --- |
| `aiowc_track_event` | 模块被启用或停用时。 |

模块没有提供用于添加规则类型或覆盖判定结果的过滤器。

## 权益限制 {#entitlement-limits}

`quantity-rules` 是开关式的授权，不限制规则的数量。

## 健康检查 {#health-check}

当模块的数据表缺失或 WooCommerce 未启用时，模块会报告警告；否则报告运行正常。模块被停用时，会报告它已停用。

## 已知不足 {#known-gaps}

- 设置直接写入选项行，而不是通过共用的设置辅助类，因此这个模块不参与其他模块所使用的、从旧版按键存储选项进行的延迟迁移。
- 没有用于添加规则类型的过滤器，因此五种类型无法表达的限制，都需要修改模块本身。
- 规则的 `message` 只是一个不带占位符的字符串，因此提示中无法写出违规的数量或它违反的限制。
- 这些规则只针对数量。没有基于金额的对应规则：这里无法设置最低订单总额。

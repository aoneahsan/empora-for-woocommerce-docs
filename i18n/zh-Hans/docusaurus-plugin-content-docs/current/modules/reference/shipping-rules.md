---
id: shipping-rules
title: "条件配送规则"
description: "对 WooCommerce 已经算出的运费进行显示、隐藏或重新定价，规则可以按购物车、目的地、顾客和优惠券设置条件。"
keywords:
  - woocommerce conditional shipping
  - hide shipping method
  - shipping rules
  - free shipping rule
format: md
---
## 概述 {#overview}

条件配送规则模块不会创建配送方式。它修改的是 WooCommerce 已经算出的运费：购物车不符合条件时隐藏某种配送方式，显示一种通常隐藏的方式，覆盖运费、在运费上加价，或者改为免运费。

由于它过滤的是 `woocommerce_package_rates`，它可以配合商店现有的任何配送方式使用（统一费率、免运费、承运商插件），而不是取代它们。每条规则写明动作、可选的目标配送方式、费用、优先级，以及触发它的条件。

它适合配送方式本身没问题、但是否可用要看购物车内容的商店。

如果想新建一种按规则定价的配送方式，请看[高级配送规则](/modules/reference/advanced-shipping)。

## 可用性 {#availability}

| 项目 | 值 |
| --- | --- |
| 模块键 | `shipping-rules` |
| 层级 | 高级 |
| 权益键 | `shipping-rules` |
| 管理标签页 | `shipping-rules` |
| 启用选项 | `aiowc_module_enabled_shipping-rules`（开启前为关闭） |
| REST 命名空间 | `aiowc/v1` |

启用模块会创建下文的三张表，写入默认设置，并安排缓存刷新任务。

许可证没有授予 `shipping-rules` 时，`registerHooks()` 会提前返回。接下来注册 REST 路由，而运费过滤器只在 `enable_filter` 开启时才注册，因此关闭这项设置后，模块不再影响结账，但它的界面和路由照常可用。

## 设置 {#settings}

保存在合并的选项行 `aiowc_as_settings` 中。

| 存储键 | 默认值 | 含义 |
| --- | --- | --- |
| `enable_filter` | `true` | 是否把规则应用到结账时的运费上。 |
| `dimensional_weight_enabled` | `false` | 是否计算体积重，并让它可以作为条件使用。 |
| `dimensional_weight_factor` | `5000.0` | 计算体积重时使用的除数。 |
| `free_shipping_threshold` | `0.0` | 购物车总额超过这个值即免运费。零表示没有门槛。 |

## 规则 {#rules}

每条规则带有一个动作：

| 动作 | 对 WooCommerce 算出的运费产生的效果 |
| --- | --- |
| `show` | 显示目标配送方式。 |
| `hide` | 从结账页面移除目标配送方式。 |
| `set_cost` | 用规则的费用替换该方式的运费。 |
| `add_cost` | 在该方式自身的运费上加上规则的费用。 |
| `free` | 把运费设为零。 |
| `disable` | 关闭规则，但不删除它。 |

规则按优先级排序，每条规则都可以限定在本模块定义的自定义区域内，而不是 WooCommerce 的配送区域。

## 条件 {#conditions}

条件按规则保存，并使用运算符 `>=`、`<=`、`=`、`!=`、`in`、`not_in` 和 `between` 进行判断。

| 条件类别 | 类型 |
| --- | --- |
| 数值 | `cart_total`、`weight`、`item_count`、`dimensional_weight` |
| 字符串 | `country`、`state`、`postcode` |
| 列表 | `category`、`product`、`user_role`、`coupon_applied` |

只有开启 `dimensional_weight_enabled` 时，`dimensional_weight` 才有意义；关闭时不会计算这个值。

## 自定义区域 {#custom-zones}

模块有自己的区域表，因此规则可以针对一组不对应任何 WooCommerce 配送区域的国家/地区、州/省和邮编。每个区域有名称、国家/地区、州/省和邮编列表、优先级和启用标志。

## 管理界面 {#admin-screen}

这个模块有**两个**管理入口，而且它们不是同一个界面。

- Empora 管理后台中的**配送规则**，是从模块自己的标签页进入的 React 界面。
- 模块的 PHP 管理处理程序还在 WordPress 自己的后台注册了一个独立的顶级**配送规则**菜单项，图标是一架飞机，菜单位置为 58。它显示一个简单的规则表格和一个创建表单，通过 `admin_post_aiowc_as_save_rule` 保存，通过 `admin_post_aiowc_as_delete_rule` 删除，两者都有 nonce 校验和 `manage_woocommerce` 权限检查。

两者读写的是同一张规则表，因此在其中一处创建的规则会出现在另一处。

## REST API 端点 {#rest-api-endpoints}

所有路由都位于 `aiowc/v1` 下，以 `{ success, data, message }` 封装格式响应，并且需要 `manage_woocommerce` 权限。

| 方法 | 路径 | 用途 | 必需参数 |
| --- | --- | --- | --- |
| GET | `/shipping/rules` | 所有规则。 | – |
| POST | `/shipping/rules` | 创建一条规则。 | `name` |
| PATCH / PUT / POST | `/shipping/rules/{id}` | 更新一条规则。三个动词都已注册。 | `id` |
| DELETE | `/shipping/rules/{id}` | 删除一条规则。 | `id` |
| GET / PATCH / PUT / POST | `/shipping/rules/settings` | 读取和写入模块设置。 | – |
| GET | `/shipping/zones` | 所有自定义区域。 | – |
| POST | `/shipping/zones` | 创建一个自定义区域。 | `name` |
| PATCH / PUT / POST | `/shipping/zones/{id}` | 更新一个自定义区域。 | `id` |
| DELETE | `/shipping/zones/{id}` | 删除一个自定义区域。 | `id` |
| POST | `/shipping/calculate` | 针对提供的购物车上下文评估规则。 | – |

这些路由位于 `/shipping/` 下，而另一个独立的[高级配送规则](/modules/reference/advanced-shipping)模块使用 `/shipping-rules/`。两个前缀有意区分开，以免任何一个模块遮蔽另一个模块的路由。

## WooCommerce 集成 {#woocommerce-integration}

| 钩子 | 模块的作用 |
| --- | --- |
| `woocommerce_package_rates` | 把匹配的规则应用到 WooCommerce 算出的运费上，这就是整个功能。 |
| `admin_menu` | 注册独立的 WordPress 管理页面。 |
| `admin_post_aiowc_as_save_rule` / `_delete_rule` | 处理该页面的表单提交。 |

## 数据库结构 {#database-schema}

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_shipping_rules` | 规则本身：名称、动作、目标配送方式 ID、费用、优先级、启用标志，以及适用的区域。 |
| `{prefix}aiowc_shipping_conditions` | 规则上的每个条件一行：类型、运算符、值、排序。 |
| `{prefix}aiowc_shipping_zones_custom` | 模块自己的区域：名称、国家/地区、州/省、邮编、优先级、启用标志。 |

## 后台任务 {#background-jobs}

| 钩子 | 间隔 | 执行的工作 |
| --- | --- | --- |
| `aiowc_shipping_cache_refresh` | 每小时 | 重建运费过滤器读取的规则缓存。 |

这个任务运行在 WP-Cron 上，首次运行安排在模块启用一小时之后。

## 供集成方使用的动作钩子 {#action-hooks-for-integrators}

| 钩子 | 触发时机 |
| --- | --- |
| `aiowc_track_event` | 模块被启用或停用时。 |

模块没有提供用于添加自定义条件类型的过滤器。

## 权益限制 {#entitlement-limits}

`shipping-rules` 是开关式的授权，不限制规则、条件或区域的数量。

## 健康检查 {#health-check}

当模块的数据表缺失或 WooCommerce 未启用时，模块会报告警告；否则报告运行正常。模块被停用时，会报告它已停用。

## 已知不足 {#known-gaps}

- **一个模块有两个管理入口**：Empora 标签页，以及一个独立的 WordPress 顶级菜单。两者之间没有互相链接，管理员很容易只找到其中一个，而始终不知道另一个的存在。
- 设置前缀是 `aiowc_as_`，读起来像是“advanced shipping”（高级配送），而不像本模块。目前不会冲突，因为[高级配送规则](/modules/reference/advanced-shipping)模块把设置保存在 `aiowc_ash_` 下；但这个名称并不贴切，如果那个模块哪天改用这个显而易见的前缀，就会发生冲突。
- `free_shipping_threshold` 是作为设置保存的，而不是表达为一条规则，因此它的配置位置与其他所有条件都不同。
- 没有条件过滤器，因此商店不修改模块就无法添加自己的条件类型。

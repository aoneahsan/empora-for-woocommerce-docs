---
id: countdown-timer
title: "促销倒计时"
description: "在 WooCommerce 商品页、商店页和购物车页面上显示按计划运行的倒计时和低库存提示。每个倒计时都有真实的结束时间；百分比优惠是真实的价格，只在倒计时运行期间存在。"
keywords:
  - woocommerce countdown timer
  - sale countdown
  - scheduled sale price
  - low stock counter
format: md
---
## 概述 {#overview}

促销倒计时模块在商品页面、商品列表和购物车上方显示倒计时，还可以附加一行低库存提示。每个倒计时都可以带一个百分比优惠，模块会把它作为真实价格应用，生效时长与倒计时的运行时间完全一致。

每个倒计时都有真实的时间安排。尚未开始或已经结束的倒计时不显示任何内容；顾客一旦看到倒计时结束，它就不会再为这位顾客重新开始。

这是一个高级模块。当您的许可证包含 `countdown-timer` 后，即可在 **Empora → 模块**中启用它；启用时会创建它的数据表。

## 可用性 {#availability}

| 项目 | 值 |
| --- | --- |
| 模块键 | `countdown-timer` |
| 层级 | 高级（最低套餐：**Starter**） |
| 权益键 | `countdown-timer` |
| 启用选项 | `aiowc_module_enabled_countdown-timer`（启用前为关闭） |
| REST 命名空间 | `aiowc/v1` |

## 时间安排 {#schedules}

| 方式 | 何时结束 | 优惠 |
| --- | --- | --- |
| `fixed` | 在您设定的结束日期结束（可另设开始日期）。对每位顾客都是同一时刻。 | WooCommerce 促销价，开始时应用，结束时移除。 |
| `evergreen` | 按您设定的时长结束，可设 1 分钟到 30 天，从每位顾客第一次看到它时开始计算。 | 只对这位顾客应用，在其时间窗口开启期间有效。 |
| `product_sale` | 在每个目标商品自己的 WooCommerce 促销结束日期结束。没有促销结束日期的商品不显示倒计时。 | 无，使用商品自己的促销价。 |

未注明时区的日期按您网站的时区解读。

没有真实时间安排的倒计时会被拒绝：没有结束时间的固定倒计时，或结束早于开始的倒计时；时长不在 1 分钟到 30 天之间的常青倒计时。超过 90% 的优惠同样会被拒绝。带优惠的倒计时和 `product_sale` 方式都必须针对选定的商品或分类，而不能针对整个商店。

:::note 优惠的生效方式
对于**固定**倒计时，时间窗口开启时，模块会在每个目标商品（最多 200 个）上写入促销价和促销日期；窗口关闭时，再把商品原来的促销价和日期恢复回去。已经被另一个倒计时打折的商品会被跳过，绝不会打两次折；变体则逐个打折。

对于**常青**倒计时，价格只在店面上改变，而且只对时间窗口正在开启的那位顾客生效，因此商品页面、购物车和订单收取的金额完全一致。已经在以更低促销价出售的商品，会保留那个更低的价格。
:::

常青倒计时会把顾客第一次看到它的时间保存在浏览器 cookie 中；顾客登录时，也会保存在其账户上，因此换一个浏览器打开网站，倒计时也不会重新开始。

## 倒计时字段 {#timer-fields}

| 字段 | 取值 |
| --- | --- |
| `name` | 必填。 |
| `status` | `active` 或 `paused`。 |
| `mode` | `fixed`、`evergreen` 或 `product_sale`。 |
| `starts_at`、`ends_at` | ISO-8601 日期（固定倒计时）。 |
| `evergreen_minutes` | 1–43,200（常青倒计时）。 |
| `target_type`、`target_ids` | `all`、`products` 或 `categories`，最多 200 个 ID。 |
| `placements` | `product`、`shop`、`cart` 中的一个或多个。 |
| `style` | `bar`、`badge`、`inline` 或 `sticky`。 |
| `heading` | 最多 40 个字符。 |
| `offer_percent` | 0–90。 |
| `background_color`、`text_color` | 十六进制颜色值。 |
| `show_stock` | 当商品启用了库存管理且库存偏低时，添加“Only N left in stock”。 |
| `priority` | 多个倒计时匹配同一个位置时，数字最小的生效。 |

## 设置 {#settings}

保存在合并的选项行 `aiowc_cdt_settings` 中。

| 键 | 默认值 | 作用 |
| --- | --- | --- |
| `show_on_product` | 开启 | 在单个商品页面上显示倒计时。 |
| `show_on_shop` | 开启 | 在商店和分类的商品列表中显示倒计时。 |
| `show_on_cart` | 关闭 | 在购物车上方显示倒计时。 |
| `evergreen_cookie_days` | `30` | 记录首次看到时间的 cookie 保留多久（1–365 天）。 |
| `stock_threshold` | `10` | 库存等于或低于这个数量时显示低库存提示（1–1000）。 |

## REST API 端点 {#rest-api-endpoints}

所有路由都需要管理员权限。

| 方法 | 路径 | 用途 |
| --- | --- | --- |
| GET | `/countdown-timers` | 一页倒计时（每页最多 50 个）。 |
| POST | `/countdown-timers` | 创建倒计时。 |
| GET | `/countdown-timers/{id}` | 单个倒计时。 |
| PUT / PATCH / POST | `/countdown-timers/{id}` | 更新倒计时。 |
| DELETE | `/countdown-timers/{id}` | 删除倒计时。 |
| GET | `/countdown-timers/{id}/coverage` | 每个目标商品的情况：促销结束日期、优惠是否已应用，以及是否会显示倒计时。 |
| GET | `/countdown-timers/settings` | 读取设置。 |
| PUT / PATCH / POST | `/countdown-timers/settings` | 更新设置。 |

## 数据库结构 {#database-schema}

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_countdown_timers` | 每个倒计时一行：上述字段，时间以 UTC 存储。 |

启用模块时创建，停用模块时保留。

## WooCommerce 集成 {#woocommerce-integration}

倒计时在服务器端渲染，带有结束时间和剩余时间，因此即使没有 JavaScript 也能正确显示。一个小脚本让它每秒跳动一次；访客偏好减少动态效果时，改为每分钟跳动一次。这个脚本只在显示倒计时的页面上加载。

| 钩子 | 添加的内容 |
| --- | --- |
| `woocommerce_single_product_summary` | 商品页面上的倒计时 |
| `woocommerce_after_shop_loop_item_title` | 商品列表中的倒计时 |
| `woocommerce_before_cart` | 购物车上方的倒计时 |

:::caution 页面缓存
固定倒计时可以放心地放在整页缓存后面。常青倒计时则不行：缓存的页面会把一位顾客的结束时间显示给下一位顾客。请把显示常青倒计时的页面排除在页面缓存之外。
:::

## 权益限制 {#entitlement-limits}

该权益只是一个开关式的授权：没有 `countdown-timer`，模块就保持锁定，上述内容都不会加载。

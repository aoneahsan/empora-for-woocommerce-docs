---
id: product-designer
title: "商品设计器"
description: "顾客在您划定的印刷区域内放置文字和图片。设计从购物车一路带到订单，预览图和生产文件都保存在您的网站上。"
keywords:
  - woocommerce product designer
  - product personalisation
  - custom t-shirt designer
  - print areas
format: md
---
## 概述 {#overview}

商品设计器让顾客在把商品加入购物车之前对其进行个性化定制：在您定义的印刷区域内放置文字和图片。设计会连同一张预览图一起保存，随购物车项目进入订单，并在订单界面上显示，附有预览图和生产文件，供您下载。

文件保存在您自己的网站上，位于 WordPress 上传文件夹中。不会发送到任何外部存储服务。

这是一个高级模块。许可证包含 `product-designer` 后，在 **Empora → 模块**中启用它；启用时会创建模块的两张表，并安排每日清理任务。

## 可用性 {#availability}

| 项目 | 值 |
| --- | --- |
| 模块键 | `product-designer` |
| 层级 | 高级（最低套餐：**Business**） |
| 权益键 | `product-designer` |
| 启用选项 | `aiowc_module_enabled_product-designer`（启用前为关闭） |
| REST 命名空间 | `aiowc/v1` |

## 商品模板 {#product-templates}

设计器按商品开启，通过该商品的模板进行设置。

| 模板字段 | 取值 |
| --- | --- |
| 启用 | 在这个商品上显示设计器。 |
| 必需 | 没有设计就无法把这个商品加入购物车。 |
| 印刷区域 | 1 到 10 个区域，每个区域都有名称、在商品图片上的位置，以及印刷的宽度和高度。 |
| 字体 | 最多 20 种供顾客使用的字体。 |
| 油墨颜色 | 最多 50 种供顾客使用的颜色。 |
| 上传 | 每个设计 0 到 20 张图片；允许的类型为 `png`、`jpg` 和 `svg`（默认为 PNG 和 JPG）；每张 1 到 50 MB（默认 10 MB）。 |
| 最低清晰度 | 300 到 10,000 px（默认 1,500）。低于这个值的上传仍会被接受，但会提示印刷效果可能发虚。 |
| 生产文件格式 | `png300`（默认）、`pdf` 或 `svg`，记录在模板上。生产文件目前保存为 PNG。 |

设计只能包含文字图层和图片图层。图片图层只能引用模块自己保存的上传文件，绝不能引用外部 URL；每个位置都会被限制在所属的印刷区域内。

:::note SVG 上传
除非模板允许，否则 SVG 处于关闭状态。允许时，每个 SVG 都会根据一份安全的绘图元素和属性清单重新构建：脚本、事件处理程序、嵌入内容和外部链接都会被移除，无法精简为这种安全形式的文件会被拒绝。
:::

## 设置 {#settings}

保存在合并的选项行 `aiowc_pd_settings` 中。

| 键 | 默认值 | 作用 |
| --- | --- | --- |
| `max_design_kb` | `200` | 保存的设计的最大大小（10 到 2,048 KB）。 |
| `max_preview_kb` | `2048` | 预览图的最大大小（100 到 8,192 KB）。 |
| `max_layers` | `50` | 每个设计的图层数（1 到 200）。 |
| `draft_retention_days` | `30` | 从未下单的设计，以及没有任何订单使用的上传文件，会在这段时间后被删除（1 到 365 天）。 |
| `ordered_upload_retention` | `90d` | 订单上的顾客上传文件会在订单完成后 `90d` 或 `1y` 删除，或者一直保留（`never`）。设计本身及其生产文件始终保留。 |

设置的响应还会报告文件的存储位置：`uploads`。

## 文件的存放位置 {#where-files-are-kept}

文件保存在 `wp-content/uploads/aiowc-designs/` 下按年份和月份划分的文件夹中，使用随机的 32 个字符的文件名，并附有一个在 Apache 上阻止直接请求的 `.htaccess` 和一个空的 `index.php`。

:::caution 忽略 .htaccess 的服务器
在 nginx 等忽略 `.htaccess` 的服务器上，随机文件名是阻止直接下载的唯一屏障。请添加一条规则，禁止直接访问 `wp-content/uploads/aiowc-designs/`。管理员通过经过身份验证的 REST 路由下载文件，文件路径也从不向顾客显示。
:::

## REST API 端点 {#rest-api-endpoints}

| 方法 | 路径 | 调用方 | 用途 |
| --- | --- | --- | --- |
| POST | `/product-designer/designs` | 店面，包括访客 | 保存设计及其预览图；返回一个设计键。 |
| POST | `/product-designer/uploads` | 店面，包括访客 | 上传一张图片；返回它的键、大小、有效 DPI 以及任何警告。 |
| GET | `/product-designer/uploads/{key}` | 店面，包括访客 | 按键读取已上传的图片。 |
| GET | `/product-designer/products/{id}/template` | 管理员 | 读取商品的模板。 |
| PUT / PATCH / POST | `/product-designer/products/{id}/template` | 管理员 | 保存商品的模板。 |
| GET | `/product-designer/products` | 管理员 | 可以设计的商品。 |
| GET | `/product-designer/orders` | 管理员 | 包含设计的订单。 |
| POST | `/product-designer/designs/{key}/production/retry` | 管理员 | 重新生成某个设计的印刷文件。 |
| GET | `/product-designer/orders/{order_id}/designs` | 管理员 | 订单上的设计。 |
| GET | `/product-designer/designs/{key}/preview` | 管理员 | 下载预览图。 |
| GET | `/product-designer/designs/{key}/production` | 管理员 | 下载生产文件。 |
| GET | `/product-designer/settings` | 管理员 | 读取设置。 |
| PUT / PATCH / POST | `/product-designer/settings` | 管理员 | 更新设置。 |

两个店面路由都需要 WordPress REST nonce，并按 IP 地址限制速率。

## 数据库结构 {#database-schema}

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_product_designs` | 每个设计一行：键、商品、顾客、设计数据、文件路径、订单和状态。 |
| `{prefix}aiowc_product_design_uploads` | 每个顾客上传文件一行：键、所有者、类型、大小和文件路径。 |

## WooCommerce 集成 {#woocommerce-integration}

- 设计器的配置只在启用了设计器的商品上加载；其他页面都不受影响。
- 加入购物车时会带上设计键。这个键必须属于同一商品的一个草稿设计；如果商品模板要求必须有设计，没有设计时就会拒绝加入购物车。
- 结账时，设计会附加到订单行上，并被标记为已下单。
- 订单界面会显示每个个性化订单行的预览图和生产文件链接。订单通过 WooCommerce 的订单 API 读取，因此支持使用 HPOS 的商店。

## 后台任务 {#background-jobs}

`DraftCleanupJob`（`aiowc_product_designer_cleanup`）每天运行一次，每次处理 200 行。它会删除过期的草稿和未使用的上传文件，执行已下单上传文件的保留规则，并且从不删除已下单的设计。模块停用时，这个任务会被取消安排；数据行和文件都会保留。

## 权益限制 {#entitlement-limits}

该权益只是一个开关式的授权。没有 `product-designer`，模块就保持锁定，上述内容都不会加载。

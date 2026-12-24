---
id: store-locator
title: "门店查找：营业时间与到店自取"
sidebar_label: "门店查找"
description: "展示您的实体门店，包括定位好的地址、营业时间、自取信息和各店库存，让顾客找到最近的一家。"
keywords:
  - woocommerce store locator
  - find a store
  - store finder map
  - per store inventory
format: md
---
## 概述 {#overview}

门店查找模块保存商店的实体店位置，让顾客找到离自己最近的一家。每家门店都记录地址、坐标、联系方式、营业时间（包括午休时段），以及它是否为自提点和对应的自提说明。

它还保存**各门店库存**：每个地点有多少件某商品，以及低库存阈值，由后台任务定期刷新。正是有了它，商品页面才能回答“哪家店有货”。

地址由地理编码任务转换为坐标，因此只需输入门店地址，就能在地图上定位，无需任何人手动输入经纬度。

它适合拥有实体店、自提点或经销网点的零售商。

## 可用性 {#availability}

| 项目 | 值 |
| --- | --- |
| 模块键 | `store_locator` |
| 层级 | 高级 |
| 权益键 | `store_locator` |
| 管理标签页 | `store-locator` |
| 启用选项 | `aiowc_module_enabled_store_locator`（开启前为关闭） |
| REST 命名空间 | `aiowc/v1` |

启用模块会创建下文的三张表，并安排地理编码任务和库存任务。

`registerHooks()` 本身不检查许可证；模块注册表在调用它之前会统一执行权益关卡。

## 设置 {#settings}

保存在合并的选项行 **`aiowc_storelocator_settings`** 中。这里有意不使用 `aiowc_sl_settings`，因为这个前缀属于社交账号登录模块，而两个模块可以同时注册。

| 存储键 | 默认值 | 含义 |
| --- | --- | --- |
| `google_maps_api_key` | `''` | Google Maps 密钥。**默认为空**，见下文“地理编码”一节。 |
| `default_zoom` | `12` | 地图的初始缩放级别。 |
| `default_radius` | `25` | 附近搜索的搜索半径。 |
| `radius_unit` | `km` | 搜索半径使用的单位。 |
| `max_results` | `20` | 一次搜索返回多少家门店。 |
| `enable_inventory_check` | `true` | 是否显示各门店库存。 |
| `show_store_hours` | `true` | 是否显示营业时间。 |
| `show_directions` | `true` | 是否提供路线导航链接。 |
| `sync_interval_hours` | `6` | 各门店库存多久刷新一次。 |

## 地理编码 {#geocoding}

地址由地理编码任务转换为坐标，也可以针对单个门店按需转换。

🔴 **模块不附带 Google Maps API 密钥，没有密钥也能工作**。有密钥时，它通过 Google 的 Geocoding API 进行地理编码；密钥为空时，它会改用 **Nominatim**，即 OpenStreetMap 的免费地理编码服务。

正是这个后备方案让模块开箱即用，但它带来两个值得了解的实际影响：Nominatim 是由志愿者运营的服务，使用政策严格，速率限制也很低，因此用它为大型连锁店批量做地理编码，既不快，也不礼貌；另外，地图本身与地理编码是两回事，想使用 Google 地图瓦片的商店无论如何都需要密钥。

无论哪种方式，每个地址都会被发送到第三方地理编码服务。把地址转换为坐标本来就需要这样做，但这应当是商店有意做出的选择，而不是事后才发现的意外。

## 门店 {#stores}

| 字段 | 含义 |
| --- | --- |
| `name`、`slug`、`description` | 门店的名称和描述。 |
| `address_line_1`、`_2`、`city`、`state`、`postal_code`、`country` | 邮政地址。 |
| `latitude`、`longitude` | 由地理编码填入，各精确到小数点后八位。 |
| `phone`、`email`、`website` | 联系方式。 |
| `is_active` | 是否列出该门店。 |
| `is_pickup_location` | 顾客能否在这里自提。**默认开启。** |
| `pickup_instructions` | 给前来自提的顾客的说明。 |
| `meta_data` | 以 JSON 保存的任意附加数据。 |

## 营业时间 {#opening-hours}

营业时间按门店和星期几分别设置，包括开门和关门时间、不营业日使用的停业标记，以及一个**中间休息**时段。因此，午间关门的店可以被正确表示，而不必拆成两行。

## 各门店库存 {#per-store-inventory}

一条库存记录保存某个商品或变体在某家门店的数量、低库存阈值、是否有货的标记，以及上次同步的时间。数量会经过 `aiowc_store_locator_inventory_quantity` 过滤器，因此在外部系统中管理库存的商店，可以提供真实数量来代替已存储的数值。

## 管理界面 {#admin-screen}

**门店查找**标签页用于管理各个地点及其营业时间和库存，可以为某家门店触发地理编码，并可编辑模块的九项设置。

## REST API 端点 {#rest-api-endpoints}

所有路由都位于 `aiowc/v1` 下，并以 `{ success, data, message }` 封装格式响应。

| 方法 | 路径 | 用途 | 权限 | 必需参数 |
| --- | --- | --- | --- | --- |
| GET | `/store-locator/stores` | 所有门店。 | `manage_woocommerce` | – |
| GET / POST | `/store-locator/locations` | 列出和创建地点。 | `manage_woocommerce` | 创建时需要 `name` |
| PATCH / PUT / POST / DELETE | `/store-locator/locations/{id}` | 管理单个地点。 | `manage_woocommerce` | `id` |
| POST | `/store-locator/stores/{id}/geocode` | 立即为一家门店进行地理编码。 | `manage_woocommerce` | `id` |
| GET / PATCH / PUT / POST | `/store-locator/stores/{id}/hours` | 读取和写入营业时间。 | `manage_woocommerce` | `id` |
| GET / PATCH / PUT / POST | `/store-locator/stores/{id}/inventory` | 读取和写入各门店库存。 | `manage_woocommerce` | `id` |
| GET / PATCH / PUT / POST | `/store-locator/settings` | 读取和写入设置。 | `manage_woocommerce` | – |
| GET | `/store-locator/nearby` | 某个坐标点附近的门店（`lat`、`lng`）。 | 公开，有速率限制 | `lat`、`lng` |
| GET | `/store-locator/geocode` | 把输入的地点转换为坐标（`q`）。 | 公开，有速率限制 | `q` |

店面地图使用的就是这两个公开路由：访客输入一个地点，`/geocode` 解析出它的坐标，`/nearby` 返回周围的门店。两者都有速率限制，这一点很重要，因为每次调用都可能向地理编码服务发出一次外部请求。

## WooCommerce 集成 {#woocommerce-integration}

| 钩子 | 模块的作用 |
| --- | --- |
| `woocommerce_single_product_summary` | 显示当前查看的商品在各门店的供货情况。 |
| `wp_enqueue_scripts` | 加载地图资源。 |

**短代码**：`[empora_store_locator]` 可以在任意页面上显示门店查找器，包括地图、搜索框和搜索结果。

请注意，这个短代码的前缀是 `empora_`，与供应商管理模块的两个短代码相同；其他模块的短代码都使用 `aiowc_`。

## 数据库结构 {#database-schema}

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_stores` | 地点：名称、别名、描述、完整地址、坐标、联系方式、启用和自提标记、自提说明，以及任意 JSON 元数据。 |
| `{prefix}aiowc_store_hours` | 按门店和星期几保存的营业时间：开门和关门时间、停业标记和中间休息时段。 |
| `{prefix}aiowc_store_inventory` | 各门店库存：商品或变体、数量、低库存阈值、是否有货、上次同步时间。 |

## 后台任务 {#background-jobs}

| 钩子 | Cron 间隔 | 执行的工作 |
| --- | --- | --- |
| `aiowc_store_locator_geocode` | 每小时 | 为有地址但没有坐标的门店进行地理编码。 |
| `aiowc_store_locator_sync_inventory` | 每小时 | 刷新各门店库存，但只在超过 `sync_interval_hours` 之后才执行。 |

两个任务都运行在 WP-Cron 上，并且有意错开：一个在模块启用五分钟后开始，另一个在十五分钟后开始，这样它们就不会在同一次调度中同时运行。

库存任务的计划和它的**实际**频率是两回事。cron 事件每小时触发一次；任务随后检查距离上次同步过了多久，在超过 `sync_interval_hours` 之前会**直接返回，什么也不做**。因此，修改这项设置会立即生效，无需重新安排 cron 事件。这也是为什么这项设置和计划在纸面上不一致，实际上却是一致的。

## 供集成方使用的动作钩子 {#action-hooks-for-integrators}

| 钩子 | 用途 |
| --- | --- |
| `aiowc_store_locator_inventory_quantity` | 过滤器：从外部库存系统提供真实数量。 |
| `aiowc_track_event` | 在模块被启用或停用时触发。 |

## 权益限制 {#entitlement-limits}

`store_locator` 是开关式的授权，不限制门店、营业时间或库存记录的数量。搜索半径和结果数量是商店设置。

## 健康检查 {#health-check}

当模块的数据表缺失或 WooCommerce 未启用时，模块会报告警告；否则报告运行正常。模块被停用时，会报告它已停用。

## 已知不足 {#known-gaps}

- **地理编码会把每个地址发送给第三方服务**：有密钥时发给 Google，没有密钥时发给 Nominatim。Nominatim 的使用政策决定了它不适合为大型连锁店批量做地理编码。
- 地理编码任务每小时运行一次，没有自己的间隔设置，因此如果商店有大量尚未编码的地址，它会一小时一批地慢慢处理。
- 短代码是 `[empora_store_locator]`，而大多数模块的短代码都以 `aiowc_` 为前缀（供应商管理模块的两个短代码同样使用 `empora_`），凭记忆输入时很容易写错。
- 没有门店批量导入功能，连锁店只能逐个录入地点，或通过 REST 路由录入。
- 营业时间不支持节假日或临时停业，只支持每周固定的营业安排。

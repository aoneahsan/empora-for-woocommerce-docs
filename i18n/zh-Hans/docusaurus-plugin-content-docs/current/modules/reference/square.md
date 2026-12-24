---
id: square
title: "Square 同步：两边库存保持一致"
sidebar_label: "Square 同步"
description: "通过 OAuth 连接一个 Square 门店，让 WooCommerce 和 Square 的库存双向保持一致，配有签名 Webhook 和自动续期的令牌。"
keywords:
  - square woocommerce
  - square inventory sync
  - pos integration
  - square oauth
format: md
---
## 概述 {#overview}

Square 同步模块通过 **OAuth** 把商店连接到 Square 账户，并让两边的库存保持一致。一家既通过 Square 线下销售、又通过 WooCommerce 在线销售的商店，同一份库存存在于两个系统中；这个模块的任务就是不让两边对不上。

同步是**双向**的（每次运行都会记录方向），每个商品都有一条到其 Square 商品项和变体的映射，并带有同步哈希，因此每次运行只同步发生了变化的内容。

一个 **webhook** 端点让 Square 在变化发生时就推送过来，而不必等待下一次计划运行；一个**令牌刷新任务**让 OAuth 连接始终有效，无需有人手动重新连接。

它适合同时在线下和线上销售的零售商。

## 可用性 {#availability}

| 项目 | 值 |
| --- | --- |
| 模块键 | `square` |
| 层级 | 高级 |
| 权益键 | `square` |
| 管理标签页 | `square` |
| 启用选项 | `aiowc_module_enabled_square`（开启前为关闭） |
| REST 命名空间 | `aiowc/v1` |

`registerHooks()` 只注册 REST 路由和任务。**这个模块没有挂接 WooCommerce 中的任何钩子**：它不会在结账页面添加支付网关，也不会改变店面。别看它叫 Square，它实现的只是**同步**这一半。

## 设置 {#settings}

同步设置通过 `GET`/`POST /square/sync/settings` 读取和写入，webhook 设置也有自己的一对路由。同步间隔是一项设置，而不是常量。

## 连接 {#connecting}

- `POST /square/connect` 向 Square 的授权端点发起 OAuth 流程。
- `GET /square/oauth/callback` 接收重定向。它是**公开的，并且有速率限制**，因为 Square 是在浏览器中调用它的。
- `POST /square/disconnect` 断开连接。
- `POST /square/locations/select` 选择商店要与哪个 Square **地点**同步：一个 Square 账户可以有多个地点，库存按地点区分，因此这个选择决定了 WooCommerce 镜像的是哪家门店的库存。

令牌保存在专用的令牌存储库中，**令牌刷新任务**每天运行两次，在令牌过期之前续期。

## 同步 {#syncing}

每次运行都会写入一行日志，记录类型、**方向**、状态、已处理和失败的项目数量、耗时以及错误信息。

映射把一个 WooCommerce 商品与一个 Square 商品项 ID 和变体 ID 绑定，并带有同步哈希。由于 Square 对带变体商品的建模方式与 WooCommerce 大致相同，映射会同时保存这两个层级。

## Webhook {#the-webhook}

`POST /square/webhook` 是一个公开且有速率限制的路由，用于接收 Square 的通知，并有自己的一对设置路由用于配置。正是它把定时镜像变成了近乎实时的镜像：在 Square 终端上完成的一笔销售，可以不等下一次运行就扣减 WooCommerce 的库存。

收到的通知通过 `x-square-hmacsha256-signature` 请求头中的 **HMAC-SHA256 签名**进行验证，并与 webhook 设置中的签名密钥比对。🔴 **如果没有配置签名密钥，就会跳过这项检查**：代码把这当作开发时的便利。请把配置签名密钥作为设置 webhook 的一部分；见下文的已知不足。

## 管理界面 {#admin-screen}

**Square** 标签页用于管理连接，列出 Square 地点并选择其中一个，浏览 Square 商品目录，管理商品映射，编辑同步和 webhook 设置，立即运行同步，显示同步状态和日志，以及运行带修复操作的诊断。

## REST API 端点 {#rest-api-endpoints}

所有路由都位于 `aiowc/v1` 下，并以 `{ success, data, message }` 封装格式响应。除 OAuth 回调和 webhook 之外，所有路由都需要管理员权限。

| 方法 | 路径 | 用途 |
| --- | --- | --- |
| POST | `/square/connect` | 发起 OAuth 流程。 |
| GET | `/square/oauth/callback` | 接收 Square 的重定向。公开，有速率限制。 |
| POST | `/square/disconnect` | 断开连接。 |
| GET | `/square/connection` | 商店是否已连接。 |
| GET | `/square/locations` | Square 账户中的地点。 |
| POST | `/square/locations/select` | 选择要同步的地点。 |
| GET | `/square/catalog` | Square 商品目录。 |
| GET / POST | `/square/mappings` | 列出和创建商品映射。 |
| DELETE | `/square/mappings/{id}` | 删除一条映射。 |
| GET / POST | `/square/sync/settings` | 读取和写入同步设置。 |
| POST | `/square/sync/now` | 立即运行一次同步。 |
| GET | `/square/sync/status` | 是否正在同步。 |
| GET | `/square/sync/logs` | 过去的运行记录。 |
| GET | `/square/sync/logs/{id}` | 单次运行的详情。 |
| POST | `/square/webhook` | 接收一条 Square 通知。公开，有速率限制。 |
| GET / POST | `/square/webhook/settings` | 读取和写入 webhook 设置。 |
| GET | `/square/diagnostics` | 检测到的问题。 |
| POST | `/square/diagnostics/repair` | 修复这些问题。 |

## WooCommerce 集成 {#woocommerce-integration}

没有。模块只注册 `cron_schedules` 来添加自己的同步间隔，除此之外不介入请求处理，只在同步运行时读写商品。

## 数据库结构 {#database-schema}

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_square_product_mappings` | WooCommerce 商品到 Square 商品项和变体的映射，带同步哈希和最后同步时间。 |
| `{prefix}aiowc_square_sync_logs` | 每次运行：类型、方向、状态、已处理和失败的项目、耗时、错误和详情。 |

OAuth 令牌保存在自己的存储库中，而不是这些表里。

## 后台任务 {#background-jobs}

| 钩子 | 间隔 | 执行的工作 |
| --- | --- | --- |
| `aiowc_square_inventory_sync` | 可配置 | 在 WooCommerce 和 Square 之间同步库存。 |
| `aiowc_square_token_refresh` | 每天两次 | 在 OAuth 令牌过期之前续期。 |
| `aiowc_square_sync_cleanup` | 每天 | 清理旧的同步日志。 |

正是令牌刷新任务让这项集成不至于在几周后悄无声息地失效；在 WP-Cron 不可靠的网站上，值得确认它确实在运行。

## 供集成方使用的动作钩子 {#action-hooks-for-integrators}

| 钩子 | 触发时机 |
| --- | --- |
| `aiowc_square_mapping_created` / `_updated` / `_deleted` | 商品映射发生变化时。 |
| `aiowc_square_sync_log_created` / `_updated` / `_deleted` | 同步运行的状态发生变化时。 |
| `aiowc_track_event` | 模块被启用或停用时。 |

## 权益限制 {#entitlement-limits}

`square` 是开关式的授权，不限制映射或同步运行的次数。Square 自己的 API 速率限制在 Square 一侧生效。

## 健康检查 {#health-check}

诊断路由报告模块自身的状态（连接、令牌、映射），修复操作会修复它能修复的问题。

## 已知不足 {#known-gaps}

- **这个模块同步库存和商品目录，不负责收款**，因此它没有注册任何 WooCommerce 支付网关。
- **需要一个 Square 账户和一个 OAuth 应用**，插件不附带任何一项，因此在商店于 Square 一侧完成这些设置之前，模块什么也不会做。
- 每次只同步一个地点，因此拥有多个 Square 地点的连锁店，镜像到 WooCommerce 中的是其中一个地点的库存，而不是汇总。
- 库存同步依赖令牌刷新任务的运行。如果 WP-Cron 没有触发，令牌就会过期，同步随之停止，而且报告出来的是同步失败，而不是令牌过期。
- 🔴 **没有配置签名密钥时，webhook 会跳过签名验证**。这个路由是公开的，因此在未设置密钥的情况下，它会接受任何到达的请求，并把它当作 Square 通知处理，而这会引起库存变动。设置签名密钥不是可选的加固步骤，而是启用 webhook 本身的一部分。

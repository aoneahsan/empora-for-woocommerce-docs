---
id: barcode
title: "条形码与 SKU 管理"
description: "为每个 WooCommerce 商品和变体保存一个条形码，在后台补齐缺少的条码，并通过扫描的条码找到商品。"
keywords:
  - woocommerce barcode
  - sku management
  - barcode lookup
  - product labels
format: md
---
## 概述 {#overview}

条形码模块为每个商品和变体保存一个条形码值，在后台补齐缺失的条形码，通过扫描到的条形码查找商品，并生成用于打印的标签数据。

它适合自己拣货、打包库存，并希望扫描条形码就能找到对应商品的商店。模块只负责保存和解析条形码的**值**；绘制条纹和打印标签，由使用打印数据的客户端完成。

## 可用性 {#availability}

| 项目 | 值 |
| --- | --- |
| 模块键 | `barcode` |
| 层级 | 高级 |
| 权益键 | `barcode` |
| 管理标签页 | `barcode`，位于**运营**下 |
| 启用选项 | `aiowc_module_enabled_barcode`（开启前为关闭） |
| REST 命名空间 | `aiowc/v1` |

启用模块会创建它的数据表，写入默认值，并安排补齐缺失条形码的任务；停用模块会取消这个任务的安排。

## 支持的码制 {#supported-symbologies}

| 值 | 码制 |
| --- | --- |
| `code128` | Code 128。由前缀、数字种子和随机字母数字后缀组成。 |
| `ean13` | EAN-13，使用 200–299 之间的伪随机前缀（内部使用范围）和校验位生成。 |
| `upc-a` | UPC-A，由种子加校验位生成。 |
| `code39` | Code 39，由种子加随机字母数字后缀组成。 |

生成的 EAN-13 和 UPC-A 值是内部编码：格式正确，校验位有效，但没有在 GS1 注册，不能在商店之外用作零售商品标识。

生成操作是幂等的。如果商品或变体已经有一行记录，会原样返回现有的值。新生成的值如果与已有记录冲突，会重新生成，最多尝试五次。

## 设置 {#settings}

保存在合并的选项行 `aiowc_bc_settings` 中；旧版按键存储的选项 `aiowc_bc_<key>` 会在首次读取时迁移过来。

| 存储键 | 默认值 | 含义 |
| --- | --- | --- |
| `enable_barcodes` | `true` | 由设置路由读写，并显示在管理表单中。 |
| `barcode_type` | `code128` | 在商品页面、批量操作或任务中生成条形码时使用的码制。 |
| `auto_generate` | `true` | 后台任务是否补齐缺失的条形码。 |
| `include_variations` | `true` | 任务是否也为可变商品的各个变体生成条形码。 |

`enable_barcodes` 会被保存和返回，但没有任何代码路径读取它：无论它的值是什么，商品字段、REST 路由和任务都会照常运行。目前关闭它不会禁用任何功能。

## 管理界面 {#admin-screen}

**条形码**标签页包含三张卡片：

- **设置**：包含上述四项设置的表单，在浏览器中验证，并通过设置路由保存。
- **为商品生成条形码**：为商品或变体生成并保存条形码。
- **查询条形码**：根据条形码找到对应的商品。

## 商品编辑界面 {#product-edit-screen}

在 WooCommerce 的商品数据面板中，模块会在**库存**标签页里添加一个条形码类型下拉框和一个条形码值输入框，字段旁边还有一个“生成”按钮。条形码值最多 64 个字符，保存流程会验证自己的 nonce。

| 钩子 | 模块的作用 |
| --- | --- |
| `woocommerce_product_options_inventory_product_data` | 显示条形码类型和值字段。 |
| `woocommerce_process_product_meta` | 保存提交的条形码。 |

## REST API 端点 {#rest-api-endpoints}

所有路由都位于 `aiowc/v1` 下，并且需要 `manage_woocommerce` 权限；通过 cookie 进行身份验证的请求还需要 REST nonce。模块没有公开路由：扫描条形码是经过身份验证的员工操作，而不是顾客操作。

| 方法 | 路径 | 用途 | 必需参数 |
| --- | --- | --- | --- |
| POST | `/barcodes/generate` | 生成并保存条形码；接受 `variation_id` 和 `type`。 | `product_id` |
| GET | `/barcodes/lookup` | 按 `sku` 或 `value` 查找条形码。 | – |
| POST | `/barcodes/scan` | 把扫描到的条形码解析为对应的商品、变体、SKU、名称和库存状态。 | `value` |
| POST | `/barcodes/print` | 生成标签数据；`layout` 取值为 `4x6`、`2x1`、`3x2`、`a4-sheet` 之一，默认为 `4x6`。 | `ids` |
| GET | `/barcodes/settings` | 读取上述设置。 | – |
| PUT / PATCH / POST | `/barcodes/settings` | 更新上述设置。 | – |

`POST /barcodes/print` 返回所选的版式，以及每个请求 ID 对应的条形码值、类型、商品名称和 SKU。它不返回图片，也不返回 PDF。

## 数据库结构 {#database-schema}

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_barcodes` | 每个商品或变体一行：条形码值、类型及所属的 ID。 |

## 后台任务 {#background-jobs}

| 钩子 | 计划 | 执行的工作 |
| --- | --- | --- |
| `aiowc_barcodes_generate_missing` | 每天 | `auto_generate` 关闭时立即返回。否则为最多 200 个没有条形码的商品生成条形码；如果 `include_variations` 已开启，每个可变商品最多再为 200 个变体生成。失败会记录到日志，而不会抛出错误。 |

## 权益限制 {#entitlement-limits}

`barcode` 是开关式的授权，没有按条形码计算的配额。唯一的限制是任务每次运行最多处理 200 个的批量大小。

## 健康检查 {#health-check}

当模块的数据表缺失或 WooCommerce 未启用时，模块会报告警告；否则报告运行正常。

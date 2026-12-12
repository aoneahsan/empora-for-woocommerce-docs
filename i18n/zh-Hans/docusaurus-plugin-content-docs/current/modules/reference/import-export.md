---
id: import-export
title: "商品导入/导出"
description: "通过分批运行的任务，以 CSV 或 XML 格式导入和导出商品：免费套餐包含基本字段，付费套餐包含全部字段和变体，并提供逐行验证、日志和可重复使用的列对应关系。"
keywords:
  - woocommerce product import
  - csv export
  - xml product feed
  - catalogue migration
format: md
---
## 概述 {#overview}

商品导入/导出模块以 CSV 或 XML 格式把商品导入商店，或从商店导出。每次上传都会成为一个任务；任务分批处理，每一行都经过验证，并通过 WooCommerce 商品 API 写入，同时记录逐行日志。列对应关系可以根据文件自己的表头自动识别，并保存下来重复使用。

它适合商品目录迁移和批量维护：导入供应商的数据源，导出一份快照，把商品目录搬到另一个商店，而且重复做这些事时，无需每次重新说明各列的含义。

## 各套餐可导入导出的内容 {#what-each-plan-moves}

| | Free 套餐，以及 WordPress.org 版本 | 任意付费套餐，高级版构建 |
| --- | --- | --- |
| 字段 | 12 个：`id`、`type`、`sku`、`name`、`status`、`short_description`、`description`、`regular_price`、`sale_price`、`stock_quantity`、`stock_status`、`categories` | 下文列出的全部 50 个 |
| 变体 | 不导出 | 每个变体一行，紧跟在其父商品之后 |
| 导出的商品 | 除回收站外的所有状态：已发布、已计划、草稿、待审和私密 | 相同 |
| 超出套餐范围的导入列 | 跳过；该行仍会保存 | 读取 |
| 每月运行次数 | 不限 | 不限 |

这 50 个字段按导出时写入的顺序排列如下：`id`、`type`、`sku`、`global_unique_id`（GTIN、UPC、EAN 或 ISBN，适用于 WooCommerce 9.2 及更高版本）、`name`、`slug`、`parent`、`status`、`featured`、`catalog_visibility`、`short_description`、`description`、`regular_price`、`sale_price`、`date_on_sale_from`、`date_on_sale_to`、`tax_status`、`tax_class`、`manage_stock`、`stock_quantity`、`stock_status`、`low_stock_amount`、`backorders`、`sold_individually`、`virtual`、`downloadable`、`downloads`、`download_limit`、`download_expiry`、`weight`、`length`、`width`、`height`、`shipping_class`、`categories`、`tags`、`brands`、`images`、`attributes`、`default_attributes`、`upsells`、`cross_sells`、`grouped_products`、`product_url`、`button_text`、`purchase_note`、`reviews_allowed`、`menu_order`、`date_created`、`meta`。

较难处理的字段写法如下，方便您手工准备文件：

- **关联商品**（`parent`、`upsells`、`cross_sells`、`grouped_products`）用 SKU 表示；没有 SKU 的商品用 `id:123` 表示。指向商店中尚不存在的商品的关联会被跳过，所以请把父商品放在它的变体之上。
- **分类**用路径表示，例如 `Clothing > Shirts`；不存在的分类会在正确的父分类下创建。
- **属性**用 JSON 表示：商品上是一个 `{name, taxonomy, options, visible, variation}` 列表，变体上是一个从属性到取值的对象（`{"pa_colour": "red"}`）。商店中没有的全局属性会被创建。
- **下载文件**用 `{name, file}` 组成的 JSON 列表表示；WooCommerce 仍会对照其批准的下载目录检查每个文件。
- **自定义字段**（`meta`）用 JSON 对象表示。以下划线开头的键保存的是其他插件的内部状态，既不导出也不导入。
- **是/否字段**用 `yes` 或 `no` 表示；日期使用 ISO 8601 格式。

销量和评分不会迁移：它们描述的是订单和评价，而不是商品本身。

## 可用性 {#availability}

| 项目 | 值 |
| --- | --- |
| 模块键 | `import_export` |
| 层级 | 免费（基本字段）；付费套餐可导入导出全部字段 |
| 权益键 | `import_export` |
| 管理标签页 | `import-export`，位于**运营**下 |
| 启用选项 | `aiowc_module_enabled_import_export`（开启前为关闭） |
| REST 命名空间 | `aiowc/v1` |

启用模块会创建下文的三张表，写入设置行，并安排清理任务。

## 设置 {#settings}

保存在选项行 `aiowc_ie_settings` 中。

| 键 | 默认值 | 含义 |
| --- | --- | --- |
| `default_format` | `csv` | 首先提供的格式。 |
| `batch_size` | `50` | 每批处理的行数，任务和处理路由都使用它。 |
| `enable_scheduled_imports` | `false` | 存储的标记。在这个版本中，没有任何定时导入路径读取它。 |
| `import_images` | `true` | 导入时是否获取商品图片。 |
| `update_existing` | `true` | 遇到匹配的商品时是否更新它，而不是跳过。 |
| `export_fields` | `id`, `name`, `sku`, `regular_price`, `sale_price`, `stock_quantity`, `categories` | 导出时默认包含的字段。 |

## 格式和文件 {#formats-and-files}

上传只接受扩展名为 `.csv` 或 `.xml` 的文件，其他一律拒绝。导出文件写为 `export-<jobId>-<hash>.<format>`，同样是 CSV 或 XML，保存在受保护的上传目录中；在忽略 `.htaccess` 的服务器上，文件名中的哈希可以防止文件名被猜到。

## 任务如何运行 {#how-a-job-runs}

1. `POST /import-export/import` 上传文件，验证文件，统计行数，并创建一行任务记录，保存格式、路径、总行数、列对应关系和选项。
2. `POST /import-export/jobs/{id}/process` 处理一批 `batch_size` 行，并返回任务的新状态。
3. 创建任务时会安排第一批；只要状态仍是 `processing`，后台任务就会为下一批重新安排自己，因此即使不开着管理界面，任务也能完成。
4. `GET /import-export/jobs/{id}` 报告进度；`GET /import-export/jobs/{id}/logs` 返回逐行日志；`GET /import-export/jobs/{id}/download` 返回已完成的导出文件。

导出通过 `POST /import-export/export` 以同样的方式进行。

## 列对应关系 {#mappings}

`POST /import-export/detect-mapping` 读取文件的表头，并提出一套与商品字段的对应关系。对应关系可以保存、列出和删除，因此同一个供应商的文件可以重新导入，而不必重新整理各列。

## 管理界面 {#admin-screen}

**导入/导出**标签页涵盖整个流程：上传文件，检查自动识别的对应关系，开始导入或导出，查看任务列表，并管理已保存的对应关系和设置。

## REST API 端点 {#rest-api-endpoints}

所有路由都位于 `aiowc/v1` 下，需要 `manage_woocommerce` 权限；通过 cookie 进行身份验证的请求还需要 REST nonce。与批量编辑路由一样，这些路由直接返回数据，而不是包装在共用的响应封装格式中。

| 方法 | 路径 | 用途 |
| --- | --- | --- |
| POST | `/import-export/import` | 上传文件并创建导入任务。文件以 `file` 字段发送。 |
| POST | `/import-export/export` | 创建导出任务。 |
| POST | `/import-export/detect-mapping` | 根据文件表头提出列对应关系。 |
| GET | `/import-export/fields` | 可用于对应或导出的商品字段。 |
| GET | `/import-export/jobs` | 列出任务。 |
| GET | `/import-export/jobs/{id}` | 读取一个任务的状态和进度。 |
| POST | `/import-export/jobs/{id}/process` | 处理该任务的下一批。 |
| GET | `/import-export/jobs/{id}/logs` | 该任务的逐行日志。 |
| GET | `/import-export/jobs/{id}/download` | 下载已完成的导出文件。 |
| GET | `/import-export/mappings` | 列出已保存的对应关系。 |
| POST | `/import-export/mappings` | 保存对应关系。 |
| DELETE | `/import-export/mappings/{id}` | 删除对应关系。 |
| GET | `/import-export/settings` | 读取上述设置。 |
| POST | `/import-export/settings` | 更新上述设置。 |

这些路由都没有声明单独的参数；数据从 JSON 请求体、查询字符串或上传的文件中读取。

## WooCommerce 集成 {#woocommerce-integration}

模块不注册任何店面钩子、短代码或区块。商品通过 WooCommerce 商品 API 读写，因此导入遵守 WooCommerce 自己的验证，导出反映的是 WooCommerce 报告的内容，而不是数据库中的原始记录。

## 数据库结构 {#database-schema}

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_import_jobs` | 任务：类型、格式、文件路径、总行数和已处理行数、对应关系、选项和状态。 |
| `{prefix}aiowc_import_mappings` | 已保存的列对应关系。 |
| `{prefix}aiowc_import_logs` | 每处理一行就记录一行，包括处理结果。 |

## 后台任务 {#background-jobs}

| 钩子 | 计划 | 执行的工作 |
| --- | --- | --- |
| `aiowc_ie_process_import` | 单次操作，自我重复 | 处理一批导入；只要任务仍在处理中，就重新安排自己。 |
| `aiowc_ie_process_export` | 单次操作，自我重复 | 对导出做同样的处理。 |
| `aiowc_ie_cleanup` | 每天 | 删除超过 7 天的上传和导出文件，以及超过 30 天的日志行。这两个期限都固定在任务中，不是设置。 |

## 权益限制 {#entitlement-limits}

`import_export` 在所有套餐中都已开启，没有任何套餐限制它的运行次数；对任务唯一的约束是每批 `batch_size` 行。套餐决定的是上表中的字段范围。

## 健康检查 {#health-check}

当模块的数据表缺失时，模块会报告警告；否则报告运行正常。

---
id: invoicing
title: "PDF 发票与装箱单"
description: "按模板为每个 WooCommerce 订单编号并保存发票或装箱单，并在订单邮件和“我的账户”中为顾客提供链接。"
keywords:
  - woocommerce pdf invoice
  - packing slip
  - invoice numbering
  - order documents
format: md
---
## 概述 {#overview}

PDF 发票与装箱单模块会根据模板为每个订单生成一张单据（发票或装箱单），为其编号并保存，还会在订单邮件和“我的账户”中为顾客提供指向它的链接。商店员工可以在管理界面中生成、列出、查看和删除单据。

它适合需要为每个订单开具带编号的单据，并在单据上印出自己的公司信息、税号和版式的商店。

## 模块生成的内容 {#what-the-module-produces}

单据以 **HTML** 形式生成和存储，而不是 PDF 文件。`InvoiceGenerator` 渲染模板，把结果写入 `wp-content/uploads/aiowc-invoices/<year>/<month>/<invoice-number>.html`，并把这个路径保存在发票行的 `pdf_path` 列中。下载路由会在响应体中返回渲染好的 HTML。

另外还有一个 `PdfGeneratorService`，它本可以通过 TCPDF 或 Dompdf 渲染，两者都不存在时回退为写出 HTML。但这两个库都不是插件声明的依赖，随插件发布的代码也没有任何路径调用这个服务：生成器和 REST 路由走的都是上面的 HTML 路径。模块清单把这两个缺失的类记为已知问题。

这个目录在创建时会放入一个拒绝访问的 `.htaccess` 和一个空的 `index.php` 加以保护，因此在 Apache 主机上，单据不会直接从上传目录中被访问到。

## 可用性 {#availability}

| 项目 | 值 |
| --- | --- |
| 模块键 | `invoicing` |
| 层级 | 高级 |
| 权益键 | `invoicing` |
| 管理标签页 | `invoicing`，位于**运营**下 |
| 启用选项 | `aiowc_module_enabled_invoicing`（开启前为关闭） |
| REST 命名空间 | `aiowc/v1` |

启用模块会创建下文的两张表，写入默认设置，并安排两个任务。

## 设置 {#settings}

保存在合并的选项行 `aiowc_inv_settings` 中；旧版按键存储的选项 `aiowc_inv_<key>` 会在首次读取时迁移过来。

| API 名称 | 存储键 | 默认值 | 含义 |
| --- | --- | --- | --- |
| `companyName` | `company_name` | 网站标题 | 印在单据上的公司名称。 |
| `companyAddress` | `company_address` | 空 | 公司地址信息。 |
| `companyLogoUrl` | `company_logo_url` | 空 | 单据上显示的徽标。 |
| `taxNumber` | `tax_number` | 空 | 税号或增值税登记号。 |
| `invoicePrefix` | `invoice_prefix` | `INV-` | 生成的编号所带的前缀。 |
| `nextInvoiceNumber` | `next_invoice_number` | `1` | 下一个序号。 |
| `templateId` | `template_id` | `0` | 使用的模板；`0` 表示内置模板。 |
| `autoAttachEmail` | `auto_attach_email` | `true` | 是否在顾客订单邮件中添加发票链接。 |
| `paperSize` | `paper_size` | `a4` | 保存的纸张尺寸。只有那个未被使用的 PDF 服务会读取它，因此它对 HTML 输出没有影响。 |

## 管理界面 {#admin-screens}

**发票**标签页有两个子标签页：

| 子标签页 | 提供的功能 |
| --- | --- |
| **发票** | 发票列表及其筛选条件、为订单生成单据、查看和删除。 |
| **设置** | 一个表单，用于填写上述公司信息、编号和邮件设置。 |

代码中有一个订单元框（`Frontend/OrderHandler.php`，带有用于生成和查看的 `admin_post` 处理程序），但它从未被注册：模块只初始化了邮件和账户的处理程序。在这个版本中，WooCommerce 订单编辑界面上没有任何发票控件。

## REST API 端点 {#rest-api-endpoints}

所有路由都位于 `aiowc/v1` 下。“管理”表示需要 `manage_woocommerce` 权限；通过 cookie 进行身份验证的请求还需要 REST nonce。

| 方法 | 路径 | 用途 | 必需参数 | 权限 |
| --- | --- | --- | --- | --- |
| POST | `/invoicing/generate` | 为订单生成单据；`type` 用于选择发票或装箱单。 | `order_id` | 管理 |
| GET | `/invoicing/invoices` | 列出单据；接受 `page`、`per_page`、`type`、`status`、`order_id`、`search`。 | – | 管理 |
| GET | `/invoicing/invoices/{id}` | 读取一条单据记录。 | `id` | 管理 |
| DELETE | `/invoicing/invoices/{id}` | 删除这条记录及其存储的文件。 | `id` | 管理 |
| GET | `/invoicing/invoices/{id}/download` | 返回渲染好的单据。 | `id` | 见下文 |
| GET | `/invoicing/overview` | 管理概览中的各项计数。 | – | 管理 |
| GET | `/invoicing/settings` | 读取上述设置。 | – | 管理 |
| PUT / PATCH / POST | `/invoicing/settings` | 更新上述设置。 | – | 管理 |

下载路由有自己的检查：拥有 `manage_woocommerce` 权限的用户可以访问；否则调用方必须已登录，发票必须存在，而且发票所属的订单必须是调用方自己的。匿名调用方会被拒绝并返回 401，发票不存在时返回 404，发票属于他人的订单时返回 403。

## WooCommerce 集成 {#woocommerce-integration}

| 钩子 | 模块的作用 |
| --- | --- |
| `woocommerce_email_after_order_table` | 在顾客订单邮件中添加发票链接，HTML 邮件和纯文本邮件都会添加。 |
| `woocommerce_my_account_my_orders_actions` | 在“我的账户”的订单列表中添加发票操作按钮。 |
| `woocommerce_order_details_after_order_table` | 在订单详情页面显示发票下载区，只对该订单自己的顾客显示。 |
| `template_redirect` | 响应 `?aiowc_invoice=<id>&key=<order key>` 请求。 |

邮件中的链接只在 `autoAttachEmail` 开启时添加，只加在发给顾客的邮件里（从不加在管理员副本中），而且只用于订单完成、订单处理中、顾客发票和订单保留这几封顾客邮件。链接指向该订单第一张未取消的 `invoice` 类型单据。

公开查看路径接收发票 ID 和 WooCommerce 订单密钥。订单密钥被当作凭据，用 `hash_equals` 进行比较；拥有 `manage_woocommerce` 权限的调用方或该订单自己的顾客可以查看。发票或订单不存在时返回 404。

## 数据库结构 {#database-schema}

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_invoices` | 每张单据一行：订单、编号、类型、状态、存储的文件路径、总额、税额合计、币种、开具日期。 |
| `{prefix}aiowc_invoice_templates` | 单据模板。 |

## 后台任务 {#background-jobs}

两者都是 `aiowc-invoicing` 组中的 Action Scheduler 周期性操作。

| 钩子 | 间隔 | 执行的工作 |
| --- | --- | --- |
| `aiowc_invoice_cleanup` | 每周 | 删除超过 365 天的单据。保留期固定写在任务中，不是一项设置。 |
| `aiowc_invoice_number_reset` | 每天 | 每个日历年执行一次：在发票前缀前面加上新的年份，并把下一个编号重置为 1。 |

模块中有 `AutoGenerateJob`，但它从未被实例化或注册，因此订单状态变化时不会自动生成单据。要生成单据，必须专门调用 `POST /invoicing/generate`。

## 权益限制 {#entitlement-limits}

`invoicing` 是开关式的授权，许可证一方不限制单据数量。保留时长受清理任务固定的 365 天约束。

## 健康检查 {#health-check}

当模块的数据表缺失、WooCommerce 未启用，或发票存储目录不可写时，模块会报告警告；否则报告运行正常。

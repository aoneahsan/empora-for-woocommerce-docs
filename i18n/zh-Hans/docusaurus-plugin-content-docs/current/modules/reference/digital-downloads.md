---
id: digital-downloads
title: "数字下载（增强版）"
description: "用带令牌的链接替换 WooCommerce 的下载 URL，每个链接都有自己的次数上限和有效期，每次尝试都有记录，还可以通过管理 API 撤销。"
keywords:
  - woocommerce digital downloads
  - download limits
  - secure download links
  - download expiry
format: md
---
## 概述 {#overview}

数字下载模块用自己管理的带令牌链接替换 WooCommerce 自带的下载 URL。已付款订单中的每个可下载商品行都会得到一个链接，链接有自己的下载次数上限和有效期；每次下载尝试都会经过检查并记录；链接还可以通过管理 API 重置或撤销。

它适合销售文件的商店：需要按链接限制次数、设置有效期、留下谁下载了什么的审计记录，还可以按 IP 加以限制。

## 可用性 {#availability}

| 项目 | 值 |
| --- | --- |
| 模块键 | `digital_downloads` |
| 层级 | 高级 |
| 权益键 | `digital_downloads` |
| 管理标签页 | `downloads`，位于**运营**下 |
| 启用选项 | `aiowc_module_enabled_digital_downloads`（开启前为关闭） |
| REST 命名空间 | `aiowc/v1` |

启用模块会创建下文的三张表，写入默认值，并安排两个任务。

## 设置 {#settings}

保存在合并的选项行 `aiowc_dd_settings` 中；旧版按键存储的选项 `aiowc_dd_<key>` 会在首次读取时迁移过来。

| API 名称 | 存储键 | 默认值 | 含义 |
| --- | --- | --- | --- |
| `defaultDownloadLimit` | `default_download_limit` | `3` | 每个已发放链接允许的下载次数。 |
| `defaultExpiryDays` | `default_expiry_days` | `7` | 新发放的链接保持有效的天数。 |
| `enableIpRestriction` | `enable_ip_restriction` | `false` | 应用链接的 IP 规则和不同 IP 数量上限。 |
| `maxIpsPerDownload` | `max_ips_per_download` | `2` | 一个链接最多可以从多少个不同的 IP 使用。`0` 表示不限。 |
| `enableDownloadLogging` | `enable_download_logging` | `true` | 每次允许或拒绝的尝试都写入一行日志。 |
| `cleanupDays` | `cleanup_days` | `90` | 日志行保留多少天后被删除。 |
| `linkTokenLength` | `link_token_length` | `32` | 生成的令牌长度。 |
| `forceDownload` | `force_download` | `true` | 文件在本地时，通过 WooCommerce 的强制下载路径以流的方式传输；否则重定向到文件。 |
| `enableSecureLinks` | `enable_secure_links` | `true` | 让“我的账户”和订单邮件指向令牌 URL。关闭后恢复使用 WooCommerce 自己的 URL；已发放的链接仍然有效。 |
| `redirectAfterDownload` | `redirect_after_download` | `false` | 提供一个过渡页面，先开始下载，再把顾客带到 `redirect_url`。 |
| `redirectUrl` | `redirect_url` | `''` | 过渡页面把顾客带往的地址。保存时和每次使用时都会用 `wp_validate_redirect()` 检查。 |
| `enablePdfWatermark` | `enable_pdf_watermark` | `false` | 在 PDF 下载的每一页上加盖 `watermark_text`。**仅限高级版**，见下文。 |
| `watermarkText` | `watermark_text` | `Licensed to {customer_email} - order {order_number} - {date}` | 加盖的文字；占位符为 `{customer_email}`、`{order_number}`、`{date}`，超过 200 个字符的部分会被截掉。 |

读取设置时，还会为管理界面返回两项只读信息：`watermarkAvailable`（当前构建是否带有 PDF 工具链）和 `watermarkFallbacks`（未加水印就提供的下载次数，保存在选项 `aiowc_dd_watermark_fallbacks` 中）。

### 下载后重定向 {#redirect-after-download}

一个响应不能既发送文件又跳转页面，因此开启 `redirect_after_download` 后，令牌 URL 会先提供一个小页面。这个页面在隐藏框架中开始真正的下载，大约四秒后跳转到 `redirect_url`；这两步也都以普通链接的形式提供，因此不依赖任何脚本。真正的下载 URL 带有一个与链接令牌绑定的 nonce；功能开启期间，提供文件的路径会拒绝不带这个 nonce 的令牌，因此无法跳过这个页面。这个页面本身不算一次下载；由它开始的下载算一次。未通过 `wp_validate_redirect()` 检查的地址（既不是本站，也不是 `allowed_redirect_hosts` 中的主机）不会被使用。

### PDF 水印（高级版） {#pdf-watermarking-premium-edition}

水印功能使用 FPDI + FPDF（`setasign/fpdi`），它们只包含在高级版构建中。免费核心版构建不包含它们，其管理界面会隐藏这项设置，并说明水印属于高级版功能。开启后，下载**本地** `.pdf` 文件时，提供的是在内存中生成的加盖水印的**副本**；原始文件只会被读取，远程文件则不加水印直接提供。

🔴 **限制**：开源的 FPDI 解析器无法读取交叉引用表为压缩流的 PDF（自 PDF 1.5 起很常见），也无法读取加密或损坏的文件。这类文件会**不加水印**直接提供，下载绝不会因此失败；失败会被记录下来，管理界面会显示有多少次下载是这样提供的，并建议把文件另存为 PDF 1.4。要解除这项限制，需要 setasign 的商业 PDF-Parser 附加组件。

## 下载流程 {#how-a-download-works}

1. 在 `woocommerce_order_status_completed` 或 `woocommerce_payment_complete` 触发时，每个可下载商品行都会发放一条链接记录，次数上限取自 `default_download_limit`，有效期取自 `default_expiry_days`。
2. 模块过滤 `woocommerce_customer_available_downloads`，让“我的账户”和订单邮件指向令牌 URL `?aiowc_download=<token>`，而不是 WooCommerce 自己的 URL。
3. 在 `template_redirect`（优先级 5）上，带有这个查询变量的请求会得到处理。令牌必须匹配 `[a-f0-9]{16,128}`；未知的令牌返回 404。
4. 链接按以下顺序评估：处于有效状态、未过期、未达到下载次数上限；开启 IP 限制时，还要符合链接的 IP 规则，并且未超过不同 IP 数量上限。
5. 被拒绝的请求会被记录（开启日志时），并返回 403 和具体的提示：已过期、已达到上限，或不允许从此位置下载。
6. 被允许的请求会写入一行 `started` 日志，增加下载计数，把该行标记为 `completed`，触发 `aiowc_secure_download_served`，再通过 `WC_Download_Handler` 交付文件。
7. 在 `woocommerce_order_status_refunded` 或 `woocommerce_order_status_cancelled` 触发时，订单的链接会被撤销。

`force_download` 开启时，本地文件通过 `WC_Download_Handler::download_file_force()` 交付；否则使用 `download_file_redirect()`。WooCommerce 未启用时，请求会以 500 拒绝，而不会提供文件。

## 管理界面 {#admin-screen}

**下载**标签页列出有效的下载权限，包括顾客、商品、剩余下载次数和访问到期时间，并提供刷新控件。它读取 `GET /downloads/permissions`；要更改某项权限时，它会引导用户前往订单编辑界面。下方的设置卡片可以编辑上述所有设置，包括重定向，在高级版中还包括水印。

## REST API 端点 {#rest-api-endpoints}

所有路由都位于 `aiowc/v1` 下，需要 `manage_woocommerce` 权限；通过 cookie 进行身份验证的请求还需要 REST nonce。面向顾客的路径是上文的令牌 URL，而不是 REST 路由。

| 方法 | 路径 | 用途 | 必需参数 |
| --- | --- | --- | --- |
| GET | `/downloads/permissions` | 列出已发放的链接；接受 `page`、`per_page`、`order_id`、`user_id`。 | – |
| GET | `/downloads/links/{id}/logs` | 一个链接的尝试日志；接受 `page`、`per_page`。 | `id` |
| POST | `/downloads/links/{id}/reset` | 重置链接的已用下载次数。 | `id` |
| POST | `/downloads/links/{id}/revoke` | 撤销链接。 | `id` |
| GET | `/downloads/stats/{product_id}` | 一个商品的下载统计数据。 | `product_id` |
| GET | `/downloads/settings` | 读取上述设置。 | – |
| PUT / PATCH / POST | `/downloads/settings` | 更新上述设置。 | – |

## WooCommerce 集成 {#woocommerce-integration}

| 钩子 | 优先级 | 模块的作用 |
| --- | --- | --- |
| `woocommerce_order_status_completed` | 10 | 为每个可下载商品行发放一个带令牌的链接。 |
| `woocommerce_payment_complete` | 10 | 同上，用于不改变订单状态就完成付款的支付网关。 |
| `woocommerce_order_status_refunded` | 10 | 撤销订单的链接。 |
| `woocommerce_order_status_cancelled` | 10 | 撤销订单的链接。 |
| `woocommerce_customer_available_downloads` | 20 | 把“我的账户”和邮件中的下载 URL 改写为令牌 URL。 |
| `template_redirect` | 5 | 处理 `?aiowc_download=<token>`。 |

成功交付后，模块会触发 `aiowc_secure_download_served`，并传入链接记录和请求方的 IP，其他代码可以挂接这个钩子。

## 数据库结构 {#database-schema}

| 表 | 存储内容 |
| --- | --- |
| `{prefix}aiowc_download_links` | 每个已发放的链接一行：订单、商品、下载 ID、令牌、次数上限、已用次数、到期时间、有效标记。 |
| `{prefix}aiowc_download_logs` | 每次尝试：链接、用户、订单、商品、IP、用户代理、状态、文件路径和失败原因。 |
| `{prefix}aiowc_download_restrictions` | 每个链接的 IP 规则，仅在 `enableIpRestriction` 开启时才会查询。 |

没有用于编辑限制记录的管理路由；访问检查会读取这张表，但只有在本模块的 REST 接口之外才会写入它。

## 后台任务 {#background-jobs}

| 钩子 | 计划 | 执行的工作 |
| --- | --- | --- |
| `aiowc_digital_downloads_expire_links` | 每小时 | 标记已过有效期的链接。 |
| `aiowc_digital_downloads_cleanup` | 每天 | 删除早于 `cleanupDays` 的日志行（最少 1 天）。 |

## 权益限制 {#entitlement-limits}

`digital_downloads` 是开关式的授权，许可证不设任何配额。顾客遇到的限制，即每个链接的下载次数、有效天数和不同 IP 的数量，都是商店设置。

## 健康检查 {#health-check}

当模块的数据表缺失或 WooCommerce 未启用时，模块会报告警告；否则报告运行正常。

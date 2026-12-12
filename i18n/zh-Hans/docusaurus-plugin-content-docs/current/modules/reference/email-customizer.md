---
id: email-customizer
title: "邮件模板定制"
description: "为 WooCommerce 已经在发送的邮件加上品牌样式：徽标、颜色、字体、字号、内容区块和自定义 CSS，还可以用示例订单预览，并给自己发一封测试邮件。"
keywords:
  - woocommerce email customizer
  - woocommerce email template
  - branded order emails
  - woocommerce email logo
format: md
---
## 概述 {#overview}

邮件模板定制模块改变 WooCommerce 自带事务邮件的外观：徽标、颜色、字体、字号、页眉对齐方式、显示哪些内容区块及其顺序，以及可选的自定义 CSS。它通过 WooCommerce 的邮件钩子和选项起作用，因此既适用于 WooCommerce 的模板，也适用于主题对模板的覆盖。

除了管理员发给自己的测试邮件，模块不会自行发送任何邮件。它也不创建任何数据库表。

这是一个高级模块。当您的许可证包含 `email-customizer` 后，即可在 **Empora → 模块**中启用它。

## 可用性 {#availability}

| 项目 | 值 |
| --- | --- |
| 模块键 | `email-customizer` |
| 层级 | 高级（最低套餐：**Professional**） |
| 权益键 | `email-customizer` |
| 启用选项 | `aiowc_module_enabled_email-customizer`（启用前为关闭） |
| REST 命名空间 | `aiowc/v1` |

## 设置 {#settings}

保存在合并的选项行 `aiowc_emc_settings` 中。

| 设置 | 取值 |
| --- | --- |
| 预设 | `classic`（默认）、`clean` 或 `bold`。选择一个预设会套用它的颜色、字体和页眉对齐方式；所有字段仍然可以编辑。 |
| 颜色 | 页眉背景、页眉文字、页面背景、正文文字、强调色（按钮和链接）、按钮文字。十六进制值。 |
| 字体 | `system`、`helvetica`（默认）、`georgia`、`verdana` 或 `mono`。 |
| 字号 | 12–20 px（默认 15）。 |
| 页眉对齐方式 | `left`（默认）、`center` 或 `right`。 |
| 区块 | 开头语、订单摘要、地址、按钮和页脚，每个区块都可以关闭和重新排序。订单摘要中的商品图片可以关闭。 |
| 按钮文字 | 最多 40 个字符（默认为“View your order”）。 |
| 页脚文字 | 最多 200 个字符。 |
| 开头语 | 每封邮件一条：处理中、已完成、发票、已退款、新账户和密码重置。最多 2,000 个字符；只能使用 WordPress 在文章中允许的 HTML。 |
| 自定义 CSS | 最多 10,000 字节，保存前会经过清理（见下文）。 |

### 徽标 {#logo}

请上传 PNG 或 JPG 文件，大小不超过 1 MB，宽度至少 400 px。文件按内容而不是文件名进行检查。SVG 会被拒绝，因为很多邮件应用无法显示它。徽标会添加到您的媒体库中，显示宽度最多 200 px。移除徽标会把它从邮件中去掉，文件则保留在媒体库中。

### 自定义 CSS {#custom-css}

自定义 CSS 最终会出现在顾客打开的邮件里，因此保存时会移除所有不安全的内容：`<` 字符、注释、`@import`、`expression(`、`behavior:`、`-moz-binding`、`javascript:` 和 `vbscript:`。`url(...)` 只有在地址为 `https://` 时才会保留。保存后设置界面显示的内容，就是实际运行的内容。

## 每封邮件中的变化 {#what-changes-in-each-email}

- **徽标、颜色和页脚文字**适用于所有 WooCommerce 邮件。
- **字体、字号、对齐方式、强调色和自定义 CSS** 适用于 HTML 邮件。
- **区块**的顺序和开关状态适用于发给顾客的 HTML 邮件。发给商店的邮件以及所有纯文本邮件，都保留 WooCommerce 的标准布局，以免遗漏任何订单信息。
- 没有订单的邮件（新账户、密码重置）会在页眉之后显示开头语，在页脚上方显示按钮。

## 预览和测试邮件 {#preview-and-test-email}

预览功能会用一个在内存中生成、从不保存的示例订单，完全按照 WooCommerce 实际发送的样子渲染所选的邮件。可以预览八种邮件，HTML 或纯文本格式均可：处理中、已完成、发票、已退款、保留、新账户、密码重置，以及发给商店的新订单邮件。

测试邮件只会发到当前登录管理员自己的地址，绝不会发到请求中指定的地址，并且每 10 分钟最多发送 5 封。它通过 WordPress 的 `wp_mail()` 发送；如果网站无法发送邮件，响应中会说明这一点，并建议安装 SMTP 插件。

## REST API 端点 {#rest-api-endpoints}

所有路由都需要管理员权限。

| 方法 | 路径 | 用途 |
| --- | --- | --- |
| POST | `/email-customizer/preview` | 用示例订单渲染一封邮件（`email_type`、`format`）。 |
| POST | `/email-customizer/send-test` | 把这封邮件发到您自己的地址。 |
| POST | `/email-customizer/logo` | 上传徽标（multipart `file`）。 |
| DELETE | `/email-customizer/logo` | 从邮件中移除徽标。 |
| GET | `/email-customizer/settings` | 读取设置。 |
| PUT / PATCH / POST | `/email-customizer/settings` | 更新设置。徽标只能通过它的上传路由设置。 |

## 权益限制 {#entitlement-limits}

该权益只是一个开关式的授权：没有 `email-customizer`，模块就保持锁定，WooCommerce 的邮件保持原来的样子。

---
id: privacy-and-data
title: 隐私与数据处理
description: Empora for WooCommerce 究竟发送哪些数据、发往哪些端点、在什么条件下发送，以及哪些数据永远不会离开您的网站。
keywords:
  - empora privacy
  - woocommerce gdpr
  - plugin data handling
  - third party endpoints
sidebar_position: 5
---

# 隐私与数据处理

本页与插件自身的隐私政策披露内容一致（权威版本随插件的 `readme.txt` 一起提供，也发布在 [empora.aoneahsan.com/privacy](https://empora.aoneahsan.com/privacy)）。原则是：**您的商店数据留在您的网站上**，除非您主动启用了会把数据发送到别处的集成。

## 哪些数据永远不会离开您的网站 {#what-never-leaves-your-site}

顾客个人数据、订单详情、商品目录和商店设置都保存在您自己的 WordPress 安装中，**永远不会**传输到作者的服务器。唯一会离开您网站的顾客或订单数据，是您通过自己开启的第三方集成主动推送出去的数据（例如把订单同步到 Klaviyo）。

## 1. 许可证激活与验证（仅限高级版） {#1-license-activation--validation-premium-only}

- **端点**：`https://empora-api.aoneahsan.com`
- **时间**：仅在管理员于 **Empora → 套餐**中激活许可证时，以及按计划重新验证时。
- **发送的数据**：许可证密钥、网站 URL、网站名称、WordPress 版本、WooCommerce 版本、PHP 版本和插件版本。
- **原因**：验证许可证，并确定此网站可以启用哪些高级模块。
- **退出方式**：不输入许可证密钥即可。没有密钥时，插件不会向这里发出任何请求，免费核心版也能完整使用。

## 2. 文件/媒体上传（仅限高级功能） {#2-file--media-uploads-premium-features-only}

- **端点**：`https://fileshub.zaions.com`
- **是什么**：FilesHub 是**由 Zaions 运营的姊妹产品**，与发布 Empora 的是同一个组织，不是第三方供应商。它保存高级模块生成或管理员上传的媒体文件，并为插件发送事务性邮件。
- **时间**：仅在管理员使用会上传媒体的功能时，例如 PDF 发票、礼品卡图片或导入/导出附件。免费核心版不会上传任何内容，也不会在后台上传任何内容。
- **发送的数据**：您选择上传的文件，以及一个用于识别网站的身份验证令牌。这条路径不会发送任何顾客记录或订单数据。
- **退出方式**：不要启用会上传文件的高级模块。这些模块默认处于关闭状态。

### 网站的白标页面和验证页面 {#the-websites-white-label-and-verify-pages}

这里说的是网站，不是插件。[白标页面](https://empora.aoneahsan.com/white-label)和[验证页面](https://empora.aoneahsan.com/verify-license)会在您的浏览器中向我们的许可服务获取价格、报价和许可证核验结果，因此您的 IP 地址和这些请求会到达该服务；开始结账会打开我们的付款页面，上面有转账信息，您通过 Wise 银行转账付款。网站的《[隐私政策](https://empora.aoneahsan.com/privacy)》（第 2.6 节）列出了白标买家的订单会保留哪些信息。

## 3. 各模块的第三方集成（默认关闭） {#3-per-module-third-party-integrations-off-by-default}

在您启用模块并配置凭据之前，这些集成都处于关闭状态。发送什么数据取决于具体模块：

| 集成 | 端点 | 数据 |
| --- | --- | --- |
| Square | `connect.squareup.com` | 商品和库存同步。 |
| Klaviyo | `a.klaviyo.com` | 顾客和订单事件。 |
| Google 商品信息与广告 | Google | 商品数据源同步。 |
| 多币种汇率 | exchangerate-api.com / openexchangerates.org | 仅货币代码列表，不含任何商店数据。 |
| 社交账号登录 | OAuth 服务商 | 顾客选择该方式时进行的标准 OAuth 握手。 |
| SMS | Twilio 等 | 短信正文和收件人的电话号码，仅在启用 SMS 时发送。 |

## 4. 遥测与分析 {#4-telemetry--analytics}

此版本**不包含**任何内置的使用情况分析。如果以后加入遥测，它将默认需要您主动选择加入，并会在这里和插件中说明。

## 5. 您连接到 Empora 账户的应用（添加之前处于关闭状态） {#5-apps-you-connect-to-your-empora-account-off-until-you-add-one}

这里说的是您的 Empora 账户，不是插件。[访问密钥](../developers/access-keys.md)、Claude 或 ChatGPT 等[已连接的助手](../developers/assistants.md)，以及 [Webhook 地址](../developers/webhooks.md)，只会收到您勾选的那部分账户内容：您的许可证、许可证已激活的网站、您的套餐，以及您的商店连接和“概览”中显示的合计数据。无论您勾选什么，许可证密钥、商店连接背后的 WooCommerce 密钥、银行卡信息以及任何关于您顾客的信息都永远不会发送。每一项都会把数据发送给运行它的一方：助手的开发商，或您自己的服务器。在您添加之前，它们都不存在；移除后会立即停止。

## GDPR/合规说明 {#gdpr--compliance-notes}

- 由于商店和顾客数据留在您的网站上，您仍然是这些数据的数据控制者。
- 当您启用某项集成时，该服务商对您发送给它的数据承担数据处理者（或其自身的数据控制者）的角色，请查看各服务商的条款。
- 请在您自己商店的隐私政策中写明所有已启用的集成，让您向顾客披露的内容与实际情况一致。

## 权威来源 {#canonical-sources}

- 插件隐私政策：随 `readme.txt` 一起提供，也发布在 [empora.aoneahsan.com/privacy](https://empora.aoneahsan.com/privacy)。
- 作者的隐私政策：[zaions.com/privacy](https://zaions.com/privacy)。

## 相关页面 {#related}

- [许可证 API](/reference/license-api)
- [常见问题](/faq)

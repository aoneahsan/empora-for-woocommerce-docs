---
id: setup
title: "设置白标部署"
description: "通过 Wise 转账付款后，白标版 Empora 如何准备：您提供域名和品牌，我们制作版本以及由您的安装提供的许可证文件。"
slug: /white-label/setup
sidebar_position: 3
last_update:
  date: 2026-11-14
keywords:
  - empora white label
  - white-label woocommerce plugin
  - white label setup
---

# 设置您的部署

这里的每一步都不需要您运行服务器。设置由我们完成；您只需把只有您才有的东西发给我们。

1. **您通过 Wise 转账付款**。付款按钮会在同一个标签页中打开我们的付款页面，上面有转账信息。您完成转账，并把转账参考号告诉我们；我们确认之后，许可服务会签发您的许可证，并通过邮件把密钥和证书发给您。
2. **您的品牌**。我们会发邮件向您收集产品名称、标志和配色，以及控制面板将要运行的域名。
3. **您的域名**。您把域名指向我们提供的地址。DNS 需要由您自己修改，我们无法代您操作。
4. **构建**。我们以您的品牌构建控制面板和插件，并把控制面板部署到您的域名上。
5. **许可证文件**。部署会提供 `/.well-known/empora-white-label-license.json`，其中写明您的许可证。此时，在[验证页面](https://empora.aoneahsan.com/verify-license)上核验该密钥，会显示为有效。

部署会在启动时以及访问者回到该标签页时检查自己的许可证。如果无法连接到我们的许可服务，它会继续正常运行，下次再检查；它永远不会因为离线而被关闭。

---
id: verify-a-licence
title: "核验 Empora 许可证"
description: "在验证页面上用证书上的密钥或其运行的域名核验白标版 Empora 许可证，并了解每种结果的含义。"
slug: /white-label/verify-a-licence
sidebar_position: 5
last_update:
  date: 2026-11-14
keywords:
  - empora white label
  - white-label woocommerce plugin
  - verify licence key
---

# 核验许可证

任何人都可以在[验证页面](https://empora.aoneahsan.com/verify-license)上核验白标部署。验证由我们的许可服务执行。

## 按密钥 {#by-key}

输入证书上的密钥。结果会是以下之一：

| 结果 | 含义 |
| --- | --- |
| 许可证有效 | 已付款、已设置并且有效 |
| 已付款，正在设置 | 付款已确认；部署尚未上线 |
| 已撤销 | 许可证的使用超出了其条款，已不再有效 |
| 没有使用此密钥的许可证 | 密钥格式正确，但无法识别 |
| 这不是 Empora 密钥的格式 | 这段文字根本不是密钥 |

## 按域名 {#by-domain}

输入部署运行所在的地址。我们的许可服务会读取 `https://<domain>/.well-known/empora-white-label-license.json`，并核验其中写明的密钥。结果会告诉您：该域名持有许可证、文件中写的是另一个域名的许可证、该域名没有提供文件，或者无法连接到该域名。

## 核验会显示什么 {#what-a-check-shows}

许可证的持有人、它的域名和部分、签发日期，以及更新截止日期。绝不显示邮箱、电话号码、价格或私钥。

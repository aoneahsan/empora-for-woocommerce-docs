---
id: configuring-modules
title: 配置模块
description: Empora for WooCommerce 的“模块”网格和统一的“设置”页面如何工作：启用、停用模块，并在各自的标签页中配置每个模块，所有设置保存在同一个设置存储中。
keywords:
  - configure woocommerce modules
  - empora settings
  - enable disable woocommerce features
sidebar_position: 4
---

# 配置模块

Empora 的配置集中在两个地方：**模块**网格（开启或关闭功能）和**设置**页面（配置已开启的功能）。

## 模块网格 {#the-modules-grid}

**Empora → 模块**按类别列出所有可用的模块，每个模块都有一个开关，点一下即可启用或停用。

- **免费核心模块**随时都可以开关。
- **高级模块**在许可证解锁后才会出现；如果某个模块显示为灰色，说明您的套餐不包含它（见[激活许可证](/getting-started/activating-your-license)）。

启用模块会立即注册它的钩子、REST 路由和所有前台功能。停用模块会注销这些内容，但不会删除您的数据。

## 统一的设置页面 {#the-unified-settings-page}

**Empora → 设置**把所有已启用模块的设置分别放在各自的标签页中。插件把模块设置集中在一起，查找起来更方便，在商店之间迁移也更容易。

配置一个模块：

1. 在**模块**网格中启用它。
2. 打开**设置**，选择它的标签页。
3. 调整选项，然后点击**保存**。

## 仪表盘卡片与待完成的配置 {#dashboard-cards-and-pending-configuration}

配置检查显示在 **Empora → 仪表盘卡片**中，也显示在 WordPress 仪表盘上。每一项的状态为 `ok` 或 `todo`：

- `todo` 表示某个必需的配置步骤（初始设置、安全常量、API 密钥等）还没有完成。
- 卡片会直接链接到需要修改的位置。

在商店中使用相关模块之前，请先处理完这些 `todo` 项。

## 新商店的操作顺序 {#order-of-operations-for-a-new-store}

1. 安装并启用插件（先安装 WooCommerce）。
2. 激活许可证（如果您有的话）。
3. 在**模块**网格中启用需要的模块，先从少量开始。
4. 在**设置**中逐一配置。
5. 处理**仪表盘卡片**中的所有 `todo` 项。
6. 在店面上核实效果。

## 数据与卸载 {#data-and-uninstalling}

停用模块会保留它的数据；以后重新启用，可以从上次停下的地方继续。删除插件同样会保留这些数据，除非您在 **Empora → 仪表盘卡片**中开启了**卸载时删除所有 Empora 数据**。使用这个开关之前，请先导出您想保留的内容。

## 下一步 {#next}

- [指南](/guides/product-filters)
- [问题排查](/troubleshooting)

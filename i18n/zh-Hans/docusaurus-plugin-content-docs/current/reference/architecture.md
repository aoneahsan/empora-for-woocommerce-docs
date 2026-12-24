---
id: architecture
title: "Empora 的构成：插件、应用与服务器"
sidebar_label: "架构"
description: "Empora 各部分如何配合：带有模块注册表和 React 管理界面的 WordPress 插件、控制面板网页应用，以及负责许可证和账单的 Laravel 服务器。"
keywords:
  - empora architecture
  - woocommerce plugin architecture
  - module registry
  - laravel license backend
sidebar_position: 2
---

# 架构

Empora 是一个小型生态。本页说明各部分如何配合，让开发者和懂技术的店主清楚什么运行在哪里。

## 三个组成部分 {#the-three-surfaces}

```mermaid
flowchart LR
  subgraph Store["您的 WooCommerce 网站"]
    Plugin["Empora 插件\n（免费核心版 + 高级模块）\nReact 管理界面"]
  end
  subgraph Cloud["由 Empora 托管"]
    Web["官网与控制面板\nempora.aoneahsan.com"]
    API["后端 API\nLaravel + Nova\n许可证 + 账单"]
  end
  Plugin -- "许可证激活/验证（HTTPS）" --> API
  Plugin -- "高级版更新检查（HTTPS）" --> API
  Web -- "登录、结账、许可证管理" --> API
  User["店主"] --> Plugin
  User --> Web
```

您只需要安装**插件**。**网页应用**和 **API** 是托管服务。

## 1. WordPress 插件 {#1-the-wordpress-plugin}

插件（`empora-for-woocommerce`）围绕**模块注册表**组织：

- 每项功能都位于 `includes/Modules/` 下自己的模块目录中（共 82 个模块）。
- 每个模块实现一个通用接口（`ModuleInterface` / `AbstractModule`），并注册到 `ModuleRegistry`。
- （在“模块”网格中）启用模块会注册它的钩子、REST 路由和前台功能；停用模块则会干净地注销它们，不会删除数据。
- 所有模块的设置都存放在同一个选项（`aiowc_module_settings`）中。
- **REST 层**（命名空间 `aiowc/v1`）提供各模块的端点，供 React 管理界面调用。
- **仪表盘**带有配置检查功能，会列出待完成的设置项（`ok` / `todo`）。
- **许可证**客户端向后端激活和验证许可证，并按权益控制高级模块的使用。
- 高级版的**更新程序**会向后端检查高级版是否有更新。

管理界面是一个嵌入 WordPress 管理后台的 **React** 应用（用 Vite 构建），与插件的 REST 端点通信。

## 2. 官网与控制面板网页应用 {#2-the-marketing--dashboard-web-app}

一个 **React 19 + Vite + TanStack Router** 应用（`empora.aoneahsan.com`），提供：

- 营销页面（首页、功能、价格、更新日志）。
- 文档和法律页面。
- 登录后使用的**控制面板**，用于管理您的许可证和已连接的商店。
- 一个工具页面，链接到 ZTools 上的免费实用工具。

**Capacitor** 封装层把同一份网页构建打包成 Android 应用（Android 项目已提交到代码库；这个应用只是网页体验外面的一层薄封装）。

其中用到了我们自己的两个软件包：[Strata Storage](/ecosystem/strata-storage) 保存应用在浏览器和手机上留存的数据，[Capacitor Auth Manager](/ecosystem/capacitor-auth-manager) 则让网页和 Android 应用只需一次调用就能使用 Google 登录按钮。

## 3. 后端 API {#3-the-backend-api}

一个 **Laravel 12 + Nova 5** 应用，提供：

- **身份验证**（只支持 Google 登录，以 Sanctum 会话或令牌的形式保持登录状态）。
- **许可证**的签发、激活、验证和停用。
- **订阅和权益**状态：许可证属于哪个套餐，因此能解锁哪些模块。
- 高级版插件的**更新**检查。
- 用于监控的**健康检查**端点。

具体端点见 [REST API](/reference/rest-api) 和[许可证 API](/reference/license-api) 参考。

## 共享包 {#shared-packages}

单体仓库中还包含共享的 TypeScript 包：UI 基础组件、身份验证辅助工具、可观测性、文件上传和共享类型。网页应用和插件管理界面都复用这些包，因此两者行为一致，又无需重复编写代码。

## 为什么使用模块注册表 {#why-a-module-registry}

正是注册表模式，让 Empora 既能“一体化”，又不会变成一个庞大的整体：商店只启用需要的部分，每个模块都可以单独测试，免费与高级的划分也在一个地方（权益）统一执行，而不是散落在整个代码库中。

## 相关页面 {#related}

- [REST API](/reference/rest-api)
- [许可证 API](/reference/license-api)

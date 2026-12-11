---
id: product-filters
title: 商品筛选指南
description: 为 WooCommerce 的商店页面和分类页面配置 Empora 的 AJAX 商品筛选：筛选类型、自定义分类法和店面中的位置。
keywords:
  - woocommerce ajax filters
  - woocommerce product filters
  - filter by attribute woocommerce
sidebar_position: 1
---

# 商品筛选指南

商品筛选是一个**免费核心版**模块，为您的商店页面和分类页面加入 AJAX 筛选：顾客缩小商品范围时，结果会即时更新，无需重新加载整个页面。

## 启用模块 {#enable-it}

1. **Empora → 模块** → 把**商品筛选**切换为开启。
2. **Empora → 设置 → 商品筛选**。

## 选择筛选类型 {#choose-filter-types}

可以启用的常见筛选类型：

- **价格**：滑块或区间输入。
- **属性**：任何 WooCommerce 商品属性（颜色、尺寸、材质……）。
- **分类**和**标签**。
- **评分**：按评价分数筛选。
- **自定义分类法**：注册您自己的分类法，并按它们筛选。

只启用对您的商品目录真正有用的筛选项；筛选项太多，反而会拖慢顾客。

## 位置 {#placement}

筛选项显示在商店和分类的归档页面上。根据您的主题，可以把筛选面板放在侧边栏的小工具区域，或放在商品网格上方。该模块挂接到 WooCommerce 的标准归档模板，因此大多数制作良好的主题无需修改即可使用。

## 性能说明 {#performance-notes}

- 筛选通过 **AJAX** 完成，因此只有商品网格会重新渲染。
- 对于非常大的商品目录，宜少用筛选项，只保留最有区分度的，并依靠商品上真正设置了的属性。
- 如果您希望在结构化筛选之外还有模糊商品搜索，可以搭配高级模块**智能搜索**。

## 常见问题 {#common-pitfalls}

| 症状 | 解决方法 |
|---|---|
| 某个筛选项没有任何选项 | 该属性或分类法下还没有任何值被分配给商品。请先为商品分配这些值。 |
| 筛选项不显示 | 主题覆盖了 WooCommerce 归档模板。请检查主题对 WooCommerce 模板的覆盖。 |
| 结果看起来是旧的 | 页面缓存在提供旧的商品网格。请把归档页的 AJAX 端点排除在整页缓存之外。 |

## 相关页面 {#related}

- [免费核心模块](/modules/free-core)
- [配置模块](/modules/configuring-modules)

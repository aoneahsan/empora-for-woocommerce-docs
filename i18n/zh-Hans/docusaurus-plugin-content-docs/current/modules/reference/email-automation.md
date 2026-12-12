---
id: email-automation
title: "邮件与自动化"
description: "定制事务邮件模板，并运行工作流，借助规则、延迟和操作，对订单、顾客、购物车和库存事件作出响应。"
keywords:
  - woocommerce email templates
  - marketing automation
  - order email workflow
  - email branding
format: md
---
## 目标 {#goal}

为店主提供可定制的邮件模板和自动化工作流，用于与顾客保持互动，类似 AutomateWoo。

## 权益键 {#entitlement-key}

`email_automation`

## 可用套餐 {#available-plans}

- Professional
- Business
- Enterprise

## 功能 {#features}

### 邮件模板系统 {#email-template-system}

- 品牌资料定制：
  - 徽标、颜色（主色、辅色、文字、背景）
  - 排版（字体、页脚文字）
  - 社交媒体链接（Facebook、Twitter、Instagram、LinkedIn、YouTube、Pinterest）
  - 自定义 CSS
- 模板编辑器：
  - 主题行、标题、正文（HTML + 纯文本）
  - 动态占位符，支持实时预览
  - 发送测试邮件
- 覆盖 WooCommerce 邮件：
  - 开关：事务邮件是否使用自定义模板
  - 支持订单邮件、顾客邮件和系统邮件

### 工作流引擎 {#workflow-engine}

- 可视化工作流构建器
- 触发器：
  - 订单事件（已创建、处理中、已完成、已取消、已退款、保留）
  - 顾客事件（注册、首次下单）
  - 弃购
  - 重新到货
- 条件/规则：
  - 顾客角色、订单总额、购物车小计
  - 订单中的商品/分类/标签
  - 货币、收货/账单国家
  - 首次购买的顾客、订单数、累计消费
  - 匹配方式：ALL 或 ANY
- 操作：
  - 发送邮件（给顾客、管理员或自定义收件人）
  - 添加/移除顾客标签
  - 添加顾客/订单备注
  - 创建优惠券（百分比折扣、固定购物车折扣、固定商品折扣）
  - 延迟（分钟、小时、天）
  - 更改订单状态

### 弃购挽回 {#abandoned-cart-recovery}

- 自动检测购物车（无操作 60 分钟以上）
- 按会话、用户和邮箱地址跟踪购物车
- 挽回工作流触发器
- 挽回状态跟踪

### 后台任务 {#background-jobs}

- `aiowc_ea_detect_abandoned_carts`：每 15 分钟
- `aiowc_ea_run_workflow_action`：执行延迟的操作
- `aiowc_ea_cleanup_logs`：每天清理日志（保留 30 天）

## 数据库表 {#database-tables}

| 表 | 用途 |
| --- | --- |
| `aiowc_email_brand_profile` | 品牌样式配置 |
| `aiowc_email_templates` | 邮件模板内容 |
| `aiowc_workflows` | 工作流定义 |
| `aiowc_workflow_logs` | 执行历史 |
| `aiowc_abandoned_carts` | 购物车跟踪 |
| `aiowc_workflow_executions` | 幂等性跟踪 |

## 管理界面 {#admin-ui}

### 标签页 {#tabs}

1. **模板**：品牌资料编辑器、模板列表/编辑器、预览
2. **工作流**：工作流列表、可视化构建器（触发器、规则、操作）
3. **日志**：执行历史，支持筛选和详情查看
4. **诊断**：系统健康检查、清理工具

## REST API 端点 {#rest-api-endpoints}

| 方法 | 端点 | 说明 |
| --- | --- | --- |
| GET | `/email-automation/overview` | 仪表盘统计数据 |
| GET/PUT | `/email-automation/brand-profile` | 品牌设置 |
| GET | `/email-automation/templates` | 列出模板 |
| GET/PUT | `/email-automation/templates/:id` | 单个模板 |
| POST | `/email-automation/templates/:id/reset` | 恢复为默认 |
| GET/POST | `/email-automation/workflows` | 列出/创建工作流 |
| GET/PUT/DELETE | `/email-automation/workflows/:id` | 单个工作流 |
| POST | `/email-automation/workflows/:id/toggle` | 启用/停用 |
| POST | `/email-automation/workflows/:id/duplicate` | 复制工作流 |
| GET | `/email-automation/logs` | 分页日志 |
| GET | `/email-automation/logs/:id` | 单条日志详情 |
| POST | `/email-automation/preview` | 预览邮件 HTML |
| POST | `/email-automation/send-test` | 发送测试邮件 |
| GET | `/email-automation/diagnostics` | 健康检查 |
| POST | `/email-automation/cleanup` | 手动清理 |

## 文件结构 {#file-structure}

```
includes/Modules/EmailAutomation/
├── EmailAutomationModule.php
├── Schema/DatabaseSchema.php
├── DTO/
│   ├── BrandProfile.php
│   ├── EmailTemplate.php
│   ├── Workflow.php
│   ├── WorkflowAction.php
│   ├── WorkflowRule.php
│   └── WorkflowLog.php
├── Repository/
│   ├── BrandProfileRepository.php
│   ├── EmailTemplateRepository.php
│   ├── WorkflowRepository.php
│   ├── WorkflowLogRepository.php
│   └── AbandonedCartRepository.php
├── Service/
│   ├── EmailRenderer.php
│   ├── TemplateOverrideService.php
│   ├── PlaceholderResolver.php
│   ├── TriggerRegistry.php
│   ├── RuleEvaluator.php
│   ├── ActionExecutor.php
│   ├── WorkflowEngine.php
│   ├── IdempotencyService.php
│   ├── AbandonedCartDetector.php
│   └── DiagnosticsService.php
├── Rest/EmailAutomationRest.php
├── Frontend/EmailPreviewHandler.php
└── Jobs/
    ├── AbandonedCartDetectorJob.php
    ├── WorkflowRunnerJob.php
    └── LogCleanupJob.php
```

## 可观测性事件 {#observability-events}

| 事件 | 属性 |
| --- | --- |
| `email_template_updated` | templateKey |
| `email_test_sent` | templateKey, recipient |
| `workflow_created` | triggerType, actionsCount |
| `workflow_toggled` | workflowId, enabled |
| `workflow_trigger_fired` | triggerType, workflowId |
| `workflow_action_executed` | actionType, success |
| `abandoned_cart_detected` | cartTotal, hasEmail |

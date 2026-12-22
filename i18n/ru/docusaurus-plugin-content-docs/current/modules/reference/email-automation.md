---
id: email-automation
title: "Письма и автоматизации"
description: "Настраивайте шаблоны транзакционных писем и процессы, которые реагируют на события заказов, покупателей, корзин и запасов: правила, задержки, действия."
keywords:
  - woocommerce email templates
  - marketing automation
  - order email workflow
  - email branding
format: md
---
## Цель {#goal}

Дать владельцам магазинов настраиваемые шаблоны писем и автоматические процессы для работы с покупателями, похожие на AutomateWoo.

## Ключ права {#entitlement-key}

`email_automation`

## Тарифы {#available-plans}

- Business
- Enterprise

## Возможности {#features}

### Система шаблонов писем {#email-template-system}

- Настройка профиля бренда:
  - Логотип, цвета (основной, дополнительный, текст, фон)
  - Типографика (семейство шрифтов, текст подвала)
  - Ссылки на соцсети (Facebook, Twitter, Instagram, LinkedIn, YouTube, Pinterest)
  - Собственный CSS
- Редактор шаблонов:
  - Тема, заголовок, текст письма (HTML и обычный текст)
  - Динамические подстановки с живым предпросмотром
  - Отправка пробного письма
- Замена писем WooCommerce:
  - Переключатель, который включает свои шаблоны для транзакционных писем
  - Поддержка писем о заказах, писем покупателям и системных писем

### Процессы {#workflow-engine}

- Визуальный конструктор процессов
- Триггеры:
  - События заказа (создан, обрабатывается, выполнен, отменён, возмещён, на удержании)
  - События покупателя (регистрация, первый заказ)
  - Корзина брошена
  - Снова в наличии
- Условия и правила:
  - Роль покупателя, сумма заказа, промежуточный итог корзины
  - Товар, категория или метка в заказе
  - Валюта, страна доставки или оплаты
  - Новый покупатель, число заказов, всего потрачено
  - Тип совпадения: ВСЕ или ЛЮБОЕ
- Действия:
  - Отправить письмо (покупателю, администратору или на указанный адрес)
  - Добавить или снять метку покупателя
  - Добавить заметку о покупателе или заказе
  - Создать купон (процент, фиксированная скидка на корзину, фиксированная скидка на товар)
  - Задержка (минуты, часы, дни)
  - Изменить статус заказа

### Возврат брошенных корзин {#abandoned-cart-recovery}

- Автоматическое обнаружение корзин (60 и более минут бездействия)
- Отслеживание корзины по сеансу, пользователю и email
- Триггеры процессов возврата
- Отслеживание статуса возврата

### Фоновые задачи {#background-jobs}

- `aiowc_ea_detect_abandoned_carts` — каждые 15 минут
- `aiowc_ea_run_workflow_action` — отложенное выполнение действия
- `aiowc_ea_cleanup_logs` — ежедневная очистка журналов (хранение 30 дней)

## Таблицы базы данных {#database-tables}

| Таблица | Назначение |
| --- | --- |
| `aiowc_email_brand_profile` | Настройка оформления бренда |
| `aiowc_email_templates` | Содержимое шаблонов писем |
| `aiowc_workflows` | Описания процессов |
| `aiowc_workflow_logs` | История выполнения |
| `aiowc_abandoned_carts` | Отслеживание корзин |
| `aiowc_workflow_executions` | Защита от повторного выполнения |

## Интерфейс в админке {#admin-ui}

### Вкладки {#tabs}

1. **Шаблоны** — профиль бренда, список и редактор шаблонов, предпросмотр
2. **Процессы** — список процессов, визуальный конструктор (триггер, правила, действия)
3. **Журналы** — история выполнения с фильтрами и подробностями
4. **Диагностика** — проверка состояния системы, инструменты очистки

## Эндпоинты REST API {#rest-api-endpoints}

| Метод | Эндпоинт | Описание |
| --- | --- | --- |
| GET | `/email-automation/overview` | Статистика для консоли |
| GET/PUT | `/email-automation/brand-profile` | Настройки бренда |
| GET | `/email-automation/templates` | Список шаблонов |
| GET/PUT | `/email-automation/templates/:id` | Один шаблон |
| POST | `/email-automation/templates/:id/reset` | Вернуть исходный вид |
| GET/POST | `/email-automation/workflows` | Список процессов и создание |
| GET/PUT/DELETE | `/email-automation/workflows/:id` | Один процесс |
| POST | `/email-automation/workflows/:id/toggle` | Включить или выключить |
| POST | `/email-automation/workflows/:id/duplicate` | Скопировать процесс |
| GET | `/email-automation/logs` | Журналы с разбивкой на страницы |
| GET | `/email-automation/logs/:id` | Одна запись журнала |
| POST | `/email-automation/preview` | Предпросмотр HTML письма |
| POST | `/email-automation/send-test` | Отправить пробное письмо |
| GET | `/email-automation/diagnostics` | Проверки состояния |
| POST | `/email-automation/cleanup` | Ручная очистка |

## Структура файлов {#file-structure}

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

## События наблюдаемости {#observability-events}

| Событие | Свойства |
| --- | --- |
| `email_template_updated` | templateKey |
| `email_test_sent` | templateKey, recipient |
| `workflow_created` | triggerType, actionsCount |
| `workflow_toggled` | workflowId, enabled |
| `workflow_trigger_fired` | triggerType, workflowId |
| `workflow_action_executed` | actionType, success |
| `abandoned_cart_detected` | cartTotal, hasEmail |

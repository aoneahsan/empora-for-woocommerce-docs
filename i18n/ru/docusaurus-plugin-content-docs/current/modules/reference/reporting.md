---
id: reporting
title: "Расширенные отчёты и аналитика"
description: "Отчёты о продажах, покупателях и запасах сверх стандартных WooCommerce, регулярные снимки, экспорт и отправка отчёта по почте по расписанию."
keywords:
  - woocommerce reports
  - sales analytics
  - scheduled report email
  - inventory report
format: md
---
## Цель {#goal}

Отчёты о продажах, покупателях и запасах — больше, чем WooCommerce показывает сам, — регулярные снимки, чтобы динамика не терялась, экспорт и отправка отчёта по почте по расписанию.

## Уровень и право {#tier-and-entitlement}

| Поле | Значение |
| --- | --- |
| Уровень | Премиум |
| Ключ права | `reporting` |
| Вкладка в админке | `reporting` |
| Ключ модуля | `reporting` |
| Префикс настроек | `aiowc_rep_` |

Хуки регистрируются, только когда `aiowc_module_enabled_reporting` истинна и лицензия даёт право `reporting`.

## Отчёты {#reports}

Цифры дают три сервиса: `SalesReportService`, `CustomerReportService` и `InventoryReportService`. Экспорт знает одиннадцать типов отчётов:

| Группа | Типы отчётов |
| --- | --- |
| Продажи | `sales_overview`, `revenue_by_period`, `top_products`, `top_categories` |
| Покупатели | `new_customers`, `customer_ltv`, `customer_segments` |
| Запасы | `low_stock`, `out_of_stock`, `stock_value`, `stock_movement` |

Эндпоинты продаж и покупателей принимают `start_date`, `end_date` и `group_by`; эндпоинт запасов — порог остатка `threshold`.

## Форматы экспорта: что происходит на самом деле {#export-formats--what-actually-happens}

`Service/ExportService.php` собирает для выбранного отчёта таблицу HTML, а затем:

- Если доступен класс `TCPDF`, выводит из этого HTML альбомный PDF формата A4.
- Если нет, возвращает сам HTML, чтобы клиент распечатал его в PDF.

**TCPDF не входит в зависимости плагина.** Его нет ни в `composer.json`, ни среди поставляемых библиотек, и манифест модуля отмечает пробел: `missing classes: TCPDF`. Поэтому в обычной установке экспорт в PDF возвращает HTML для печати, а не файл PDF. Если TCPDF на сайте установлен отдельно, создаётся PDF.

## Настройки {#settings}

Читаются через `ModuleSettings` с префиксом `aiowc_rep_`; значения по умолчанию — `ReportingModule::DEFAULTS`.

| Настройка | По умолчанию | Значение |
| --- | --- | --- |
| `snapshot_frequency` | `daily` | Как часто делается снимок |
| `email_reports` | `false` | Отправлять ли отчёты по почте по расписанию |
| `default_date_range` | `30` | За сколько дней отчёт, если период не указан |
| `currency_display` | `symbol` | Показывать у сумм символ валюты или её код |
| `cleanup_days` | `90` | С какого возраста удаляются рабочие данные отчётов |
| `snapshot_retention` | `365` | Сколько дней хранятся снимки |

## Экран в админке {#admin-screen}

Вкладка админки `reporting`. На ней отчёты о продажах, покупателях и запасах за выбранный период, расписания писем и форма настроек.

Модуль также добавляет в консоль WordPress карточку **Обзор магазина** через общий `DashboardCardRegistry` плагина. Хуком `wp_dashboard_setup` и проверкой прав ведает реестр; модуль даёт только карточку.

## Схема базы данных {#database-schema}

Создаётся через `Schema/DatabaseSchema.php` для версии схемы `1.0.0`.

| Таблица | Что хранит |
| --- | --- |
| `{prefix}aiowc_report_snapshots` | Регулярные снимки цифр отчётов |
| `{prefix}aiowc_report_schedules` | Отчёты по почте: тип, частота, получатели и формат |

## REST-эндпоинты {#rest-endpoints}

Пространство имён `aiowc/v1`. Все ответы приходят в общей обёртке.

### Отчёты {#reports-1}

Права: просмотр.

| Метод | Путь | Назначение | Обязательные аргументы |
| --- | --- | --- | --- |
| GET | `/reporting/sales` | Цифры продаж за `start_date`–`end_date` с группировкой по `group_by` | — |
| GET | `/reporting/customers` | Цифры по покупателям с теми же параметрами | — |
| GET | `/reporting/inventory` | Цифры по запасам при пороге остатка `threshold` | — |

### Экспорт и расписания {#export-and-schedules}

Права: управление.

| Метод | Путь | Назначение | Обязательные аргументы |
| --- | --- | --- | --- |
| GET | `/reporting/export` | Выгрузить один `report_type` в формате `format`; период необязателен | `report_type` |
| GET | `/reporting/schedules` | Список расписаний писем | — |
| POST | `/reporting/schedules` | Создать расписание; принимает также `frequency` и `format` | `report_type`, `recipients` |
| DELETE | `/reporting/schedules/{id}` | Удалить расписание | — |
| GET | `/reporting/settings` | Прочитать настройки | — |
| PUT / PATCH / POST | `/reporting/settings` | Обновить настройки | — |

Эндпоинта для изменения расписания нет: его нужно удалить и создать заново.

## Интеграция с WooCommerce и WordPress {#woocommerce-and-wordpress-integration}

Модуль не регистрирует хуков витрины, шорткодов и блоков. Он читает данные заказов и товаров WooCommerce через сервисы отчётов и добавляет карточку в консоль, описанную выше.

## Фоновые задачи {#background-jobs}

Все три выполняет Action Scheduler в группе `aiowc` с постоянными интервалами, которые заданы константами в задачах, а не настройками.

| Хук | Интервал | Назначение |
| --- | --- | --- |
| `aiowc_report_snapshot` | 6 часов (21 600 с) | Записывает строку снимка |
| `aiowc_report_email` | 1 час (3600 с) | Отправляет отчёты, которым пришло время |
| `aiowc_report_cleanup` | 24 часа (86 400 с) | Удаляет снимки и рабочие данные старше срока хранения |

Настройка `snapshot_frequency` описывает задуманную частоту; сама задача снимков повторяется с указанным выше постоянным интервалом в 6 часов.

## Ограничения по лицензии {#entitlement-limits}

Право `reporting` открывает модуль целиком. Ограничений на число запусков, расписаний и строк снимков в коде модуля нет; срок хранения задают `cleanup_days` и `snapshot_retention`.

## Другие страницы по теме {#related-documentation}

- [Архитектура модулей](/reference/architecture)

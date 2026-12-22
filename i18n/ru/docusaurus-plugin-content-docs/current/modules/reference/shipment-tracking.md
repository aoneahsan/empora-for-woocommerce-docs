---
id: shipment-tracking
title: "Отслеживание отправлений"
description: "Добавьте трек-номер к заказу WooCommerce и покажите покупателю ссылку на отслеживание в письмах, на странице благодарности и в личном кабинете."
keywords:
  - woocommerce shipment tracking
  - tracking number
  - carrier tracking
  - order tracking
format: md
---
## Обзор {#overview}

Модуль «Отслеживание отправлений» позволяет добавлять к заказам WooCommerce данные отслеживания и автоматически показывать покупателям ссылки в письмах и в личном кабинете.

## Возможности {#features}

### Основные возможности {#core-features}

- **Несколько отправлений**: можно добавить к заказу несколько записей отслеживания
- **Встроенные службы доставки**: готовые URL отслеживания крупных перевозчиков (FedEx, UPS, USPS, DHL и других)
- **Свои службы доставки**: можно добавить собственные со своими шаблонами URL отслеживания
- **Письма**: данные отслеживания автоматически попадают в письма WooCommerce о заказе
- **Личный кабинет**: данные отслеживания видны на странице заказа покупателя
- **Страница «Заказ принят»**: отслеживание видно на странице благодарности

### Возможности в админке {#admin-features}

- **Панель заказа**: панель «Отслеживание отправлений» на экране редактирования заказа, под адресом доставки (совместима с HPOS)
- **Страница в админке**: общее управление на 4 вкладках:
  - **Обзор**: статистика и недавняя активность
  - **Службы доставки**: управление стандартными и своими службами
  - **Настройки**: письма и отображение
  - **Диагностика**: проверки состояния и обслуживание

## Структура файлов {#file-structure}

```
includes/Modules/ShipmentTracking/
├── ShipmentTrackingModule.php          # Main module entry point
├── Schema/
│   └── DatabaseSchema.php              # Database table schema
├── DTO/
│   └── TrackingEntry.php               # Tracking entry data structure
├── Repository/
│   └── TrackingRepository.php          # CRUD operations for tracking entries
├── Service/
│   ├── ProviderRegistry.php            # Provider management and URL building
│   ├── TrackingService.php             # Business logic
│   └── DiagnosticsService.php          # Health checks
├── Frontend/
│   ├── EmailHandler.php                # Email injection
│   └── AccountHandler.php              # My Account display
├── Admin/
│   └── OrderMetaBox.php                # Order edit screen panel
├── Jobs/
│   └── TrackingCleanupJob.php          # Cleanup orphaned entries
└── Rest/
    └── ShipmentTrackingRest.php        # REST API endpoints
```

## Схема базы данных {#database-schema}

### Таблица: `{prefix}aiowc_shipment_tracking_entries` {#table-prefixaiowc_shipment_tracking_entries}

| Столбец | Тип | Описание |
| --- | --- | --- |
| `id` | BIGINT PK | Автоинкремент |
| `order_id` | BIGINT | Идентификатор заказа WC (с индексом) |
| `provider_key` | VARCHAR(50) | Слаг службы доставки (например, 'fedex') |
| `provider_name` | VARCHAR(100) | Отображаемое название |
| `tracking_number` | VARCHAR(100) | Трек-номер |
| `tracking_url` | VARCHAR(500) NULL | Свой URL (заменяет URL службы по умолчанию) |
| `shipped_at` | DATETIME NULL | Дата отправки |
| `created_at` | DATETIME | Когда создана запись |
| `updated_at` | DATETIME | Когда изменена |

## Службы доставки по умолчанию {#default-shipping-providers}

| Служба доставки | Ключ | URL отслеживания |
| --- | --- | --- |
| FedEx | `fedex` | `https://www.fedex.com/fedextrack/?trknbr={tracking_number}` |
| UPS | `ups` | `https://www.ups.com/track?tracknum={tracking_number}` |
| USPS | `usps` | `https://tools.usps.com/go/TrackConfirmAction?tLabels={tracking_number}` |
| DHL | `dhl` | `https://www.dhl.com/en/express/tracking.html?AWB={tracking_number}` |
| DHL eCommerce | `dhl_ecommerce` | `https://webtrack.dhlecs.com/orders?trackingNumber={tracking_number}` |
| Royal Mail | `royal_mail` | `https://www.royalmail.com/track-your-item#/tracking-results/{tracking_number}` |
| Australia Post | `australia_post` | `https://auspost.com.au/mypost/track/#/details/{tracking_number}` |
| Canada Post | `canada_post` | `https://www.canadapost-postescanada.ca/track-reperage/en#/search?searchFor={tracking_number}` |
| Deutsche Post | `deutsche_post` | `https://www.deutschepost.de/sendung/simpleQuery.html?locale=en_GB&form.sendungsnummer={tracking_number}` |
| Aramex | `aramex` | `https://www.aramex.com/track/shipments?ShipmentNumber={tracking_number}` |

## Эндпоинты REST API {#rest-api-endpoints}

Все эндпоинты требуют права `manage_woocommerce`.

### Настройки {#settings}

| Метод | Эндпоинт | Описание |
| --- | --- | --- |
| GET | `/aiowc/v1/shipment-tracking/settings` | Получить настройки модуля |
| PUT | `/aiowc/v1/shipment-tracking/settings` | Обновить настройки |

### Службы доставки {#providers}

| Метод | Эндпоинт | Описание |
| --- | --- | --- |
| GET | `/aiowc/v1/shipment-tracking/providers` | Список всех служб |
| POST | `/aiowc/v1/shipment-tracking/providers` | Добавить свою службу |
| PUT | `/aiowc/v1/shipment-tracking/providers/{key}` | Обновить службу |
| DELETE | `/aiowc/v1/shipment-tracking/providers/{key}` | Удалить свою службу |
| POST | `/aiowc/v1/shipment-tracking/providers/{key}/toggle` | Включить или выключить службу |

### Статистика и диагностика {#statistics--diagnostics}

| Метод | Эндпоинт | Описание |
| --- | --- | --- |
| GET | `/aiowc/v1/shipment-tracking/statistics` | Статистика для обзора |
| GET | `/aiowc/v1/shipment-tracking/diagnostics` | Проверка состояния |
| POST | `/aiowc/v1/shipment-tracking/cleanup` | Запустить задачу очистки |

### Записи отслеживания {#tracking-entries}

| Метод | Эндпоинт | Описание |
| --- | --- | --- |
| GET | `/aiowc/v1/shipment-tracking/orders/{orderId}/entries` | Получить записи заказа |
| POST | `/aiowc/v1/shipment-tracking/orders/{orderId}/entries` | Добавить запись отслеживания |
| GET | `/aiowc/v1/shipment-tracking/entries/{id}` | Получить одну запись |
| PUT | `/aiowc/v1/shipment-tracking/entries/{id}` | Обновить запись |
| DELETE | `/aiowc/v1/shipment-tracking/entries/{id}` | Удалить запись |
| GET | `/aiowc/v1/shipment-tracking/entries/recent` | Получить недавние записи |

## Настройки {#settings-1}

### Настройки писем {#email-settings}

- **Письмо о выполненном заказе**: включать отслеживание в письмо о выполнении заказа
- **Письмо об отправленном заказе**: включать отслеживание в письмо об отправке (если используется статус «отправлен»)
- **Письмо о заказе в обработке**: включать отслеживание в письмо об обработке заказа

### Настройки отображения {#display-settings}

- **Показывать в заказе**: показывать отслеживание на странице заказа в личном кабинете
- **Показывать в письмах о заказе**: показывать данные отслеживания в письмах
- **Показывать логотип службы**: показывать логотипы служб доставки, если они есть
- **Формат даты**: как показывать дату отправки

## Как пользоваться {#usage}

### Добавить отслеживание в админке {#adding-tracking-from-admin}

1. Откройте WooCommerce > Заказы
2. Откройте заказ для редактирования
3. Найдите панель «Отслеживание отправлений» под адресом доставки
4. Выберите службу доставки, введите трек-номер и, если нужно, дату отправки
5. Нажмите «Добавить отслеживание»

### Что видит покупатель {#viewing-tracking-as-customer}

Покупатель видит данные отслеживания:

- В письмах о подтверждении и выполнении заказа
- На странице благодарности после оформления
- В личном кабинете > Заказы > Просмотр заказа

## Хуки WooCommerce {#woocommerce-hooks}

### Письма {#email-integration}

```php
// Add tracking to order emails
add_action('woocommerce_email_after_order_table', [$this, 'displayTrackingInEmail']);
```

### Личный кабинет {#account-page-integration}

```php
// Display on order view page
add_action('woocommerce_order_details_after_order_table', [$this, 'displayTrackingOnOrderView']);

// Display on thank you page
add_action('woocommerce_thankyou', [$this, 'displayTrackingOnThankYou']);
```

## Совместимость с HPOS {#hpos-compatibility}

Модуль полностью совместим с высокопроизводительным хранилищем заказов WooCommerce (HPOS):

- Использует `$order->get_meta()` и `$order->update_meta_data()` вместо функций метаполей записей
- Использует хуки-действия вместо `add_meta_box()` на экране редактирования заказа

## Фоновые задачи {#background-jobs}

### Задача очистки отслеживания {#tracking-cleanup-job}

- **Хук**: `aiowc_shipment_tracking_cleanup`
- **Расписание**: ежедневно
- **Назначение**: удаляет осиротевшие записи (записи удалённых заказов)

## События наблюдаемости {#observability-events}

| Событие | Описание |
| --- | --- |
| `shipment_tracking_page_viewed` | Администратор открыл страницу отслеживания |
| `shipment_tracking_settings_saved` | Настройки обновлены |
| `shipment_tracking_entry_added` | Запись отслеживания добавлена |
| `shipment_tracking_entry_updated` | Запись отслеживания обновлена |
| `shipment_tracking_entry_deleted` | Запись отслеживания удалена |
| `shipment_tracking_provider_added` | Своя служба доставки добавлена |
| `shipment_tracking_provider_deleted` | Своя служба доставки удалена |
| `shipment_tracking_provider_toggled` | Служба доставки включена или выключена |
| `shipment_tracking_cleanup_run` | Задача очистки выполнена |
| `shipment_tracking_diagnostics_run` | Проверка диагностики выполнена |

## Другие страницы по теме {#related-documentation}

- [Архитектура модулей](/reference/architecture)

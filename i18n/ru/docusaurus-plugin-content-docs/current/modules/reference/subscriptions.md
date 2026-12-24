---
id: subscriptions
title: "Подписки: регулярные платежи WooCommerce"
sidebar_label: "Подписки"
description: "Регулярные платежи: пробный период, плата за подключение, продления по расписанию, записанные повторы, проверка статусов и управление для покупателя."
keywords:
  - woocommerce subscriptions
  - recurring payments
  - subscription renewals
  - payment retries
format: md
---
## Обзор {#overview}

«Подписки» добавляют тип товара «подписка» и всё, что поддерживает регулярный платёж: период и интервал оплаты, необязательные пробный период и плата за подключение и дату следующего платежа, по которой работает задача продления.

Продление создаёт новый заказ WooCommerce и списывает оплату по сохранённому токену шлюза. Если списать не удалось, подписка не прекращается сразу: **график повторов** делает новые попытки, и у каждой записаны результат и ответ шлюза, поэтому у сбоя есть история, а не один исход.

Каждая смена статуса пишется в отдельный журнал с причиной и тем, кто её сделал, а переходы между статусами проходят проверку, а не выполняются как угодно.

Покупатели управляют своими подписками из личного кабинета: отменяют, приостанавливают, возобновляют и меняют платёжный адрес или адрес доставки у действующей подписки.

Модуль нужен магазинам, которые продают что угодно на регулярной основе.

## Доступность {#availability}

| Параметр | Значение |
| --- | --- |
| Ключ модуля | `subscriptions` |
| Уровень | Премиум |
| Ключ права | `subscriptions` |
| Вкладка в админке | `subscriptions` |
| Опция включения | `aiowc_module_enabled_subscriptions` (выключена, пока вы её не включите) |
| Пространство имён REST | `aiowc/v1` |
| Тип товара | Подписка |

При включении модуль создаёт четыре таблицы, описанные ниже, и планирует свои задачи.

`registerHooks()` сам лицензию не проверяет: реестр модулей проверяет право централизованно. Он регистрирует тип товара, витрину, задачи и триггеры автоматизации писем.

## Настройки {#settings}

Константы `DEFAULTS` в этом модуле нет. Настройки читаются и записываются через `GET`/`PUT /subscriptions/settings`.

## Подписка {#the-subscription}

| Поле | Значение |
| --- | --- |
| `status` | На какой она стадии. При создании `pending`. |
| `parent_order_id`, `last_order_id` | Заказ, который её создал, и последнее продление. |
| `start_date`, `trial_end_date`, `next_payment_date`, `end_date` | Расписание. |
| `billing_period`, `billing_interval` | По умолчанию `month` каждые `1`, поэтому «раз в 3 месяца» — это период и интервал. |
| `recurring_total`, `recurring_tax`, `recurring_shipping` | Сколько списывается регулярно, отдельно от платы за подключение. |
| `signup_fee` | Берётся один раз, в начале. |
| `payment_method`, `payment_token` | Шлюз и **его токен** — не данные карты. |
| `billing_address`, `shipping_address` | Хранятся в подписке, поэтому изменение действует на будущие продления и не затрагивает прошлые заказы. |
| `requires_manual_renewal` | Ставится, если шлюз не может списывать автоматически. |
| `retry_count` | Сколько было повторных попыток. |

Хранить `payment_token` вместо данных карты — правильно: токен выдал шлюз, а плагин никогда не хранит само платёжное средство.

## Продления и повторы {#renewals-and-retries}

Задача продления создаёт заказ и списывает оплату. При неудаче в дело вступает таблица повторов: у каждой попытки записаны номер, когда она назначена и сделана, результат и ответ шлюза.

`requires_manual_renewal` — честный запасной выход: шлюз, который не умеет списывать по токену, не может брать оплату автоматически, и подписка прямо об этом говорит, а не отказывает молча каждый период.

Продлить подписку можно и принудительно из админки, через `POST /subscriptions/{id}/force-renewal`: так администратор восстанавливает подписку вручную.

## Статусы {#status-handling}

Переходы проверяет фильтр `aiowc_subscription_can_transition`, поэтому магазин может запретить переход, который не допускают его правила. Каждое изменение пишет в журнал статусов строку со старым и новым статусом, причиной и тем, кто его сделал.

Способы оплаты подписки можно отфильтровать через `aiowc_subscription_filter_payment_gateways`, и сам модуль фильтрует `woocommerce_available_payment_gateways`, поэтому шлюз, который не поддерживает регулярные платежи, при покупке подписки не предлагается.

## Отчёты {#reporting}

`GET /subscriptions/overview` вычисляет по всем подпискам **ежемесячную регулярную выручку** и **долю оттока** — отменённые к сумме отменённых и действующих, — а также число подписок по статусам. Это настоящий отчёт по данным, а не подсчёт строк.

## Экран в админке {#admin-screen}

На вкладке **Подписки** видны список подписок и обзор с MRR и оттоком; здесь подписку отменяют, приостанавливают, возобновляют, переносят и продлевают принудительно, смотрят её заказы, историю статусов и повторов и меняют настройки. Маршрут **диагностики** сообщает состояние настройки самого модуля.

## Эндпоинты REST API {#rest-api-endpoints}

Все маршруты лежат в `aiowc/v1` и отвечают в обёртке `{ success, data, message }`.

### Административные маршруты — `manage_woocommerce` {#administrator-routes--manage_woocommerce}

| Метод | Путь | Назначение | Обязательные аргументы |
| --- | --- | --- | --- |
| GET | `/subscriptions` | Все подписки. | – |
| GET | `/subscriptions/{id}` | Одна подписка. | `id` |
| POST | `/subscriptions/{id}/cancel` | Отменить. | `id` |
| POST | `/subscriptions/{id}/pause` | Приостановить её. | `id` |
| POST | `/subscriptions/{id}/resume` | Возобновить её. | `id` |
| POST | `/subscriptions/{id}/reschedule` | Перенести следующий платёж. | `id`, `next_payment_date` |
| POST | `/subscriptions/{id}/force-renewal` | Продлить сейчас. | `id` |
| GET | `/subscriptions/{id}/orders` | Её заказы. | `id` |
| GET | `/subscriptions/{id}/status-history` | Её журнал статусов. | `id` |
| GET | `/subscriptions/{id}/retry-history` | Её попытки оплаты. | `id` |
| POST | `/subscriptions/cleanup` | Запустить очистку сейчас. | – |
| GET | `/subscriptions/overview` | MRR, отток и число по статусам. | – |
| GET | `/subscriptions/diagnostics` | Подробное состояние самого модуля. | – |
| GET / PATCH / PUT / POST | `/subscriptions/settings` | Прочитать и записать настройки. | – |

### Маршруты покупателя — проверка прав покупателя {#customer-routes--customer-permission-check}

| Метод | Путь | Назначение |
| --- | --- | --- |
| GET | `/subscriptions/me` | Подписки вызывающего. |
| GET | `/subscriptions/me/{id}` | Одна из его подписок. |
| POST | `/subscriptions/me/{id}/cancel` | Отменить свою. |
| POST | `/subscriptions/me/{id}/pause` | Приостановить свою. |
| POST | `/subscriptions/me/{id}/resume` | Возобновить свою. |
| PATCH / PUT / POST | `/subscriptions/me/{id}/billing-address` | Обновить платёжный адрес. |
| PATCH / PUT / POST | `/subscriptions/me/{id}/shipping-address` | Обновить адрес доставки. |

Маршруты покупателя — это отдельная ветка `/me/` со своей проверкой прав, а не маршруты администратора с ослабленными правами. Именно это не даёт одному покупателю прочитать чужую подписку, угадав идентификатор.

## Интеграция с WooCommerce {#woocommerce-integration}

| Область | Хуки |
| --- | --- |
| Тип товара | `product_type_selector`, `woocommerce_product_class`, `woocommerce_product_data_tabs` / `_panels`, `woocommerce_product_options_general_product_data`, `woocommerce_process_product_meta_subscription` |
| Страница товара | `woocommerce_subscription_add_to_cart` |
| Корзина | `woocommerce_add_cart_item_data`, `_get_cart_item_from_session`, `_add_to_cart_validation`, `_get_item_data`, `_cart_item_price`, `_cart_item_subtotal`, `_cart_calculate_fees`, `_cart_totals_after_order_total` |
| Оформление заказа | `woocommerce_checkout_process`, `_checkout_create_order_line_item`, `_checkout_order_created`, `woocommerce_checkout_registration_required`, `woocommerce_review_order_before_submit`, `_review_order_after_order_total` |
| Способы оплаты | `woocommerce_available_payment_gateways`, `woocommerce_before_pay_action` |
| Оплата | `woocommerce_payment_complete`, `woocommerce_order_status_pending_to_processing` |
| Статус заказа | `woocommerce_order_status_processing`, `_completed`, `_cancelled`, `_failed` |
| Личный кабинет | `woocommerce_account_menu_items` и собственный раздел модуля в личном кабинете |

Обратите внимание на `woocommerce_checkout_registration_required`: чтобы управлять подпиской потом, нужен аккаунт, поэтому для корзины с подпиской модуль требует регистрации.

Модуль **не регистрирует шорткодов**.

## Схема базы данных {#database-schema}

| Таблица | Что хранит |
| --- | --- |
| `{prefix}aiowc_subscriptions` | Подписка, как описано выше. |
| `{prefix}aiowc_subscription_items` | На что оформлена подписка: товар, вариация, название, количество и регулярные суммы. |
| `{prefix}aiowc_subscription_status_log` | Каждая смена статуса: старый и новый статус, причина, кто сделал. |
| `{prefix}aiowc_subscription_retry_log` | Каждая повторная попытка: номер, когда назначена и сделана, результат и ответ шлюза. |

У позиций свои `name` и регулярные суммы, поэтому подписка описывает то, что куплено, по согласованной цене, даже если товар потом переименовали или изменили его цену.

## Фоновые задачи {#background-jobs}

| Хук | Что делает |
| --- | --- |
| `aiowc_subscription_renewal` | Создаёт заказы на продление, которым пришёл срок, и списывает по ним оплату. |
| `aiowc_subscription_retry` | Повторяет неудавшееся продление по графику. |
| `aiowc_subscription_renewal_reminder` | Предупреждает покупателя о скором продлении. |
| `aiowc_subscription_cleanup` | Удаляет старые строки. |

## Хуки-действия для интеграторов {#action-hooks-for-integrators}

Жизненный цикл: `aiowc_subscription_created`, `_activated`, `_cancelled`, `_pending_cancel`, `_paused`, `_resumed`, `_reactivated`, `_on_hold`, `_expired`, `_rescheduled`, `_status_changed`.

Платежи: `aiowc_subscription_payment_failed`, `_renewal_order_created`, `_renewal_payment_complete`, `_payment_method_updated`, `_manual_renewal_required` и `aiowc_process_subscription_payment`.

Фильтры: `aiowc_subscription_can_transition`, `_filter_payment_gateways`, `_allow_cart_mixing`, `_price_html`, `_add_to_cart_text`, `_single_add_to_cart_text`, `_add_to_cart_url`, `_customer_action`.

`aiowc_subscription_allow_cart_mixing` решает, могут ли подписка и обычный товар лежать в одной корзине. Это правило магазина, а не техническое ограничение, — поэтому и фильтр.

## Ограничения по лицензии {#entitlement-limits}

`subscriptions` — право «есть или нет», без ограничения числа подписок, позиций и продлений.

## Проверка состояния {#health-check}

Модуль выдаёт предупреждение, когда нет его таблиц или WooCommerce не активен, а в остальных случаях сообщает, что работает нормально. Маршрут диагностики даёт больше подробностей.

## Известные ограничения {#known-gaps}

- **Вариативной подписки как типа товара нет.** Подписка — это один тип товара; план с несколькими вариантами оплаты описывают отдельными товарами, а не вариациями одного.
- **Сменить способ оплаты через собственные маршруты модуля покупатель не может.** Он может отменить, приостановить, возобновить подписку и изменить адреса; обновить сохранённый токен можно только средствами самого шлюза, а `aiowc_subscription_payment_method_updated` существует, чтобы его вызывал кто-то ещё.
- Автоматическое продление зависит от того, умеет ли шлюз списывать по токену. Если нет, ставится `requires_manual_renewal`, и покупатель оплачивает каждое продление вручную. Это честный запасной вариант, но учесть его нужно до выбора шлюза.
- Константы настроек в модуле нет, поэтому значения по умолчанию не собраны в коде в одном месте.
- MRR и отток считаются по всем подпискам, а не за выбранный период, поэтому отвечают на вопрос «каково положение сейчас», а не «как прошёл прошлый месяц».

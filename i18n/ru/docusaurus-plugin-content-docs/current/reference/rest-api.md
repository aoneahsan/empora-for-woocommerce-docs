---
id: rest-api
title: "Внутренние маршруты REST: панель и плагин"
sidebar_label: "REST API"
description: "Собственные маршруты аккаунта в панели Empora и внутреннее пространство имён REST aiowc/v1 плагина — для справки, и где искать публичный API для скриптов."
keywords:
  - empora rest api
  - woocommerce plugin rest
  - laravel api
  - empora public api
sidebar_position: 3
---

# REST API

У Empora два REST-интерфейса: **API аккаунта и оплаты на бэкенде** (Laravel) и **внутреннее пространство имён REST плагина** (WordPress).

:::note Для кого эта страница
Это справочные заметки для разработчиков и интеграторов. В повседневной работе с магазином вызывать эти маршруты напрямую не нужно: админка и панель делают это за вас.
:::

## API аккаунта на бэкенде (Laravel) {#backend-account-api-laravel}

Базовый URL: `https://empora-api.aoneahsan.com/api`. Все маршруты версионированы под `v1`.

:::tip Для своих скриптов используйте публичный API
Маршруты этого раздела обслуживают панель Empora, и для них нужен вход в саму панель. Чтобы читать свои
лицензии, сайты, тариф и подключения магазинов из скрипта, ассистента или своего сервера, используйте
[публичный API](../developers/api.md) с [ключом доступа](../developers/access-keys.md). Он описан маршрут
за маршрутом, задокументирован в OpenAPI и видит только то, что разрешено ключу.
:::

### Аутентификация {#auth}

В панель вы входите через Google; входа по почте и паролю нет.

| Метод | Путь | Назначение |
|---|---|---|
| `POST` | `/v1/auth/google` | Войти через Google. |
| `POST` | `/v1/auth/logout` | Завершить этот сеанс. |
| `GET` | `/v1/auth/user` | Профиль текущего пользователя. |
| `PATCH` | `/v1/auth/user` | Обновить профиль. |

### Лицензии (в рамках аккаунта, нужен токен) {#licenses-account-scoped-token-required}

| Метод | Путь | Назначение |
|---|---|---|
| `GET` | `/v1/user/licenses` | Список ваших лицензий. |
| `GET` | `/v1/user/licenses/{id}` | Одна лицензия и подключённые к ней сайты. |
| `POST` | `/v1/user/licenses/{id}/deactivate-site` | Отвязать подключённый сайт. |

### Подписка (нужен токен) {#subscription-token-required}

| Метод | Путь | Назначение |
|---|---|---|
| `GET` | `/v1/user/subscription` | Текущее состояние подписки: тариф, статус и дата продления. |

:::note Оплата проходит на сайте аккаунта Empora
Это пространство имён REST плагина не принимает платежи. Тариф покупается через [страницу цен Empora](/pricing),
которая открывает страницу оплаты Polar. Эндпоинт подписки выше сообщает итоговый тариф и статус вашего аккаунта,
чтобы вы могли проверить, на что имеет право лицензия.
:::

### Обновления и состояние {#updates--health}

| Метод | Путь | Назначение |
|---|---|---|
| `GET` | `/v1/updates/check` | Проверка обновлений премиум-плагина. |
| `GET` | `/health` | Проверка, что сервис работает. |
| `GET` | `/health/detailed` | Подробное состояние (с ограничением частоты запросов). |

**Эндпоинты лицензий для плагина** (`/v1/licenses/activate`, `/validate`, `/deactivate`) описаны отдельно в [справочнике API лицензий](/reference/license-api).

## Внутренний REST плагина (WordPress) {#plugin-internal-rest-wordpress}

Внутри WordPress плагин регистрирует маршруты в пространстве имён **`aiowc/v1`**. Каждый включённый модуль добавляет свои эндпоинты, которыми пользуется админка на React. Например, модуль «Письма и автоматизации» открывает такие маршруты:

```
GET    /wp-json/aiowc/v1/email-automation/overview
GET    /wp-json/aiowc/v1/email-automation/templates
POST   /wp-json/aiowc/v1/email-automation/templates
GET    /wp-json/aiowc/v1/email-automation/workflows
POST   /wp-json/aiowc/v1/email-automation/workflows/{id}/toggle
POST   /wp-json/aiowc/v1/email-automation/send-test
GET    /wp-json/aiowc/v1/email-automation/diagnostics
```

Эти внутренние маршруты используют аутентификацию WordPress через nonce и cookie и проверку права `manage_woocommerce`. Они нужны интерфейсу админки; точный набор зависит от того, какие модули включены.

## Связанные страницы {#related}

- [Empora для разработчиков](../developers/index.md): публичный API, ассистенты, вебхуки и двухфакторный вход
- [API лицензий](/reference/license-api)
- [Архитектура](/reference/architecture)

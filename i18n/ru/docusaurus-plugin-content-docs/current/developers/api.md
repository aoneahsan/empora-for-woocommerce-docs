---
id: api
title: "API Empora: маршруты и примеры"
sidebar_label: "API Empora"
description: "Все маршруты API Empora с примерами curl и настоящими ответами: чтение лицензий, сайтов, тарифа и подключений, деактивация сайта, переименование подключения."
sidebar_position: 3
keywords:
  - empora api
  - empora rest api
  - woocommerce licence api
  - empora openapi
  - deactivate licence site api
last_update:
  date: 2026-11-21
---

# API Empora

**API Empora читает ваши собственные лицензии, сайты, на которых они активированы, ваш тариф и подключения магазинов
и умеет вносить два изменения: деактивировать сайт и переименовать подключение.** Отключение магазина можно запросить,
и тогда оно ждёт вашего «да» в Empora. Адрес API:

```text
https://empora-api.aoneahsan.com/api/v1
```

Каждый маршрут ниже отвечает в JSON и видит только тот аккаунт, которому принадлежит ключ. Запрос к записи в чужом
аккаунте получает `404`, а не `403`, поэтому ключ не может даже узнать, что такая запись существует.

Машиночитаемое описание — [`/api/v1/openapi.json`](https://empora-api.aoneahsan.com/api/v1/openapi.json)
(OpenAPI 3.1, а также в виде [Markdown](https://empora-api.aoneahsan.com/api/v1/openapi.md)). Ключ для него не нужен, и
строится оно из того же списка, что и маршруты, поэтому если маршрута с этой страницы там нет, значит, ошибка на этой странице.

## Авторизация запросов {#signing-requests}

Передавайте [ключ доступа](./access-keys.md) как bearer-токен:

```bash
export EMPORA_KEY='em_pat_…'

curl -s https://empora-api.aoneahsan.com/api/v1/licences \
  -H "Authorization: Bearer $EMPORA_KEY"
```

Если ключа нет или он удалён, истёк или набран с ошибкой, ответ — `401`:

```json
{
  "success": false,
  "error": {
    "code": "UNAUTHENTICATED",
    "message": "Send an access key as a bearer token: Authorization: Bearer em_pat_…"
  }
}
```

API принимает только ключи доступа. Вход в панель из браузера здесь не работает, лицензионный ключ — тоже.

## Что возвращается {#what-comes-back}

Один объект приходит внутри `data`:

```json
{ "success": true, "data": { "id": 4182, "plan": "professional" } }
```

Список приходит массивом внутри `data`, а курсор следующей страницы — в `meta`:

```json
{ "success": true, "data": [ { "id": 4182 } ], "meta": { "next_cursor": null } }
```

Даты — в формате ISO 8601 со смещением, например `2026-11-21T09:14:03+00:00`. Поле без значения равно `null` и никогда
не пропадает: каждый ответ по одной части аккаунта содержит одни и те же поля.

## Ошибки {#errors}

У всех ошибок одинаковая структура:

```json
{
  "success": false,
  "error": {
    "code": "SCOPE_REQUIRED",
    "message": "This key was not given that. Make a new key and tick it.",
    "details": { "scope": "stores:write" }
  }
}
```

| Статус | `code` | Когда |
|---|---|---|
| 401 | `UNAUTHENTICATED` | Ключа нет, или он удалён, истёк или вообще не настоящий |
| 403 | `SCOPE_REQUIRED` | Ключу не дали отметку, которая нужна этому маршруту. Её называет `details.scope` |
| 404 | `NOT_FOUND` | В вашем аккаунте нет ничего с таким id |
| 422 | `VALIDATION_FAILED` | Неверен параметр или тело запроса. Какой именно, сказано в `details` |
| 422 | `INVALID_CURSOR` | Курсор не из тех, что Empora выдал для этого списка, или ему больше 15 минут |
| 429 | `DAILY_REQUEST_LIMIT` | Дневной лимит запросов по вашему тарифу исчерпан |
| 429 | `TOO_MANY_REQUESTS` | Больше 120 запросов за одну минуту с одного адреса |

Ориентируйтесь на `code`, а не на `message`. Коды не меняются, а сообщения написаны для людей, и их формулировка может
измениться.

## Постраничный вывод {#pages-of-results}

Списки идут от новых к старым, по 20 записей на странице. Через `limit` можно запросить до 50. Если `meta.next_cursor` —
строка, передайте её обратно как `cursor`, чтобы получить следующую страницу; если `null`, это последняя страница.

```bash
curl -s "https://empora-api.aoneahsan.com/api/v1/sites?limit=50&cursor=$NEXT" \
  -H "Authorization: Bearer $EMPORA_KEY"
```

Курсор действует 15 минут и относится к одному списку. Его нельзя использовать для другого списка или прочитать, что у
него внутри.

## Ограничения частоты запросов {#rate-limits}

Каждый вызов с действующим ключом засчитывается в лимит **запросов в день** по вашему тарифу, даже если он отклонён из-за
отсутствующей отметки. Счёт обнуляется в полночь по UTC. Каждый ответ содержит:

| Заголовок | Что содержит |
|---|---|
| `RateLimit-Limit` | Лимит запросов в день по вашему тарифу |
| `RateLimit-Remaining` | Сколько осталось на сегодня |
| `RateLimit-Reset` | Секунды до полуночи по UTC |

Сверх лимита приходит ответ `429` с `Retry-After` в секундах и `details.resets_at`. Ничего не списывается и ничего не
ставится в очередь: повторите вызов после обнуления. Цифры по каждому тарифу — в разделе
[Лимиты на каждом тарифе](./index.md#limits-on-each-plan).

## Ваш аккаунт {#your-account}

### `GET /account` {#get-account}

Ваше имя, ваш тариф, что может этот ключ и сегодняшнее использование лимитов тарифа. Вызвать его может любой ключ. Пример
ответа — в разделе [Как проверить, что может ключ](./access-keys.md#checking-what-a-key-can-do).

## Лицензии {#licences}

Нужна отметка **Лицензии → Чтение** (`licences:read`).

### `GET /licences` {#get-licences}

Ваши лицензии, от новых к старым.

```bash
curl -s https://empora-api.aoneahsan.com/api/v1/licences \
  -H "Authorization: Bearer $EMPORA_KEY"
```

```json
{
  "success": true,
  "data": [
    {
      "id": 4182,
      "plan": "professional",
      "status": "active",
      "expires_at": "2027-11-21T09:14:03+00:00",
      "max_sites": 1,
      "active_sites": 1,
      "created_at": "2025-11-21T09:12:40+00:00"
    }
  ],
  "meta": { "next_cursor": null }
}
```

`status` принимает одно из значений `active`, `expired`, `suspended` или `revoked`. У бессрочной лицензии `expires_at`
равно `null`. `active_sites` — сколько сайтов активировано на ней сейчас. Самого лицензионного ключа в ответе не бывает
никогда.

### `GET /licences/{id}` {#get-licence}

Одна лицензия в том же формате.

## Сайты {#sites}

Для чтения нужна отметка **Сайты → Чтение** (`sites:read`).

### `GET /sites` {#get-sites}

Где активированы ваши лицензии, от новых к старым. Добавьте `licence_id`, чтобы получить сайты только одной лицензии.

```bash
curl -s "https://empora-api.aoneahsan.com/api/v1/sites?licence_id=4182" \
  -H "Authorization: Bearer $EMPORA_KEY"
```

```json
{
  "success": true,
  "data": [
    {
      "id": 9031,
      "licence_id": 4182,
      "site_url": "https://shop.example.com",
      "site_name": "Harbour Tea Co.",
      "wp_version": "6.8.3",
      "wc_version": "10.3.0",
      "plugin_version": "1.0.0",
      "is_active": true,
      "activated_at": "2026-02-03T11:20:15+00:00",
      "last_validated_at": "2026-11-21T06:00:02+00:00"
    }
  ],
  "meta": { "next_cursor": null }
}
```

Версии — те, что плагин сообщил при последней проверке, поэтому они могут отставать от вашего магазина на день.

### `POST /sites/{id}/deactivate` {#deactivate-site}

Нужна отметка **Сайты → Деактивировать сайт** (`sites:write`). Освобождает место сайта в его лицензии — так же, как
кнопка **Деактивировать** в вашей панели. Плагин на этом сайте перестаёт проходить проверку по этой лицензии, пока его не
активируют снова. Собственные данные магазина не затрагиваются.

```bash
curl -s -X POST https://empora-api.aoneahsan.com/api/v1/sites/9031/deactivate \
  -H "Authorization: Bearer $EMPORA_KEY"
```

В ответ приходит сайт с `"is_active": false`. Деактивация уже неактивного сайта ничего не меняет и возвращает тот же
ответ.

## Тариф и оплата {#plan}

### `GET /plan` {#get-plan}

Нужна отметка **Тариф и оплата → Чтение** (`plan:read`).

```bash
curl -s https://empora-api.aoneahsan.com/api/v1/plan \
  -H "Authorization: Bearer $EMPORA_KEY"
```

```json
{
  "success": true,
  "data": {
    "plan": "professional",
    "status": "active",
    "current_period_end": "2026-12-21T09:14:03+00:00",
    "cancel_at_period_end": false,
    "pending_plan": null
  }
}
```

Аккаунт без платного тарифа отвечает `"status": "none"` и своим тарифом, обычно `free`. `pending_plan` называет смену
тарифа, которая уже запланирована на будущее, и равно `null`, если её нет. Данных карт здесь не бывает никогда: их хранит Polar.

## Подключения магазинов {#stores}

Для чтения нужна отметка **Подключения магазинов → Чтение** (`stores:read`).

### `GET /stores` {#get-stores}

Магазины, подключённые к вашей панели, от новых к старым.

```bash
curl -s https://empora-api.aoneahsan.com/api/v1/stores \
  -H "Authorization: Bearer $EMPORA_KEY"
```

```json
{
  "success": true,
  "data": [
    {
      "id": 311,
      "name": "Harbour Tea Co.",
      "url": "https://shop.example.com",
      "status": "connected",
      "last_sync_at": "2026-11-21T08:00:11+00:00",
      "last_sync_status": "ok",
      "totals": { "orders": 12, "revenue": 340.5 },
      "created_at": "2026-03-14T16:41:09+00:00"
    }
  ],
  "meta": { "next_cursor": null }
}
```

В `totals` — итоговые цифры, которые страница «Обзор» показывает для этого магазина: только числа, не больше 20, а до
первой синхронизации — `null`. Какие именно цифры появятся, зависит от того, что сообщил магазин. Имя, email или что-либо
ещё о покупателе в этом поле передать нельзя: всё, что не является числом, отбрасывается. Ключей WooCommerce, которые
Empora хранит для подключения, в ответе не бывает никогда.

### `GET /stores/{id}` {#get-store}

Одно подключение магазина в том же формате.

### `PATCH /stores/{id}` {#rename-store}

Нужна отметка **Подключения магазинов → Переименовать подключение** (`stores:write`). Меняется только название в Empora,
сам магазин не затрагивается.

```bash
curl -s -X PATCH https://empora-api.aoneahsan.com/api/v1/stores/311 \
  -H "Authorization: Bearer $EMPORA_KEY" \
  -H "Content-Type: application/json" \
  -d '{"name": "Harbour Tea, wholesale"}'
```

Название — от 1 до 120 символов, любой HTML из него удаляется. В ответ приходит подключение с новым названием.

### `DELETE /stores/{id}` {#disconnect-store}

Нужна отметка **Подключения магазинов → Отключить магазин** (`stores:delete`). Этот вызов ничего не отключает. Он только
просит и отвечает `202` со ссылкой для вас:

```bash
curl -s -X DELETE https://empora-api.aoneahsan.com/api/v1/stores/311 \
  -H "Authorization: Bearer $EMPORA_KEY"
```

```json
{
  "success": true,
  "data": {
    "ref": "rq_4hx9t2mk7qv3bn8wz6pc1jfd",
    "status": "waiting",
    "kind": "store",
    "asked_by": "Monthly sales sheet",
    "preview": {
      "store": "Harbour Tea Co.",
      "url": "https://shop.example.com",
      "connected_at": "2026-03-14T16:41:09+00:00"
    },
    "confirm_url": "https://empora.aoneahsan.com/dashboard/confirm/rq_4hx9t2mk7qv3bn8wz6pc1jfd",
    "expires_at": "2026-11-21T09:24:03+00:00",
    "note": "Nothing happens unless you say yes here."
  }
}
```

## Удаление ждёт вашего согласия {#removals-wait-for-you}

Удаление, запрошенное ключом или ассистентом, — это только запрос. Вы открываете `confirm_url`, войдя в Empora, и читаете,
что уйдёт, а что останется:

- **Что уйдёт:** связь между этим магазином и вашей панелью, ключи WooCommerce, которые Empora хранит для него (удаляются
  навсегда), и его итоги на странице «Обзор».
- **Что останется:** ваш магазин с его заказами, покупателями и товарами; плагин Empora в нём; и ваша лицензия.

Затем вы нажимаете **Отключить** или **Оставить подключённым**. Ни ключ, ни ассистент не могут ответить за вас. Запрос
действует 10 минут; после этого он истекает, и ничего не меняется. Ожидающие запросы также видны вверху вкладки
«Другие приложения».

### `GET /removals/{ref}` {#get-removal}

Получен ли ответ на запрос, сделанный этим аккаунтом. Вызвать его может любой ключ.

| `status` | Что значит |
|---|---|
| `waiting` | Ответа ещё нет, и 10 минут не прошли |
| `done` | Вы сказали «да», и магазин отключён |
| `kept` | Вы сказали «нет». Ничего не изменилось |
| `gone` | Вы сказали «да», но подключения к тому времени уже не было |
| `expired` | За 10 минут никто не ответил. Ничего не изменилось |

## Чего API не отдаёт никогда {#what-the-api-never-serves}

- Лицензионные ключи и ключи WooCommerce, на которых держится подключение магазина.
- Ничего о ваших покупателях или заказах. Эти данные живут в вашем магазине, и у API нет к ним маршрута.
- Данные карт и ваш вход через Google.
- Лицензии, сайты или магазины любого другого человека.
- Изменения аккаунта сверх трёх, описанных на этой странице: ни новой лицензии, ни смены тарифа, ни удаления аккаунта.

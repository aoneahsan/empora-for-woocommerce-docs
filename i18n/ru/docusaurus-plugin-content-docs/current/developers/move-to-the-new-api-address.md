---
id: move-to-the-new-api-address
title: "Переход на новый адрес API"
sidebar_label: "Новый адрес API"
description: "API Empora теперь находится по адресу api.emporacommerce.com. Старый адрес по-прежнему отвечает. Что и когда изменить в магазинах, скриптах и ассистентах."
sidebar_position: 8
keywords:
  - empora api address
  - empora-api.aoneahsan.com
  - api.emporacommerce.com
last_update:
  date: 2026-12-24
---

# Переход на новый адрес API

**24 декабря 2026 года API Empora переехал на `https://api.emporacommerce.com`.** Прежний адрес, `https://empora-api.aoneahsan.com`, по-прежнему отвечает на каждый запрос, поэтому магазин, настроенный в прошлом месяце, сохраняет сегодня и лицензию, и обновления.

Когда-нибудь мы намерены отключить старый адрес. Это произойдёт только после полного месяца, в течение которого им никто не пользовался. До тех пор панель сообщает вам, если что-то из вашего ещё обращается к нему.

## Что меняется {#what-changes}

| Где используется | Старый адрес | Новый адрес |
|---|---|---|
| API | `https://empora-api.aoneahsan.com/api/v1` | `https://api.emporacommerce.com/api/v1` |
| Ассистенты (MCP) | `https://empora-api.aoneahsan.com/mcp` | `https://api.emporacommerce.com/mcp` |
| Проверки лицензии и обновлений в плагине | `https://empora-api.aoneahsan.com/api` | `https://api.emporacommerce.com/api` |

Лицензионные ключи, ключи доступа и секреты вебхуков остаются прежними. Вебхуки тоже не меняются: Empora сама обращается к вам и подписывает каждое сообщение так же.

## Ваши магазины {#stores}

Обновите плагин Empora. Версия после 1.0.0 сама использует новый адрес, вводить ничего не нужно. Если в вашем `wp-config.php` задан `AIOWC_LICENSE_API_URL`, замените его значение на `https://api.emporacommerce.com/api`.

Если брандмауэр пропускает только адреса из списка, добавьте в него `api.emporacommerce.com`. Оставьте старый адрес в списке, пока не обновлены все магазины.

## Ваши скрипты {#scripts}

Измените адрес, ключ оставьте прежним:

```bash
curl https://api.emporacommerce.com/api/v1/licences \
  -H "Authorization: Bearer $EMPORA_KEY"
```

## Ваши ассистенты {#assistants}

Отключите Empora в Claude, ChatGPT, Claude Code или Cursor, затем подключите снова с адресом `https://api.emporacommerce.com/mcp`. Шаги для каждого описаны на странице [Ассистенты](./assistants.md#connecting).

## Как понять, что всё получилось? {#check}

Каждый ответ старого адреса содержит заголовок `Deprecation` и заголовок `Link` с тем же путём на новом. Новый адрес не отправляет ни того, ни другого. Уведомление в панели исчезает через 30 дней после последнего запроса к старому адресу.

---
id: requirements
title: Требования и совместимость
description: "Системные требования Empora for WooCommerce — версии WordPress, WooCommerce и PHP, — а также совместимость с HPOS и советы по хостингу."
keywords:
  - empora requirements
  - woocommerce hpos compatible
  - php 8.1 woocommerce
sidebar_position: 1
---

import compatibility from '@site/src/data/compatibility.json';

# Требования и совместимость

## Минимальные версии {#minimum-versions}

| Компонент | Минимум | Примечания |
|---|---|---|
| WordPress | {compatibility.wordpressMinimum} | Минимальную версию смотрите в заголовке плагина. |
| WooCommerce | {compatibility.woocommerceMinimum} | Должен быть установлен и активирован. Проверен до версии {compatibility.woocommerceTestedUpTo}. |
| PHP | {compatibility.phpMinimum} | Рекомендуется 8.2 или 8.3. |

Если хотя бы одна версия ниже минимальной, плагин не запустит свои модули. Требования к WordPress и PHP
WordPress проверяет сам, прежде чем разрешить активацию; WooCommerce проверяет Empora при загрузке, и если
WooCommerce нет или он слишком старый, Empora бездействует и показывает уведомление в админке, а не ломает сайт.

## HPOS (высокопроизводительное хранилище заказов) {#hpos-high-performance-order-storage}

Empora заявляет **полную совместимость с HPOS**. Высокопроизводительное хранилище заказов WooCommerce и Empora можно использовать вместе: там, где речь идёт о данных заказов, плагин работает через CRUD-методы и API данных WooCommerce, а не обращается напрямую к метаданным записей. Это можно проверить в разделе **WooCommerce → Статус**: Empora значится там как совместимый с HPOS.

## Хостинг {#hosting-notes}

- **Исходящие HTTPS-соединения** должны быть разрешены, чтобы плагин мог связываться с сервером лицензий и обновлений для активации и проверки.
- Обычного хостинга для WooCommerce (PHP {compatibility.phpMinimum} или новее, MySQL или MariaDB) достаточно. Ядру не нужны особые расширения PHP; некоторые модули, которые создают изображения или штрихкоды, работают лучше, если установлены распространённые расширения для работы с изображениями.
- Для больших каталогов выделите PHP достаточно памяти для массовых операций («Массовое редактирование товаров», «Импорт и экспорт товаров»).

## Мультисайт {#multisite}

Empora работает на обычном одиночном сайте. В сети WordPress Multisite активируйте его на каждом сайте отдельно, как любой плагин для WooCommerce; сайты для лицензии считаются по URL.

## Браузеры для админки {#browser-support-admin}

Админка — современное приложение на React, рассчитанное на актуальные, постоянно обновляемые браузеры (последние версии Chrome, Firefox, Safari, Edge).

## Связанные страницы {#related}

- [Установка](/getting-started/installation)
- [Архитектура](/reference/architecture)

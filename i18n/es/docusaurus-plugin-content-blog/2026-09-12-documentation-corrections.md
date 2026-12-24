---
title: "Correcciones en la documentación: los 78 módulos y los nuevos límites de los planes"
title_meta: "Documentación corregida y límites de los planes"
description: La documentación decía que tres módulos no estaban disponibles en 1.0 cuando ya se podían activar. Eso se corrigió en todo el sitio, junto con los límites de registros de los planes Free, Starter y Professional.
slug: documentation-corrections-2026-09-12
authors:
  - name: The Empora team
    url: https://empora.aoneahsan.com
categories: [documentation]
date: 2026-09-12
---

Este sitio decía que tres módulos no se podían activar en la versión 1.0. Eso dejó de ser cierto cuando se
registraron, y las páginas no se actualizaron con ellos. Hoy queda corregido, junto con los límites de los planes.

<!-- truncate -->

## Los 78 módulos se registran {#all-78-modules-register}

`inventory` (Gestión de inventario avanzada), `livechat` (Chat en vivo y atención al cliente) y `store_credit`
(Saldo de tienda) aparecían en este sitio como módulos del catálogo imposibles de activar. Se
registraron el 2 de septiembre, y la documentación siguió diciendo lo contrario.

Los 78 módulos del manifiesto del plugin se registran y se pueden activar. Lo único que decide si usted puede activar
un módulo es si su plan lo incluye.

Las páginas de referencia de los tres módulos se reescribieron a partir del código que realmente ejecutan, en lugar de
describirlos como trabajo sin publicar:

- [Gestión de inventario avanzada](/modules/reference/inventory): stock por ubicación, transferencias con su propio
  ciclo de vida, un registro de auditoría y la alerta diaria de stock bajo.
- [Chat en vivo y atención al cliente](/modules/reference/livechat): el widget de la tienda, la lista de agentes, la
  asignación y transferencia de sesiones, y la consulta periódica de mensajes.
- [Saldo de tienda](/modules/reference/store-credit): el registro del crédito emitido y cómo convive con
  Monedero.

## Monedero y Saldo de tienda llevan cuentas separadas, no son dos versiones de una misma función {#wallet-and-store-credit-are-two-ledgers-not-two-versions-of-one-feature}

La documentación que trataba Saldo de tienda como un duplicado descartado de Monedero se equivocaba sobre para qué
sirven los dos módulos. **Monedero** guarda el dinero que el cliente depositó; **Saldo de tienda** guarda el valor que
emitió la tienda: un gesto de buena voluntad, una compensación, el valor de una devolución. Llevan cuentas separadas
porque no son el mismo dinero. En la página de pago, el cliente ve un solo saldo combinado, y el crédito emitido se
gasta primero, porque es una obligación de la propia tienda y puede vencer.

## Free, Starter y Professional ya no limitan los registros {#free-starter-and-professional-no-longer-cap-records}

Se eliminaron de los planes Free, Starter y Professional los límites sobre cuántos productos, pedidos y clientes
procesan los módulos de Empora. Ahora los cinco niveles son ilimitados en esas tres cifras.

Los precios, el número de sitios y el número de módulos no cambian: Free $0 (1 sitio, 7 módulos), Starter $19 (27 módulos),
Professional $49 (48 módulos), Business $99 (3 sitios, 68 módulos), Enterprise $299 (sitios ilimitados, los 78).
Lo que cada plan permite importar y exportar tampoco cambia: sigue siendo la diferencia práctica entre los niveles. Vea
[Planes y precios](/pricing).

## También se corrigió {#also-corrected}

- El [resumen de módulos](/modules/overview) mostraba nombres de módulos que ya no existen junto a sus reemplazos, y
  afirmaba que el plugin tenía “más de 90 directorios de módulos”. Ahora muestra los 78 módulos reales por área, con la
  clave que usa cada uno.
- La página del [Programa de referidos](/modules/reference/referral-program) decía que ninguno de los dos tipos de
  recompensa tenía un proceso que lo atendiera, así que nunca se entregaba ningún pago. Ahora cada tipo tiene el suyo,
  y un referido se marca como pagado solo cuando se confirma la entrega. Una recompensa en saldo de tienda se acredita
  en el monedero del cliente, así que necesita el módulo Monedero activado.
- `llms.txt`, que es lo que leen los asistentes de IA, repetía la misma afirmación falsa sobre los módulos y los
  límites antiguos de los planes.

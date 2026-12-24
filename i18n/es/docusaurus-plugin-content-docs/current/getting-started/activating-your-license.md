---
id: activating-your-license
title: Activar su licencia
description: "Escriba y active una clave de licencia de Empora en su sitio WordPress para desbloquear los módulos premium de su plan, y gestione después los sitios donde esa clave está activa."
keywords:
  - empora license
  - activate woocommerce license
  - premium woocommerce modules
  - license key
sidebar_position: 3
---

import PlanTable from '@site/src/components/PlanTable';

# Activar su licencia

La licencia **solo** se necesita para activar los módulos premium. El núcleo gratuito nunca la necesita.

## De dónde salen las licencias {#where-licenses-come-from}

Compre un plan en el sitio del producto: [empora.aoneahsan.com/pricing](https://empora.aoneahsan.com/pricing). La página de precios muestra los planes actuales y lo que incluye cada uno. Después de la compra, su clave de licencia aparece en [su cuenta](https://empora.aoneahsan.com/dashboard/license).

<PlanTable />

## Activar dentro de WordPress {#activate-inside-wordpress}

1. Vaya a **Empora → Plan**.
2. Pegue su clave de licencia en el campo **Clave de API**.
3. Haga clic en **Activar licencia**.

El plugin consulta el servidor de licencias para activar la clave en este sitio. Si todo sale bien, la tarjeta **Licencia** de la pantalla **Plan** muestra:

- El **nombre del plan** activo.
- El **número máximo de sitios** permitido.
- La **lista de módulos autorizados** vigente: exactamente qué módulos premium desbloquea esta licencia.

Una vez activada la licencia, los módulos premium quedan disponibles para encenderse en **Empora → Módulos**.

## Cómo funciona la activación (por dentro) {#how-activation-works-under-the-hood}

El plugin se comunica con la API de licencias del backend:

| Acción | Endpoint (plugin → servidor) |
|---|---|
| Activar este sitio | `POST /api/v1/licenses/activate` |
| Volver a validar periódicamente | `POST /api/v1/licenses/validate` |
| Liberar este sitio | `POST /api/v1/licenses/deactivate` |

La activación vincula la licencia con la URL de su sitio y cuenta para el límite de sitios del plan. La validación se ejecuta de forma programada, así que lo que autoriza su licencia se mantiene al día si sube o baja de plan.

Vea la [referencia de la API de licencias](/reference/license-api) para el contrato completo.

## Administrar los sitios {#managing-sites}

Puede conectar una licencia a varios sitios, hasta el límite del plan. Para liberar un lugar:

- **Desde WordPress:** **Empora → Plan → Desconectar licencia** en el sitio que quiere liberar.
- **Desde su cuenta:** [empora.aoneahsan.com/dashboard/license](https://empora.aoneahsan.com/dashboard/license) → desactive un sitio de la lista de sitios conectados.

## Problemas al activar {#troubleshooting-activation}

| Síntoma | Causa probable | Solución |
|---|---|---|
| “Se alcanzó el límite de la licencia” | Todos los lugares para sitios están en uso | Desactive un sitio que ya no use o suba de plan. |
| “Clave de licencia no válida” | Un error al escribirla, o la clave pertenece a otra cuenta | Vuelva a copiar la clave desde su panel. |
| Los módulos premium siguen ocultos | La licencia se activó, pero la página está en caché | Vuelva a cargar **Empora → Módulos**; la lista de módulos autorizados se actualiza con cada validación. |
| La solicitud de activación falla | El sitio no puede comunicarse con el servidor de licencias | Confirme que su servidor permite conexiones HTTPS salientes. |

Más información: [Solución de problemas](/troubleshooting).

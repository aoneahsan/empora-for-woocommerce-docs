---
id: license-api
title: "API de licencias: cómo se activa el plugin"
sidebar_label: "API de licencias"
description: "Las rutas de licencia que llama el plugin Empora para activar, comprobar y liberar un sitio, cómo se vincula una clave a la URL de un sitio y qué módulos desbloquea cada respuesta."
keywords:
  - empora license api
  - license activation endpoint
  - woocommerce license validation
sidebar_position: 4
---

# API de licencias

La **API de licencias** es el contrato entre el plugin de Empora en una tienda y el servidor de licencias del backend. Define cómo se vincula una licencia con un sitio y qué módulos premium puede activar ese sitio.

El plugin llama a estos endpoints por usted; esta página documenta el contrato por transparencia y para quien aloje su propio servidor o haga una auditoría.

URL base: `https://empora-api.aoneahsan.com/api`. Estos endpoints, que usa el plugin, tienen un límite de solicitudes y se identifican con la clave de licencia y la URL del sitio (no con un token de usuario).

## Endpoints {#endpoints}

| Método | Ruta | Propósito |
|---|---|---|
| `POST` | `/v1/licenses/activate` | Vincula esta clave de licencia con la URL de este sitio. Cuenta para el límite de sitios del plan. Devuelve el plan y la lista de módulos autorizados. |
| `POST` | `/v1/licenses/validate` | Vuelve a comprobar que la licencia sigue siendo válida para este sitio y actualiza lo que autoriza. Se ejecuta de forma programada. |
| `POST` | `/v1/licenses/deactivate` | Libera este sitio de la licencia y deja un lugar disponible. |

## Flujo de activación {#activation-flow}

```mermaid
sequenceDiagram
  participant P as Plugin de Empora
  participant S as Servidor de licencias
  P->>S: POST /v1/licenses/activate { key, siteUrl }
  S-->>P: { plan, maxSites, entitlements[] }
  Note over P: Guarda los módulos autorizados y desbloquea los premium
  loop periódicamente
    P->>S: POST /v1/licenses/validate { key, siteUrl }
    S-->>P: { valid, entitlements[] }
  end
  P->>S: POST /v1/licenses/deactivate { key, siteUrl }
  S-->>P: { released: true }
```

## Qué controla la lista de módulos autorizados {#what-entitlements-control}

La respuesta trae una **lista de módulos autorizados**: el conjunto de identificadores de módulos premium que desbloquea esta licencia. El plugin la usa para:

- Mostrar y activar exactamente esos módulos premium en la cuadrícula de **Módulos**.
- Ocultar o desactivar los módulos que el plan no incluye.
- Mantenerse al día cuando sube o baja de plan (la siguiente llamada a `validate` actualiza la lista).

## Conteo de sitios {#site-counting}

La activación vincula la licencia con la **URL de su sitio**. Cada sitio activo cuenta para el `maxSites` del plan. Para pasar una licencia a un sitio nuevo, desactive uno anterior (desde la pantalla **Plan** del plugin o desde el panel de su cuenta) para liberar un lugar.

## Qué pasa cuando algo falla {#failure-behaviour}

- Si el servidor no responde, el plugin conserva durante un período de gracia la **última** lista de módulos autorizados que conoce, para que una caída pasajera no desactive sus funciones premium en pleno día.
- Una respuesta definitiva `invalid` o `deactivated` apaga los módulos premium; el núcleo gratuito nunca se ve afectado.

## Nota sobre el alojamiento propio {#self-hosting-note}

El servidor de licencias es el backend de Laravel del monorepo de Empora. Si lo aloja usted, apunte la URL base de actualizaciones y licencias del plugin a su implementación y mantenga el mismo contrato de endpoints descrito arriba.

## Relacionado {#related}

- [Activar su licencia](/getting-started/activating-your-license)
- [API REST](/reference/rest-api)

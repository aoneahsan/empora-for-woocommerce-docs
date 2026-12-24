---
id: rest-api
title: "Rutas REST internas: panel y plugin"
sidebar_label: "API REST"
description: "Las rutas de cuenta del panel de Empora y el espacio de nombres REST interno aiowc/v1 del plugin, como referencia, y dónde está la API pública para sus scripts."
keywords:
  - empora rest api
  - woocommerce plugin rest
  - laravel api
  - empora public api
sidebar_position: 3
---

# API REST

Empora expone dos superficies REST: la **API de cuenta y facturación del backend** (Laravel) y el **espacio de nombres REST interno del plugin** (WordPress).

:::note A quién va dirigida
Estas son notas de referencia para desarrolladores e integradores. La gestión diaria de la tienda no requiere llamarlas directamente: la interfaz de administración y el panel lo hacen por usted.
:::

## API de cuenta del backend (Laravel) {#backend-account-api-laravel}

URL base: `https://empora-api.aoneahsan.com/api`. Todas las rutas están versionadas bajo `v1`.

:::tip Para sus propios scripts, use la API pública
Las rutas de esta sección sirven al panel de Empora y necesitan el propio inicio de sesión del panel. Para leer sus
licencias, sitios, plan y conexiones de tiendas desde un script, un asistente o su propio servidor, use la
[API pública](../developers/api.md) con una [clave de acceso](../developers/access-keys.md). Está documentada ruta por
ruta, descrita en OpenAPI, y solo llega a lo que se le dio a la clave.
:::

### Autenticación {#auth}

Usted inicia sesión en el panel con Google; no existe inicio de sesión con correo y contraseña.

| Método | Ruta | Propósito |
|---|---|---|
| `POST` | `/v1/auth/google` | Iniciar sesión con Google. |
| `POST` | `/v1/auth/logout` | Terminar esta sesión. |
| `GET` | `/v1/auth/user` | Perfil del usuario actual. |
| `PATCH` | `/v1/auth/user` | Actualizar el perfil. |

### Licencias (por cuenta, requieren token) {#licenses-account-scoped-token-required}

| Método | Ruta | Propósito |
|---|---|---|
| `GET` | `/v1/user/licenses` | Listar sus licencias. |
| `GET` | `/v1/user/licenses/{id}` | Una licencia y sus sitios conectados. |
| `POST` | `/v1/user/licenses/{id}/deactivate-site` | Liberar un sitio conectado. |

### Suscripción (requiere token) {#subscription-token-required}

| Método | Ruta | Propósito |
|---|---|---|
| `GET` | `/v1/user/subscription` | Estado actual de la suscripción: plan, estado y fecha de renovación. |

:::note El pago se hace en el sitio de la cuenta de Empora
Este espacio de nombres REST del plugin no recibe pagos. Compre un plan en la [página de precios de Empora](/pricing),
que abre el pago alojado de Polar. El endpoint de suscripción de arriba informa el plan y el estado que resultan en su
cuenta, para que pueda comprobar a qué tiene derecho una licencia.
:::

### Actualizaciones y estado del servicio {#updates--health}

| Método | Ruta | Propósito |
|---|---|---|
| `GET` | `/v1/updates/check` | Comprobación de actualizaciones del plugin premium. |
| `GET` | `/health` | Comprobación de que el servicio responde. |
| `GET` | `/health/detailed` | Estado detallado del servicio (con límite de solicitudes). |

Los **endpoints de licencias que usa el plugin** (`/v1/licenses/activate`, `/validate`, `/deactivate`) se documentan por separado en la [referencia de la API de licencias](/reference/license-api).

## REST interno del plugin (WordPress) {#plugin-internal-rest-wordpress}

Dentro de WordPress, el plugin registra rutas en el espacio de nombres **`aiowc/v1`**. Cada módulo activo aporta sus propios endpoints, que usa la administración en React. Por ejemplo, el módulo Correo y automatizaciones expone rutas como:

```
GET    /wp-json/aiowc/v1/email-automation/overview
GET    /wp-json/aiowc/v1/email-automation/templates
POST   /wp-json/aiowc/v1/email-automation/templates
GET    /wp-json/aiowc/v1/email-automation/workflows
POST   /wp-json/aiowc/v1/email-automation/workflows/{id}/toggle
POST   /wp-json/aiowc/v1/email-automation/send-test
GET    /wp-json/aiowc/v1/email-automation/diagnostics
```

Estas rutas internas usan la autenticación de WordPress por nonce y cookie, y comprueban la capacidad `manage_woocommerce`. Existen para servir a la interfaz de administración; el conjunto exacto depende de los módulos que estén activos.

## Relacionado {#related}

- [Empora para desarrolladores](../developers/index.md): la API pública, los asistentes, los webhooks y el inicio de sesión en dos pasos
- [API de licencias](/reference/license-api)
- [Arquitectura](/reference/architecture)

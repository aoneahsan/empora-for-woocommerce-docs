---
id: social-login
title: "Inicio de sesión social: Google, Facebook, Apple, X"
sidebar_label: "Inicio de sesión social"
description: "Los clientes inician sesión o se registran con Google, Facebook, Apple o X mediante un flujo OAuth 2.0 completo, y la cuenta del proveedor queda vinculada a su usuario de WordPress."
keywords:
  - woocommerce social login
  - oauth sign in
  - google login
  - one-click registration
format: md
---
## Descripción general {#overview}

El módulo Inicio de sesión social permite que un comprador inicie sesión o se registre con Google, Facebook, Apple o X (Twitter) en lugar de usar una contraseña. Ejecuta un flujo completo de código de autorización de OAuth 2.0, guarda el vínculo con el proveedor asociado a un usuario de WordPress y mantiene actualizados los tokens de acceso en segundo plano.

Está pensado para tiendas que quieren menos registros abandonados en el pago. Primero hay que configurar cada proveedor en su propia consola para desarrolladores: el módulo necesita un ID de cliente y un secreto para cada proveedor que deba ofrecer.

Los botones aparecen en los formularios de acceso y de registro de WooCommerce, en la pantalla de acceso de WordPress y encima del formulario de pago, y se agrega a Mi cuenta una página **Cuentas sociales** donde un cliente puede ver y desvincular lo que conectó.

## Disponibilidad {#availability}

| Elemento | Valor |
| --- | --- |
| Clave del módulo | `social_login` |
| Nivel | Premium |
| Clave de autorización | `social_login` |
| Pestaña de administración | `social-login`, en **Fidelización y clientes** |
| Opción de activación | `aiowc_module_enabled_social_login` (desactivada hasta que se activa) |
| Espacio de nombres REST | `aiowc/v1` |

Al activar el módulo se crea la tabla de cuentas, se guardan los valores predeterminados y se programan las dos tareas mediante la cola de tareas del plugin. Al desactivarlo, se cancelan.

## Ajustes {#settings}

Se guardan en la fila de opciones agrupada `aiowc_sl_settings`, escrita con autoload desactivado. Todos los proveedores están desactivados de forma predeterminada y todas las credenciales están vacías, así que un módulo recién activado no ofrece ningún botón.

| Clave guardada | Valor predeterminado | Significado |
| --- | --- | --- |
| `enable_google` | `false` | Ofrecer el botón de Google. |
| `google_client_id` | `''` | ID de cliente web de OAuth 2.0 de Google. |
| `google_client_secret` | `''` | Secreto de cliente de Google. Se guarda cifrado. |
| `enable_facebook` | `false` | Ofrecer el botón de Facebook. |
| `facebook_app_id` | `''` | ID de la aplicación de Meta. |
| `facebook_app_secret` | `''` | Secreto de la aplicación de Meta. Se guarda cifrado. |
| `enable_apple` | `false` | Ofrecer el botón de Apple. |
| `apple_client_id` | `''` | ID de servicios de Apple. |
| `apple_team_id` | `''` | ID de equipo de Apple. Se guarda cifrado. |
| `enable_twitter` | `false` | Ofrecer el botón de X (Twitter). |
| `twitter_api_key` | `''` | Clave de API de X. |
| `twitter_api_secret` | `''` | Secreto de API de X. Se guarda cifrado. |
| `button_style` | `icon_text` | `icon_text`, `icon_only` o `text_only`. |
| `login_redirect_url` | `''` | A dónde enviar al comprador después de un inicio de sesión correcto. |
| `register_redirect_url` | `''` | A dónde enviar al comprador después de crear una cuenta nueva. |

Los cuatro campos secretos se cifran antes de escribirse, y `GET /social-login/settings` los oculta al devolverlos.

## Proveedores {#providers}

| Proveedor | Endpoint de autorización | Alcance solicitado |
| --- | --- | --- |
| Google | `accounts.google.com/o/oauth2/v2/auth` | `openid email profile` |
| Facebook | `facebook.com/v18.0/dialog/oauth` | `email,public_profile` |
| Apple | `appleid.apple.com/auth/authorize` | `name email` |
| X | `twitter.com/i/oauth2/authorize` | `tweet.read users.read` |

Apple no tiene un endpoint de perfil; el perfil se extrae del `id_token` devuelto. X usa PKCE, y el verificador de código se guarda en un transient de diez minutos cuya clave es el valor de state.

Cada flujo genera un `state` de 32 caracteres, lo guarda en un transient junto con su proveedor y rechaza el callback cuando el state falta, venció o pertenece a otro proveedor.

## Cómo un inicio de sesión se asocia con un usuario {#how-a-login-resolves-to-a-user}

`AccountService::processLogin()` sigue un orden fijo:

1. **Un vínculo existente** para ese proveedor y ese ID de usuario del proveedor: se actualizan los tokens guardados y se inicia la sesión de ese usuario de WordPress.
2. **Un usuario de WordPress con la misma dirección de correo**: el proveedor se vincula a esa cuenta y se inicia la sesión del usuario. Es un vínculo automático por coincidencia de correo.
3. **Si no, se crea un usuario de WordPress nuevo** y se le vincula el proveedor. Si el vínculo falla, el usuario recién creado se vuelve a borrar.

Al desvincular, no se permite quitar la última cuenta social de un cliente salvo que tenga una contraseña definida, para que una cuenta no se quede sin ninguna forma de acceso.

## Pantalla de administración {#admin-screen}

La pestaña **Inicio de sesión social** es una sola pantalla:

- **Callback de OAuth**: la URL de callback que hay que pegar en la consola de cada proveedor, con un botón para copiarla, y la cantidad de cuentas vinculadas.
- **Botones y redirecciones**: el estilo de los botones y las redirecciones después del inicio de sesión y del registro.
- **Una tarjeta por proveedor**: Google, Facebook, Apple y X, cada una con su interruptor de activación y sus campos de credenciales.

Llama a `GET /social-login/settings` y a `PUT /social-login/settings`.

## Endpoints de la API REST {#rest-api-endpoints}

Todas las rutas están en `aiowc/v1` y responden con la estructura `{ success, data, message }`.

| Método | Ruta | Propósito | Permiso | Argumentos obligatorios |
| --- | --- | --- | --- | --- |
| GET | `/social-login/providers` | Los proveedores activados y el estilo de los botones, para mostrarlos. | Lectura abierta, con límite de solicitudes | – |
| GET | `/social-login/authorize/{provider}` | Armar la URL de autorización del proveedor y emitir el state. | Lectura abierta, con límite de solicitudes | `provider` |
| GET | `/social-login/callback` | Destino de la redirección del proveedor. | Lectura abierta, con límite de solicitudes | – |
| POST | `/social-login/callback` | Completar el flujo: canjear el código, resolver el usuario e iniciar la sesión. | Lectura abierta, con límite de solicitudes | `code`, `state`, `provider` |
| POST | `/social-login/link` | Vincular un proveedor a la cuenta con sesión iniciada. | Usuario con sesión iniciada | `provider`, `code`, `state` |
| DELETE | `/social-login/unlink/{provider}` | Desvincular un proveedor de la cuenta con sesión iniciada. | Usuario con sesión iniciada | `provider` |
| GET | `/social-login/accounts` | Las cuentas vinculadas del usuario con sesión iniciada. | Usuario con sesión iniciada | – |
| GET | `/social-login/settings` | Los ajustes con los secretos ocultos, los conteos por proveedor y la URL de callback. | `manage_woocommerce` | – |
| PUT / PATCH / POST | `/social-login/settings` | Actualizar los ajustes; los secretos se cifran antes de guardarse. | `manage_woocommerce` | – |

## Integración con WooCommerce {#woocommerce-integration}

| Hook | Qué hace el módulo |
| --- | --- |
| `woocommerce_login_form_end` | Muestra los botones de los proveedores en el formulario de acceso a la cuenta. |
| `woocommerce_register_form_end` | Muestra los botones de los proveedores en el formulario de registro. |
| `login_form` / `register_form` | Muestra los mismos botones en las pantallas de acceso y de registro de WordPress. |
| `woocommerce_before_checkout_form` (5) | Muestra los botones encima del formulario de pago. |
| `woocommerce_account_menu_items` (20) | Agrega **Cuentas sociales** al menú de Mi cuenta. |
| `woocommerce_account_social-accounts_endpoint` | Muestra la página de cuentas vinculadas. |
| `woocommerce_account_dashboard` | Muestra un widget de cuentas vinculadas en el escritorio de la cuenta. |
| `init` | Registra el endpoint de cuenta `social-accounts`. |

`AvatarService` filtra `get_avatar_url` y `pre_get_avatar_data` para que la foto de un proveedor vinculado se pueda usar como avatar del usuario.

## Esquema de la base de datos {#database-schema}

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_social_accounts` | Una fila por vínculo con un proveedor: ID de usuario, proveedor, ID del usuario en el proveedor, correo, nombre visible, URL del avatar, tokens de acceso y de actualización cifrados, y vencimiento del token. Única por proveedor más ID del usuario en el proveedor. |

## Tareas en segundo plano {#background-jobs}

Las dos se ejecutan mediante la cola de tareas del plugin y no con un simple `wp_schedule_event`.

| Hook | Intervalo | Tarea |
| --- | --- | --- |
| `aiowc_sl_token_refresh` | 6 horas | Actualiza los tokens de acceso que vencen en las próximas dos horas. |
| `aiowc_sl_cleanup` | diaria | Borra las cuentas vencidas que no tienen token de actualización, las filas huérfanas y los transients obsoletos. |

## Límites de la autorización {#entitlement-limits}

`social_login` es un permiso de sí o no, sin tope numérico. Para el plugin, la cantidad de cuentas vinculadas es ilimitada; los verdaderos límites son la revisión de aplicaciones y los límites de solicitudes de cada proveedor.

## Comprobación de estado {#health-check}

El módulo emite una advertencia cuando falta su tabla o cuando ninguno de los cuatro proveedores está activado. En los demás casos, indica que funciona con normalidad.

## Limitaciones conocidas {#known-gaps}

- **El canje de tokens de Apple envía la credencial equivocada.** `OAuthService::getClientSecret()` asigna a Apple el valor de `apple_team_id` y lo envía como `client_secret`. Apple espera un JWT firmado, construido a partir de una clave privada `.p8`, su ID de clave y el ID de equipo, un valor para el que el módulo no tiene ningún campo y que tampoco genera; así que, tal como está escrito, el canje con Apple no puede funcionar (`includes/Modules/SocialLogin/Service/OAuthService.php`, `getClientSecret()`).
- No hay ninguna vista de administración de quién vinculó qué. `GET /social-login/accounts` se limita a quien llama, y la respuesta de ajustes solo trae conteos por proveedor.
- Los cuatro secretos de los proveedores se guardan cifrados. `GET /social-login/settings` deja cada uno en blanco y agrega junto a él un booleano `<field>_set`, para que una pantalla pueda mostrar si existe un secreto sin recibirlo nunca. Las lecturas de cuentas vinculadas quitan de la misma forma los tokens de acceso y de actualización guardados.

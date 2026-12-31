---
id: two-factor
title: Inicio de sesión en dos pasos
description: "Active el inicio de sesión en dos pasos en su cuenta de Empora, guarde diez códigos de recuperación, confíe en un navegador durante 30 días y vuelva a entrar si pierde el teléfono con los códigos."
sidebar_position: 6
keywords:
  - empora two-factor
  - empora 2fa
  - empora recovery codes
  - lost authenticator phone
  - empora sign-in security
last_update:
  date: 2026-12-31
---

# Inicio de sesión en dos pasos

**La verificación en dos pasos agrega un código de su teléfono a cada inicio de sesión en su cuenta de Empora.** Google
demuestra quién es usted; el código demuestra que es usted quien inicia sesión ahora. Está desactivada salvo que usted la
active, y se encuentra en su cuenta, en **Ajustes, [Seguridad](https://emporacommerce.com/dashboard/settings?tab=security)**.

Una vez activada, Empora también pide un código antes de volver a mostrar una [clave de acceso](./access-keys.md) o un
[secreto de firma](./webhooks.md#adding-an-address), y la página para conectar un
[asistente](./assistants.md) solo se abre cuando su inicio de sesión ya pasó la verificación en dos pasos. Protege su cuenta de Empora, no el área de administración de su WordPress: el inicio de sesión propio del plugin no cambia.

## Cómo configurarla {#setting-it-up}

1. Elija **Activar la verificación en dos pasos**. Si su último inicio de sesión con Google tiene más de 10 minutos,
   Empora primero le pide que confirme con Google, porque esto cambia la forma en que inicia sesión.
2. **Escanee el código QR** con su aplicación de autenticación. Funcionan Google Authenticator, Microsoft Authenticator,
   1Password y Authy. Si no puede escanearlo, escriba en la aplicación la clave que aparece debajo.
3. **Escriba los seis dígitos** que muestra la aplicación y elija **Comprobar el código**.
4. **Guarde sus diez códigos de recuperación.** Aparecen cuando se acepta el código. Use **Copiar todos** o
   **Descargar**, que guarda `empora-recovery-codes.txt`, y luego marque *“Guardé estos códigos en un lugar distinto de mi teléfono”*.

La verificación en dos pasos se activa en el momento en que se acepta el código, así que guarde los códigos antes de
cerrar la ventana. Empora le escribe para avisarle que se activó. La clave para escanear se conserva durante 10 minutos;
después, empiece de nuevo.

## Cómo iniciar sesión {#signing-in}

Inicia sesión con Google como siempre. Luego, Empora le pide el código de seis dígitos de Empora que muestra su
aplicación de autenticación.

Después de cinco códigos seguidos que no coinciden, Empora espera 5 minutos antes de aceptar otro código. Un código de
recuperación sigue funcionando durante la espera. Un código que no coincide suele deberse a un teléfono con la hora
desfasada: configúrelo con la hora de la red y pruebe el código más reciente.

### Recordar un navegador {#remembering-a-browser}

Debajo del cuadro del código, marque *“No pedir el código en este navegador durante 30 días”* en un navegador de
confianza. Ese navegador inicia sesión entonces solo con Google durante 30 días; Google se sigue pidiendo cada vez.

- Un navegador solo se recuerda después de un código de su teléfono, nunca después de un código de recuperación, y nunca
  si usted no marca la casilla.
- Un navegador recordado no cuenta como código para mostrar claves y secretos. Empora lo sigue pidiendo.
- **Navegadores recordados**, en Seguridad, muestra cada uno con la fecha en que se recordó y cuándo vuelve a pedir el
  código. Use **Olvidar** en uno, u **Olvidar todos**, y el siguiente inicio de sesión ahí pedirá un código.

### Cuánto tiempo dura su sesión {#staying-signed-in}

Su sesión sigue abierta hasta que usted la cierre, en el sitio web y en la aplicación.

- **En el sitio web**, tras dos horas sin uso, un navegador que no esté recordado vuelve a pedir un código.
- **En la aplicación**, un solo código basta hasta que cierre la sesión allí.
- **Cerrar sesión** afecta solo a ese navegador o teléfono. **Cerrar sesión en todos los demás**, en la página de seguridad, cierra todas las demás.

## Códigos de recuperación {#recovery-codes}

Recibe diez. Cada uno tiene diez caracteres con un guion, como `k7m2q-x9tpa`, y cada uno le permite iniciar sesión una
vez si pierde su teléfono. Empora solo los muestra cuando se crean y guarda únicamente una huella de cada uno, así que no
puede volver a mostrárselos, ni tampoco nadie de Empora.

- Al usar uno, Empora le escribe con cuántos le quedan. Seguridad también muestra la cantidad.
- **Crear códigos de recuperación nuevos** requiere un código de su teléfono. El juego anterior deja de funcionar en
  cuanto se crea el nuevo.
- Guárdelos en un lugar distinto de su teléfono: un administrador de contraseñas, o impresos y bien guardados.

## Un teléfono nuevo {#a-new-phone}

**Cambiar a un teléfono nuevo** pide primero un código del teléfono que usa ahora, o un código de recuperación si ya no
tiene ese teléfono. Luego escanee la clave nueva con el teléfono nuevo y escriba su código. Sus códigos de recuperación
siguen siendo los mismos, y los códigos del teléfono anterior dejan de funcionar.

## Cómo desactivarla {#turning-it-off}

**Desactivar la verificación en dos pasos** requiere un código de su teléfono. Después:

- el inicio de sesión vuelve a ser solo con Google;
- se olvidan todos los navegadores recordados;
- sus códigos de recuperación dejan de funcionar;
- las claves de acceso y los secretos de firma vuelven a mostrarse solo con una confirmación de Google.

Empora le escribe para avisarle que se desactivó, por si no fue usted. Puede volver a activarla cuando quiera, con una
clave nueva y un juego nuevo de códigos.

## Si pierde su teléfono {#losing-your-phone}

1. **Inicie sesión con un código de recuperación.** En la página del código, elija *Usar un código de recuperación*.
2. Elija **Cambiar a un teléfono nuevo** en Seguridad, con un segundo código de recuperación como prueba, o **Desactivar
   la verificación en dos pasos** cuando pueda volver a escribir un código.
3. Elija **Crear códigos de recuperación nuevos** cuando el teléfono nuevo funcione, porque al juego que tiene ahora le
   quedan menos códigos.

Si no tiene teléfono ni le quedan códigos de recuperación, escriba a [aoneahsan@gmail.com](mailto:aoneahsan@gmail.com)
**desde la dirección de Google con la que inicia sesión**. Comprobamos que es usted antes de restablecer nada.

### Lo que el soporte puede y no puede hacer {#what-support-can-do}

El soporte puede hacer una sola cosa: desactivar la verificación en dos pasos en su cuenta, después de comprobar que la
solicitud vino de su dirección de Google. El restablecimiento requiere un motivo por escrito, que Empora guarda en el registro de su cuenta junto con el nombre de la
persona que lo hizo, y Empora le escribe para avisarle que ocurrió. Además:

- olvida todos los navegadores recordados;
- cierra su sesión en todas partes, lo que también termina cualquier [clave anterior](./access-keys.md#moving-from-older-keys),
  ya que esas claves pertenecen a inicios de sesión;
- hace que sus códigos de recuperación dejen de funcionar.

Sus claves de acceso `em_pat_`, sus asistentes conectados y sus direcciones de webhook quedan como están. Cuando vuelva a
entrar, active otra vez la verificación en dos pasos con su teléfono nuevo.

El soporte no puede:

- ver sus códigos de recuperación, porque Empora solo guarda una huella de cada uno;
- crearle un juego nuevo ni pasar la verificación en dos pasos a un teléfono nuevo por usted; solo usted puede hacerlo,
  en Seguridad;
- mostrarle una clave de acceso ni un secreto de firma.

El soporte no restablece la verificación en dos pasos a partir de un mensaje que no vino de su dirección de Google, diga
quien diga que lo envía.

## Inicios de sesión recientes {#recent-sign-ins}

Seguridad muestra los inicios de sesión recientes en su cuenta: el navegador, la hora y cómo pasó cada uno (Google,
Google y un código, Google y un código de recuperación, o Google con un navegador recordado). Nada sobre dónde estaba.
Cada inicio de sesión y cada código rechazado quedan registrados.

**Cerrar sesión en todos los demás** termina a la vez todos los demás inicios de sesión de su cuenta, en otros
navegadores y aplicaciones. Este navegador sigue con la sesión iniciada.

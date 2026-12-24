---
id: setup
title: "Configurar una implementación de marca blanca"
description: "Cómo se prepara un Empora de marca blanca cuando usted paga por transferencia de Wise: usted envía su dominio y su marca, y nosotros hacemos la versión y el archivo de licencia que sirve su instalación."
slug: /white-label/setup
sidebar_position: 3
last_update:
  date: 2026-11-14
keywords:
  - empora white label
  - white-label woocommerce plugin
  - white label setup
---

# Configurar su implementación

Nada de esto requiere que usted administre un servidor. Nosotros hacemos la configuración; usted nos envía lo que solo usted tiene.

1. **Paga por transferencia de Wise.** El botón de pago abre nuestra página de pago en la misma pestaña, con los datos
   de la transferencia. Usted envía la transferencia y nos da su referencia; cuando la confirmamos, nuestro servicio de
   licencias emite su licencia y le envía por correo su clave y un certificado.
2. **Su marca.** Le escribimos para pedirle el nombre de su producto, su logotipo y sus colores, y el dominio en el que
   funcionará el panel.
3. **Su dominio.** Usted apunta el dominio a la dirección que le damos. Los cambios de DNS le corresponden a usted;
   nosotros no podemos hacerlos por usted.
4. **La compilación.** Construimos el panel y el plugin con su marca e implementamos el panel en su dominio.
5. **El archivo de licencia.** La implementación sirve `/.well-known/empora-white-label-license.json`, que identifica
   su licencia. A partir de ese momento, la clave aparece como activa en la [página de verificación](https://empora.aoneahsan.com/verify-license).

Una implementación comprueba su propia licencia cuando se inicia y cuando un visitante vuelve a la pestaña. Si no puede
comunicarse con nuestro servicio de licencias, sigue funcionando y vuelve a comprobarla la próxima vez; nunca se apaga
por estar sin conexión.

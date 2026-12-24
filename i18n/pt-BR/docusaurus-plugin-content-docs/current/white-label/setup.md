---
id: setup
title: "Como é configurada uma implantação white-label"
description: "Como um Empora white-label é preparado quando você paga por transferência Wise: você envia o domínio e a marca, e nós fazemos a versão e o arquivo de licença que sua instalação serve."
slug: /white-label/setup
sidebar_position: 3
last_update:
  date: 2026-11-14
keywords:
  - empora white label
  - white-label woocommerce plugin
  - white label setup
---

# A configuração da sua implantação

Nada aqui exige que você rode um servidor. Nós fazemos a configuração; você nos manda o que só você tem.

1. **Você paga por transferência pela Wise.** O botão de pagar abre a nossa página de pagamento na mesma aba, com os
   dados da transferência. Você faz a transferência e nos informa a referência dela; assim que a confirmamos, o nosso
   serviço de licenças emite a sua licença e manda por e-mail a chave e um certificado.
2. **A sua marca.** Mandamos um e-mail para pedir o nome do seu produto, o seu logo e as suas cores, e o domínio em que o
   painel vai rodar.
3. **O seu domínio.** Você aponta o domínio para o endereço que nós informarmos. A alteração do DNS fica com você; nós
   não podemos fazê-la por você.
4. **O build.** Fazemos o build do painel e do plugin com a sua marca e implantamos o painel no seu domínio.
5. **O arquivo de licença.** A implantação serve `/.well-known/empora-white-label-license.json`, que identifica a sua
   licença. A partir daí, a chave aparece como ativa na [página de verificação](https://empora.aoneahsan.com/verify-license).

Uma implantação confere a própria licença quando inicia e quando um visitante volta para a aba. Se o nosso serviço de
licenças estiver fora de alcance, ela continua funcionando e confere de novo na próxima vez; ela nunca é desligada por
estar sem conexão.

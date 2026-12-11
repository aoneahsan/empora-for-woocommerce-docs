---
id: privacy-and-data
title: Privacidade e tratamento de dados
description: Exatamente quais dados o Empora for WooCommerce envia, para quais endpoints e em que condições — e o que nunca sai do seu site.
keywords:
  - empora privacy
  - woocommerce gdpr
  - plugin data handling
  - third party endpoints
sidebar_position: 5
---

# Privacidade e tratamento de dados

Esta página reproduz a declaração de privacidade do próprio plugin (a versão oficial vem dentro do `readme.txt` do plugin e está em [empora.aoneahsan.com/privacy](https://empora.aoneahsan.com/privacy)). O princípio: **os dados da sua loja ficam no seu site**, a menos que você ative de propósito uma integração que os envie para outro lugar.

## O que nunca sai do seu site {#what-never-leaves-your-site}

Os dados pessoais dos clientes, os detalhes dos pedidos, o seu catálogo de produtos e as configurações da loja ficam na sua própria instalação do WordPress e **nunca** são transmitidos aos servidores do autor. Os únicos dados de clientes ou de pedidos que saem do seu site são os que você envia ativamente por uma integração de terceiros que você liga (por exemplo, sincronizar um pedido com o Klaviyo).

## 1. Ativação e validação da licença (só premium) {#1-license-activation--validation-premium-only}

- **Endpoint:** `https://empora-api.aoneahsan.com`
- **Quando:** só quando um administrador ativa uma licença em **Empora → Plano** e nas revalidações agendadas.
- **Dados enviados:** chave de licença, URL do site, nome do site, versão do WordPress, versão do WooCommerce, versão do PHP, versão do plugin.
- **Por quê:** para verificar a licença e determinar quais módulos premium este site pode ativar.
- **Como recusar:** não informe uma chave de licença. Sem chave, o plugin não faz nenhuma chamada para cá, e o núcleo gratuito funciona por completo.

## 2. Envio de arquivos e mídia (só recursos premium) {#2-file--media-uploads-premium-features-only}

- **Endpoint:** `https://fileshub.zaions.com`
- **O que é:** o FilesHub, um **produto irmão operado pela Zaions**, a mesma organização que
  publica o Empora, e não um fornecedor terceiro. Ele guarda as mídias que um módulo premium gera ou que
  um administrador envia, e envia os e-mails transacionais do plugin.
- **Quando:** só quando um administrador usa um recurso que envia mídia: faturas em PDF, imagens de vales-presente ou
  anexos de importação e exportação. Nada é enviado no núcleo gratuito, e nada é enviado em
  segundo plano.
- **Dados enviados:** o arquivo que você escolhe enviar, mais um token de autenticação que identifica o site. Nenhum
  registro de cliente e nenhum dado de pedido é enviado por esse caminho.
- **Como recusar:** não ative os módulos premium que enviam arquivos. Eles vêm desligados por padrão.

### As páginas de white-label e de verificação do site {#the-websites-white-label-and-verify-pages}

Isto se refere ao site, não ao plugin. As [páginas de white-label](https://empora.aoneahsan.com/white-label) e a
[página de verificação](https://empora.aoneahsan.com/verify-license) buscam preços, orçamentos e verificações de licença
no nosso serviço de licenças pelo seu navegador, então o seu endereço IP e essas requisições chegam a esse serviço; iniciar
um pagamento abre a nossa página de pagamento com os dados da transferência, e você paga por transferência bancária pela Wise. A [Política de Privacidade](https://empora.aoneahsan.com/privacy) do
site (seção 2.6) lista o que o pedido de um comprador de white-label guarda.

## 3. Integrações de terceiros por módulo (desligadas por padrão) {#3-per-module-third-party-integrations-off-by-default}

Elas ficam desligadas até você ativar o módulo e configurar as credenciais. O que é enviado depende do módulo:

| Integração | Endpoint | Dados |
| --- | --- | --- |
| Square | `connect.squareup.com` | Sincronização de produtos e estoque. |
| Klaviyo | `a.klaviyo.com` | Eventos de clientes + pedidos. |
| Google Listings & Ads | Google | Sincronização do feed de produtos. |
| Cotações do módulo Várias moedas | exchangerate-api.com / openexchangerates.org | Só a lista de códigos de moeda, nenhum dado da loja. |
| Login social | Provedores OAuth | O handshake OAuth padrão, quando um cliente escolhe essa forma de login. |
| SMS | Twilio (etc.) | Texto da mensagem + telefone do destinatário, só quando o SMS está ativado. |

## 4. Telemetria e análise {#4-telemetry--analytics}

Esta versão **não** inclui nenhuma análise de uso integrada. Se a telemetria for acrescentada no futuro, ela será opt-in por padrão e informada aqui e no plugin.

## 5. Aplicativos que você conecta à sua conta do Empora (desligados até você adicionar um) {#5-apps-you-connect-to-your-empora-account-off-until-you-add-one}

Isto se refere à sua conta do Empora, não ao plugin. Uma [chave de acesso](../developers/access-keys.md), um
[assistente conectado](../developers/assistants.md), como o Claude ou o ChatGPT, ou um
[endereço de webhook](../developers/webhooks.md) recebe só as partes da sua conta que você marca: as suas licenças, os
sites em que elas estão ativadas, o seu plano e as suas conexões de loja, com os totais que a sua Visão geral mostra. As
chaves de licença, as chaves do WooCommerce por trás de uma conexão de loja, os dados de cartão e qualquer informação sobre
os seus compradores nunca são enviados, não importa o que você marque. Cada um envia os dados para quem o opera: a empresa
que faz o assistente, ou o seu próprio servidor. Nenhum deles existe até você adicioná-lo, e removê-lo interrompe o envio na hora.

## Observações sobre GDPR e conformidade {#gdpr--compliance-notes}

- Como os dados da loja e dos clientes ficam no seu site, você continua sendo o controlador desses dados.
- Quando você ativa uma integração, o provedor atua como operador (ou como controlador por conta própria) dos dados que você envia a ele; leia os termos de cada provedor.
- Registre as integrações ativadas na política de privacidade da sua loja, para que o que os seus clientes leem corresponda à realidade.

## Fontes oficiais {#canonical-sources}

- Política de Privacidade do plugin: incluída no `readme.txt` e em [empora.aoneahsan.com/privacy](https://empora.aoneahsan.com/privacy).
- Política de privacidade do autor: [zaions.com/privacy](https://zaions.com/privacy).

## Veja também {#related}

- [API de licenças](/reference/license-api)
- [Perguntas frequentes](/faq)

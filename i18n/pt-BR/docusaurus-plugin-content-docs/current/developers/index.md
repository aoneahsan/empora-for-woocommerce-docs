---
id: index
title: O Empora para desenvolvedores
sidebar_label: Visão geral
description: Acesse as suas licenças do Empora, as ativações de sites, o plano e as conexões de loja por um script, pelo Claude ou pelo ChatGPT, ou por um servidor seu, com a verificação em duas etapas protegendo a conta.
slug: /developers
sidebar_position: 1
keywords:
  - empora api
  - empora mcp server
  - empora webhooks
  - woocommerce licence api
  - empora access key
last_update:
  date: 2026-11-21
---

# O Empora para desenvolvedores

**A sua conta do Empora pode ser acessada por ferramentas que você mesmo conecta:** um script ou uma planilha com uma
chave de acesso, um assistente como o Claude ou o ChatGPT, ou um servidor seu que fica sabendo de cada mudança por um
webhook. Você configura os três na sua conta, em **Configurações, [Outros aplicativos](https://empora.aoneahsan.com/dashboard/settings?tab=apps)**,
em todos os planos, o Free também.

Cada um acessa só as partes que você marcar, e só da sua própria conta. Nenhum deles acessa a sua loja em si: os seus
compradores, pedidos e produtos ficam no seu próprio banco de dados do WordPress, e nada aqui muda isso.

## Três formas de acesso {#three-ways-in}

| Você quer | Use | Página |
|---|---|---|
| Um script, uma planilha ou um relatório que leia as suas licenças e conexões de loja | Uma chave de acesso e a API | [Chaves de acesso](./access-keys.md), [A API](./api.md) |
| Que o Claude, o ChatGPT, o Claude Code ou o Cursor cuidem das licenças e conexões por você | O endereço do Empora para assistentes | [Assistentes](./assistants.md) |
| Que os seus próprios sistemas fiquem sabendo quando uma licença, um site, um plano ou uma conexão muda | Um endereço de webhook | [Webhooks](./webhooks.md) |

Os três agem em seu nome. Uma chave ou um assistente nunca pode fazer mais do que você mesmo faria na conta, e
geralmente faz menos, porque recebe só o que você marcar.

## O que um aplicativo de fora pode acessar {#what-an-outside-app-can-reach}

Quatro partes da sua conta, cada uma lida por completo. São permitidas duas pequenas alterações, e uma remoção que
sempre espera por você.

| Parte | Leitura | Alteração |
|---|---|---|
| **Licenças** | Plano, status, data de vencimento e quantos sites cada licença permite | Nada |
| **Sites** | Onde cada licença está ativada, com as versões do WordPress, do WooCommerce e do Empora | Desativar um site, o que libera a vaga dele na licença |
| **Plano e cobrança** | Seu plano, o status dele e a próxima data de renovação | Nada |
| **Conexões de loja** | As lojas conectadas ao seu painel: nome, endereço, última sincronização e os totais mostrados | Renomear uma conexão. Pedir para desconectar uma |

Desconectar uma loja sempre espera o seu sim no Empora, em até 10 minutos, seja qual for o aplicativo que pedir. O
aplicativo só recebe um link para mandar a você. [Como uma remoção espera por você](./api.md#removals-wait-for-you).

### O que ele nunca acessa {#what-it-never-reaches}

Não importa o que você marque, estes dados nunca saem do servidor do Empora por uma chave, um assistente ou um webhook:

- as suas chaves de licença, as que você cola no plugin;
- as chaves do WooCommerce que o Empora guarda para uma conexão de loja;
- os seus compradores, pedidos e endereços, que ficam na sua própria loja;
- os dados do cartão, que ficam com a Polar, e o seu login do Google;
- a conta de qualquer outra pessoa.

O servidor só envia um campo quando ele está em uma lista fixa daquela parte. Uma coluna nova acrescentada a uma
tabela depois não chega a ninguém até ser incluída nessa lista de propósito.

## Os endereços {#the-addresses}

| O quê | Endereço |
|---|---|
| A API | `https://empora-api.aoneahsan.com/api/v1` |
| A descrição OpenAPI dela | [`/api/v1/openapi.json`](https://empora-api.aoneahsan.com/api/v1/openapi.json), também em [Markdown](https://empora-api.aoneahsan.com/api/v1/openapi.md) |
| O endereço para assistentes (MCP) | `https://empora-api.aoneahsan.com/mcp` |
| Onde você configura tudo | [Configurações, Outros aplicativos](https://empora.aoneahsan.com/dashboard/settings?tab=apps) e [Configurações, Segurança](https://empora.aoneahsan.com/dashboard/settings?tab=security) |

O arquivo OpenAPI é gerado a partir da mesma lista com que o servidor registra as rotas, então os dois não têm como
divergir. Ele não precisa de chave.

## Limites de cada plano {#limits-on-each-plan}

| Plano | Chaves de acesso | Requisições por dia | Endereços de webhook | Conexões de assistentes |
|---|---|---|---|---|
| Free | 5 | 5.000 | 3 | 3 |
| Starter | 25 | 50.000 | 20 | 10 |
| Professional | 25 | 50.000 | 20 | 10 |
| Business | 25 | 50.000 | 20 | 10 |
| Enterprise | 50 | 100.000 | 40 | 25 |

As requisições contam cada chamada de uma chave ou de um assistente, e recomeçam à meia-noite UTC. Uma chamada acima
do limite recebe uma resposta `429` com o horário em que libera de novo; nada é cobrado. **Uso em relação ao seu plano**,
no topo de Outros aplicativos, mostra os números da sua própria conta, e são esses que o Empora aplica.

## Chaves e segredos ficam ocultos até você confirmar que é você {#keys-and-secrets-stay-hidden}

O Empora só cria ou mostra uma chave de acesso ou um segredo de assinatura de webhook quando o seu login com o Google
tem no máximo 10 minutos. Com o [login com verificação em duas etapas](./two-factor.md) ativado, ele também precisa de
um código do seu celular digitado neste login; um navegador salvo não conta como código. Quando falta qualquer um dos
dois, o Empora pede que você confirme antes de continuar.

## Esta não é a API REST do plugin {#not-the-plugin-api}

Tudo nesta seção conversa com a sua **conta do Empora** em `empora-api.aoneahsan.com`. O plugin do WordPress na sua
loja tem as próprias rotas internas em `/wp-json/aiowc/v1`, que atendem as telas de administração dele e não foram
feitas para uso externo. Elas estão descritas em [API REST](../reference/rest-api.md).

## Nesta seção {#in-this-section}

- [Chaves de acesso](./access-keys.md): criar, mostrar de novo, substituir e remover uma chave, e migrar das chaves antigas.
- [A API](./api.md): todas as rotas, com exemplos em `curl` e as respostas que elas dão.
- [Assistentes](./assistants.md): conectar o Claude, o ChatGPT, o Claude Code ou o Cursor, e o que cada um pode fazer.
- [Webhooks](./webhooks.md): todos os eventos, exemplos de entregas e a verificação de uma assinatura em Node ou PHP.
- [Login com verificação em duas etapas](./two-factor.md): como ativar, os códigos de recuperação, um navegador salvo e um celular perdido.
- [Registro de mudanças para desenvolvedores](./changelog.md): o que mudou aqui, e quando.

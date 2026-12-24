---
id: license-api
title: "API de licenças: como o plugin é ativado"
sidebar_label: "API de licenças"
description: "As rotas de licença que o plugin Empora chama para ativar, conferir e liberar um site, como uma chave se vincula à URL de um site e quais módulos cada resposta libera."
keywords:
  - empora license api
  - license activation endpoint
  - woocommerce license validation
sidebar_position: 4
---

# API de licenças

A **API de licenças** é o contrato entre o plugin do Empora em uma loja e o servidor de licenças no backend. Ela define como uma licença é vinculada a um site e quais módulos premium esse site pode ativar.

O plugin chama esses endpoints por você. Esta página documenta o contrato por transparência e para quem hospeda o servidor por conta própria ou faz auditoria.

URL base: `https://empora-api.aoneahsan.com/api`. Estes endpoints usados pelo plugin têm limite de requisições e são identificados pela chave de licença + URL do site (não por um token de usuário).

## Endpoints {#endpoints}

| Método | Caminho | Finalidade |
|---|---|---|
| `POST` | `/v1/licenses/activate` | Vincula esta chave de licença à URL deste site. Conta no limite de sites do plano. Retorna o plano + a lista de módulos liberados. |
| `POST` | `/v1/licenses/validate` | Confere de novo se a licença continua válida para este site e atualiza os módulos liberados. Roda de forma agendada. |
| `POST` | `/v1/licenses/deactivate` | Libera este site da licença, abrindo uma vaga. |

## Fluxo de ativação {#activation-flow}

```mermaid
sequenceDiagram
  participant P as Plugin Empora
  participant S as Servidor de licenças
  P->>S: POST /v1/licenses/activate { key, siteUrl }
  S-->>P: { plan, maxSites, entitlements[] }
  Note over P: Salva os módulos liberados e libera os premium
  loop periodicamente
    P->>S: POST /v1/licenses/validate { key, siteUrl }
    S-->>P: { valid, entitlements[] }
  end
  P->>S: POST /v1/licenses/deactivate { key, siteUrl }
  S-->>P: { released: true }
```

## O que a lista de módulos liberados controla {#what-entitlements-control}

A resposta traz uma **lista de módulos liberados**: o conjunto de ids dos módulos premium que esta licença libera. O plugin usa essa lista para:

- Mostrar e permitir ativar exatamente esses módulos premium na grade de **Módulos**.
- Ocultar ou desativar os módulos que o plano não inclui.
- Ficar em dia quando você muda para um plano maior ou menor (o próximo `validate` atualiza a lista).

## Contagem de sites {#site-counting}

A ativação vincula a licença à **URL do seu site**. Cada site ativo conta no `maxSites` do plano. Para levar uma licença para um site novo, desative um antigo (pela tela **Plano** do plugin ou pelo painel da sua conta) para liberar uma vaga.

## Comportamento em caso de falha {#failure-behaviour}

- Se o servidor estiver fora do ar, o plugin mantém os **últimos** módulos liberados conhecidos durante um período de carência, para que uma queda passageira não desligue os seus recursos premium no meio do dia.
- Uma resposta definitiva `invalid`/`deactivated` desliga os módulos premium; o núcleo gratuito nunca é afetado.

## Observação sobre hospedagem própria {#self-hosting-note}

O servidor de licenças é o backend Laravel do monorepo do Empora. Se você hospedar esse servidor por conta própria, aponte a URL base de atualização e de licença do plugin para a sua implantação e mantenha o mesmo contrato de endpoints descrito acima.

## Veja também {#related}

- [Ativar sua licença](/getting-started/activating-your-license)
- [API REST](/reference/rest-api)

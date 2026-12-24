---
id: api
title: "A API do Empora: rotas e exemplos"
sidebar_label: "A API do Empora"
description: "Todas as rotas da API do Empora com exemplos em curl e respostas reais: leia licenças, sites, plano e conexões de loja, desative um site ou mude o nome de uma conexão."
sidebar_position: 3
keywords:
  - empora api
  - empora rest api
  - woocommerce licence api
  - empora openapi
  - deactivate licence site api
last_update:
  date: 2026-11-21
---

# A API do Empora

**A API do Empora lê as suas próprias licenças, os sites em que elas estão ativadas, o seu plano e as suas conexões de
loja, e faz duas alterações: desativar um site e renomear uma conexão.** Desconectar uma loja pode ser pedido e, depois,
espera o seu sim no Empora. Ela fica em:

```text
https://empora-api.aoneahsan.com/api/v1
```

Todas as rotas abaixo respondem em JSON e só acessam a conta a que a chave pertence. Um registro na conta de outra
pessoa responde `404`, nunca `403`, então uma chave não consegue nem descobrir que ele existe.

A descrição legível por máquina é [`/api/v1/openapi.json`](https://empora-api.aoneahsan.com/api/v1/openapi.json)
(OpenAPI 3.1, também em [Markdown](https://empora-api.aoneahsan.com/api/v1/openapi.md)). Ela não precisa de chave e é
gerada a partir da mesma lista que as rotas, então uma rota desta página que não esteja lá é um erro desta página.

## Autenticar as requisições {#signing-requests}

Envie uma [chave de acesso](./access-keys.md) como token bearer:

```bash
export EMPORA_KEY='em_pat_…'

curl -s https://empora-api.aoneahsan.com/api/v1/licences \
  -H "Authorization: Bearer $EMPORA_KEY"
```

Sem chave, ou com uma chave removida, expirada ou digitada errado, a resposta é `401`:

```json
{
  "success": false,
  "error": {
    "code": "UNAUTHENTICATED",
    "message": "Send an access key as a bearer token: Authorization: Bearer em_pat_…"
  }
}
```

A API só aceita chaves. O login do seu navegador no painel não funciona aqui, e uma chave de licença também não.

## O que vem na resposta {#what-comes-back}

Um único item vem dentro de `data`:

```json
{ "success": true, "data": { "id": 4182, "plan": "professional" } }
```

Uma lista vem como um array dentro de `data`, com o cursor da próxima página em `meta`:

```json
{ "success": true, "data": [ { "id": 4182 } ], "meta": { "next_cursor": null } }
```

As datas seguem a ISO 8601 com o deslocamento de fuso horário, como `2026-11-21T09:14:03+00:00`. Um campo sem valor vem
como `null`, nunca ausente: toda resposta de uma parte traz os mesmos campos.

## Erros {#errors}

Todo erro tem o mesmo formato:

```json
{
  "success": false,
  "error": {
    "code": "SCOPE_REQUIRED",
    "message": "This key was not given that. Make a new key and tick it.",
    "details": { "scope": "stores:write" }
  }
}
```

| Status | `code` | Quando |
|---|---|---|
| 401 | `UNAUTHENTICATED` | Sem chave, ou uma chave removida, expirada ou que não é uma chave real |
| 403 | `SCOPE_REQUIRED` | A chave não recebeu a opção de que esta rota precisa. `details.scope` diz qual é |
| 404 | `NOT_FOUND` | Não há nada com esse id na sua conta |
| 422 | `VALIDATION_FAILED` | Um parâmetro ou o corpo está errado. `details` diz qual |
| 422 | `INVALID_CURSOR` | O cursor não é um que o Empora deu para esta lista, ou tem mais de 15 minutos |
| 429 | `DAILY_REQUEST_LIMIT` | As requisições de hoje do seu plano acabaram |
| 429 | `TOO_MANY_REQUESTS` | Mais de 120 requisições em um minuto vindas de um mesmo endereço |

Leia o `code`, não a `message`. Os códigos continuam os mesmos; as mensagens são escritas para pessoas e podem mudar de
redação.

## Páginas de resultados {#pages-of-results}

As listas vêm das mais recentes para as mais antigas, 20 por página. Peça até 50 com `limit`. Quando `meta.next_cursor`
for uma string, envie-o de volta como `cursor` para a próxima página; quando for `null`, você está na última página.

```bash
curl -s "https://empora-api.aoneahsan.com/api/v1/sites?limit=50&cursor=$NEXT" \
  -H "Authorization: Bearer $EMPORA_KEY"
```

Um cursor dura 15 minutos e pertence a uma só lista. Ele não pode ser reutilizado em outra lista, nem lido para ver o que guarda.

## Limites de requisições {#rate-limits}

Toda chamada feita com uma chave válida conta nas **requisições por dia** do seu plano, inclusive uma chamada recusada
por falta de uma opção marcada. A contagem recomeça à meia-noite UTC. Cada resposta traz:

| Cabeçalho | O que traz |
|---|---|
| `RateLimit-Limit` | As requisições por dia do seu plano |
| `RateLimit-Remaining` | O que ainda resta hoje |
| `RateLimit-Reset` | Segundos até a meia-noite UTC |

Passado o limite, a resposta é `429`, com `Retry-After` em segundos e `details.resets_at`. Nada é cobrado e nada fica
na fila: chame de novo depois que a contagem recomeçar. Os números de cada plano estão em
[Limites de cada plano](./index.md#limits-on-each-plan).

## A sua conta {#your-account}

### `GET /account` {#get-account}

O seu nome, o seu plano, o que esta chave pode fazer e o uso de hoje dos limites do seu plano. Qualquer chave pode
chamar esta rota. A resposta aparece em [Conferir o que uma chave pode fazer](./access-keys.md#checking-what-a-key-can-do).

## Licenças {#licences}

Precisa de **Licenças, Leitura** (`licences:read`).

### `GET /licences` {#get-licences}

As suas licenças, das mais recentes para as mais antigas.

```bash
curl -s https://empora-api.aoneahsan.com/api/v1/licences \
  -H "Authorization: Bearer $EMPORA_KEY"
```

```json
{
  "success": true,
  "data": [
    {
      "id": 4182,
      "plan": "professional",
      "status": "active",
      "expires_at": "2027-11-21T09:14:03+00:00",
      "max_sites": 1,
      "active_sites": 1,
      "created_at": "2025-11-21T09:12:40+00:00"
    }
  ],
  "meta": { "next_cursor": null }
}
```

`status` é um destes: `active`, `expired`, `suspended` ou `revoked`. `expires_at` é `null` para uma licença que não
expira. `active_sites` conta os sites ativados nela agora. A chave de licença em si nunca vem em uma resposta.

### `GET /licences/{id}` {#get-licence}

Uma licença, no mesmo formato.

## Sites {#sites}

A leitura precisa de **Sites, Leitura** (`sites:read`).

### `GET /sites` {#get-sites}

Onde as suas licenças estão ativadas, das mais recentes para as mais antigas. Acrescente `licence_id` para ver só os
sites de uma licença.

```bash
curl -s "https://empora-api.aoneahsan.com/api/v1/sites?licence_id=4182" \
  -H "Authorization: Bearer $EMPORA_KEY"
```

```json
{
  "success": true,
  "data": [
    {
      "id": 9031,
      "licence_id": 4182,
      "site_url": "https://shop.example.com",
      "site_name": "Harbour Tea Co.",
      "wp_version": "6.8.3",
      "wc_version": "10.3.0",
      "plugin_version": "1.0.0",
      "is_active": true,
      "activated_at": "2026-02-03T11:20:15+00:00",
      "last_validated_at": "2026-11-21T06:00:02+00:00"
    }
  ],
  "meta": { "next_cursor": null }
}
```

As versões são as que o plugin informou da última vez que se comunicou com o servidor, então podem estar um dia
atrasadas em relação à sua loja.

### `POST /sites/{id}/deactivate` {#deactivate-site}

Precisa de **Sites, Desativar um site** (`sites:write`). Libera a vaga do site na licença dele, como **Desativar** no seu
painel. O plugin nesse site para de validar com esta licença até ser ativado de novo. Os dados da própria loja ficam como
estão.

```bash
curl -s -X POST https://empora-api.aoneahsan.com/api/v1/sites/9031/deactivate \
  -H "Authorization: Bearer $EMPORA_KEY"
```

A resposta é o site com `"is_active": false`. Desativar um site que já está inativo não muda nada e dá a mesma
resposta.

## Plano e cobrança {#plan}

### `GET /plan` {#get-plan}

Precisa de **Plano e cobrança, Leitura** (`plan:read`).

```bash
curl -s https://empora-api.aoneahsan.com/api/v1/plan \
  -H "Authorization: Bearer $EMPORA_KEY"
```

```json
{
  "success": true,
  "data": {
    "plan": "professional",
    "status": "active",
    "current_period_end": "2026-12-21T09:14:03+00:00",
    "cancel_at_period_end": false,
    "pending_plan": null
  }
}
```

Para uma conta sem plano pago, a resposta traz `"status": "none"` com o plano dela, geralmente `free`. `pending_plan` indica uma
mudança de plano já agendada para valer mais tarde, e é `null` quando não há nenhuma. Os dados do cartão nunca vêm aqui; eles ficam com a Polar.

## Conexões de loja {#stores}

A leitura precisa de **Conexões de loja, Leitura** (`stores:read`).

### `GET /stores` {#get-stores}

As lojas conectadas ao seu painel, das mais recentes para as mais antigas.

```bash
curl -s https://empora-api.aoneahsan.com/api/v1/stores \
  -H "Authorization: Bearer $EMPORA_KEY"
```

```json
{
  "success": true,
  "data": [
    {
      "id": 311,
      "name": "Harbour Tea Co.",
      "url": "https://shop.example.com",
      "status": "connected",
      "last_sync_at": "2026-11-21T08:00:11+00:00",
      "last_sync_status": "ok",
      "totals": { "orders": 12, "revenue": 340.5 },
      "created_at": "2026-03-14T16:41:09+00:00"
    }
  ],
  "meta": { "next_cursor": null }
}
```

`totals` traz os números de resumo que a sua Visão geral mostra para essa loja, só números e no máximo 20 deles, e é
`null` antes da primeira sincronização. Quais números aparecem depende do que a loja informou. Um nome, um e-mail ou
qualquer outra coisa sobre um comprador não tem como passar por este campo: tudo o que não é número é descartado. As
chaves do WooCommerce que o Empora guarda para a conexão nunca vêm em uma resposta.

### `GET /stores/{id}` {#get-store}

Uma conexão de loja, no mesmo formato.

### `PATCH /stores/{id}` {#rename-store}

Precisa de **Conexões de loja, Renomear uma conexão** (`stores:write`). Só o nome no Empora muda; nada muda na loja
em si.

```bash
curl -s -X PATCH https://empora-api.aoneahsan.com/api/v1/stores/311 \
  -H "Authorization: Bearer $EMPORA_KEY" \
  -H "Content-Type: application/json" \
  -d '{"name": "Harbour Tea, wholesale"}'
```

O nome tem de 1 a 120 caracteres, e qualquer HTML é retirado. A resposta é a conexão com o nome novo.

### `DELETE /stores/{id}` {#disconnect-store}

Precisa de **Conexões de loja, Desconectar uma loja** (`stores:delete`). Isto não desconecta nada. Ela só faz o
pedido e responde `202` com um link para você:

```bash
curl -s -X DELETE https://empora-api.aoneahsan.com/api/v1/stores/311 \
  -H "Authorization: Bearer $EMPORA_KEY"
```

```json
{
  "success": true,
  "data": {
    "ref": "rq_4hx9t2mk7qv3bn8wz6pc1jfd",
    "status": "waiting",
    "kind": "store",
    "asked_by": "Monthly sales sheet",
    "preview": {
      "store": "Harbour Tea Co.",
      "url": "https://shop.example.com",
      "connected_at": "2026-03-14T16:41:09+00:00"
    },
    "confirm_url": "https://empora.aoneahsan.com/dashboard/confirm/rq_4hx9t2mk7qv3bn8wz6pc1jfd",
    "expires_at": "2026-11-21T09:24:03+00:00",
    "note": "Nothing happens unless you say yes here."
  }
}
```

## As remoções esperam por você {#removals-wait-for-you}

Uma remoção pedida por uma chave ou por um assistente é só um pedido. Você abre o `confirm_url`, conectado ao Empora, e
lê o que sai e o que fica:

- **O que sai:** a conexão entre essa loja e o seu painel, as chaves do WooCommerce que o Empora guarda para ela
  (apagadas de vez) e os totais dela na sua Visão geral.
- **O que fica:** a sua loja, com os pedidos, clientes e produtos dela; o plugin do Empora nela; e a sua licença.

Depois você escolhe **Desconectar** ou **Manter conectada**. Nem a chave nem um assistente podem responder por você. Um
pedido dura 10 minutos; depois disso, ele expira e nada muda. Os pedidos que ainda esperam também aparecem no topo de
Outros aplicativos.

### `GET /removals/{ref}` {#get-removal}

Mostra se um pedido feito por esta conta foi respondido. Qualquer chave pode chamar esta rota.

| `status` | Significa |
|---|---|
| `waiting` | Ninguém respondeu ainda, e os 10 minutos não acabaram |
| `done` | Você disse sim, e a loja foi desconectada |
| `kept` | Você disse não. Nada mudou |
| `gone` | Você disse sim, mas a conexão já não existia |
| `expired` | Ninguém respondeu em 10 minutos. Nada mudou |

## O que a API nunca entrega {#what-the-api-never-serves}

- Chaves de licença, e as chaves do WooCommerce por trás de uma conexão de loja.
- Qualquer coisa sobre os seus compradores ou pedidos. Eles ficam na sua loja, e a API não tem rota até eles.
- Os dados do cartão ou o seu login do Google.
- Licenças, sites ou lojas de qualquer outra pessoa.
- Alterações na conta além das três desta página: nada de licença nova, mudança de plano ou exclusão de conta.

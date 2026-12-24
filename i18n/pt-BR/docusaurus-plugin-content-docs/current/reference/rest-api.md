---
id: rest-api
title: "Rotas REST internas: painel e plugin"
sidebar_label: "API REST"
description: "As rotas de conta do painel do Empora e o namespace REST interno aiowc/v1 do plugin, para consulta, e onde está a API pública para os seus scripts."
keywords:
  - empora rest api
  - woocommerce plugin rest
  - laravel api
  - empora public api
sidebar_position: 3
---

# API REST

O Empora expõe duas interfaces REST: a **API de conta e cobrança do backend** (Laravel) e o **namespace REST interno do plugin** (WordPress).

:::note Para quem é esta página
Estas são notas de referência para desenvolvedores e integradores. O dia a dia da loja não exige chamar estas rotas diretamente: a interface de administração e o painel fazem isso por você.
:::

## API de conta do backend (Laravel) {#backend-account-api-laravel}

URL base: `https://empora-api.aoneahsan.com/api`. Todas as rotas são versionadas em `v1`.

:::tip Para os seus próprios scripts, use a API pública
As rotas desta seção atendem o painel do Empora e precisam do login do próprio painel. Para ler as suas
licenças, sites, plano e conexões de loja a partir de um script, de um assistente ou do seu próprio servidor, use a
[API pública](../developers/api.md) com uma [chave de acesso](../developers/access-keys.md). Ela é documentada rota por
rota, descrita em OpenAPI, e só alcança o que foi concedido à chave.
:::

### Autenticação {#auth}

Você entra no painel com o Google; não existe login com e-mail e senha.

| Método | Caminho | Finalidade |
|---|---|---|
| `POST` | `/v1/auth/google` | Entrar com o Google. |
| `POST` | `/v1/auth/logout` | Encerrar este login. |
| `GET` | `/v1/auth/user` | Perfil do usuário atual. |
| `PATCH` | `/v1/auth/user` | Atualizar o perfil. |

### Licenças (por conta, exige token) {#licenses-account-scoped-token-required}

| Método | Caminho | Finalidade |
|---|---|---|
| `GET` | `/v1/user/licenses` | Lista as suas licenças. |
| `GET` | `/v1/user/licenses/{id}` | Uma licença + os sites conectados. |
| `POST` | `/v1/user/licenses/{id}/deactivate-site` | Libera um site conectado. |

### Assinatura (exige token) {#subscription-token-required}

| Método | Caminho | Finalidade |
|---|---|---|
| `GET` | `/v1/user/subscription` | Estado atual da assinatura: plano, status e data de renovação. |

:::note O pagamento é feito pelo site da conta do Empora
Este namespace REST do plugin não recebe pagamentos. Compre um plano pela [página de preços do Empora](/pricing),
que abre o pagamento hospedado da Polar. O endpoint de assinatura acima informa o plano e o status que resultam disso na
sua conta, para que você confira a que uma licença tem direito.
:::

### Atualizações e verificação de saúde {#updates--health}

| Método | Caminho | Finalidade |
|---|---|---|
| `GET` | `/v1/updates/check` | Verificação de atualização do plugin premium. |
| `GET` | `/health` | Se o serviço está no ar. |
| `GET` | `/health/detailed` | Saúde detalhada do serviço (com limite de requisições). |

Os **endpoints de licença usados pelo plugin** (`/v1/licenses/activate`, `/validate`, `/deactivate`) estão documentados à parte na [referência da API de licenças](/reference/license-api).

## REST interno do plugin (WordPress) {#plugin-internal-rest-wordpress}

Dentro do WordPress, o plugin registra rotas no namespace **`aiowc/v1`**. Cada módulo ativado acrescenta os próprios endpoints, consumidos pela administração em React. Por exemplo, o módulo E-mail e automações expõe rotas como:

```
GET    /wp-json/aiowc/v1/email-automation/overview
GET    /wp-json/aiowc/v1/email-automation/templates
POST   /wp-json/aiowc/v1/email-automation/templates
GET    /wp-json/aiowc/v1/email-automation/workflows
POST   /wp-json/aiowc/v1/email-automation/workflows/{id}/toggle
POST   /wp-json/aiowc/v1/email-automation/send-test
GET    /wp-json/aiowc/v1/email-automation/diagnostics
```

Essas rotas internas usam a autenticação do WordPress por nonce/cookie e verificações da capacidade `manage_woocommerce`. Elas existem para atender a interface de administração; o conjunto exato depende de quais módulos estão ativados.

## Veja também {#related}

- [O Empora para desenvolvedores](../developers/index.md): a API pública, os assistentes, os webhooks e o login com verificação em duas etapas
- [API de licenças](/reference/license-api)
- [Arquitetura](/reference/architecture)

---
id: returns-advanced
title: "Devoluções e reembolsos (avançado)"
description: "Dê aos clientes um formulário de solicitação de devolução em Minha conta e, à loja, uma fila: aprovar ou recusar, registrar o envio, conversar com o cliente, reembolsar."
keywords:
  - woocommerce returns
  - rma
  - refund workflow
  - return requests
format: md
---
## Objetivo {#goal}

Dar aos clientes um formulário de solicitação de devolução em Minha conta e dar à loja uma fila para trabalhar: aprovar ou recusar uma solicitação, registrar o envio da devolução, trocar mensagens com o cliente e emitir o reembolso pelo WooCommerce. As solicitações são numeradas e acompanhadas por uma situação própria.

## Nível e liberação {#tier-and-entitlement}

| Campo | Valor |
| --- | --- |
| Nível | Premium |
| Chave de liberação | `returns-advanced` |
| Aba de administração | `rma` |
| Chave do módulo | `returns-advanced` |
| Prefixo das configurações | `aiowc_rma_` |

Os hooks só são registrados quando `aiowc_module_enabled_returns-advanced` é verdadeiro e a licença permite a liberação `returns-advanced`.

## O ciclo de vida da solicitação {#the-request-lifecycle}

O cliente abre uma solicitação para um dos pedidos dele, escolhendo um motivo e os itens envolvidos. As situações usadas por `Service/RMAService.php` são `pending`, `approved`, `rejected`, `shipped` e `received`, além do estado final de reembolsado.

- Uma solicitação é recusada se o pedido for mais antigo que `return_window_days`.
- Com `require_approval` ligado, a solicitação começa como `pending`; a loja a aprova ou recusa. A aprovação abre um prazo de `ship_back_window_days` dias para o cliente devolver a mercadoria.
- Os dados de rastreamento registrados na solicitação a passam para `shipped` e depois para `received`.
- O reembolso é criado com o próprio `wc_create_refund()` do WooCommerce. Com `auto_refund` ligado, ele é emitido automaticamente; caso contrário, a loja o dispara.
- `restocking_fee_default` é aplicado quando a solicitação é criada.

Cada solicitação recebe um número no formato `RMA-<date>-<random>`.

## O que não está ligado {#what-is-not-wired}

Dois serviços existem no módulo, mas nada no módulo os chama, então o comportamento deles não pode ser alcançado nesta versão:

| Serviço | Comportamento pretendido | Estado |
| --- | --- | --- |
| `Service/LabelService.php` | Grava uma etiqueta de devolução em HTML, pronta para imprimir, na pasta de uploads | Nada o chama, e nenhuma rota REST o expõe |
| `Service/ExchangeService.php` | Resolve uma devolução com uma troca, e não com um reembolso | Nada o chama |

Quatro configurações são declaradas, mas nunca lidas: `allow_exchange` e `allow_store_credit` (as resoluções que elas descrevem não foram implementadas), `notify_admin_email` e `rma_number_prefix`; o gerador do número de RMA usa o prefixo `RMA` fixo no código, em vez de ler a configuração.

## Configurações {#settings}

Lidas por `ModuleSettings`, com o prefixo `aiowc_rma_`; os padrões ficam em `ReturnsAdvancedModule::DEFAULTS`.

| Configuração | Padrão | Significado | Usada |
| --- | --- | --- | --- |
| `return_window_days` | `30` | Dias após um pedido em que uma devolução pode ser solicitada | Sim |
| `ship_back_window_days` | `14` | Dias após a aprovação para devolver a mercadoria | Sim |
| `require_approval` | `true` | Se uma solicitação espera a loja antes de seguir | Sim |
| `auto_refund` | `false` | Se o reembolso é emitido sem uma etapa manual | Sim |
| `restocking_fee_default` | `0.0` | A taxa aplicada quando uma solicitação é criada | Sim |
| `allow_exchange` | `true` | Pensada para oferecer a troca como resolução | **Não** |
| `allow_store_credit` | `true` | Pensada para oferecer crédito na loja como resolução | **Não** |
| `notify_admin_email` | vazio | O destinatário pretendido dos avisos para a loja | **Não** |
| `rma_number_prefix` | `RMA` | O prefixo pretendido do número de RMA | **Não**: o prefixo é fixo no código |

## Telas de administração {#admin-screens}

São duas.

- **A aba de administração `rma` do plugin**. Ela lista as solicitações por situação, abre uma para ler e responder a conversa dela, aprova, recusa, registra o rastreamento e emite o reembolso, gerencia os motivos de devolução e traz o formulário de configurações.
- **Uma página de menu separada na administração do WordPress**, registrada por `Frontend/AdminHandler.php` em `admin_menu`, com um formulário próprio que envia para `admin_post_aiowc_rma_action`.

## Esquema do banco de dados {#database-schema}

Criadas por `Schema/ReturnsSchema.php` na versão de esquema `1.0.0`.

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_returns_adv_requests` | A solicitação: pedido, cliente, número de RMA, motivo, resolução, situação |
| `{prefix}aiowc_returns_adv_items` | As linhas do pedido que estão sendo devolvidas |
| `{prefix}aiowc_returns_adv_messages` | A conversa entre o cliente e a loja |
| `{prefix}aiowc_returns_adv_reasons` | Os motivos de devolução configuráveis |

## Endpoints REST {#rest-endpoints}

Namespace `aiowc/v1`. Todas as respostas usam o envelope compartilhado.

### Cliente {#customer}

| Método | Caminho | Finalidade | Argumentos obrigatórios | Permissão |
| --- | --- | --- | --- | --- |
| POST | `/rma/create` | Abre uma solicitação; também aceita `reason_id`, `resolution`, `customer_note` | `order_id`, `items` | Logado |
| GET | `/rma/my` | As solicitações do próprio cliente | — | Logado |
| GET | `/rma/{id}` | Lê uma solicitação | `id` | Dono ou gerente |
| POST | `/rma/{id}/message` | Publica uma mensagem na conversa | `id`, `message` | Dono ou gerente |
| GET | `/rma/reasons` | Lista os motivos de devolução ativos | — | Leitura pública, com limite de requisições |

### Equipe da loja {#shop}

Permissão: gerenciar.

| Método | Caminho | Finalidade | Argumentos obrigatórios |
| --- | --- | --- | --- |
| GET | `/rma/admin/requests` | Lista as solicitações, com filtro por `status`, paginadas | — |
| POST | `/rma/{id}/approve` | Aprova uma solicitação, com uma `note` opcional | `id` |
| POST | `/rma/{id}/reject` | Recusa uma solicitação, com uma `note` opcional | `id` |
| POST | `/rma/{id}/tracking` | Registra o envio da devolução | `id`, `carrier`, `number` |
| POST | `/rma/{id}/refund` | Emite o reembolso do WooCommerce | `id` |
| POST | `/rma/reasons` | Cria um motivo; também aceita `slug`, `requires_evidence`, `sort_order`, `is_active` | `label` |
| PATCH | `/rma/reasons/{id}` | Atualiza um motivo | `id` |
| DELETE | `/rma/reasons/{id}` | Exclui um motivo | `id` |
| GET | `/rma/settings` | Lê as configurações | — |
| PUT / PATCH / POST | `/rma/settings` | Atualiza as configurações | — |

## Integração com o WooCommerce e o WordPress {#woocommerce-and-wordpress-integration}

### Minha conta {#my-account}

| Hook | Efeito |
| --- | --- |
| `init` | Registra o endpoint de conta `aiowc-returns` |
| `query_vars` | Registra a variável de consulta do endpoint |
| `woocommerce_account_menu_items` | Acrescenta o item de menu Returns |
| `woocommerce_account_aiowc-returns_endpoint` | Mostra a aba de devoluções, que respeita `return_window_days` ao listar os pedidos elegíveis |

### Administração {#admin}

| Hook | Efeito |
| --- | --- |
| `admin_menu` | Registra a página avulsa na administração do WordPress |
| `admin_post_aiowc_rma_action` | Processa o envio do formulário dessa página |

### Shortcode {#shortcode}

| Shortcode | Finalidade |
| --- | --- |
| `[aiowc_returns]` | Mostra a interface de devoluções fora de Minha conta |

Nenhum bloco é registrado. Os reembolsos passam pelo próprio `wc_create_refund()` do WooCommerce, então ficam a cargo do gateway que o pedido usou, seja ele qual for; o plugin não traz nenhum provedor de pagamento próprio.

## Tarefas em segundo plano {#background-jobs}

As duas rodam no agendador de cron do WordPress, uma vez por dia.

| Hook | Finalidade |
| --- | --- |
| `aiowc_rma_expire` | Encerra as solicitações cujo prazo de envio de volta já passou |
| `aiowc_rma_reminders` | Envia lembretes sobre solicitações deixadas pendentes e sobre solicitações aprovadas que ainda não foram enviadas, com limites de dias próprios |

## Limites da licença {#entitlement-limits}

A liberação `returns-advanced` controla o módulo como um todo. Os prazos de devolução e de envio de volta são configurações da loja, e não limites da licença, e não há nenhum teto implementado para solicitações.

## Documentação relacionada {#related-documentation}

- [Arquitetura dos módulos](/reference/architecture)

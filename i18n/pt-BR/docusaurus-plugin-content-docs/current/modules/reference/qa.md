---
id: qa
title: "Perguntas e respostas sobre produtos"
description: "Os clientes fazem uma pergunta na página de um produto do WooCommerce, e a loja ou outros clientes respondem, tudo guardado em tabelas próprias, e não como comentários."
keywords:
  - woocommerce product questions
  - product q and a
  - customer answers
  - question moderation
format: md
---
## Objetivo {#goal}

Deixar os compradores fazerem uma pergunta na página do produto e deixar a loja, ou outros clientes,
responderem. As perguntas e respostas ficam nas tabelas do próprio plugin, e não como comentários do
WordPress, passam por uma fila de moderação e podem receber votos.

## Nível e liberação {#tier-and-entitlement}

| Campo | Valor |
| --- | --- |
| Nível | Premium |
| Chave de liberação | `qa` |
| Aba de administração | `product-qa` |
| Chave do módulo | `qa` |
| Prefixo das configurações | `aiowc_qa_` |

Os hooks só são registrados quando `aiowc_module_enabled_qa` é verdadeiro e a licença permite a liberação `qa`.

## O que o código faz {#what-the-code-does}

- Um formulário de pergunta e a lista de perguntas aparecem abaixo do resumo do produto, na página do produto,
  e a mesma lista pode ser colocada em qualquer lugar por um shortcode.
- Visitantes sem conta podem fazer uma pergunta quando `allow_guest_questions` está ligado, informando nome e
  e-mail. Os usuários logados são identificados pela conta.
- Perguntas e respostas novas chegam como `pending` quando `require_approval` está ligado, e só aparecem depois
  de aprovadas.
- A moderação passa um item para `approved`, `rejected` ou `spam`. As mesmas três transições existem para
  perguntas e para respostas, escolhidas pelo argumento `type`.
- Os votos são registrados em tabela própria, ligados a uma pergunta ou a uma resposta.
- Uma tarefa diária avisa a loja sobre as perguntas que ainda estão sem resposta.
- As respostas enviadas pela API REST exigem um usuário logado; as perguntas, não.

## Configurações {#settings}

Lidas por `ModuleSettings`, com o prefixo `aiowc_qa_`; os padrões ficam em `QaModule::DEFAULTS`.

| Configuração | Padrão | Significado | Usada |
| --- | --- | --- | --- |
| `allow_guest_questions` | `true` | Se um visitante sem login pode perguntar | Sim: o formulário do produto e o serviço de perguntas |
| `require_approval` | `true` | Se perguntas e respostas novas começam como pendentes | Sim: os serviços de perguntas e de respostas |
| `notify_admin` | `true` | Se a loja recebe e-mail sobre atividades novas | Sim: o serviço de notificações |
| `enable_shortcode` | `true` | Se `[aiowc_qa]` chega a ser registrado | Sim: conferida antes de `add_shortcode` |
| `enable_voting` | `true` | Deveria desligar os votos | **Não**: a chave é declarada, mas nunca é lida, então os votos ficam sempre disponíveis |

As configurações podem ser editadas na aba **Configurações** da tela de Perguntas e respostas, por `GET` e
`PATCH`/`POST`/`PUT` em `/qa/settings` (só para administradores). ⚠️ Uma versão anterior desta página dizia
que não havia endpoint e que os valores só podiam ser alterados pela linha de opção; essa rota foi acrescentada
em 14 de setembro de 2026.

🔴 **Ter uma rota não é o mesmo que ter efeito.** O `enable_voting`, acima, continua declarado e nunca é lido,
então desligá-lo no novo formulário muda o valor gravado, e não o comportamento. Isso é acompanhado à parte.

## Tela de administração {#admin-screen}

Aba de administração `product-qa`. São três abas: **Perguntas pendentes** e **Respostas pendentes**, cada uma
com a sua fila de moderação e as ações de aprovar, rejeitar e marcar como spam, apoiadas nos endpoints de
moderação abaixo, e **Configurações**.

## Esquema do banco de dados {#database-schema}

Criadas por `Schema/QaSchema.php` na versão de esquema `1.0.0`.

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_qa_questions` | As perguntas, com produto, autor, situação e horários |
| `{prefix}aiowc_qa_answers` | As respostas de cada pergunta |
| `{prefix}aiowc_qa_votes` | Os votos dados a uma pergunta ou a uma resposta |

## Endpoints REST {#rest-endpoints}

Namespace `aiowc/v1`. Todas as respostas usam o envelope compartilhado.

### Público e cliente {#public-and-customer}

| Método | Caminho | Finalidade | Argumentos obrigatórios | Permissão |
| --- | --- | --- | --- | --- |
| GET | `/qa/product/{id}` | Perguntas e respostas de um produto, com filtro por `status`, paginadas | `id` | Leitura pública, com limite de requisições |
| POST | `/qa/ask` | Faz uma pergunta; também aceita `author_name` e `author_email` | `product_id`, `question` | Verificação de gravação pública |
| POST | `/qa/{id}/answer` | Responde a uma pergunta | `id`, `answer` | Usuário logado |
| POST | `/qa/{id}/vote` | Vota em uma pergunta ou em uma resposta; `target` escolhe qual | `id`, `value` | Verificação de gravação pública |

### Moderação {#moderation}

Permissão: gerenciar. Cada rota recebe um argumento `type`, que escolhe entre pergunta e resposta.

| Método | Caminho | Finalidade | Argumentos obrigatórios |
| --- | --- | --- | --- |
| GET | `/qa/moderation/queue` | Os itens pendentes, com filtro por `type`, paginados | — |
| POST | `/qa/moderation/{id}/approve` | Aprova um item | `id` |
| POST | `/qa/moderation/{id}/reject` | Rejeita um item | `id` |
| POST | `/qa/moderation/{id}/spam` | Marca um item como spam | `id` |

## Integração com o WooCommerce e o WordPress {#woocommerce-and-wordpress-integration}

| Hook | Prioridade | Efeito |
| --- | --- | --- |
| `woocommerce_after_single_product_summary` | 60 | Mostra o bloco de perguntas e respostas abaixo do resumo do produto |
| `init` | padrão | Trata o envio do formulário sem JavaScript |

### Shortcode {#shortcode}

| Shortcode | Finalidade |
| --- | --- |
| `[aiowc_qa]` | Mostra a lista de perguntas e respostas. Só é registrado quando `enable_shortcode` está ligado |

Nenhum bloco é registrado, e o módulo não se liga a nenhuma ação de pedido ou de e-mail do WooCommerce.

## Tarefas em segundo plano {#background-jobs}

| Hook | Agenda | Finalidade |
| --- | --- | --- |
| `aiowc_qa_notify_unanswered` | Diária, no agendador de cron do WordPress | Avisa a loja sobre as perguntas sem resposta |

## Limites da licença {#entitlement-limits}

A liberação `qa` controla o módulo como um todo. O código do módulo não impõe limite a perguntas, respostas ou
votos.

## Documentação relacionada {#related-documentation}

- [Arquitetura dos módulos](/reference/architecture)

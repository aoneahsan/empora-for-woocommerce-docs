---
id: membership
title: "Assinaturas de membros e controle de acesso"
description: "Dê a um usuário do WordPress um nível de associação por um período fixo e reserve aos membros daquele nível os posts, os trechos e os produtos do WooCommerce que podem ser comprados."
keywords:
  - woocommerce membership
  - content restriction
  - membership tiers
  - member access
format: md
---
## Objetivo {#goal}

Restringir conteúdos e produtos aos membros de um nível. Uma assinatura liga um usuário do WordPress a um
nível por um período; o módulo então filtra o conteúdo dos posts, os resumos e a possibilidade de comprar
produtos do WooCommerce conforme essa assinatura. Ele serve para lojas que vendem acesso em níveis: uma área
de membros, produtos só para membros ou conteúdo liberado aos poucos, em um calendário.

Para limitar quantas vezes um arquivo comprado pode ser baixado, e não quem pode ler uma página, use [Downloads digitais](/modules/reference/digital-downloads).

## Nível e liberação {#tier-and-entitlement}

| Campo | Valor |
| --- | --- |
| Nível | Premium |
| Chave de liberação | `membership` |
| Aba de administração | `membership` |
| Chave do módulo | `membership` |
| Prefixo das configurações | `aiowc_mb_` |

Como todo módulo, ele só registra os hooks quando `aiowc_module_enabled_membership` é verdadeiro **e** a
licença permite a liberação `membership`.

## O que o código faz {#what-the-code-does}

- Registros de assinatura com um ciclo de vida: criar, ativar, pausar, retomar, cancelar, renovar e trocar de nível.
- Níveis guardados em tabela própria, com um endpoint público de listagem e um conjunto CRUD de administração.
- Regras de acesso guardadas por tipo de conteúdo e ID de conteúdo, avaliadas conforme a assinatura ativa do usuário.
- Filtragem de conteúdo em `the_content` e `the_excerpt` com prioridade 99, com uma prévia opcional dos
  primeiros N caracteres antes da mensagem de restrição.
- Bloqueio de produtos por `woocommerce_is_purchasable`, com o texto do botão de adicionar ao carrinho e o
  link da listagem filtrados, para que um produto restrito apareça como exclusivo para membros, e não como algo
  que se pode comprar.
- Um aviso de exclusivo para membros no resumo da página do produto.
- E-mails de lembrete de renovação e de vencimento, enviados por duas tarefas agendadas.
- Conteúdo liberado aos poucos (drip), controlado por uma configuração.

### O que não está ligado {#what-is-not-wired}

`MembershipService::processOrder()` existe e aceita um ID de pedido, mas nada o chama: o módulo não se liga a
nenhuma ação de pedido ou de pagamento do WooCommerce. Nesta versão, uma assinatura é criada pelo endpoint REST
de administração, e não automaticamente a partir de uma compra. `createMembership()`, `renewMembership()`
e `changeTier()` aceitam um ID de pedido, então o registro pode apontar para um pedido, mas quem chama
precisa fazer essa ligação.

## Configurações {#settings}

Lidas pelo helper compartilhado `ModuleSettings`, com o prefixo `aiowc_mb_`. Os padrões vêm de
`MembershipModule::defaults()`.

| Configuração | Padrão | Significado |
| --- | --- | --- |
| `restrict_message` | “This content is restricted to members only…” | Mostrada no lugar do conteúdo restrito do post |
| `restrict_product_message` | “This product is available to members only.” | Mostrada em um produto restrito |
| `renewal_reminder_days` | `7` | Quantos dias antes do vencimento o e-mail de lembrete é enviado |
| `send_renewal_emails` | `true` | Se os lembretes de renovação são enviados |
| `send_expiry_emails` | `true` | Se os avisos de vencimento são enviados |
| `grace_period_days` | `3` | Por quantos dias uma assinatura que passou da data final mantém o acesso antes de expirar |
| `allow_content_preview` | `true` | Se o conteúdo restrito mostra um trecho antes da mensagem |
| `preview_length` | `200` | Quantos caracteres de prévia aparecem quando as prévias são permitidas |
| `drip_content_enabled` | `true` | Se a liberação programada de conteúdo é aplicada |
| `default_tier_id` | `0` | O nível atribuído quando nenhum é informado; `0` significa nenhum |

## Tela de administração {#admin-screen}

Aba de administração `membership`. São três abas, e a ativa fica guardada no hash da URL, em `mbTab`:

- **Membros** — a lista de assinaturas e as ações do ciclo de vida.
- **Níveis** — o CRUD dos níveis.
- **Configurações** — as opções acima.

## Esquema do banco de dados {#database-schema}

Criadas por `Schema/DatabaseSchema.php` na versão de esquema `1.0.0`.

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_memberships` | Uma linha por assinatura de usuário, com situação e período |
| `{prefix}aiowc_membership_tiers` | As definições dos níveis |
| `{prefix}aiowc_member_access` | As regras de acesso que ligam conteúdos a níveis |

## Endpoints REST {#rest-endpoints}

Namespace `aiowc/v1`. Todas as respostas usam o envelope compartilhado. Quando vários métodos compartilham
um callback, eles aparecem juntos.

### Assinaturas {#memberships}

| Método | Caminho | Finalidade | Argumentos obrigatórios |
| --- | --- | --- | --- |
| GET | `/memberships` | Lista as assinaturas, com filtro por situação e por usuário, paginadas | — |
| POST | `/memberships` | Cria uma assinatura | `user_id`, `tier_id` |
| GET | `/memberships/{id}` | Lê uma assinatura | — |
| PUT / PATCH / POST | `/memberships/{id}` | Atualiza uma assinatura | — |
| DELETE | `/memberships/{id}` | Exclui uma assinatura | — |
| POST | `/memberships/{id}/{action}` | Ação do ciclo de vida; `action` é `activate`, `pause`, `resume` ou `cancel` | — |
| GET | `/memberships/overview` | Os números consolidados da visão geral da administração | — |

Permissão: gerenciar.

### Níveis e regras de acesso {#tiers-and-access-rules}

| Método | Caminho | Finalidade | Argumentos obrigatórios |
| --- | --- | --- | --- |
| GET | `/memberships/admin/tiers` | Lista todos os níveis | — |
| POST | `/memberships/admin/tiers` | Cria um nível | — |
| GET | `/memberships/admin/tiers/{id}` | Lê um nível | — |
| PUT / PATCH / POST | `/memberships/admin/tiers/{id}` | Atualiza um nível | — |
| DELETE | `/memberships/admin/tiers/{id}` | Exclui um nível | — |
| GET | `/memberships/access-rules` | Lista as regras de acesso, com filtro por tipo de conteúdo, ID de conteúdo e nível | — |
| POST | `/memberships/access-rules` | Cria uma regra de acesso | — |
| PUT / PATCH / POST | `/memberships/access-rules/{id}` | Atualiza uma regra de acesso | — |
| DELETE | `/memberships/access-rules/{id}` | Exclui uma regra de acesso | — |
| POST | `/memberships/access-rules/bulk` | Atualiza várias regras de acesso em uma só chamada | — |

Permissão: gerenciar.

### Configurações {#settings-1}

| Método | Caminho | Finalidade | Argumentos obrigatórios |
| --- | --- | --- | --- |
| GET | `/memberships/settings` | Lê as configurações | — |
| PUT / PATCH / POST | `/memberships/settings` | Atualiza as configurações | — |

Permissão: gerenciar.

### Para o cliente {#customer-facing}

| Método | Caminho | Finalidade | Argumentos obrigatórios | Permissão |
| --- | --- | --- | --- | --- |
| GET | `/memberships/tiers` | Lista os níveis disponíveis para compra ou adesão | — | Leitura pública, com limite de requisições |
| GET | `/memberships/my` | As assinaturas do usuário logado | — | Usuário logado |
| POST | `/memberships/access-check` | Pergunta se o usuário logado pode ver um conteúdo específico | `content_type`, `content_id` | Usuário logado |

## Integração com o WooCommerce e o WordPress {#woocommerce-and-wordpress-integration}

### Filtros {#filters}

| Hook | Prioridade | Efeito |
| --- | --- | --- |
| `the_content` | 99 | Substitui o conteúdo restrito pela mensagem de restrição, opcionalmente depois de uma prévia |
| `the_excerpt` | 99 | O mesmo tratamento para os resumos |
| `woocommerce_is_purchasable` | 10 | Faz com que um produto restrito não possa ser comprado |
| `woocommerce_product_add_to_cart_text` | 10 | Substitui o texto do botão em um produto restrito |
| `woocommerce_loop_add_to_cart_link` | 10 | Substitui o link de adicionar ao carrinho da listagem em um produto restrito |

### Ações {#actions}

| Hook | Prioridade | Efeito |
| --- | --- | --- |
| `woocommerce_single_product_summary` | 6 | Imprime o aviso de exclusivo para membros acima do preço |
| `wp_enqueue_scripts` | padrão | Carrega os arquivos de front-end do módulo |

### Shortcodes {#shortcodes}

| Shortcode | Finalidade |
| --- | --- |
| `[aiowc_restricted_content]` | Envolve um conteúdo mostrado só aos membros de um nível |
| `[aiowc_member_content]` | Envolve um conteúdo visível para membros |
| `[aiowc_membership_info]` | Imprime os dados da assinatura do usuário atual |

Nenhum bloco é registrado.

## Tarefas em segundo plano {#background-jobs}

As duas usam o agendador de cron do WordPress.

| Hook | Agenda | Finalidade |
| --- | --- | --- |
| `aiowc_membership_expire` | De hora em hora | Faz expirar as assinaturas que passaram da data final e do período de carência |
| `aiowc_membership_renewal_reminders` | Diária | Envia os lembretes de renovação `renewal_reminder_days` dias antes do vencimento |

## Limites da licença {#entitlement-limits}

A liberação `membership` controla o módulo inteiro; o código do módulo não impõe limite ao número de níveis,
assinaturas ou regras de acesso.

## Documentação relacionada {#related-documentation}

- [Arquitetura dos módulos](/reference/architecture)

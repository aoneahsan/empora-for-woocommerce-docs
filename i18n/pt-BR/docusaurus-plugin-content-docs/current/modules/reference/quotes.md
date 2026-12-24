---
id: quotes
title: "Pedido de orçamento: cesta e propostas"
sidebar_label: "Pedido de orçamento"
description: "Os clientes enchem uma cesta de orçamento com produtos de preço negociado, escrevem para a loja, recebem os preços, e o orçamento aceito vira um pedido do WooCommerce."
keywords:
  - woocommerce request a quote
  - quote basket
  - b2b quoting
  - negotiated pricing
format: md
---
## Objetivo {#goal}

Trocar o “adicionar ao carrinho” por “pedir orçamento” nos produtos cujo preço é negociado. O visitante junta
produtos em uma cesta de orçamento, envia uma solicitação, troca mensagens com a loja e recebe preços
propostos. Um orçamento aceito é convertido em um pedido de verdade do WooCommerce. Ele serve para lojas que
vendem para empresas, no atacado ou sob encomenda.

Se a loja só precisa esconder os preços e receber consultas, sem propostas com preço, o [Modo catálogo](/modules/reference/catalog-mode) é o módulo mais leve.

Se os compradores de atacado pagam sempre o mesmo preço menor, não há o que negociar: o [Atacado](/modules/reference/wholesale) mostra esse preço assim que eles entram na conta.

## Nível e liberação {#tier-and-entitlement}

| Campo | Valor |
| --- | --- |
| Nível | Premium |
| Chave de liberação | `quotes` |
| Aba de administração | `quotes` |
| Chave do módulo | `quotes` |
| Prefixo das configurações | `aiowc_qt_` |

Os hooks só são registrados quando `aiowc_module_enabled_quotes` é verdadeiro e a licença permite a liberação
`quotes`.

## O que o código faz {#what-the-code-does}

- Uma cesta de orçamento guardada por visitante, movida por três ações de admin-ajax registradas tanto para
  visitantes logados quanto para os que não estão logados.
- Um botão **Add to Quote**, mostrado depois do botão de adicionar ao carrinho, na página do produto e
  na listagem da loja.
- Solicitações de orçamento com e-mail, nome, telefone, empresa e observações do cliente, além dos itens
  pedidos.
- Uma conversa em cada orçamento, em que escrevem tanto o cliente quanto a loja.
- Preços propostos item a item pela loja e uma ação de aceite para o cliente.
- Conversão de um orçamento aceito em um pedido do WooCommerce por `wc_create_order()`.
- Um endpoint **Quotes** acrescentado à área Minha conta do WooCommerce, com item de menu e título de
  página próprios.
- Seis e-mails transacionais enviados por `wp_mail`, disparados pelas ações do próprio módulo, e não pelo
  sistema de e-mails do WooCommerce.

### Situações do orçamento {#quote-statuses}

`updateStatus()` aceita exatamente seis: `pending`, `replied`, `accepted`, `declined`, `expired` e
`converted`. Qualquer outro valor é recusado.

## Configurações {#settings}

Lidas por `ModuleSettings`, com o prefixo `aiowc_qt_`; os padrões ficam em `QuotesModule::DEFAULTS`.

| Configuração | Padrão | Significado |
| --- | --- | --- |
| `enable_for_guests` | `true` | Se um visitante sem login pode pedir orçamento |
| `require_login` | `false` | Se uma solicitação exige uma conta |
| `quote_validity_days` | `14` | Por quantos dias um orçamento vale antes que a tarefa de expiração o encerre |
| `notification_email` | vazio | O endereço para onde vão as cópias da loja |
| `enable_negotiations` | `true` | Se a conversa é oferecida |
| `min_quote_amount` | `0` | O valor mínimo que a cesta precisa atingir para uma solicitação |
| `show_on_all_products` | `false` | Se o botão de orçamento aparece em todos os produtos, e não só em um conjunto escolhido |
| `basket_page_id` | `0` | A página que tem o shortcode da cesta de orçamento |
| `reminder_days_before` | `3` | Quantos dias antes da expiração o lembrete é enviado |

## Tela de administração {#admin-screen}

Aba de administração `quotes`. Ela lista os orçamentos com filtros de situação e de busca, abre um orçamento
para ler e responder a conversa, define os preços propostos, muda a situação, converte um orçamento aceito em
pedido e mostra os números da visão geral.

## Esquema do banco de dados {#database-schema}

Criadas por `Schema/DatabaseSchema.php` na versão de esquema `1.0.0`.

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_quotes` | A própria solicitação: dados do cliente, situação, observações e validade |
| `{prefix}aiowc_quote_items` | Os produtos pedidos, as quantidades e os preços propostos |
| `{prefix}aiowc_quote_messages` | A conversa entre o cliente e a loja |

## Endpoints REST {#rest-endpoints}

Namespace `aiowc/v1`. Todas as respostas usam o envelope compartilhado.

### Cliente {#customer}

| Método | Caminho | Finalidade | Argumentos obrigatórios | Permissão |
| --- | --- | --- | --- | --- |
| POST | `/quotes` | Envia uma solicitação de orçamento; também aceita `name`, `phone`, `company`, `customer_notes` | `email`, `items` | Verificação de gravação pública |
| GET | `/quotes/my-quotes` | Os orçamentos do próprio cliente, paginados | — | Cliente |
| GET | `/quotes/{id}` | Lê um orçamento | `id` | Cliente |
| POST | `/quotes/{id}/accept` | Aceita os preços propostos | `id` | Cliente |
| GET | `/quotes/{id}/messages` | Lê a conversa | `id` | Cliente |
| POST | `/quotes/{id}/messages` | Publica uma mensagem do cliente | `id`, `message` | Cliente |

### Equipe da loja {#shop}

Permissão: gerenciar.

| Método | Caminho | Finalidade | Argumentos obrigatórios |
| --- | --- | --- | --- |
| GET | `/quotes/admin` | Lista os orçamentos, com filtro por `status` e `search`, paginados | — |
| GET | `/quotes/overview` | Os números consolidados da visão geral da administração | — |
| POST | `/quotes/{id}/offer` | Define os preços propostos para os itens do orçamento | `id`, `prices` |
| POST | `/quotes/{id}/reply` | Publica uma mensagem da loja | `id`, `message` |
| PUT / PATCH / POST | `/quotes/{id}/status` | Muda a situação; opcionalmente registra `notes` | `id`, `status` |
| POST | `/quotes/{id}/convert` | Cria um pedido do WooCommerce a partir do orçamento | `id` |
| GET | `/quotes/settings` | Lê as configurações | — |
| PUT / PATCH / POST | `/quotes/settings` | Atualiza as configurações | — |

## Integração com o WooCommerce e o WordPress {#woocommerce-and-wordpress-integration}

### Loja {#storefront}

| Hook | Prioridade | Efeito |
| --- | --- | --- |
| `woocommerce_after_add_to_cart_button` | padrão | Mostra o botão de orçamento na página do produto |
| `woocommerce_after_shop_loop_item` | 15 | Mostra o botão de orçamento na listagem da loja |
| `wp_enqueue_scripts` | padrão | Carrega os arquivos do módulo |

### Minha conta {#my-account}

| Hook | Prioridade | Efeito |
| --- | --- | --- |
| `init` | padrão | Registra o endpoint de conta `quotes` |
| `woocommerce_account_menu_items` | padrão | Acrescenta o item de menu Quotes |
| `woocommerce_account_quotes_endpoint` | padrão | Mostra a página de orçamentos |
| `the_title` | 10 | Fornece o título da página do endpoint |

### Cesta {#basket}

| Hook | Efeito |
| --- | --- |
| `wp_ajax_aiowc_add_to_quote_basket` / `wp_ajax_nopriv_…` | Acrescenta um item à cesta |
| `wp_ajax_aiowc_remove_from_quote_basket` / `wp_ajax_nopriv_…` | Remove um item |
| `wp_ajax_aiowc_update_quote_basket` / `wp_ajax_nopriv_…` | Atualiza as quantidades |

### Shortcode {#shortcode}

| Shortcode | Finalidade |
| --- | --- |
| `[aiowc_quote_basket]` | Mostra a cesta de orçamento |

Nenhum bloco é registrado.

### Os e-mails e as ações por trás deles {#emails-and-the-actions-behind-them}

O serviço de notificações escuta quatro das ações do próprio módulo e envia por `wp_mail`.

| Ação | E-mails enviados |
| --- | --- |
| `aiowc_quote_created` | Notificação para a loja, confirmação para o cliente |
| `aiowc_quote_status_changed` | Aviso de aceito, recusado, expirado ou convertido para o cliente |
| `aiowc_quote_admin_reply` | Aviso de resposta para o cliente |
| `aiowc_quote_customer_message` | Aviso de mensagem para a loja |

## Tarefas em segundo plano {#background-jobs}

As três rodam no agendador de cron do WordPress.

| Hook | Agenda | Finalidade |
| --- | --- | --- |
| `aiowc_raq_check_expiration` | De hora em hora | Faz expirar os orçamentos que passaram de `quote_validity_days` |
| `aiowc_quote_reminder` | Duas vezes por dia | Envia o lembrete `reminder_days_before` dias antes da expiração |
| `aiowc_raq_cleanup` | Diária | Remove dados de orçamento antigos |

## Limites da licença {#entitlement-limits}

A liberação `quotes` controla o módulo como um todo. `min_quote_amount` é um piso que a loja configura para
uma solicitação, e não um limite da licença, e o módulo não limita nem o número de orçamentos nem os itens de
cada um.

## Documentação relacionada {#related-documentation}

- [Arquitetura dos módulos](/reference/architecture)

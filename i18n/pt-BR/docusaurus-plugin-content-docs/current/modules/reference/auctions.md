---
id: auctions
title: "Leilões: lances automáticos, fechados e reserva"
sidebar_label: "Leilões"
description: "Leilões padrão, de lance automático e fechados, com preço de reserva e de compra imediata, incrementos de lance em faixas, prorrogação contra lances de última hora, prazo de pagamento para o vencedor e nova publicação."
keywords:
  - woocommerce auctions
  - proxy bidding
  - sealed bid auction
  - anti sniping
format: md
---
## Visão geral {#overview}

Leilões acrescenta um tipo de produto leilão com três modelos de lance. Um leilão **padrão** fica com o lance mais alto. Um leilão **proxy** (de lance automático) recebe o valor máximo do cliente e dá lances por ele até esse limite, então o cliente vence pelo menor incremento acima do próximo participante, e não pelo teto que definiu. Um leilão **fechado** esconde todos os lances até o leilão terminar.

Em volta disso fica a mecânica de que um leilão de verdade precisa: um preço de reserva que tem de ser atingido, um preço opcional de compra imediata, incrementos de lance que podem ser fixos ou em faixas conforme o valor e a **proteção contra lances de última hora** (anti-sniping): um lance dado nos minutos finais prorroga o leilão, até um limite, para que ninguém vença por ter sido o último, e não o mais alto.

Quando um leilão termina, o vencedor é definido, recebe um prazo para pagar e é lembrado; se não pagar, o segundo colocado pode receber uma segunda chance e o leilão pode ser publicado de novo.

Ele serve para lojas que vendem por disputa de lances.

## Como um lance novo chega a uma página aberta {#how-a-new-bid-reaches-an-open-page}

Com um serviço de notificação conectado (**Leilões → Configurações → Atualizações ao vivo**, compartilhado com o [Chat ao vivo](/modules/reference/livechat)), um lance aparece em cerca de um segundo em todas as páginas abertas do leilão. O serviço só fica sabendo que o leilão mudou. Ele nunca recebe o lance nem quem o deu. Sem um serviço, a página lê o leilão quando um comprador a abre, volta a ela ou dá um lance.

## Disponibilidade {#availability}

| Item | Valor |
| --- | --- |
| Chave do módulo | `auctions` |
| Nível | Premium |
| Chave de liberação | `auctions` |
| Aba de administração | `auctions` |
| Opção de ativação | `aiowc_module_enabled_auctions` (desligada até ser ligada) |
| Namespace REST | `aiowc/v1` |
| Tipo de produto | Leilão |

Ativar o módulo cria as quatro tabelas abaixo e agenda cinco tarefas.

`registerHooks()` não faz nenhuma verificação de licença própria; o registro de módulos aplica o bloqueio por liberação de forma central. Ele registra o tipo de produto, o front-end, as tarefas e as classes de e-mail do WooCommerce.

## Configurações {#settings}

Este módulo não declara nenhuma constante `DEFAULTS`. As configurações são lidas e gravadas por `GET`/`PUT /auctions/settings`, e quase tudo o que controla um leilão fica na própria linha do leilão.

## O leilão {#the-auction}

| Campo | Significado |
| --- | --- |
| `auction_type` | `standard`, `proxy` ou `sealed`. |
| `status` | `draft`, `scheduled`, `active`, `ended`, `closed` ou `cancelled`. |
| `start_datetime`, `end_datetime`, `original_end_datetime` | Quando ele acontece e quando estava **originalmente** previsto para terminar, antes das prorrogações. |
| `timezone` | Guardado em cada leilão, em vez de presumido. |
| `starting_price` | Onde os lances começam. |
| `reserve_price`, `reserve_met` | Um piso abaixo do qual o item não é vendido, e se ele já foi atingido. |
| `buy_now_price`, `buy_now_enabled` | Um preço de compra imediata. |
| `current_bid`, `bid_count` | O estado atual da disputa. |
| `increment_type`, `increment_value`, `increment_tiers` | `fixed` ou `tiered`; as faixas fazem o incremento crescer junto com o preço. |
| `anti_sniping_enabled`, `_minutes`, `_extension`, `extension_count`, `max_extensions` | A proteção contra lances de última hora e quantas vezes ela foi acionada. |
| `winner_user_id`, `winner_bid_id`, `winning_price` | O resultado. |
| `payment_due_hours` | Quanto tempo o vencedor tem para pagar. O padrão é 48. |
| `pay_now_token`, `pay_now_expires` | Um link de uso único para o vencedor pagar, com validade própria. |
| `allow_auto_relist` | Se um leilão sem venda é publicado de novo sozinho. |
| `featured` | Se ele aparece em destaque nas listagens. |

Guardar `original_end_datetime` junto com `end_datetime` é o que torna um leilão prorrogado auditável: dá para ver que ele foi prorrogado, e em quanto.

## Lances {#bids}

| Campo | Significado |
| --- | --- |
| `bid_amount`, `max_bid` | O lance dado e o teto de um lance automático. |
| `is_proxy`, `is_sealed`, `is_winning` | Que tipo de lance é e se ele está na frente agora. |
| `user_id`, `user_email`, `user_name` | Quem deu o lance. |
| `ip_address`, `user_agent` | **Registrados em todos os lances.** Veja as limitações abaixo. |
| `triggered_extension` | Se este lance causou uma prorrogação. |

Os lances têm limite de frequência, definido pelo filtro `aiowc_auction_max_bids_per_minute`.

## Fim de um leilão {#ending-an-auction}

Uma tarefa de encerramento roda **a cada minuto**, e é isso que faz um leilão terminar no horário marcado, e não na próxima rodada de hora em hora. Ela define o vencedor, fixa o preço vencedor e emite o token de pagamento imediato.

Quando nenhum lance atinge a reserva, o leilão termina sem vencedor e, se `allow_auto_relist` estiver definido, é publicado de novo sozinho. Quando o vencedor não paga dentro de `payment_due_hours`, lembretes saem em prazos configuráveis e a loja pode oferecer o item ao próximo participante.

## Tela de administração {#admin-screen}

A aba **Leilões** lista e gerencia os leilões (iniciar, encerrar, cancelar, publicar de novo, em massa ou um por um), mostra estatísticas e uma lista de vencedores, oferece uma segunda chance ou envia um lembrete de pagamento, navega pelos lances por leilão ou por usuário, exporta leilões e lê o histórico de um leilão.

Ela também traz um **diagnóstico com uma ação de reparo**: `GET /auctions/diagnostics` informa as inconsistências e `POST /auctions/diagnostics/repair` corrige as que forem indicadas. Isso é raro neste plugin e útil para um módulo cujo estado depende de tarefas com horário marcado.

## Endpoints da API REST {#rest-api-endpoints}

Todas as rotas ficam em `aiowc/v1` e respondem com o envelope `{ success, data, message }`. Todas as rotas de administrador exigem `manage_woocommerce`.

| Método | Caminho | Finalidade | Argumentos obrigatórios |
| --- | --- | --- | --- |
| GET / POST | `/auctions` | Lista e cria leilões. | `product_id`, `end_datetime`, `starting_price` na criação |
| GET / PATCH / PUT / POST / DELETE | `/auctions/{id}` | Gerencia um leilão. | `id` |
| POST | `/auctions/{id}/start` / `/end` | Inicia ou encerra o leilão agora. | `id` |
| POST | `/auctions/{id}/cancel` | Cancela o leilão, com um motivo. | `id`, `reason` |
| POST | `/auctions/{id}/relist` | Publica o leilão de novo, com um novo horário de término. | `id`, `end_datetime` |
| GET | `/auctions/{id}/logs` | O histórico dele. | `id` |
| GET | `/auctions/bids` | Lances de todos os leilões. | – |
| GET | `/auctions/export` | Exporta os leilões. | – |
| POST | `/auctions/bulk/end` / `/bulk/cancel` | Age sobre vários de uma vez. | `ids` |
| GET | `/auctions/{auction_id}/bids` | Os lances de um leilão. | `auction_id` |
| DELETE | `/auctions/{auction_id}/bids/{bid_id}` | Retira um lance: **o motivo é obrigatório.** | `auction_id`, `bid_id`, `reason` |
| GET | `/auctions/winners` | Leilões com vencedor. | – |
| POST | `/auctions/winners/{id}/remind` | Lembra um vencedor de pagar. | `id` |
| POST | `/auctions/winners/{id}/offer-second` | Oferece o item ao próximo participante. | `id` |
| GET | `/auctions/statistics` / `/export` | Relatórios e exportação. | – |
| GET | `/auctions/diagnostics` | Inconsistências detectadas. | – |
| POST | `/auctions/diagnostics/repair` | Repara as inconsistências indicadas. | `repairs` |
| GET / PATCH / PUT / POST | `/auctions/settings` | Lê e grava as configurações. | – |
| GET | `/bids`, `/bids/{id}`, `/bids/recent`, `/bids/statistics`, `/bids/user/{user_id}` | Navega pelos lances de todos os leilões. | – |
| GET | `/public/auctions` | A listagem pública de leilões. | Pública, com limite de requisições |

Exigir um `reason` para retirar um lance ou cancelar um leilão é uma escolha deliberada: as duas coisas são intervenções em uma disputa, e o motivo fica registrado.

## Integração com o WooCommerce {#woocommerce-integration}

| Área | Hooks |
| --- | --- |
| Tipo de produto | `product_type_selector`, `woocommerce_product_class`, `woocommerce_product_data_tabs` / `_panels`, `woocommerce_process_product_meta_auction` |
| Página do produto | `woocommerce_single_product_summary`, `woocommerce_product_tabs`, `woocommerce_get_price_html` |
| Carrinho | `woocommerce_add_to_cart_validation`, `woocommerce_cart_item_class`, `_cart_item_name`, `_cart_item_quantity`, `woocommerce_before_calculate_totals` |
| Finalização da compra | `woocommerce_checkout_process`, `_checkout_create_order_line_item`, `_checkout_order_processed` |
| Situação do pedido | `woocommerce_order_status_processing`, `_completed`, `_cancelled`, `_refunded` |
| Exibição do pedido | `woocommerce_order_item_meta_start`, `woocommerce_admin_order_item_headers` / `_values` |
| Conta | `woocommerce_account_menu_items` |
| E-mails | `woocommerce_email_classes`: sete e-mails de leilão vêm como classes de e-mail de verdade do WooCommerce |
| Lista da administração | `manage_product_posts_custom_column` |
| Outros | `query_vars`, `template_redirect`, `body_class` |

**Shortcodes** `[aiowc_active_auctions]`, `[aiowc_auction_search]`, `[aiowc_my_auction_bids]` e `[aiowc_my_watchlist]`.

Os hooks do carrinho importam porque vencer um leilão não é um “adicionar ao carrinho” comum: a quantidade é fixa em um e o preço é o preço vencedor, então o cliente não pode mudar nenhum dos dois.

## Esquema do banco de dados {#database-schema}

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_auctions` | O leilão, como descrito acima. |
| `{prefix}aiowc_auction_bids` | Todos os lances: valor, teto do lance automático, indicadores, identidade do participante, endereço IP e user agent, e se o lance causou uma prorrogação. |
| `{prefix}aiowc_auction_watchlist` | Quais clientes acompanham quais leilões. |
| `{prefix}aiowc_auction_logs` | O histórico do leilão, reduzido conforme um filtro de retenção. |

## Tarefas em segundo plano {#background-jobs}

| Hook | Intervalo | O que faz |
| --- | --- | --- |
| `aiowc_auction_closing` | a cada minuto | Encerra os leilões no horário marcado e define o vencedor. |
| `aiowc_auction_start` | a cada 15 minutos | Inicia os leilões agendados. |
| `aiowc_auction_ending_soon` | a cada 15 minutos | Avisa quem acompanha e quem deu lances que um leilão está terminando. |
| `aiowc_auction_payment_reminder` | de hora em hora | Cobra os vencedores que não pagaram. |
| `aiowc_auction_cleanup` | diário | Remove os registros do histórico que passaram da janela de retenção. |

A tarefa de encerramento de cada minuto é a primeira a conferir quando os leilões não terminam na hora: ela depende de o WP-Cron realmente disparar, o que, em um site de pouco tráfego, significa um cron de sistema de verdade, e não o cron disparado por visitas às páginas.

## Hooks de ação para integradores {#action-hooks-for-integrators}

Ciclo de vida: `aiowc_auction_created`, `_updated`, `_deleted`, `_status_changed`, `_extended`, `_bid_placed`, `_user_outbid`, `_buy_now`, `_auto_relist`, `aiowc_sealed_bids_revealed`.

Notificações: `aiowc_auction_started_notification`, `_ended_notification`, `_ended_seller_notification`, `_no_winner_notification`, `_winner_notification`, `_second_chance_notification`, `_cancelled_notify`, `_payment_reminder`, `_payment_overdue`, `_payment_confirmation` e as duas notificações de leilão fechado.

Filtros: `aiowc_auction_max_bids_per_minute`, `aiowc_auction_log_retention_days`, `aiowc_ending_soon_notification_windows`, `aiowc_payment_reminder_thresholds`.

## Limites da licença {#entitlement-limits}

`auctions` é liberado por inteiro ou não é liberado, sem limite de leilões, lances ou itens na lista de acompanhamento. O limite de frequência de lances é um filtro.

## Verificação de saúde {#health-check}

O módulo informa um aviso quando as tabelas dele estão faltando ou o WooCommerce está inativo; fora isso, informa que está funcionando normalmente. A rota de diagnóstico dá muito mais detalhes, incluindo as inconsistências que ela consegue reparar.

## Limitações conhecidas {#known-gaps}

- **Todo lance guarda o endereço IP e o user agent de quem deu o lance.** Isso se justifica em um leilão (é o registro que permite investigar lances fantasmas e disputas) e precisa constar no aviso de privacidade da loja. Desde 13 de setembro de 2026 há um limite: a tarefa de limpeza apaga os valores de `ip_address` e `user_agent` nos lances mais antigos que `aiowc_auction_bid_retention_days`, cujo padrão é o valor que `aiowc_auction_log_retention_days` tiver, então a loja tem um único ajuste de retenção, a menos que queira dois de propósito.
- 🔴 **A linha do lance em si é mantida, e só as duas colunas que identificam a pessoa são apagadas.** A linha é o registro que o leilão tem de uma venda concluída; excluí-la reescreveria um resultado já fechado.
- 🔴 **A tarefa de encerramento roda a cada minuto, e o WP-Cron só dispara quando alguma página é acessada.** Em uma loja com pouco movimento, a varredura só roda quando o próximo visitante chega, então um leilão pode aceitar lances depois do horário de término. Uma loja que vende por leilão precisa de um cron de sistema de verdade mais `DISABLE_WP_CRON`; isso é um requisito de implantação, não uma configuração.
- O módulo não tem uma constante de configurações, então os padrões de um leilão novo não estão definidos em um único lugar do código.
- Os lances de um leilão fechado ficam escondidos dos clientes, mas qualquer administrador consegue lê-los pelas rotas de lances enquanto o leilão ainda está em andamento.
- As ofertas de segunda chance e a nova publicação são ações manuais, exceto quando `allow_auto_relist` está definido no leilão.

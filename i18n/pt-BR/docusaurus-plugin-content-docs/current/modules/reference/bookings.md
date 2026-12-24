---
id: bookings
title: "Reservas e aluguéis"
description: "Produtos reserváveis com disponibilidade calculada, recursos como equipe, salas e equipamentos, fuso horário em cada reserva, uma máquina de estados protegida e sincronização opcional com a agenda."
keywords:
  - woocommerce bookings
  - appointment booking
  - booking resources
  - availability rules
format: md
---
## Visão geral {#overview}

Reservas e aluguéis acrescenta um **tipo de produto reservável**: algo vendido como um horário, e não como uma unidade de estoque. Um atendimento, uma mesa, um quarto, um equipamento para o fim de semana.

A disponibilidade é calculada, e não guardada como uma lista. Regras definem quando um produto pode ser reservado (de forma geral, por produto ou por recurso), e um gerador de horários transforma essas regras nos horários que o cliente de fato vê, menos os que já estão ocupados. Depois, um detector de conflitos confere de novo no momento da reserva, para que dois clientes disputando o último horário não fiquem os dois com ele.

**Recursos** são o que uma reserva ocupa: equipe, salas, equipamentos, veículos. Um recurso tem uma capacidade e pode alterar o preço, então reservar o cabeleireiro mais experiente ou a sala grande custa mais.

As reservas têm um **fuso horário** e guardam os preços divididos em base, recurso e valor por pessoa, para que o que foi cobrado continue explicável depois.

Ele serve para agendamentos, reservas e locação.

Aluguel com caução, devolução e multa por atraso fica com o [Aluguel de produtos](/modules/reference/rentals); este módulo vende o horário.

## Disponibilidade {#availability}

| Item | Valor |
| --- | --- |
| Chave do módulo | `bookings` |
| Nível | Premium |
| Chave de liberação | `bookings` |
| Aba de administração | `bookings` |
| Opção de ativação | `aiowc_module_enabled_bookings` (desligada até ser ligada) |
| Namespace REST | `aiowc/v1` |
| Tipo de produto | Produto reservável |

Ativar o módulo cria as tabelas abaixo e agenda as [tarefas em segundo plano](#background-jobs) dele.

`registerHooks()` não faz nenhuma verificação de licença própria; o registro de módulos aplica o bloqueio por liberação de forma central. Ele registra o tipo de produto, o front-end, as tarefas, as classes de e-mail do WooCommerce, o provedor de agenda e os gatilhos de automação de e-mail.

## Configurações {#settings}

Quatro configurações gerais do módulo ficam em um único pacote na opção `aiowc_bkg_settings`. No primeiro carregamento, o pacote é preenchido com os padrões, importando os valores que a loja tenha gravado à mão na antiga opção `aiowc_booking_settings`.

| Chave | Padrão | O que faz |
| --- | --- | --- |
| `expire_pending_after_minutes` | `30` | Por quanto tempo uma reserva pendente sem pagamento segura o horário antes de a tarefa de expiração liberá-lo, de 0 a 1440. `0` desliga a expiração. |
| `send_expiry_notification` | `false` | Se o cliente recebe um e-mail quando a reserva pendente dele expira. |
| `reminder_hours_before` | `[24, 2]` | Quando os e-mails de lembrete saem, em horas antes da reserva: até três valores, cada um de 1 a 168. |
| `log_retention_days` | `365` | Por quanto tempo as linhas do registro de transições são guardadas, de 0 a 3650. `0` desliga a limpeza do registro. |

Elas são editadas na aba **Configurações** da tela de administração ou por `/bookings/settings`. Todo o resto é configurado por produto, por recurso e por regra de disponibilidade. As chaves do Google Calendar não fazem parte do pacote; veja *Sincronização com a agenda*.

## A reserva {#the-booking}

| Campo | Significado |
| --- | --- |
| `start_datetime`, `end_datetime`, `all_day` | Quando é a reserva. |
| `timezone` | O fuso em que ela foi feita, guardado em cada reserva, e não presumido. |
| `duration_value`, `duration_unit` | A duração, em minutos, horas, dias ou semanas. |
| `persons` | Para quantas pessoas ela é. |
| `status` | `pending`, `confirmed`, `complete`, `cancelled`, `expired` ou `no_show`. |
| `payment_status` | `unpaid`, `paid`, `refunded` ou `partial`. |
| `base_price`, `resource_price`, `person_price`, `total_price` | O preço dividido nas partes dele. |
| `customer_*` | E-mail, nome e telefone, capturados mesmo em uma reserva de visitante. |
| `notes`, `internal_notes` | O que o cliente disse e o que a equipe anotou. **Guardados separadamente.** |
| `custom_fields` | Qualquer outro dado que a loja colete, em JSON. |
| `external_calendar_id`, `external_event_id`, `calendar_synced_at` | O evento vinculado na agenda. |
| `confirmed_at`, `cancelled_at`, `cancelled_by`, `cancellation_reason` | O registro do que aconteceu e de quem fez. |

Guardar um fuso horário em cada reserva, em vez de converter tudo para um único fuso da loja, é o que faz uma reserva atravessar uma mudança de horário de verão sem perder o sentido.

## Recursos {#resources}

| Campo | Significado |
| --- | --- |
| `type` | `staff`, `room`, `equipment`, `vehicle` ou `custom`. |
| `capacity` | Quantas reservas ele atende ao mesmo tempo. |
| `price_modifier_type`, `price_modifier` | `none`, `fixed`, `percent` ou `multiply`, e o valor. |
| `availability_override` | Regras específicas deste recurso, em JSON. |
| `display_order`, `is_active` | Como ele é apresentado e se é oferecido. |

Uma reserva se liga aos recursos por uma tabela de junção, então uma reserva pode ocupar mais de um.

## Regras de disponibilidade {#availability-rules}

Uma regra tem um **escopo** (`global`, `product` ou `resource`), então a loja define o horário de funcionamento geral uma vez e o substitui onde um produto ou um membro da equipe é diferente.

## Máquina de estados {#status-machine}

As mudanças de situação passam por uma máquina de estados, em vez de serem definidas livremente, e cada transição é gravada em um registro que pode ser lido em `/bookings/{id}/logs`. Se o cliente pode cancelar é decidido pelo filtro `aiowc_booking_cancellation_allowed`, então a loja pode definir o próprio prazo de cancelamento.

## Sincronização com a agenda {#calendar-sync}

A aba **Configurações** tem um cartão do **Google Agenda**. Digite o ID e a chave secreta de um cliente OAuth do seu próprio projeto no Google Cloud, conecte uma conta do Google e escolha uma agenda. A chave secreta e os tokens ficam criptografados na opção `aiowc_booking_calendar`.

Uma reserva paga aparece nessa agenda assim que é confirmada, muda de horário quando é remarcada e some quando é cancelada ou expira. A tarefa de hora em hora repete o que falhou.

Com **Bloquear os horários ocupados desta agenda** ativado, os clientes não conseguem reservar por cima dos outros eventos dessa agenda. Os horários ocupados são lidos de novo a cada hora. Ao desconectar, esses horários ficam livres e os eventos que já estão na agenda permanecem.

## Tela de administração {#admin-screen}

A aba **Reservas** lista as reservas e as confirma, cancela, conclui, remarca ou marca como não comparecimento, uma a uma ou em massa; gerencia recursos e regras de disponibilidade; mostra estatísticas; exporta reservas; e lê o registro de transições de uma reserva. A aba **Configurações** dela edita as quatro configurações acima. A aba **Aluguéis** dela não gerencia mais aluguéis: ela informa que o estoque de aluguel, as cauções, as devoluções e as multas por atraso ficam em [Aluguel de produtos](/modules/reference/rentals) e leva até lá. Um serviço de **diagnóstico** sustenta uma verificação da própria configuração do módulo.

## Endpoints da API REST {#rest-api-endpoints}

Todas as rotas ficam em `aiowc/v1` e respondem com o envelope `{ success, data, message }`.

### Rotas de administrador — `manage_woocommerce` {#administrator-routes--manage_woocommerce}

| Método | Caminho | Finalidade |
| --- | --- | --- |
| GET / POST | `/bookings` | Lista e cria reservas. |
| GET / PATCH / DELETE | `/bookings/{id}` | Gerencia uma reserva. |
| POST | `/bookings/{id}/confirm` | Confirma a reserva. |
| POST | `/bookings/{id}/cancel` | Cancela a reserva. |
| POST | `/bookings/{id}/complete` | Marca a reserva como concluída. |
| POST | `/bookings/{id}/no-show` | Registra que o cliente não compareceu. |
| POST | `/bookings/{id}/reschedule` | Remarca a reserva. |
| GET | `/bookings/{id}/logs` | O histórico de transições dela. |
| GET | `/bookings/diagnostics` | Detalhes da saúde do próprio módulo. |
| POST | `/bookings/bulk/confirm` / `/bulk/cancel` | Age sobre várias de uma vez. |
| GET | `/bookings/export` | Exporta as reservas. |
| GET / POST / PUT / PATCH | `/bookings/settings` | Lê o pacote de configurações; grava só as chaves enviadas. |
| GET | `/bookings/statistics` | Contagens e totais. |
| GET / PATCH | `/bookings/calendar` | Lê ou altera a conexão com a agenda. |
| GET | `/bookings/calendar/calendars` | As agendas que a conta conectada pode usar. |
| POST | `/bookings/calendar/connect` / `/sync` / `/disconnect` | Conecta uma conta, sincroniza agora ou desconecta. |
| GET / POST | `/bookings/resources` | Lista e cria recursos. |
| GET / PATCH / DELETE | `/bookings/resources/{id}` | Gerencia um recurso. |
| POST | `/bookings/resources/reorder` | Muda a ordem de exibição deles. |
| GET / POST | `/bookings/rules` | Lista e cria regras de disponibilidade. |
| GET / PATCH / DELETE | `/bookings/rules/{id}` | Gerencia uma regra. |

### Rotas do cliente {#customer-routes}

| Método | Caminho | Finalidade | Permissão | Argumentos obrigatórios |
| --- | --- | --- | --- | --- |
| GET | `/public/bookings/slots` | Horários disponíveis de um produto em um intervalo de datas. | Pública, com limite de requisições | `productId`, `startDate`, `endDate` |
| GET | `/public/bookings/resources` | Os recursos que um produto oferece. | Pública, com limite de requisições | `productId` |
| POST | `/public/bookings/price` | Calcula o preço de uma reserva proposta. | Pública, com limite de requisições | – |
| GET | `/public/bookings/my-bookings` | As reservas de quem chama. | Verificação do cliente | – |
| GET | `/public/bookings/{id}` | Uma das reservas de quem chama. | Verificação do cliente | `id` |
| POST | `/public/bookings/{id}/cancel` | Cancela a própria reserva. | Verificação do cliente | `id` |
| POST | `/public/bookings/{id}/reschedule` | Remarca a própria reserva. | Verificação do cliente | `id`, `startDatetime`, `endDatetime` |

As três rotas do cliente que indicam um id de reserva passam por uma **verificação de permissão do cliente**, então um cliente não consegue ler nem alterar uma reserva que não é dele adivinhando um id.

## Integração com o WooCommerce {#woocommerce-integration}

| Área | Hooks |
| --- | --- |
| Tipo de produto | `product_type_selector`, `product_type_options`, `woocommerce_product_class`, `woocommerce_product_data_tabs` / `_panels`, `woocommerce_process_product_meta` |
| Página do produto | `woocommerce_before_add_to_cart_button`, `woocommerce_product_single_add_to_cart_text`, `woocommerce_quantity_input_args` / `_classes` |
| Carrinho | `woocommerce_add_to_cart_validation`, `_add_cart_item_data`, `_cart_id`, `_get_item_data`, `_before_calculate_totals`, `_check_cart_items` |
| Finalização da compra | `woocommerce_checkout_process`, `woocommerce_checkout_create_order_line_item` |
| Situação do pedido | `woocommerce_order_status_processing`, `_completed`, `_cancelled`, `_failed`, `_refunded` |
| Conta | `woocommerce_account_menu_items`, `woocommerce_account_bookings_endpoint` |
| E-mails | `woocommerce_email_classes`: o módulo traz os e-mails de confirmação, cancelamento e lembrete como classes de e-mail de verdade do WooCommerce, então eles podem ser editados nas próprias configurações de e-mail do WooCommerce |
| Exibição do pedido | `woocommerce_order_item_meta_end` |

**Shortcodes** `[aiowc_booking_calendar]`, `[aiowc_booking_search]` e `[aiowc_my_bookings]`.

`woocommerce_cart_id` merece atenção: ele faz de cada reserva uma linha separada no carrinho, para que dois horários diferentes do mesmo produto não se juntem em uma linha só com quantidade 2.

## Esquema do banco de dados {#database-schema}

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_bookings` | As reservas, como descrito acima. |
| `{prefix}aiowc_booking_resources` | Os recursos: tipo, capacidade, modificador de preço, substituição de disponibilidade. |
| `{prefix}aiowc_booking_resource_assignments` | Quais recursos uma reserva ocupa. |
| `{prefix}aiowc_booking_availability_rules` | Quando as coisas podem ser reservadas, com escopo geral, por produto ou por recurso. |
| `{prefix}aiowc_booking_logs` | Cada transição de situação, com quem a fez e por quê. |
| `{prefix}aiowc_rental_inventory` | Estoque de aluguel mantido por este módulo. |
| `{prefix}aiowc_rental_reservations` | Reservas de aluguel mantidas por este módulo. |

As duas últimas são legadas. **Quem cuida dos aluguéis é [Aluguel de produtos](/modules/reference/rentals)**: este módulo não lê nem grava mais nelas, e Aluguel de produtos copia as reservas delas para as próprias tabelas uma única vez (veja aquela página). As tabelas são mantidas, nunca alteradas nem apagadas.

## Tarefas em segundo plano {#background-jobs}

| Hook | Intervalo | O que faz |
| --- | --- | --- |
| `aiowc_booking_expiry` | a cada 15 minutos | Expira as reservas pendentes que nunca foram pagas. |
| `aiowc_booking_reminder` | a cada 15 minutos | Envia lembretes das próximas reservas. |
| `aiowc_booking_calendar_sync` | de hora em hora | Repete as atualizações da agenda que falharam e lê de novo os horários ocupados, enquanto houver uma agenda conectada. |
| `aiowc_booking_cleanup` | diário | Remove as linhas antigas do registro. |

A tarefa de expiração de 15 em 15 minutos é o que libera um horário preso por uma compra abandonada na finalização, e é por isso que ela roda com muito mais frequência que as outras.

## Hooks de ação para integradores {#action-hooks-for-integrators}

Ciclo de vida: `aiowc_booking_created`, `_confirmed`, `_cancelled`, `_completed`, `_rescheduled`, `_no_show`, `_expired`, `_reminder_sent`.

Filtros: `aiowc_booking_cancellation_allowed`, `aiowc_booking_max_cart_age`, `aiowc_customer_booking_actions` e três para os dados, o conteúdo e os cabeçalhos do e-mail de lembrete.

Também `aiowc_booking_cleanup_complete`, `aiowc_booking_calendar_sync_complete` e `aiowc_email_automation_trigger`.

## Limites da licença {#entitlement-limits}

`bookings` é liberado por inteiro ou não é liberado, sem limite de reservas, recursos ou regras.

## Verificação de saúde {#health-check}

O módulo informa um aviso quando as tabelas dele estão faltando ou o WooCommerce está inativo; fora isso, informa que está funcionando normalmente. O serviço de diagnóstico dá mais detalhes.

## Limitações conhecidas {#known-gaps}

- Um prazo padrão de cancelamento não é uma configuração; ele é definido por regra, por produto ou por `aiowc_booking_cancellation_allowed`.
- As reservas guardam o nome, o e-mail e o telefone do cliente diretamente na linha da reserva, inclusive nas reservas de visitantes; são dados pessoais de clientes fora das tabelas de pedidos do próprio WooCommerce e devem entrar em uma política de retenção.

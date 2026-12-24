---
id: delivery
title: "Data e horário de entrega"
description: "Deixe o cliente escolher a data e a janela de horário da entrega na finalização da compra, com modelos semanais de faixas de horário, capacidade e taxa por faixa, datas bloqueadas e lembretes."
keywords:
  - woocommerce delivery date
  - delivery time slots
  - checkout delivery picker
  - delivery scheduling
format: md
---
## Visão geral {#overview}

O módulo Data e horário de entrega deixa o cliente escolher quando o pedido chega. Na finalização da compra, ele escolhe uma data e, onde houver faixas de horário configuradas, uma janela de horário; a escolha é validada, cobrada se a faixa tiver taxa e gravada no pedido, para aparecer na tela do pedido, na conta do cliente e nos e-mails do pedido.

As faixas são modelos semanais, e não linhas com data: uma faixa diz “às terças, das 9h às 11h, no máximo dez pedidos, taxa de duas libras”. Uma data é oferecida quando o dia da semana dela tem faixas, está longe o bastante para respeitar a antecedência mínima, cai dentro do período de agendamento e não está bloqueada.

Ele serve para lojas que fazem as próprias entregas e precisam controlar quando elas acontecem.

A data de entrega registra quando o pedido deve chegar, não onde está o pacote. Para colocar a transportadora e o código de rastreio nos e-mails do pedido e na conta do cliente, adicione o [Rastreamento de envios](/modules/reference/shipment-tracking).

## Disponibilidade {#availability}

| Item | Valor |
| --- | --- |
| Chave do módulo | `delivery` |
| Nível | Premium |
| Chave de liberação | `delivery` |
| Aba de administração | `delivery` |
| Opção de ativação | `aiowc_module_enabled_delivery` (desligada até ser ligada) |
| Namespace REST | `aiowc/v1` |

Ativar o módulo cria as três tabelas abaixo, grava os valores padrão e agenda as tarefas de limpeza, de lembrete e do gerador de faixas.

`registerHooks()` não faz nenhuma verificação de licença própria nem lê nenhuma configuração de ativação: ele registra as rotas REST, os handlers da finalização da compra e do pedido e os ouvintes das tarefas sem condição nenhuma. O bloqueio pela licença é aplicado de forma central (o registro de módulos só chama `registerHooks()` para módulos ativados e liberados), então o módulo continua bloqueado como deve, mas não existe uma segunda chave, por configuração, para desligar o campo da finalização da compra e deixar o módulo ligado.

## Configurações {#settings}

Gravadas na linha de opção única `aiowc_del_settings`.

| Chave armazenada | Padrão | Significado |
| --- | --- | --- |
| `enable_date_picker` | `true` | Se o campo de data aparece na finalização da compra. |
| `enable_time_slots` | `true` | Se uma faixa de horário é oferecida junto com a data. |
| `lead_days` | `1` | Com quantos dias de antecedência fica a primeira data que pode ser escolhida. |
| `max_days_ahead` | `30` | Com quanta antecedência, no máximo, o cliente pode agendar. |
| `delivery_days` | `[1,2,3,4,5]` | Dias da semana em que há entrega, gravados como uma string JSON. Segunda-feira é 1. |
| `slot_duration_minutes` | `120` | Duração de uma faixa gerada. |
| `max_orders_per_slot` | `10` | Capacidade de uma faixa gerada. |
| `cleanup_days` | `90` | Por quanto tempo os registros de entrega são mantidos. |
| `reminder_hours_before` | `24` | Com quanta antecedência em relação à entrega o lembrete é enviado. |
| `enable_reminders` | `true` | Se os lembretes são enviados ou não. |

`delivery_days` é gravado como a string JSON literal `[1,2,3,4,5]`, e não como array, e quem lê o valor o decodifica. Gravar um array de verdade nessa chave não vai se comportar como o padrão gravado.

## A escolha da entrega {#choosing-a-delivery}

O handler da finalização da compra acrescenta os campos de data e de faixa depois das observações do pedido. No envio, `woocommerce_checkout_process` valida a escolha e `woocommerce_cart_calculate_fees` acrescenta a taxa da faixa ao carrinho, então o cliente vê o valor da entrega nos totais antes de pagar. `woocommerce_checkout_order_processed` grava no pedido a data e a faixa escolhidas.

Uma data é oferecida quando tudo isto vale: o dia da semana dela está em `delivery_days`, ela está a pelo menos `lead_days` de distância, não passa de `max_days_ahead` e não é uma data bloqueada. Uma faixa deixa de ser oferecida para uma data assim que recebe `max_orders` pedidos para aquela data.

Esses quatro testes são aplicados quando o **calendário é montado**. A verificação feita na seleção **enviada** exige uma data que possa ser interpretada e que não esteja no passado, e uma faixa que exista para aquele dia da semana, não esteja bloqueada e ainda tenha capacidade; `lead_days` e `max_days_ahead` também são conferidos de novo ali, e as datas são definidas no fuso horário da loja (veja a mudança registrada abaixo).

## Datas bloqueadas {#blackout-dates}

Uma data bloqueada tira um dia do calendário, com um motivo registrado junto. Um bloqueio marcado como `recurring_yearly` vale naquele dia todos os anos, e é assim que os feriados são tratados. Os bloqueios passados que não se repetem são excluídos pelo gerador de faixas.

## Tela de administração {#admin-screen}

A aba **Horários de entrega** gerencia os modelos semanais de faixas, as datas bloqueadas e as configurações do módulo, e lista os pedidos com a entrega atribuída a cada um. As faixas são criadas por dia da semana, com horário de início, horário de término, capacidade e taxa.

## Endpoints da API REST {#rest-api-endpoints}

Todas as rotas ficam em `aiowc/v1` e respondem com o envelope `{ success, data, message }`.

| Método | Caminho | Finalidade | Permissão | Argumentos obrigatórios |
| --- | --- | --- | --- | --- |
| GET | `/delivery/slots` | Todos os modelos de faixa. | `manage_woocommerce` | – |
| POST | `/delivery/slots` | Cria um modelo de faixa. | `manage_woocommerce` | `day_of_week`, `start_time`, `end_time` |
| PATCH / PUT / POST | `/delivery/slots/{id}` | Atualiza um modelo de faixa. | `manage_woocommerce` | – |
| DELETE | `/delivery/slots/{id}` | Exclui um modelo de faixa. | `manage_woocommerce` | – |
| GET | `/delivery/shipping-methods` | Métodos de entrega aos quais uma faixa pode ser vinculada. | `manage_woocommerce` | – |
| GET | `/delivery/slots/{date}` | As faixas disponíveis em uma data, com a capacidade restante. | Pública, com limite de requisições | – |
| GET | `/delivery/available-dates` | As datas que o cliente pode escolher. | Pública, com limite de requisições | – |
| GET | `/delivery/blackout-dates` | Todas as datas bloqueadas. | `manage_woocommerce` | – |
| POST | `/delivery/blackout-dates` | Acrescenta uma data bloqueada. | `manage_woocommerce` | `date` |
| DELETE | `/delivery/blackout-dates/{id}` | Remove uma data bloqueada. | `manage_woocommerce` | – |
| POST | `/delivery/orders/{order_id}` | Atribui uma data e uma faixa de entrega a um pedido. | Nonce, com limite de requisições | `delivery_date`, `slot_id` |
| PATCH / PUT | `/delivery/orders/{order_id}` | Muda a data e a faixa de entrega de um pedido. | `manage_woocommerce` | `delivery_date`, `slot_id` |
| GET | `/delivery/settings` | Lê as configurações do módulo. | `manage_woocommerce` | – |
| PATCH / PUT / POST | `/delivery/settings` | Atualiza as configurações do módulo. | `manage_woocommerce` | – |

As duas leituras públicas têm limite de requisições porque a página de finalização da compra as chama para visitantes que não fizeram login. `POST /delivery/orders/{order_id}` é a gravação feita pela própria loja: exige um nonce REST válido e tem limite de 30 requisições por minuto. Já as formas `PATCH` e `PUT` do mesmo caminho são do administrador e exigem `manage_woocommerce`.

## Integração com o WooCommerce {#woocommerce-integration}

| Hook | O que o módulo faz |
| --- | --- |
| `woocommerce_after_order_notes` | Desenha os campos de data e de faixa de entrega na finalização da compra. |
| `woocommerce_checkout_process` | Valida a data e a faixa escolhidas e recusa uma escolha inválida. |
| `woocommerce_cart_calculate_fees` | Acrescenta a taxa da faixa ao total do carrinho. |
| `woocommerce_checkout_order_processed` | Registra a entrega no pedido. |
| `woocommerce_thankyou` | Mostra a entrega na página de pedido recebido. |
| `woocommerce_order_details_after_order_table` | Mostra a entrega na página de detalhes do pedido e na tabela de itens. |
| `woocommerce_email_after_order_table` | Acrescenta a entrega aos e-mails do pedido. |
| `woocommerce_view_order` | Mostra a entrega na conta do cliente. |
| `woocommerce_my_account_my_orders_columns` | Acrescenta uma coluna de entrega à lista de pedidos da conta. |
| `woocommerce_admin_order_data_after_shipping_address` | Mostra a entrega na tela do pedido na administração, abaixo do endereço de entrega. |
| `wp_enqueue_scripts` | Carrega os arquivos do seletor de data na finalização da compra. |

## Esquema do banco de dados {#database-schema}

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_delivery_slots` | Os modelos semanais de faixa: dia da semana, horário de início e de término, capacidade, taxa, os métodos de entrega a que a faixa se aplica e indicador de ativo. |
| `{prefix}aiowc_delivery_orders` | Uma linha por pedido com entrega: a data, a faixa, a janela de horário como foi agendada, a taxa cobrada, a observação do cliente e uma situação. |
| `{prefix}aiowc_delivery_blackout_dates` | As datas sem entrega: a data, um motivo e se ela se repete todo ano. |

Uma linha de entrega guarda a janela de horário junto com o id da faixa, então editar depois um modelo de faixa não reescreve o que foi prometido a um pedido antigo.

## Tarefas em segundo plano {#background-jobs}

| Hook | Intervalo | O que faz |
| --- | --- | --- |
| `aiowc_delivery_slot_cleanup` | diário | Exclui os registros de entrega mais antigos que `cleanup_days`. |
| `aiowc_delivery_reminder` | de hora em hora | Envia um e-mail aos clientes cuja entrega está a `reminder_hours_before` de distância. |
| `aiowc_delivery_generate_slots` | diário | Cria modelos de faixa padrão para cada dia de entrega e exclui as datas bloqueadas passadas. |

As tarefas rodam no Action Scheduler, no grupo `aiowc`. Onde o Action Scheduler não está disponível, as chamadas de agendamento retornam sem fazer nada.

## Hooks de ação para integradores {#action-hooks-for-integrators}

| Hook | Disparado quando |
| --- | --- |
| `aiowc_track_event` | O módulo é ativado ou desativado. |

## Limites da licença {#entitlement-limits}

`delivery` é liberado por inteiro ou não é liberado, sem limite para faixas, pedidos ou datas bloqueadas. Os limites numéricos são configurações da loja (a antecedência mínima, o período de agendamento, a capacidade por faixa), além do limite de requisições nas leituras públicas.

## Verificação de saúde {#health-check}

O módulo informa um aviso quando as tabelas dele estão faltando ou o WooCommerce está inativo; fora isso, informa que está funcionando normalmente. Um módulo desativado informa que está desativado.

## Limitações conhecidas {#known-gaps}

- `enable_date_picker` e `enable_time_slots` só controlam os campos da finalização da compra; as rotas REST respondem independentemente das duas configurações.
- A rota de reagendamento do administrador (`PUT`/`PATCH /delivery/orders/{id}`) **não** aplica `lead_days` nem `max_days_ahead`, de propósito. Mudar um pedido para dentro do prazo de antecedência é um trabalho legítimo de operação para quem gerencia a loja, então a janela é aplicada onde o cliente envia, e não onde a equipe corrige.

## O que mudou em 13 de setembro de 2026 {#changed-on-2026-09-13}

Cinco limitações que esta página listava antes foram resolvidas. Elas são registradas aqui, em vez de sumirem sem
aviso, porque esta página as publicou e vale a pena conseguir encontrar a correção:

- **O gerador de faixas agora roda.** `SlotGeneratorJob` é agendado quando o módulo é ativado e desagendado quando
  ele é desativado, junto com as tarefas de limpeza e de lembrete. `slot_duration_minutes` e
  `max_orders_per_slot` agora alimentam o gerador, em vez de só serem digitados à mão. As datas bloqueadas
  passadas são limpas por essa mesma tarefa, então essas linhas não se acumulam mais.
- **`lead_days` e `max_days_ahead` são conferidos de novo quando uma data é enviada**, com mensagens diferentes
  para uma data próxima demais e para uma distante demais. A verificação também roda no momento em que a faixa é
  atribuída, que é onde chega o POST da finalização da compra clássica: os limites do seletor de data são uma
  ajuda na tela, não uma barreira.
- **`GET /delivery/slots/{date}` agora consulta `delivery_days`**, como já faziam o calendário e a busca da
  próxima data disponível, então os dois não podem mais discordar sobre um dia ter entrega ou não. A configuração
  tinha quatro decodificadores separados e um caminho que nunca a lia; agora existe um único leitor.
- **As datas de entrega são definidas no fuso horário da loja**, e não em UTC. As colunas gravadas
  `created_at` / `updated_at` continuam em UTC, o que não mudou e está certo: a conversão acontece onde uma data
  do calendário é decidida.
- Uma mudança de comportamento que vale registrar: `getNextAvailableDate()` agora para em `max_days_ahead`, em
  vez de procurar só até um dia antes, que é o que o intervalo anunciado sempre prometeu.

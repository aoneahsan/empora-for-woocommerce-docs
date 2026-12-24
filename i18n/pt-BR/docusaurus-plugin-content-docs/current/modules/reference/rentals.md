---
id: rentals
title: "Aluguel de produtos: retirada, devolução e taxas"
sidebar_label: "Aluguel de produtos"
description: "Alugue um produto por dia, semana ou mês: caução no checkout, datas reservadas com intervalo de preparo, e taxas de atraso e de dano calculadas na devolução."
keywords:
  - woocommerce rentals
  - equipment hire
  - rental deposit
  - rental calendar
format: md
---
## Visão geral {#overview}

Aluguel de produtos vende um produto por um período, e não de vez. O cliente escolhe uma data de início e uma de fim, o módulo calcula o preço do aluguel a partir dos períodos de aluguel do produto, cobra uma caução e acompanha o item até ele voltar.

O que o diferencia de uma reserva é o que acontece **depois** do aluguel. Um aluguel tem uma data prevista de devolução e uma data real; quando a devolução é registrada, uma multa por atraso é calculada pelo número de dias que passaram do prazo. Uma taxa por danos pode ser registrada no aluguel, e a caução tem uma situação própria, para que possa ficar em garantia, ser devolvida ou ficar com a loja.

A disponibilidade é um calendário de datas reservadas por produto, que é também a forma como um administrador bloqueia datas para manutenção: o mesmo mecanismo, com outro tipo de bloqueio.

Ele serve para empresas de locação: equipamentos, fantasias, veículos, artigos de festa.

## Disponibilidade {#availability}

| Item | Valor |
| --- | --- |
| Chave do módulo | `rentals` |
| Nível | Premium |
| Chave de liberação | `rentals` |
| Aba de administração | `rentals` |
| Opção de ativação | `aiowc_module_enabled_rentals` (desligada até ser ligada) |
| Namespace REST | `aiowc/v1` |

Ativar o módulo cria as três tabelas abaixo, grava os valores padrão e agenda as duas tarefas.

`registerHooks()` não faz nenhuma verificação de licença própria; o registro de módulos aplica o bloqueio por liberação de forma central antes de chamá-lo.

## Configurações {#settings}

Gravadas na linha de opção única `aiowc_rt_settings`.

| Chave armazenada | Padrão | Significado |
| --- | --- | --- |
| `enable_daily_rentals` | `true` | Se o aluguel por dia é oferecido. |
| `enable_weekly_rentals` | `true` | Se o aluguel por semana é oferecido. |
| `enable_monthly_rentals` | `true` | Se o aluguel por mês é oferecido. |
| `default_rental_period` | `daily` | Com qual período um produto começa. |
| `min_rental_days` | `1` | O aluguel mais curto aceito. |
| `max_rental_days` | `30` | O aluguel mais longo aceito. |
| `require_deposit` | `true` | Se uma caução é cobrada. |
| `default_deposit_percent` | `20` | A caução, como percentual do preço do aluguel. |
| `enable_late_fees` | `true` | Se uma devolução atrasada é cobrada. |
| `late_fee_daily_percent` | `5` | A multa diária por atraso, como percentual. |
| `reminder_days_before` | `2` | Com quanta antecedência da data de devolução um lembrete é enviado. |
| `buffer_days_between` | `1` | Dias deixados livres entre um aluguel e outro, para limpeza e preparação. |
| `allow_same_day_pickup` | `false` | Se um aluguel pode começar no mesmo dia. **Desligada por padrão.** |
| `show_availability_calendar` | `true` | Se o calendário aparece na página do produto. |
| `auto_mark_overdue_days` | `1` | Dias depois da data de devolução até um aluguel ser marcado como atrasado. |

`buffer_days_between` é a configuração que separa este módulo de um calendário ingênuo: sem ela, a data de devolução de um cliente e a data de retirada do próximo podem cair no mesmo dia.

## Períodos de aluguel {#rental-periods}

Cada produto tem as próprias linhas de período, então o preço é definido por produto, e não de forma geral:

| Campo | Significado |
| --- | --- |
| `period_type` | `daily`, `weekly` ou `monthly`. |
| `price` | Quanto custa um período. |
| `min_duration`, `max_duration` | Quantos períodos podem ser alugados. |
| `deposit_percent`, `deposit_fixed` | A caução, como percentual ou como valor fixo. |
| `late_fee_percent`, `late_fee_fixed` | A multa por atraso, da mesma forma. |
| `is_active` | Se o período é oferecido. |

Os valores por produto substituem os padrões do módulo, então um item valioso pode pedir uma caução maior que o resto do catálogo.

## O aluguel {#the-rental}

| Campo | Significado |
| --- | --- |
| `rental_start`, `rental_end` | O período de aluguel como foi reservado. |
| `actual_return_date` | Quando o item de fato voltou. Fica vazio enquanto ele está fora. |
| `status` | Em que ponto da vida o aluguel está. `pending` na criação. |
| `rental_price` | O valor do aluguel. |
| `deposit_amount`, `deposit_status` | A caução e se ela está em garantia, foi devolvida ou ficou com a loja. |
| `late_fee`, `damage_fee` | Cobranças acrescentadas depois. |
| `late_fee_order_id`, `damage_fee_order_id` | O pedido do WooCommerce que cobra cada taxa, depois de criado. |
| `legacy_reservation_id` | A reserva do módulo Reservas e aluguéis de onde a linha foi copiada, se houver (única). |
| `pickup_location`, `return_location` | Onde o item é retirado e onde é devolvido, que podem ser lugares diferentes. |
| `notes` | Qualquer anotação registrada no aluguel. |

## Cobrança da multa por atraso e da taxa por danos {#charging-late-and-damage-fees}

Quando uma devolução é registrada por `/rentals/{id}/return`, cada taxa diferente de zero vira um **pedido novo e separado no WooCommerce**, ligado ao aluguel e ao pedido de onde o aluguel veio:

- uma linha de taxa com o nome da cobrança, com o cliente, os endereços e a moeda copiados do pedido original;
- os metadados de pedido `_aiowc_rental_id`, `_aiowc_rental_original_order_id` e `_aiowc_rental_fee_kind`, além de uma nota nos dois pedidos;
- a situação **Pagamento pendente**, e o próprio e-mail de fatura do cliente do WooCommerce é enviado, com o link para pagar o pedido.

Os totais do pedido original não mudam. Cada taxa é criada no máximo uma vez por aluguel: a coluna `late_fee_order_id` / `damage_fee_order_id` do aluguel é reservada antes de o pedido ser gravado, então uma devolução processada duas vezes, ou duas requisições simultâneas, geram um único pedido por taxa. Um aluguel sem pedido ou sem cliente mantém a taxa só na linha do aluguel, e a rota informa isso. A rota de devolução responde com `feeOrders`, o resultado de cada tipo de taxa.

As taxas **não são tributadas por padrão**. Uma loja que precisa tributá-las retorna uma situação do imposto pelo filtro `aiowc_rental_fee_tax_status` (`'none'` por padrão; ele recebe o tipo de taxa e o aluguel).

O módulo cobra só por meio de pedidos do WooCommerce. Ele não registra nenhum gateway de pagamento próprio, e o módulo [Sincronização com o Square](/modules/reference/square) também não.

## Aluguéis copiados do módulo Reservas e aluguéis {#rentals-copied-from-bookings}

Quem cuida dos aluguéis é o módulo Aluguel de produtos. As reservas de aluguel que o módulo [Reservas e aluguéis](/modules/reference/bookings) gravou em `aiowc_rental_reservations` são copiadas para cá, um lote limitado a cada carregamento de página da administração, até a cópia terminar:

- cada reserva vira uma linha de `aiowc_rentals`, com o produto vindo do item de estoque da reserva e o pedido e o cliente vindo da reserva correspondente no módulo de reservas; uma que ainda esteja reservada ou retirada também bloqueia as datas dela no calendário;
- as linhas de `aiowc_rental_inventory` não são copiadas (este módulo lê a capacidade do próprio estoque do produto), mas a quantidade delas fica registrada no resumo da cópia (opção `aiowc_rentals_legacy_migration`), para que a loja possa conferir o estoque;
- as tabelas legadas são lidas, nunca alteradas, apagadas nem esvaziadas, e `legacy_reservation_id` faz uma segunda execução não copiar nada.

## O calendário de disponibilidade {#the-availability-calendar}

Cada dia reservado é uma linha com o produto, a quantidade reservada e um **tipo de bloqueio**, que por padrão é `rental`. Um administrador que bloqueia datas grava linhas com outro tipo de bloqueio, então manutenção e aluguel dividem um único calendário e continuam distinguíveis.

## Tela de administração {#admin-screen}

A aba **Aluguéis** lista os aluguéis com uma visão geral, registra uma devolução, cancela um aluguel, gerencia os períodos de aluguel de cada produto, bloqueia e desbloqueia datas e edita as quinze configurações.

## Endpoints da API REST {#rest-api-endpoints}

Todas as rotas ficam em `aiowc/v1` e respondem com o envelope `{ success, data, message }`.

| Método | Caminho | Finalidade | Permissão | Argumentos obrigatórios |
| --- | --- | --- | --- | --- |
| GET | `/rentals` | Todos os aluguéis. | `manage_woocommerce` | – |
| GET | `/rentals/{id}` | Um aluguel. | `manage_woocommerce` | `id` |
| PATCH / PUT / POST | `/rentals/{id}` | Atualiza um aluguel. | `manage_woocommerce` | `id` |
| POST | `/rentals/{id}/return` | Registra a devolução. | `manage_woocommerce` | `id`, `return_date` |
| POST | `/rentals/{id}/cancel` | Cancela um aluguel. | `manage_woocommerce` | `id` |
| POST | `/rentals/quote` | Calcula o preço de um aluguel para as datas escolhidas; pública e com limite de requisições. | Pública, com limite de requisições | `product_id`, `start`, `end`, `period` |
| GET | `/rentals/overview` | Contagens e totais. | `manage_woocommerce` | – |
| GET / POST | `/rentals/products/{product_id}/periods` | Lê e define os períodos de aluguel de um produto. | `manage_woocommerce` | `product_id`, `periods` na gravação |
| POST / DELETE | `/rentals/products/{product_id}/block-dates` | Bloqueia e desbloqueia datas. | `manage_woocommerce` | `product_id`, `start_date`, `end_date` |
| GET / PATCH / PUT / POST | `/rentals/settings` | Lê e grava as configurações. | `manage_woocommerce` | – |
| GET | `/rentals/my-rentals` | Os aluguéis de quem chama. | Usuário logado | – |
| GET | `/rentals/products/{product_id}/calendar` | A disponibilidade de um produto em um mês. | Pública, com limite de requisições | `product_id`, `month` |
| GET | `/rentals/products/{product_id}/options` | As opções de aluguel de um produto. | Pública, com limite de requisições | `product_id` |
| POST | `/rentals/check-availability` | Se um período está livre. | Pública, com limite de requisições | `product_id`, `start_date`, `end_date` |
| POST | `/rentals/calculate-price` | Calcula o preço de um aluguel proposto. | Pública, com limite de requisições | `product_id`, `period_type`, `duration` |

Não há rota de criação: um aluguel nasce da compra feita pelo cliente, e não de um administrador que o cadastra.

## Integração com o WooCommerce {#woocommerce-integration}

| Hook | O que o módulo faz |
| --- | --- |
| `woocommerce_before_add_to_cart_button` | Mostra o seletor de datas e o calendário de disponibilidade. |
| `woocommerce_add_to_cart_validation` | Recusa um aluguel com datas indisponíveis ou fora dos limites. |
| `woocommerce_add_cart_item_data` | Guarda as datas escolhidas no item do carrinho. |
| `woocommerce_get_item_data` | Mostra o período de aluguel no carrinho e na finalização da compra. |
| `woocommerce_checkout_create_order_line_item` | Grava o aluguel na linha do pedido. |
| `woocommerce_order_status_processing` / `_completed` | Cria o aluguel e reserva as datas. |
| `wp_enqueue_scripts` | Carrega os arquivos do calendário. |

O módulo **não registra nenhum shortcode** nem acrescenta um tipo de produto: qualquer produto passa a poder ser alugado quando recebe períodos de aluguel.

## Esquema do banco de dados {#database-schema}

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_rentals` | Os aluguéis: pedido e item, produto, cliente, quantidade, o período como foi reservado e como foi devolvido, situação, preço, a caução e a situação dela, a multa por atraso e a taxa por danos e os pedidos que as cobram, locais de retirada e de devolução, notas e o id da reserva legada. |
| `{prefix}aiowc_rental_periods` | O preço por produto: tipo de período, preço, limites de duração, caução e multa por atraso como percentual ou valor fixo. |
| `{prefix}aiowc_rental_calendar` | Uma linha por dia reservado: o produto, o aluguel, a data, a quantidade reservada e o tipo de bloqueio. |

## Tarefas em segundo plano {#background-jobs}

| Hook | Intervalo | O que faz |
| --- | --- | --- |
| `aiowc_rentals_return_reminders` | de hora em hora | Lembra os clientes cuja data de devolução está a `reminder_days_before` dias. |
| `aiowc_rentals_process_overdue` | diário | Muda para `overdue` a situação dos aluguéis que passaram mais de `auto_mark_overdue_days` dias da data de devolução e dispara `aiowc_rental_overdue` para cada um. Não calcula nenhuma taxa. |

As duas rodam no WP-Cron. A tarefa de atrasos começa três horas depois da ativação do módulo, e a de lembretes, uma hora depois, para que as duas não coincidam.

## Hooks de ação para integradores {#action-hooks-for-integrators}

| Hook | Disparado quando |
| --- | --- |
| `aiowc_rental_overdue` | Um aluguel passa da data de devolução. |
| `aiowc_rental_return_reminder` | Chega a hora de um lembrete de devolução. |
| `aiowc_rental_fee_tax_status` | Filtro: a situação do imposto de uma linha de taxa. Padrão `none`. |
| `aiowc_track_event` | O módulo é ativado ou desativado. |

## Limites da licença {#entitlement-limits}

`rentals` é liberado por inteiro ou não é liberado, sem teto para aluguéis, períodos ou linhas do calendário. Os limites de duração e as taxas são configurações da loja.

## Verificação de saúde {#health-check}

O módulo informa um aviso quando as tabelas dele estão faltando ou o WooCommerce está inativo; fora isso, informa que está funcionando normalmente. Um módulo desativado informa que está desativado.

## Limitações conhecidas {#known-gaps}

- A multa por atraso é calculada quando a devolução é registrada, a partir do período de aluguel do produto ou de `late_fee_daily_percent`, se o período não tiver uma. Um pedido de taxa espera o cliente pagá-lo; o módulo não recebe o pagamento sozinho.
- Da mesma forma, `deposit_status` registra o que deve acontecer com uma caução (ficar em garantia, ser devolvida ou ficar com a loja), mas o módulo não movimenta dinheiro para que isso aconteça.
- Como a multa é calculada na devolução, um aluguel atrasado e **ainda não devolvido** mostra `late_fee` igual a zero. O total que o cliente deve até o momento não aparece até o item voltar.
- O calendário de disponibilidade tem uma linha por dia reservado, então um aluguel longo de um produto procurado gera muitas linhas, e não há nenhuma tarefa que arquive as datas passadas.
- Não há rota de criação, então um aluguel fechado por telefone precisa ser lançado como um pedido do WooCommerce, em vez de ser registrado diretamente.

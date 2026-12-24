---
id: gift-cards-advanced
title: "Vales-presente e cupons"
description: "O menor dos dois módulos de vale-presente do Empora: um vale com a sua marca, enviado agora ou em uma data, usado aos poucos e dentro dos limites de valor que você definir."
keywords:
  - woocommerce gift vouchers
  - gift card designs
  - scheduled gift card
  - gift card balance check
format: md
---
## Visão geral {#overview}

O módulo Vales-presente e cupons é o menor dos dois módulos de vale-presente do plugin. Ele acrescenta um tipo de produto vale-presente, emite um vale com código e saldo, aplica o vale no carrinho e o envia ao destinatário, na hora ou em uma data agendada.

O que o diferencia são os **designs**: um vale é emitido a partir de um design gravado, com uma imagem e um template HTML, então o vale entregue pode ter uma identidade visual para cada ocasião.

Enquanto o módulo maior, [Vales-presente e crédito na loja](/modules/reference/gift-cards), traz várias moedas, vales em PDF, transferências e um extrato completo das transações, este fica no essencial e define os limites de valor como configurações.

Ele serve para lojas que querem vales-presente sem toda a estrutura em volta.

## Disponibilidade {#availability}

| Item | Valor |
| --- | --- |
| Chave do módulo | `gift-cards-advanced` |
| Nível | Premium |
| Chave de liberação | `gift-cards-advanced` |
| Aba de administração | `gift-cards-advanced` |
| Opção de ativação | `aiowc_module_enabled_gift-cards-advanced` (desligada até ser ligada) |
| Namespace REST | `aiowc/v1` |

Ativar o módulo cria as três tabelas abaixo e grava os valores padrão.

`registerHooks()` retorna antes do fim quando a licença não libera `gift-cards-advanced` e, de novo, quando `enable_gift_cards` está desligado, mas isso **depois** de registrar as rotas REST, então a tela de administração continua funcionando em uma loja que desligou o recurso voltado ao cliente.

## Configurações {#settings}

Gravadas na linha de opção única `aiowc_gc_settings`.

| Chave armazenada | Padrão | Significado |
| --- | --- | --- |
| `enable_gift_cards` | `true` | Chave do recurso na loja. Desligada, mantém as rotas no ar, mas não registra nenhum hook. |
| `allow_partial_redemption` | `true` | Se um vale pode ser gasto em vários pedidos. |
| `expiry_months` | `12` | Por quanto tempo um vale novo é válido. |
| `min_amount` | `10.0` | O menor vale que um cliente pode comprar. |
| `max_amount` | `500.0` | O maior vale que um cliente pode comprar. |
| `allow_scheduled_delivery` | `true` | Se quem compra pode escolher uma data de entrega futura. |

Elas são lidas uma vez, quando o módulo inicia, e passadas aos serviços, então os limites são aplicados pelos objetos que fazem o trabalho, em vez de serem lidos de novo em cada ponto de chamada.

## O vale {#the-card}

| Campo | Significado |
| --- | --- |
| `code` | O código de resgate. |
| `initial_balance`, `current_balance` | Quanto ele valia e quanto ainda resta. |
| `recipient_email` | Para quem ele é. |
| `sender_email`, `sender_name` | De quem ele é. |
| `message` | O recado de quem comprou. |
| `design_id` | O design com que o vale é mostrado. |
| `scheduled_for`, `sent_at` | Quando ele deve ser enviado e quando foi. |
| `expires_at` | Quando ele vence, definido a partir de `expiry_months` na emissão. |
| `status` | `active` por padrão. |

Cada movimentação grava uma linha de transação com o valor, o tipo, o saldo depois dela e uma descrição, então o histórico de um vale pode ser reconstruído.

## Designs {#designs}

Um design é um nome, uma URL de imagem, um template HTML, um indicador de ativo e uma posição na ordem. Os designs podem ser lidos **publicamente** (`GET /gift-cards-advanced/designs` é uma rota pública com limite de requisições), para que a loja mostre a quem vai comprar como o vale vai ficar antes da compra.

## Tela de administração {#admin-screen}

A aba **Vales-presente e cupons** lista os vales emitidos, emite um vale diretamente e gerencia os designs.

## Endpoints da API REST {#rest-api-endpoints}

Todas as rotas ficam em `aiowc/v1` e respondem com o envelope `{ success, data, message }`.

| Método | Caminho | Finalidade | Permissão | Argumentos obrigatórios |
| --- | --- | --- | --- | --- |
| GET | `/gift-cards-advanced/list` | Todos os vales emitidos. | `manage_woocommerce` | – |
| POST | `/gift-cards-advanced` | Emite um vale. | `manage_woocommerce` | `amount` |
| POST | `/gift-cards-advanced/send` | Envia um vale ao destinatário. | Verificação de envio | `card_id` |
| GET | `/gift-cards-advanced/designs` | Os designs disponíveis. | Pública, com limite de requisições | – |
| POST | `/gift-cards-advanced/designs` | Cria um design. | `manage_woocommerce` | `name` |
| GET / PATCH / PUT / POST | `/gift-cards-advanced/settings` | Lê e grava as configurações do módulo. | `manage_woocommerce` | – |
| GET | `/gift-cards-advanced/{code}/balance` | Consulta o saldo de um código. | Pública, com limite de requisições | – |
| POST | `/gift-cards-advanced/{code}/apply` | Aplica um código ao carrinho. | Nonce, com limite de requisições | – |

Nas rotas de saldo e de aplicação, o código aparece no **caminho**, e não na query string, o que vale notar ao revisar os logs do servidor: um caminho costuma ser registrado por mais partes da infraestrutura do que uma query string.

Não há rota para atualizar ou excluir um vale. Um vale que não deveria ter sido emitido é corrigido com um ajuste de saldo na tela de administração, e não com a exclusão dele.

## Integração com o WooCommerce {#woocommerce-integration}

| Hook | O que o módulo faz |
| --- | --- |
| `product_type_selector`, `woocommerce_product_class` | Registra o tipo de produto vale-presente. |
| `woocommerce_product_options_general_product_data` | Acrescenta os campos do vale à tela de edição do produto. |
| `woocommerce_process_product_meta` | Salva esses campos. |
| `woocommerce_before_calculate_totals` | Aplica ao carrinho o valor de um vale aplicado. |
| `woocommerce_checkout_order_processed` | Emite o vale quando o pedido é feito. |
| `cron_schedules` | Registra o intervalo personalizado em que a tarefa de entrega agendada roda. |

O **shortcode** `[aiowc_gift_card_balance]` mostra uma consulta de saldo.

## Esquema do banco de dados {#database-schema}

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_gc_gift_cards` | Os vales: código, saldos, destinatário e remetente, recado, design, agendamento, validade, situação. |
| `{prefix}aiowc_gc_gift_card_transactions` | Cada movimentação: o vale, o pedido, o valor, o tipo, o saldo resultante e uma descrição. |
| `{prefix}aiowc_gift_card_designs` | Os designs: nome, imagem, template HTML, indicador de ativo, posição na ordem. |

As duas primeiras levam o prefixo `gc_` porque os nomes mais simples pertencem ao módulo separado [Vales-presente e crédito na loja](/modules/reference/gift-cards). Os dois módulos nunca compartilham uma linha.

## Tarefas em segundo plano {#background-jobs}

| Hook | Intervalo | O que faz |
| --- | --- | --- |
| `aiowc_gift_cards_send_scheduled` | intervalo personalizado | Envia os vales cuja data agendada chegou. |
| `aiowc_gift_cards_expire` | diário | Expira os vales que passaram da data. |
| `aiowc_gift_cards_reminders` | de hora em hora | Avisa os clientes cujo vale está para vencer. |

As três rodam no WP-Cron. A tarefa de entrega agendada registra o próprio intervalo por `cron_schedules`, em vez de usar um dos agendamentos que já vêm no WordPress.

## Hooks de ação para integradores {#action-hooks-for-integrators}

| Hook | Disparado quando |
| --- | --- |
| `aiowc_track_event` | O módulo é ativado ou desativado. |

**Este módulo não dispara nenhum evento do ciclo de vida do vale-presente.** Nada é disparado quando um vale é emitido, enviado, resgatado ou vence, então uma integração não consegue reagir a isso. O módulo maior, [Vales-presente e crédito na loja](/modules/reference/gift-cards), dispara todos esses eventos.

## Limites da licença {#entitlement-limits}

`gift-cards-advanced` é liberado por inteiro ou não é liberado, sem limite para o número de vales, transações ou designs. Os limites de valor são configurações da loja.

## Verificação de saúde {#health-check}

O módulo informa um aviso quando as tabelas dele estão faltando ou o WooCommerce está inativo; fora isso, informa que está funcionando normalmente. Um módulo desativado informa que está desativado.

## Limitações conhecidas {#known-gaps}

- **O plugin traz dois módulos de vale-presente, e os dois registram um tipo de produto vale-presente.** Este e [Vales-presente e crédito na loja](/modules/reference/gift-cards). Usar os dois significa ter dois tipos de produto, dois extratos e dois conjuntos de vales que não podem ser usados um no lugar do outro. Uma loja deve escolher um, e o outro módulo é a implementação mais completa.
- **Nenhum hook de ciclo de vida é disparado**, então nada fora do módulo consegue reagir a um vale emitido, enviado, resgatado ou vencido.
- Não há rota para atualizar ou excluir um vale, nem rota para listar transações, então o histórico de um vale só pode ser visto na tela de administração.
- O código do vale aparece no caminho da URL em duas rotas, o que o coloca nos logs comuns de requisições.
- Os designs podem ser lidos publicamente, inclusive o template HTML deles. É isso que permite a prévia na loja, mas significa que um design não é um recurso privado.

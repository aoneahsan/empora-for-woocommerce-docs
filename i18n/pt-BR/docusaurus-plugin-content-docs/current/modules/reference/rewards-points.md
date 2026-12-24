---
id: rewards-points
title: "Recompensas e pontos"
description: "Um extrato de pontos de fidelidade: pontos por compras, cadastros, avaliações e indicações, multiplicadores para níveis mais altos, pontos que vencem e pontos gastos no checkout."
keywords:
  - woocommerce loyalty points
  - rewards program
  - points redemption
  - loyalty tiers
format: md
---
## Visão geral {#overview}

Recompensas e pontos dá pontos aos clientes pelo que eles fazem (comprar, se cadastrar, deixar uma avaliação, indicar alguém) e deixa que gastem esses pontos como desconto na finalização da compra.

Os pontos são um extrato. Cada movimentação grava uma linha com o tipo, o número de pontos, o saldo antes e depois, de onde veio e quando vence. Ao lado do extrato fica uma linha de saldo por cliente, com o total acumulado, para que o carrinho não precise somar o extrato inteiro para saber quanto um cliente tem.

Os **níveis** ficam por cima: um nível é um mínimo de pontos com um multiplicador, então quem já acumulou mais passa a acumular mais rápido. A mudança de nível dispara eventos próprios.

Ele serve para lojas que mantêm um programa de fidelidade.

## Disponibilidade {#availability}

| Item | Valor |
| --- | --- |
| Chave do módulo | `rewards_points` |
| Nível | Premium |
| Chave de liberação | `rewards_points` |
| Aba de administração | `rewards-points` |
| Opção de ativação | `aiowc_module_enabled_rewards_points` (desligada até ser ligada) |
| Namespace REST | `aiowc/v1` |

Ativar o módulo cria as quatro tabelas abaixo e agenda as três tarefas.

`registerHooks()` não faz nenhuma verificação de licença própria; o registro de módulos aplica o bloqueio por liberação de forma central antes de chamá-lo. Ele também registra os **gatilhos de automação de e-mail** do módulo, para que os eventos de pontos possam acionar as sequências do módulo E-mail e automações.

## Configurações {#settings}

Os padrões são declarados em `Service/RewardsSettings.php`: um ponto por unidade de moeda e pontos que vencem depois de 365 dias, entre outros. A tela de administração os lê e grava por `GET`/`PUT /rewards/settings`.

## Acúmulo {#earning}

Uma regra de acúmulo decide o que um cliente recebe:

| Campo | Significado |
| --- | --- |
| `rule_type` | O que a regra recompensa: uma compra, um cadastro, uma avaliação, uma indicação. |
| `points_per_currency` | Pontos concedidos por unidade do valor do pedido, com até quatro casas decimais. |
| `bonus_points` | Uma quantidade fixa, para regras que não são proporcionais ao gasto. |
| `multiplier` | Aplicado por cima da quantidade básica. |
| `target_type`, `target_ids` | Restringe a regra a produtos ou categorias específicos. |
| `min_order_value` | Um mínimo abaixo do qual a regra não é aplicada. |
| `valid_from`, `valid_until` | O período em que a regra vale. |
| `priority`, `is_active` | A ordem e se a regra é aplicada. |

Os pontos são concedidos a partir de eventos reais: `woocommerce_order_status_completed` para uma compra, `user_register` para um cadastro e `comment_post` mais `wp_set_comment_status` para uma avaliação. Assim, os pontos de uma avaliação são concedidos pela situação **depois da moderação**, e não apenas no envio.

Os pontos são retirados quando um pedido deixa de valer: o módulo se liga a `woocommerce_order_status_cancelled`, `_failed` e `woocommerce_order_refunded` e dispara `aiowc_rp_order_points_reversed` quando faz isso.

## Níveis {#tiers}

| Campo | Significado |
| --- | --- |
| `tier_id`, `name` | A chave do nível e o nome mostrado. |
| `min_points`, `max_points` | A faixa de pontos acumulados no total que ele cobre. |
| `multiplier` | Quanto mais rápido este nível acumula. |
| `benefits` | O que o nível oferece, em texto. |
| `color`, `icon` | Como o nível é apresentado. |

Passar de um limite dispara `aiowc_rp_tier_upgraded` ou `aiowc_rp_tier_downgraded`, inclusive na descida, então um nível não é permanente, a menos que os limites da loja o tornem permanente.

## Resgate {#redeeming}

Um cliente logado aplica pontos no carrinho, e o módulo os converte em desconto em `woocommerce_cart_calculate_fees`. `/public/rewards/max-redeemable` informa quantos pontos podem ser gastos no carrinho atual, para que o controle se limite sozinho, em vez de falhar depois.

## Vencimento {#expiry}

Os pontos têm um `expires_at`. Uma tarefa diária expira os que passaram da data, e uma tarefa semanal recalcula os saldos, o que mantém o total de cada cliente fiel ao extrato. Os clientes são avisados antes: a linha de saldo traz `expiring_soon` e `next_expiry_date`, e uma tarefa de lembrete envia um e-mail a eles.

## Tela de administração {#admin-screen}

A aba **Recompensas e pontos** mostra uma visão geral, a lista de clientes com os saldos, quem mais acumulou e a distribuição entre os níveis; gerencia as regras de acúmulo e os níveis; ajusta os pontos de um cliente, com registro de auditoria; mostra a atividade recente e as transações de um cliente; e traz um endpoint de **diagnóstico** para conferir a configuração do módulo em uma loja.

## Endpoints da API REST {#rest-api-endpoints}

Todas as rotas ficam em `aiowc/v1` e respondem com o envelope `{ success, data, message }`.

### Rotas de administrador — `manage_woocommerce` {#administrator-routes--manage_woocommerce}

| Método | Caminho | Finalidade |
| --- | --- | --- |
| GET | `/rewards/overview` | Os totais do programa. |
| GET | `/rewards/customers` | Os clientes e os saldos deles. |
| GET | `/rewards/customers/{id}` | Um cliente. |
| GET | `/rewards/customers/{id}/transactions` | O extrato desse cliente. |
| POST | `/rewards/customers/{id}/recalculate` | Recalcula agora o saldo de um cliente. |
| POST | `/rewards/customers/{id}/adjust` | Acrescenta ou retira pontos (`points`). |
| GET | `/rewards/top-earners` | Os maiores saldos. |
| GET | `/rewards/activity` | As movimentações recentes de todos os clientes. |
| GET / POST | `/rewards/earning-rules` | Lista e cria regras de acúmulo. |
| GET / PATCH / PUT / POST / DELETE | `/rewards/earning-rules/{id}` | Gerencia uma regra. |
| GET / POST | `/rewards/tiers` | Lista e cria níveis. |
| GET / PATCH / PUT / POST / DELETE | `/rewards/tiers/{id}` | Gerencia um nível. |
| GET | `/rewards/tiers/distribution` | Como os clientes se distribuem entre os níveis. |
| GET | `/rewards/diagnostics` | Os detalhes de saúde do próprio módulo. |
| POST | `/rewards/diagnostics/recalculate` | Recalcula agora todos os saldos. |
| POST | `/rewards/diagnostics/expire` | Faz vencer os pontos que já chegaram ao prazo. |
| GET / PATCH / PUT / POST | `/rewards/settings` | Lê e grava as configurações. |

### Rotas do cliente {#customer-routes}

| Método | Caminho | Finalidade | Permissão |
| --- | --- | --- | --- |
| GET | `/public/rewards/balance` | O saldo de quem chama. | Cliente logado |
| GET | `/public/rewards/transactions` | O extrato de quem chama. | Cliente logado |
| GET | `/public/rewards/tier` | O nível de quem chama. | Cliente logado |
| GET | `/public/rewards/expiring` | Os pontos que estão para vencer. | Cliente logado |
| GET | `/public/rewards/max-redeemable` | O máximo que pode ser gasto neste carrinho. | Cliente logado |
| POST | `/public/rewards/apply` | Gasta pontos no carrinho (`points`). | Cliente logado |
| DELETE | `/public/rewards/remove` | Tira do carrinho os pontos aplicados. | Cliente logado |
| GET | `/public/rewards/applied` | O que está aplicado neste carrinho. | Cliente logado |
| GET | `/public/rewards/calculate` | Quanto um pedido renderia; funciona sem login. | Pública, com limite de requisições |

Toda rota que mexe em um saldo identifica o cliente pela sessão, então as rotas chamadas por um cliente nunca descrevem os pontos de outro. `/calculate` é a única exceção e não lê nada pessoal: ela responde “quanto isto renderia”, e é isso que permite à página do produto anunciar pontos a um visitante que não fez login.

## Integração com o WooCommerce {#woocommerce-integration}

| Área | Hooks |
| --- | --- |
| Acúmulo | `woocommerce_order_status_completed`, `_processing`, `user_register`, `comment_post`, `wp_set_comment_status` |
| Estorno | `woocommerce_order_status_cancelled`, `_failed`, `woocommerce_order_refunded` |
| Carrinho | `woocommerce_cart_calculate_fees`, `_before_cart_totals`, `_cart_totals_before_order_total`, `_cart_emptied` |
| Finalização da compra | `woocommerce_checkout_order_processed` |
| Exibição | `woocommerce_single_product_summary`, `_after_shop_loop_item_title`, `woocommerce_thankyou` |
| Conta | `woocommerce_account_menu_items`, `woocommerce_account_dashboard` |
| Exibição do pedido | `woocommerce_order_details_after_order_table`, `woocommerce_email_after_order_table` |
| AJAX | `wp_ajax_aiowc_rp_apply_points`, `wp_ajax_aiowc_rp_remove_points` |

Os handlers de AJAX **não têm versão `nopriv`**, o que combina com o desenho do módulo: os pontos pertencem a uma conta, então um visitante sem login não tem pontos para aplicar.

## Esquema do banco de dados {#database-schema}

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_points_ledger` | Cada movimentação: cliente, tipo, pontos, saldo antes e depois, origem e id da origem, descrição, vencimento, quem a fez. |
| `{prefix}aiowc_points_earning_rules` | As regras: tipo, nome, pontos por unidade de moeda, alvo, multiplicador, valor mínimo do pedido, pontos de bônus, período de validade. |
| `{prefix}aiowc_points_user_balance` | Uma linha por cliente: totais acumulados, resgatados e vencidos, saldo atual, pontos que vencem em breve e quando, o nível, a última atividade. |
| `{prefix}aiowc_points_tiers` | Os níveis: chave, nome, faixa de pontos, multiplicador, benefícios, cor e ícone. |

A linha de saldo é um **total acumulado mantido ao lado do extrato**, e não a fonte da verdade. A tarefa semanal de recálculo existe para alinhá-la de novo ao extrato se os dois chegarem a divergir.

## Tarefas em segundo plano {#background-jobs}

| Hook | Intervalo | O que faz |
| --- | --- | --- |
| `aiowc_rp_expire_points` | diário | Expira os pontos que passaram da data e grava as linhas do extrato correspondentes. |
| `aiowc_rp_expiration_reminder` | diário | Envia e-mail aos clientes cujos pontos estão para vencer. |
| `aiowc_rp_balance_recalc` | semanal | Refaz cada linha de saldo a partir do extrato. |

Cada tarefa dispara o próprio evento de conclusão (`aiowc_rp_expiration_job_completed`, `_reminder_job_completed`, `_recalc_job_completed`), para que a loja possa acompanhar se elas de fato rodaram.

## Hooks de ação para integradores {#action-hooks-for-integrators}

Eventos de pontos: `aiowc_rp_points_added`, `_subtracted`, `_redeemed`, `_refunded`, `_expiring`, `_expired`, `_balance_adjusted`, `_applied_to_cart`, `_removed_from_cart`.

Eventos de concessão: `aiowc_rp_order_points_awarded`, `_order_points_reversed`, `_signup_bonus_awarded`, `_review_bonus_awarded`, `_referral_bonus_awarded`.

Eventos de nível: `aiowc_rp_tier_upgraded`, `aiowc_rp_tier_downgraded`.

Também `aiowc_rp_earning_rule_created`, `aiowc_rp_settings_updated`, os três eventos de conclusão de tarefa acima e `aiowc_ea_fire_trigger`, para a automação de e-mail.

## Limites da licença {#entitlement-limits}

`rewards_points` é liberado por inteiro ou não é liberado, sem teto para o número de regras, níveis, clientes ou linhas do extrato. Os valores em pontos e os limites são configurações da loja.

## Verificação de saúde {#health-check}

O módulo informa um aviso quando as tabelas dele estão faltando ou o WooCommerce está inativo; fora isso, informa que está funcionando normalmente. A rota `/rewards/diagnostics` dá mais detalhes que a verificação de saúde sozinha.

## Limitações conhecidas {#known-gaps}

- **O saldo de cada cliente é um total em cache, conferido uma vez por semana.** Entre uma conferência e outra, é ele que o carrinho e o cliente veem. Um administrador pode recalcular o saldo de um cliente, ou de todos, a qualquer momento.
- **Um evento de bônus por indicação é disparado, mas o módulo não tem um mecanismo de indicação próprio**: `aiowc_rp_referral_bonus_awarded` existe para outra coisa chamar, então os pontos por indicação dependem de outro módulo ou de código personalizado que forneça a indicação.
- O nível atribuído fica na linha de saldo, então é atualizado na mesma frequência que o saldo, e não no instante em que um limite é ultrapassado.
- Os pontos são um desconto no carrinho; não há como gastá-los em um produto específico nem convertê-los em crédito na loja.

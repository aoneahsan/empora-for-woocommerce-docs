---
id: referral-program
title: "Programa de indicação"
description: "Dê a cada cliente um código de indicação, credite a ele os cadastros e pedidos que trouxer, registre a recompensa ganha em cada um e monte um ranking dos clientes."
keywords:
  - woocommerce referral program
  - referral codes
  - customer rewards
  - referral leaderboard
format: md
---
## Objetivo {#goal}

Dar a cada cliente um código de indicação, atribuir cadastros e pedidos a quem os trouxe e registrar uma recompensa para quem indicou. Ele serve para lojas que querem clientes trazendo clientes, com um ranking e níveis opcionais.

Para pagar parceiros que divulgam a loja, e não recompensar clientes que trazem amigos, use [Afiliados](/modules/reference/affiliates-advanced). Ele mantém o saldo de comissões e as solicitações de pagamento de cada parceiro.

## Nível e liberação {#tier-and-entitlement}

| Campo | Valor |
| --- | --- |
| Nível | Premium |
| Chave de liberação | `referral-program` |
| Aba de administração | `referrals` |
| Chave do módulo | `referral-program` |
| Prefixo das configurações | `aiowc_ref_` |

Os hooks só são registrados quando `aiowc_module_enabled_referral-program` é verdadeiro e a licença permite a liberação `referral-program`.

## Como a atribuição funciona {#how-attribution-works}

1. Um visitante chega com `?ref=CODE`. Em `init`, com prioridade 5, o clique é registrado e o código é gravado no cookie `aiowc_ref` por `cookie_duration` dias.
2. Em `user_register`, um cadastro é registrado para o código do cookie. A autoindicação é recusada, a menos que `allow_self_referral` esteja ligado.
3. Em `woocommerce_checkout_order_processed`, o código é associado a quem indicou e uma linha de indicação é criada para o pedido. Uma indicação pendente que já exista para o mesmo pedido e a mesma pessoa não é duplicada.
4. Em `woocommerce_order_status_completed`, a indicação passa a ter direito a uma recompensa.
5. A tarefa diária de recompensas emite as recompensas das indicações elegíveis, respeitando `min_order_total` e `require_approval`.

## Recompensas: como um pagamento é entregue {#rewards--how-a-payout-is-delivered}

`Service/RewardService.php` grava uma linha de recompensa, tenta entregá-la e passa a recompensa para `issued` e a indicação para `paid` **só quando um ouvinte confirma que a recompensa de fato chegou**. Cada tipo de recompensa dispara uma ação para ouvintes de terceiros e depois lê um filtro que informa se a entrega deu certo:

| `reward_type` | Ação disparada | Filtro de entrega | Quem responde |
| --- | --- | --- | --- |
| `store_credit` | `aiowc_award_store_credit` | `aiowc_referral_store_credit_delivered` | O módulo **Carteira**, quando ativado |
| `coupon` | `aiowc_create_coupon_for_user` | `aiowc_referral_coupon_delivered` | O próprio módulo Programa de indicação |
| `cash` | Nenhuma ação é disparada | — | Ninguém; veja abaixo |

Uma recompensa `store_credit` é creditada na carteira do cliente, então ela precisa do módulo Carteira ativado. Com a Carteira desligada, ninguém responde ao filtro, a entrega não é confirmada e a recompensa fica `pending`, em vez de ser marcada como paga. Um site pode fornecer o próprio ouvinte para qualquer um dos dois filtros.

`cash` fica de fora de propósito: não existe pagamento automático, então a recompensa fica `pending` e a indicação continua onde estava até uma pessoa registrar o pagamento.

`redeemReward()` só passa uma linha de recompensa de `issued` para `redeemed`.

## Configurações {#settings}

Lidas por `ModuleSettings`, com o prefixo `aiowc_ref_`; os padrões ficam em `ReferralProgramModule::DEFAULTS`. As dez são consultadas.

| Configuração | Padrão | Significado |
| --- | --- | --- |
| `enable_referrals` | `true` | A chave geral |
| `commission_type` | `percentage` | Como `commission_rate` é lido |
| `commission_rate` | `10.0` | O tamanho da recompensa, como percentual ou como valor fixo |
| `reward_type` | `store_credit` | Um entre `store_credit`, `coupon` e `cash` |
| `min_order_total` | `0.0` | O valor de pedido que uma indicação precisa atingir para render uma recompensa |
| `cookie_duration` | `30` | Por quantos dias o cookie `aiowc_ref` dura |
| `require_approval` | `false` | Se uma indicação precisa ser aprovada antes de a recompensa ser emitida |
| `allow_self_referral` | `false` | Se um usuário pode usar o próprio código |
| `enable_tiers` | `true` | Se o sistema de níveis se aplica |
| `show_leaderboard` | `true` | Se o ranking público é oferecido |

## Tela de administração {#admin-screen}

Aba de administração `referrals`. Ela lista as indicações por situação, mostra as estatísticas do programa e traz o formulário de configurações.

## Esquema do banco de dados {#database-schema}

Criadas por `Schema/ReferralsSchema.php` na versão de esquema `1.0.0`.

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_referral_codes` | Um código por usuário participante |
| `{prefix}aiowc_referrals` | Os cadastros e pedidos atribuídos, com a situação |
| `{prefix}aiowc_referral_rewards` | As linhas de recompensa, com `reward_type` tendo `store_credit` como padrão e a situação `issued` ou `redeemed` |
| `{prefix}aiowc_referral_tiers` | As definições dos níveis; o nível atual de um usuário fica no user meta `_aiowc_referral_tier_id` |

## Endpoints REST {#rest-endpoints}

Namespace `aiowc/v1`. Todas as respostas usam o envelope compartilhado.

### Participante {#participant}

| Método | Caminho | Finalidade | Argumentos obrigatórios | Permissão |
| --- | --- | --- | --- | --- |
| GET | `/referrals/my-code` | O código de indicação do usuário logado | — | Logado |
| GET | `/referrals/stats` | Os números do próprio usuário logado | — | Logado |
| GET | `/referrals/rewards` | As recompensas do usuário logado | — | Logado |
| POST | `/referrals/redeem` | Resgata uma recompensa | `reward_id` | Logado |

### Público {#public}

| Método | Caminho | Finalidade | Argumentos obrigatórios | Permissão |
| --- | --- | --- | --- | --- |
| GET | `/referrals/leaderboard` | Quem mais indicou, até `limit` | — | Leitura pública, com limite de requisições |
| POST | `/referrals/track-click` | Registra um clique em um código | `code` | Verificação de gravação pública |

### Equipe da loja {#shop}

Permissão: gerenciar.

| Método | Caminho | Finalidade | Argumentos obrigatórios |
| --- | --- | --- | --- |
| GET | `/referrals/admin/referrals` | Lista as indicações, com filtro por `status`, paginadas | — |
| GET | `/referrals/admin/stats` | As estatísticas do programa | — |
| GET | `/referrals/settings` | Lê as configurações | — |
| PUT / PATCH / POST | `/referrals/settings` | Atualiza as configurações | — |

## Integração com o WooCommerce e o WordPress {#woocommerce-and-wordpress-integration}

| Hook | Prioridade | Efeito |
| --- | --- | --- |
| `init` | 5 | Lê `?ref=` da requisição, registra o clique e define o cookie `aiowc_ref` |
| `user_register` | 10 | Atribui um cadastro ao código do cookie |
| `woocommerce_checkout_order_processed` | 10 | Cria a linha de indicação do pedido |
| `woocommerce_order_status_completed` | 10 | Torna a indicação elegível para uma recompensa |

### Shortcode {#shortcode}

| Shortcode | Finalidade |
| --- | --- |
| `[aiowc_referral_dashboard]` | O código, as estatísticas e as recompensas do próprio participante |

Nenhum bloco é registrado.

### Ações disparadas {#emitted-actions}

| Ação | Disparada quando |
| --- | --- |
| `aiowc_award_store_credit` | Uma recompensa `store_credit` é emitida; quem responde é o módulo Carteira, quando ativado |
| `aiowc_create_coupon_for_user` | Uma recompensa `coupon` é emitida; quem responde é o próprio módulo Programa de indicação |
| `aiowc_track_event` com `referral_reward_issued` | Uma linha de recompensa é gravada |
| `aiowc_track_event` com `referral_reward_redeemed` | Uma recompensa é resgatada |

## Tarefas em segundo plano {#background-jobs}

As três rodam no agendador de cron do WordPress, uma vez por dia.

| Hook | Finalidade |
| --- | --- |
| `aiowc_referral_process_rewards` | Emite as recompensas das indicações elegíveis |
| `aiowc_referral_tier_updates` | Recalcula o nível de cada participante e grava `_aiowc_referral_tier_id` |
| `aiowc_referral_cleanup` | Apaga os dados de indicação que passaram do prazo de retenção |

## Limites da licença {#entitlement-limits}

A liberação `referral-program` controla o módulo como um todo. `min_order_total` e `commission_rate` são configurações do programa, e não limites da licença, e não há nenhum teto implementado para códigos, indicações ou recompensas.

## Documentação relacionada {#related-documentation}

- [Arquitetura dos módulos](/reference/architecture)

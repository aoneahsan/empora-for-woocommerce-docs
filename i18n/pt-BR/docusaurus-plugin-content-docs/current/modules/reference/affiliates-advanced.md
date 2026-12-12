---
id: affiliates-advanced
title: "Afiliados (avançado)"
description: "Mantenha um programa de indicação dentro da sua própria loja: cadastro de afiliados, códigos de indicação, rastreamento de cliques, comissão sobre pedidos concluídos e pagamentos aos afiliados."
keywords:
  - woocommerce affiliates
  - affiliate commission
  - affiliate payouts
  - referral tracking
format: md
---
## Visão geral {#overview}

O módulo Afiliados permite que clientes logados se cadastrem como afiliados, dá a cada um deles um código de indicação, registra os cliques nos links deles e credita uma comissão quando um pedido indicado é concluído. A equipe da loja aprova os afiliados, publica materiais de divulgação e marca as solicitações de pagamento como pagas na tela de administração.

Ele serve para lojas que mantêm por conta própria um programa de indicação ou de parceiros. Nada paga um afiliado automaticamente: o módulo registra o que é devido e o que foi solicitado, e uma pessoa faz o acerto fora do plugin.

## Disponibilidade {#availability}

| Item | Valor |
| --- | --- |
| Chave do módulo | `affiliates-advanced` |
| Nível | Premium |
| Chave de liberação | `affiliates-advanced` |
| Aba de administração | `affiliates`, em **Marketing e e-mail** |
| Opção de ativação | `aiowc_module_enabled_affiliates-advanced` (desligada até ser ligada) |
| Namespace REST | `aiowc/v1` |

`registerHooks()` confere de novo a liberação na licença e retorna na hora quando ela não existe, então o rastreamento, os shortcodes, as tarefas e as rotas REST só existem enquanto o módulo está ativado e liberado. Ativá-lo cria as cinco tabelas abaixo e agenda as três tarefas; desativá-lo cancela o agendamento delas. Desinstalar apaga as tabelas.

## Configurações {#settings}

Gravadas na linha de opção única `aiowc_aff_settings`; as opções antigas separadas por chave, `aiowc_aff_<key>`, são migradas na primeira leitura.

| Chave armazenada | Padrão | Significado |
| --- | --- | --- |
| `require_approval` | `true` | Se um afiliado novo começa como `pending` em vez de `approved`. |
| `default_commission_rate` | `10.0` | Porcentagem aplicada ao total do pedido quando o afiliado não tem uma taxa própria. |
| `cookie_duration` | `30` | Dias de validade do cookie de indicação. |
| `min_payout_amount` | `50.0` | Saldo de que o afiliado precisa para que uma solicitação de pagamento seja aceita. |
| `exclude_coupon_orders` | `false` | Quando ligado, um pedido que usou qualquer cupom não gera comissão. |
| `two_tier_enabled` | `false` | Quando ligado, o afiliado que está acima de quem indicou também ganha metade da comissão de quem indicou. |
| `commission_on_refund` | `deduct` | Política gravada para um pedido reembolsado. |
| `click_retention_days` | `180` | Idade a partir da qual a tarefa de limpeza exclui as linhas de cliques. |

Duas configurações não chegam ao caminho REST. `AffiliatesController` monta o próprio `AffiliateService` e o próprio `PayoutService` sem argumentos, então `POST /affiliates/register` sempre se comporta como se `require_approval` fosse `true`, e `POST /affiliates/request-payout` sempre aplica o mínimo padrão do próprio serviço, que é 50. `commission_on_refund` é lido pelo serviço de comissões e exposto por `commissionOnRefundPolicy()`, mas nenhum hook de reembolso está registrado e nada chama `markRefunded()`, então hoje essa configuração não muda nada.

## Tela de administração {#admin-screen}

A aba **Afiliados** é um diretório de parceiros:

- Um filtro de situação (ativos, aguardando aprovação, suspensos, recusados) que aciona `GET /affiliates/admin/affiliates?status=…`.
- Uma tabela de afiliados com o parceiro, o código dele, a taxa de comissão, os ganhos aprovados e a situação.
- Ações de aprovar, suspender e recusar em cada linha, cada uma um `PATCH` no afiliado.
- Um número de resumo das comissões aprovadas.

Os materiais de divulgação e os pagamentos têm rotas REST de administração, mas nenhuma tela; só dá para chegar a eles chamando a API diretamente.

## Endpoints da API REST {#rest-api-endpoints}

Todas as rotas ficam em `aiowc/v1`. “Gerenciar” significa `manage_woocommerce` mais um nonce REST nas requisições autenticadas por cookie.

### Para o afiliado {#affiliate-facing}

| Método | Caminho | Finalidade | Argumentos obrigatórios | Permissão |
| --- | --- | --- | --- | --- |
| POST | `/affiliates/register` | Cadastra o usuário atual como afiliado; aceita `payment_email` e `tax_info`. | – | Logado |
| GET | `/affiliates/dashboard` | Totais da conta de afiliado do usuário atual. | – | Logado |
| GET | `/affiliates/commissions` | As linhas de comissão do usuário atual. | – | Logado |
| POST | `/affiliates/generate-link` | Monta uma URL de indicação; `target_url` tem como padrão a página inicial do site. | – | Logado |
| POST | `/affiliates/request-payout` | Solicita um pagamento. `payment_method` é um rótulo gravado na solicitação, com padrão `paypal`; o plugin não recebe nem envia nenhum pagamento. | – | Logado |
| GET | `/affiliates/materials` | Lista os materiais de divulgação ativos (até 100). | – | Aberta, com limite de requisições |

`request-payout` recusa um afiliado cuja situação não seja `approved` e recusa quando o saldo está abaixo do mínimo.

### Administração {#administration}

| Método | Caminho | Finalidade | Argumentos obrigatórios |
| --- | --- | --- | --- |
| GET | `/affiliates/admin/affiliates` | Lista os afiliados; lê um filtro `status`, com padrão `pending`. | – |
| PUT / PATCH / POST | `/affiliates/admin/affiliates/{id}` | Muda a situação de um afiliado. | `status` |
| GET | `/affiliates/admin/materials` | Lista os materiais de divulgação. | – |
| POST | `/affiliates/admin/materials` | Cria um registro de material. | – |
| PUT / PATCH / POST | `/affiliates/admin/materials/{id}` | Atualiza um registro de material. | – |
| DELETE | `/affiliates/admin/materials/{id}` | Exclui um registro de material. | – |
| GET | `/affiliates/admin/payouts` | Lista as solicitações de pagamento. | – |
| PUT / PATCH / POST | `/affiliates/admin/payouts/{id}` | Muda a situação de um pagamento; aceita uma `note`. | `status` |

## Integração com o WooCommerce {#woocommerce-integration}

| Hook | O que o módulo faz |
| --- | --- |
| `init` (prioridade 5) | Lê `ref` ou `aff` da query string, registra uma linha de clique e grava um cookie `aiowc_aff` com o código e o id do clique por `cookie_duration` dias. |
| `woocommerce_order_status_completed` | Lê o cookie, confere se o afiliado está aprovado, registra a conversão no clique e cria a linha de comissão. |
| `cron_schedules` | Registra um intervalo semanal para a tarefa de pagamentos. |

A comissão é calculada sobre o total do pedido. Quando `exclude_coupon_orders` está ligado e o pedido usou qualquer cupom, nada é creditado. Quando `two_tier_enabled` está ligado e o afiliado tem alguém acima dele, esse afiliado de cima recebe metade do valor de quem está abaixo; mas nenhuma rota que vem no plugin define o afiliado de cima, então esse caminho não pode ser alcançado pela API.

### Shortcodes {#shortcodes}

| Shortcode | Mostra |
| --- | --- |
| `[aiowc_affiliate_dashboard]` | O painel do próprio afiliado logado. |
| `[aiowc_affiliate_register]` | O formulário de cadastro de afiliado. |

## Esquema do banco de dados {#database-schema}

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_affiliates` | Contas de afiliado: usuário, código, situação, e-mail de pagamento, dados fiscais e, opcionalmente, o afiliado acima. |
| `{prefix}aiowc_affiliate_commissions` | Linhas de comissão por pedido, com nível e situação. |
| `{prefix}aiowc_affiliate_clicks` | Cliques de indicação com IP, user agent, página de origem e URL de chegada. |
| `{prefix}aiowc_affiliate_payouts` | Solicitações de pagamento e a situação delas. |
| `{prefix}aiowc_affiliate_materials` | Registros de materiais de divulgação. |

## Tarefas em segundo plano {#background-jobs}

Eventos do WP-Cron, agendados na ativação e removidos na desativação.

| Hook | Agenda | O que faz |
| --- | --- | --- |
| `aiowc_affiliate_process_commissions` | Diária | Aprova as comissões pendentes cujo pedido está concluído, em lotes de 500. Não roda enquanto `require_approval` estiver ligado. |
| `aiowc_affiliate_payouts` | Semanal | Conta os pagamentos solicitados e dispara `aiowc_affiliate_payouts_pending_notice`. Não movimenta dinheiro nem muda a situação de um pagamento. |
| `aiowc_affiliate_cleanup_clicks` | Diária | Exclui as linhas de cliques mais antigas que `click_retention_days`. |

## Limites da licença {#entitlement-limits}

`affiliates-advanced` é liberado por inteiro ou não é liberado, e essa liberação é conferida duas vezes: uma antes de o módulo poder ser ativado e outra dentro de `registerHooks()`. A licença não tem cota por afiliado, por clique ou por comissão. Os únicos limites numéricos do módulo são as próprias configurações e os tamanhos de lote acima (500 comissões por execução, 500 solicitações de pagamento lidas, 100 materiais listados, 200 afiliados por chamada da lista de administração).

## Verificação de saúde {#health-check}

O módulo informa um aviso quando as tabelas dele estão faltando ou o WooCommerce está inativo; fora isso, informa que está funcionando normalmente.

---
id: vendor-management
title: "Gestão de vendedores"
description: "Transforme uma loja em um marketplace: os vendedores são donos dos produtos, os pedidos se dividem em linhas por vendedor, a comissão é calculada na conclusão e os repasses ficam a cargo de um administrador."
keywords:
  - woocommerce marketplace
  - multi vendor
  - vendor commission
  - vendor payouts
format: md
---
## Visão geral {#overview}

O módulo Gestão de vendedores transforma uma loja única em um marketplace. Os vendedores são donos dos produtos, um pedido é dividido em linhas por vendedor quando é feito, a comissão é calculada quando o pedido é concluído e o saldo devido é quitado por repasses que um administrador abre e marca como concluídos.

Cada vendedor ganha uma página pública de loja em `/vendor/{slug}/`, uma página **Vendor Dashboard** em Minha conta e uma linha de “vendido por” nos produtos dele. As candidaturas podem ser recebidas por um shortcode e aprovadas por um administrador.

Ele serve para lojas que vendem o estoque de outras pessoas. A movimentação de dinheiro é registrada, e não executada: o módulo abre um repasse, registra uma referência de transação e o marca como concluído ou malsucedido. Nenhum provedor de pagamento vem com ele.

## Disponibilidade {#availability}

| Item | Valor |
| --- | --- |
| Chave do módulo | `vendor_management` |
| Nível | Premium |
| Chave de liberação | `vendor_management` |
| Aba de administração | `vendors`, em **Operações** |
| Opção de ativação | `aiowc_module_enabled_vendor_management` (desligada até ser ligada) |
| Namespace REST | `aiowc/v1` |

Ativar o módulo cria as cinco tabelas abaixo, grava os valores padrão, acrescenta a função `aiowc_vendor`, agenda as duas tarefas e marca as regras de reescrita para serem atualizadas no próximo `init`. Desativá-lo cancela o agendamento das tarefas.

## A função de vendedor {#the-vendor-role}

`onEnable()` acrescenta uma função do WordPress, `aiowc_vendor`, com `read`, `edit_products`, `delete_products` e `upload_files`, e de propósito **sem** `publish_products`, `edit_posts`, `delete_posts` ou `view_woocommerce_reports`. Assim, um vendedor pode criar e editar rascunhos de produtos, mas não publicá-los, e é isso que dá sentido à aprovação.

## Configurações {#settings}

Gravadas na linha de opção única `aiowc_vm_settings`; as opções antigas separadas por chave são migradas na primeira leitura.

| Chave armazenada | Padrão | Significado |
| --- | --- | --- |
| `enable_registration` | `true` | Aceita candidaturas de vendedores. |
| `registration_approval` | `true` | Um vendedor novo entra como `pending` e precisa ser aprovado. |
| `default_commission_rate` | `10` | A comissão usada quando um vendedor ou um produto não tem taxa própria. |
| `commission_type` | `percentage` | `percentage`, `fixed` ou `tiered`. |
| `minimum_payout_amount` | `50` | Um vendedor com saldo abaixo disso fica de fora do ciclo de repasses. |
| `payout_schedule` | `monthly` | `weekly`, `biweekly` ou `monthly`: quando a tarefa de repasse considera que está na hora. |
| `auto_approve_products` | `false` | Lida quando um produto é atribuído, mas os dois caminhos dão o mesmo resultado. Veja [Limitações conhecidas](#known-gaps). |
| `vendor_dashboard_page` | `0` | O id da página que tem o shortcode do painel. |
| `enable_vendor_ratings` | `true` | Gravada, mas nada grava uma avaliação. Veja [Limitações conhecidas](#known-gaps). |
| `show_vendor_on_product` | `true` | Mostra a linha de “vendido por” na página do produto. |
| `vendor_store_page_enabled` | `true` | Publica a listagem da loja do vendedor em `/vendor/{slug}/`. |

As duas últimas são lidas uma vez, quando os hooks são registrados: desligar qualquer uma delas significa que os hooks correspondentes nunca são ligados.

## Tela de administração {#admin-screen}

A aba **Gestão multivendedor** é uma tela só, com duas tabelas.

**Vendedores** lista todos os vendedores com a loja, a taxa de comissão, os ganhos pendentes e a situação, e oferece as ações de aprovar, suspender, abrir um repasse e remover, além de uma janela **Adicionar vendedor** que pede um e-mail, um nome de contato, o nome da loja e uma taxa de comissão opcional.

**Repasses pendentes** lista os repasses em aberto e recebe uma referência de transação para marcar um deles como concluído, ou o marca como malsucedido.

## Fluxo do pedido {#order-flow}

1. **`woocommerce_checkout_order_processed`**: o pedido é dividido em uma linha de pedido de vendedor para cada item que pertence a um vendedor.
2. **`woocommerce_order_status_completed`**: a divisão roda de novo (ela é idempotente) e cada linha pendente tem a comissão calculada. O valor da comissão e o ganho do vendedor são gravados na linha e na tabela de comissões, e os totais do vendedor são atualizados.
3. **Conciliação**: a tarefa de hora em hora percorre até 100 linhas ainda marcadas como pendentes, consulta cada pedido e calcula a linha (pedido concluído) ou a anula (pedido cancelado, reembolsado, malsucedido ou na lixeira). Anular estorna os ganhos já creditados e marca as linhas como canceladas, pulando o que já foi repassado.

A anulação só acontece nessa passada de hora em hora. O módulo não se liga a `woocommerce_order_status_cancelled` nem a `_refunded`, então a comissão de um pedido cancelado é estornada na conciliação seguinte, e não na hora.

## Repasses {#payouts}

`createPayout()` abre um repasse para o saldo ainda não pago de um vendedor. `runPayoutCycle()` percorre os vendedores com saldo igual ou acima de `minimum_payout_amount`, pula os que já têm um repasse pendente e abre um para cada um dos outros. Depois, o repasse é concluído com uma referência de transação ou marcado como malsucedido, com uma observação; nos dois casos, ficam registrados o administrador que agiu e a hora.

A tarefa de repasse é agendada todo dia, mas só age quando `payout_schedule` diz que está na hora, comparando com a última execução no fuso horário do site.

## Endpoints da API REST {#rest-api-endpoints}

Todas as rotas ficam em `aiowc/v1`. As rotas de CRUD de vendedores respondem **sem envelope**; as demais usam `{ success, data, message }`.

| Método | Caminho | Finalidade | Permissão | Argumentos obrigatórios |
| --- | --- | --- | --- | --- |
| GET | `/vendors` | Lista os vendedores; filtros `status`, `search`, `page`, `per_page`. | `manage_woocommerce` | – |
| POST | `/vendors` | Cria um vendedor. | `manage_woocommerce` | `store_name` |
| GET | `/vendors/{id}` | Lê um vendedor. | `manage_woocommerce` | `id` |
| PUT / PATCH / POST | `/vendors/{id}` | Atualiza um vendedor. | `manage_woocommerce` | `id` |
| DELETE | `/vendors/{id}` | Exclui um vendedor. | `manage_woocommerce` | `id` |
| POST | `/vendors/{id}/status` | Define a situação de um vendedor: é assim que uma candidatura é aprovada ou suspensa. | `manage_woocommerce` | `id`, `status` |
| GET | `/vendors/{id}/products` | Os produtos atribuídos a um vendedor. | `manage_woocommerce` | `id` |
| POST | `/vendors/{id}/products` | Atribui um produto, opcionalmente com taxa e tipo de comissão próprios. | `manage_woocommerce` | `id`, `product_id` |
| DELETE | `/vendors/{id}/products/{product_id}` | Desfaz a atribuição de um produto. | `manage_woocommerce` | `id`, `product_id` |
| GET | `/vendors/{id}/orders` | As linhas de pedido de um vendedor. | `manage_woocommerce` | `id` |
| GET | `/vendors/{id}/payouts` | Os repasses de um vendedor. | `manage_woocommerce` | `id` |
| POST | `/vendors/{id}/payouts` | Abre um repasse para um vendedor. | `manage_woocommerce` | `id` |
| GET | `/vendors/payouts` | Todos os repasses; filtros `status`, `vendor_id`, `page`, `per_page`. | `manage_woocommerce` | – |
| POST | `/vendors/payouts/{id}/complete` | Marca um repasse como concluído, com um `transaction_id`. | `manage_woocommerce` | `id` |
| POST | `/vendors/payouts/{id}/fail` | Marca um repasse como malsucedido, com `notes`. | `manage_woocommerce` | `id` |
| GET | `/vendors/settings` | Lê as configurações acima. | `manage_woocommerce` | – |
| PUT / PATCH / POST | `/vendors/settings` | Atualiza as configurações acima. | `manage_woocommerce` | – |
| GET | `/vendors/me` | Os dados do painel do próprio vendedor logado. | Usuário logado | – |

## Integração com o WooCommerce {#woocommerce-integration}

| Hook | Prioridade | O que o módulo faz |
| --- | --- | --- |
| `woocommerce_checkout_order_processed` | 10 | Divide o pedido em linhas por vendedor. |
| `woocommerce_order_status_completed` | 10 | Calcula a comissão das linhas pendentes desse pedido. |
| `woocommerce_single_product_summary` | 7 | Mostra a linha de “vendido por” (quando `show_vendor_on_product` está ligado). |
| `woocommerce_account_menu_items` | 10 | Acrescenta **Vendor Dashboard** a Minha conta. |
| `woocommerce_account_vendor-dashboard_endpoint` | 10 | Mostra o painel em Minha conta. |
| `template_redirect` | 10 | Processa um cadastro de vendedor enviado. |
| `pre_get_posts` / `posts_join` | 10 | Restringe a listagem `/vendor/{slug}/` aos produtos daquele vendedor. |
| `woocommerce_archive_description` | 10 | Mostra o cabeçalho da loja nessa listagem. |
| `init` | 10 | Registra o endpoint de conta e as duas regras de reescrita de `/vendor/{slug}/`. |

**Shortcodes**

| Shortcode | Mostra |
| --- | --- |
| `[empora_vendor_dashboard]` | O painel do vendedor logado. |
| `[empora_vendor_register]` | O formulário de candidatura de vendedor. |

## Esquema do banco de dados {#database-schema}

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_vendors` | O vendedor: id do usuário, nome e slug da loja, descrição, logotipo e banner, taxa e tipo de comissão, situação, totais acumulados de vendas e de ganhos, avaliação, forma e dados de pagamento, endereço, telefone, redes sociais. Único por id do usuário e por slug da loja. |
| `{prefix}aiowc_vendor_products` | Quais produtos pertencem a qual vendedor, com uma comissão opcional por produto. |
| `{prefix}aiowc_vendor_orders` | Uma linha por vendedor e por item do pedido: quantidade, total da linha, valor da comissão, ganho do vendedor, situação, situação da comissão, id do repasse. |
| `{prefix}aiowc_vendor_payouts` | Os repasses: valor, forma, dados, id da transação, situação, observações, quem processou e quando. |
| `{prefix}aiowc_vendor_commissions` | O registro de comissão por trás de cada linha: taxa, tipo, valor, ganho, situação, id do repasse, horas de cálculo e de pagamento. |

## Tarefas em segundo plano {#background-jobs}

| Hook | Intervalo | O que faz |
| --- | --- | --- |
| `aiowc_vendor_commissions_reconcile` | de hora em hora | Calcula ou anula até 100 linhas de pedido pendentes que os hooks em tempo real deixaram passar. |
| `aiowc_vendor_payouts_process` | diário | Roda o ciclo de repasses quando `payout_schedule` diz que está na hora e registra a hora da execução. |

## Hooks de ação para integradores {#action-hooks-for-integrators}

| Hook | Disparado quando |
| --- | --- |
| `aiowc_vendor_registered` | Um registro de vendedor é criado, com a situação dele. |
| `aiowc_vendor_status_changed` | Um vendedor muda de situação. |
| `aiowc_vendor_commission_calculated` | A comissão de uma linha é calculada. |
| `aiowc_vendor_payout_created` | Um repasse é aberto. |
| `aiowc_vendor_payout_completed` | Um repasse é marcado como concluído. |
| `aiowc_vendor_payout_failed` | Um repasse é marcado como malsucedido. |

## Limites da licença {#entitlement-limits}

`vendor_management` é liberado por inteiro ou não é liberado, sem teto para vendedores, produtos ou repasses. Os limites numéricos são configurações da loja e constantes: o valor mínimo de repasse, o calendário de repasses e o lote de conciliação de 100 linhas.

## Verificação de saúde {#health-check}

O módulo informa um aviso quando as tabelas dele estão faltando ou o WooCommerce está inativo. Fora isso, informa que está funcionando normalmente.

## Limitações conhecidas {#known-gaps}

- **Nenhum pagamento é executado.** Concluir um repasse registra uma referência de transação informada por um administrador; nada é enviado a um provedor de pagamento.
- `commission_type` aceita `tiered`, e os registros de vendedor e de produto trazem um tipo cada um, mas não existe tabela de níveis: uma taxa por níveis não tem onde definir as faixas.
- Não há tela de administração para atribuir produtos a vendedores nem para ver as linhas de pedido de um vendedor; as duas coisas só existem pela API REST.
- **As avaliações dos vendedores nunca são gravadas.** `enable_vendor_ratings` é uma configuração, a linha do vendedor tem `rating_average` e `rating_count`, e `VendorRepository::updateRating()` existe, mas nada o chama, e nenhuma rota ou tela coleta uma avaliação.
- **`auto_approve_products` não tem efeito.** Em `VendorService::assignProduct()`, os dois lados do operador ternário dão `'active'`, então um produto atribuído fica ativo de qualquer jeito (`includes/Modules/VendorManagement/Service/VendorService.php:305`).

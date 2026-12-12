---
id: upsells
title: "Funis de venda e upsell"
description: "Ofereça produtos extras em quatro pontos: um order bump na finalização da compra, uma oferta pós-compra, os “comprados juntos com frequência” e um cross-sell no carrinho, com teste A/B."
keywords:
  - woocommerce upsells
  - order bump
  - post purchase offer
  - cross-sell
format: md
---
## Visão geral {#overview}

O módulo Funis de venda e upsell oferece produtos extras em quatro pontos do caminho da compra: um order bump no resumo do pedido da finalização da compra, uma oferta pós-compra na página de agradecimento, um bloco de “comprados juntos com frequência” na página do produto e um bloco de cross-sell abaixo da tabela do carrinho.

Cada oferta registra as próprias impressões, conversões e receita, e duas ofertas podem disputar entre si em um teste A/B que uma tarefa diária decide quando já houve tráfego suficiente.

Ele serve para lojas que querem aumentar o valor médio do pedido sem um plugin de funil à parte. As ofertas ficam na tabela do próprio plugin, e não como produtos do WooCommerce.

## Disponibilidade {#availability}

| Item | Valor |
| --- | --- |
| Chave do módulo | `upsells` |
| Nível | Premium |
| Chave de liberação | `upsells` |
| Aba de administração | `upsells`, em **Preços e promoções** |
| Opção de ativação | `aiowc_module_enabled_upsells` (desligada até ser ligada) |
| Namespace REST | `aiowc/v1` |

Ativar o módulo cria as três tabelas abaixo, grava os valores padrão e agenda as duas tarefas pelo Action Scheduler. Desativá-lo cancela as duas.

## Configurações {#settings}

Gravadas na linha de opção única `aiowc_up_settings`; as opções antigas separadas por chave, `aiowc_up_<key>`, são migradas na primeira leitura, que `registerHooks()` dispara antes de qualquer configuração ser lida.

| Chave armazenada | Padrão | Significado |
| --- | --- | --- |
| `enable_order_bumps` | `true` | Registra o handler de order bump da finalização da compra. |
| `enable_post_purchase` | `true` | Registra o handler da página de agradecimento. |
| `enable_fbt` | `true` | Registra o handler de “comprados juntos com frequência”. |
| `fbt_algorithm` | `manual` | Gravado e devolvido pela rota de configurações; as sugestões vêm das ofertas correspondentes. |
| `default_discount_type` | `percentage` | O tipo de desconto com que uma oferta nova começa. |
| `ab_test_min_sample` | `100` | As impressões de que uma variante precisa antes de um teste A/B poder ser decidido. |

As três configurações `enable_*` são lidas uma vez, quando os hooks são registrados: desligar uma delas significa que aquele handler nunca é criado na requisição. O handler de cross-sell do carrinho não tem interruptor e é sempre registrado.

## Tipos de oferta {#offer-types}

| Tipo | Onde aparece |
| --- | --- |
| `order_bump` | Na finalização da compra, antes do botão de envio. |
| `post_purchase` | Na página de agradecimento, depois que o pedido é feito. |
| `fbt` | Na página do produto, abaixo do resumo. |
| `cross_sell` | Abaixo da tabela do carrinho. |

Cada oferta traz os ids dos produtos que a disparam, os ids dos produtos oferecidos, um tipo de desconto (`percentage`, `fixed` ou `free`) e o valor dele, uma prioridade, uma posição de exibição, um bloco JSON de condições e uma situação. Impressões, conversões e receita se acumulam na linha da oferta.

## Testes A/B {#ab-tests}

Um teste junta dois ids de oferta como variante A e variante B, com uma divisão de tráfego que tem 50 como padrão. `AbTestEvaluationJob` roda todo dia e decide um teste quando cada variante tem pelo menos `ab_test_min_sample` impressões, gravando o id da vencedora e a hora da conclusão na linha do teste.

## Tela de administração {#admin-screen}

A aba **Upsells** mostra três quadros de resumo e uma tabela de ofertas, e chama `GET /upsells/offers`. **Criar oferta** abre um editor: as ofertas são criadas ali e guardadas pelo módulo Funis de venda e upsell.

## Endpoints da API REST {#rest-api-endpoints}

Todas as rotas ficam em `aiowc/v1`, exigem `manage_woocommerce` (mais um nonce REST nas requisições autenticadas por cookie) e respondem com o envelope `{ success, data, message }`.

| Método | Caminho | Finalidade | Argumentos obrigatórios |
| --- | --- | --- | --- |
| GET | `/upsells/offers` | As ofertas, paginadas; filtros `type` e `status`, mais `page` e `per_page`. | – |
| POST | `/upsells/offers` | Cria uma oferta. | – |
| GET | `/upsells/offers/{id}` | Lê uma oferta. | – |
| PUT / PATCH / POST | `/upsells/offers/{id}` | Atualiza uma oferta. | – |
| DELETE | `/upsells/offers/{id}` | Exclui uma oferta. | – |
| GET | `/upsells/ab-tests` | Lista os testes A/B. | – |
| POST | `/upsells/ab-tests` | Cria um teste A/B com duas variantes de oferta. | – |
| GET | `/upsells/ab-tests/{id}` | Os resultados de um teste. | – |
| GET | `/upsells/analytics` | Impressões, conversões e receita de todas as ofertas. | – |
| GET | `/upsells/settings` | Lê as configurações acima. | – |
| PUT / PATCH / POST | `/upsells/settings` | Atualiza as configurações acima. | – |

## Integração com o WooCommerce {#woocommerce-integration}

| Hook | Prioridade | O que o módulo faz |
| --- | --- | --- |
| `woocommerce_review_order_before_submit` | 20 | Mostra os order bumps na finalização da compra. |
| `woocommerce_checkout_order_processed` | 10 | Aplica ao pedido os order bumps aceitos. |
| `woocommerce_thankyou` | 5 | Mostra as ofertas pós-compra. |
| `woocommerce_after_single_product_summary` | 15 | Mostra o bloco de “comprados juntos com frequência”. |
| `woocommerce_after_cart_table` | 10 | Mostra o bloco de cross-sell do carrinho. |
| `wp_enqueue_scripts` | 10 | Enfileira os arquivos de cada handler. |

Aceitar ou recusar uma oferta passa por `admin-ajax.php`, registrado tanto para clientes logados quanto para visitantes:

| Ação AJAX | Efeito |
| --- | --- |
| `aiowc_accept_order_bump` | Aceita um order bump da finalização da compra. |
| `aiowc_accept_post_purchase` | Aceita uma oferta pós-compra. |
| `aiowc_decline_post_purchase` | Recusa uma oferta pós-compra. |
| `aiowc_add_fbt_bundle` | Acrescenta ao carrinho um conjunto de “comprados juntos com frequência”. |

## Esquema do banco de dados {#database-schema}

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_upsell_offers` | As ofertas: título, tipo, ids dos produtos que disparam e dos oferecidos, desconto, prioridade, posição, condições, situação e os contadores acumulados de impressões, conversões e receita. |
| `{prefix}aiowc_upsell_ab_tests` | Os testes: id da oferta, os ids das duas variantes, divisão de tráfego, situação, vencedora e datas. |
| `{prefix}aiowc_upsell_logs` | Uma linha por impressão, aceite e recusa, com a variante e a receita. |

As leituras de ofertas ficam em cache por uma hora, em transients com a chave `aiowc_up_offer_*`.

## Tarefas em segundo plano {#background-jobs}

| Hook | Intervalo | O que faz |
| --- | --- | --- |
| `aiowc_upsell_ab_evaluate` | diário | Decide os testes A/B cujas variantes já passaram de `ab_test_min_sample` impressões. |
| `aiowc_upsell_log_cleanup` | semanal | Apaga as linhas de registro com mais de 180 dias; o prazo pode ser mudado pelo filtro `aiowc_upsell_log_retention_days`. |

## Limites da licença {#entitlement-limits}

`upsells` é liberado por inteiro ou não é liberado, sem teto numérico. Os limites numéricos do módulo são configurações da loja e constantes: a amostra mínima do teste A/B, a retenção de 180 dias dos registros e o cache de uma hora das ofertas.

## Verificação de saúde {#health-check}

O módulo informa um aviso quando as tabelas dele estão faltando ou o WooCommerce está inativo. Fora isso, informa que está funcionando normalmente.

## Limitações conhecidas {#known-gaps}

- A tabela de ofertas da administração lê um formato de resposta que a rota não devolve, então fica sempre vazia.
- O controle “Criar oferta” aponta para um tipo de produto que não existe; não há interface para criar, editar ou excluir ofertas, nem tela de teste A/B ou de análise.
- `fbt_algorithm` é gravado e devolvido, mas não escolhe algoritmo nenhum: as sugestões de “comprados juntos com frequência” vêm das ofertas cujos produtos de disparo correspondem, qualquer que seja o valor.

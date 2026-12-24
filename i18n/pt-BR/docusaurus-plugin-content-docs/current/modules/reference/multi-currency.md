---
id: multi-currency
title: "Várias moedas: preços em outras moedas"
sidebar_label: "Várias moedas"
description: "Venda em várias moedas com cotações atualizadas em horários programados, arredondamento e margem por moeda, preços fixos por produto, geolocalização e limites por meio de pagamento."
keywords:
  - woocommerce multi currency
  - currency switcher
  - exchange rates
  - geolocation currency
format: md
---
## Visão geral {#overview}

O módulo Várias moedas permite que uma loja mostre preços e receba pagamentos em várias moedas. Cada moeda é uma linha gravada com o símbolo, a formatação, a taxa de câmbio, o arredondamento e um acréscimo opcional, e o módulo converte os preços em todos os lugares em que o WooCommerce mostra um preço.

A conversão não é tudo. Uma moeda pode ser **detectada** pela localização do visitante e trocada pelo cliente, um **preço fixo** pode substituir a conversão para um produto específico em uma moeda específica, os gateways de pagamento podem ser restritos por moeda, e a moeda escolhida aparece nos dados estruturados e na URL canônica, para que os buscadores não vejam uma moeda e os clientes, outra.

As taxas vêm de um provedor de câmbio em horários agendados, e cada busca fica guardada em uma tabela de histórico.

Ele serve para lojas que vendem para outros países.

## Disponibilidade {#availability}

| Item | Valor |
| --- | --- |
| Chave do módulo | `multi_currency` |
| Nível | Premium |
| Chave de liberação | `multi_currency` |
| Aba de administração | `multi-currency` |
| Opção de ativação | `aiowc_module_enabled_multi_currency` (desligada até ser ligada) |
| Namespace REST | `aiowc/v1` |

Ativar o módulo cria as três tabelas abaixo e agenda as tarefas de atualização das taxas e de limpeza do histórico.

`registerHooks()` não faz nenhuma verificação de licença própria; o registro de módulos aplica o bloqueio por liberação de forma central antes de chamá-lo.

## Configurações {#settings}

Gravadas com o prefixo `aiowc_mc_`. A configuração que mais importa é `rate_provider`, cujo padrão é **`open_exchange_rates`**.

## Moedas {#currencies}

| Campo | Significado |
| --- | --- |
| `code`, `name`, `symbol` | A moeda e como ela é nomeada e indicada. |
| `symbol_position` | `left`, `right`, `left_space` ou `right_space`. |
| `decimal_separator`, `thousand_separator`, `decimals` | Como os valores são formatados. |
| `exchange_rate`, `rate_updated_at` | A taxa em relação à moeda base, com dez casas decimais, e quando ela foi definida. |
| `is_default`, `is_enabled`, `priority` | Qual moeda é a base, quais são oferecidas e em que ordem. |
| `rounding_type`, `rounding_value` | `none`, `up`, `down` ou `nearest`, e o incremento usado no arredondamento. |
| `pricing_markup` | Uma porcentagem acrescentada na conversão, para cobrir o custo de vender no exterior. |
| `flag_emoji` | A bandeira mostrada no seletor de moedas. |

São o arredondamento e o acréscimo que transformam uma conversão crua em um preço de vitrine razoável: um valor convertido de 18,47 pode aparecer como 18,99, e não como o resultado exato da conta.

## Taxas de câmbio {#exchange-rates}

Há dois provedores implementados: **Open Exchange Rates** (o padrão) e **ExchangeRate-API**.

🔴 **Os dois exigem uma chave de API, e nenhum vem com uma.** Um provedor se declara não configurado enquanto a chave dele estiver vazia, então, sem chave, a atualização agendada não busca nada. Isso não é um estado de falha: o módulo continua funcionando, porque a taxa pode ser definida à mão para cada moeda, por `PUT /multi-currency/rates/{currency}` ou pela tela de administração. O que uma loja não tem sem uma chave é a atualização **automática** das taxas.

Cada taxa buscada é gravada em uma tabela de histórico com o provedor e o horário, para que uma conversão passada possa ser explicada. O histórico é enxugado por uma tarefa própria.

## Preços fixos {#fixed-prices}

A conversão pode ser substituída por produto e por moeda: uma linha de preço fixo traz um preço normal, um preço promocional e o período da promoção para um produto ou uma variação em uma moeda. Quando existe um preço fixo, ele é usado no lugar da conversão, e é assim que uma loja define um preço local redondo, em vez de um preço convertido.

## Gateways de pagamento {#payment-gateways}

Os gateways podem ser configurados por moeda, e `woocommerce_available_payment_gateways` é filtrado de acordo. Assim, um gateway que não consegue liquidar na moeda escolhida nem é oferecido, em vez de falhar no fim da finalização da compra.

## Detecção e troca de moeda {#detection-and-switching}

A moeda do cliente fica guardada em um cookie que dura 30 dias. Ela pode ser detectada pela localização dele, sugerida a ele ou trocada de forma explícita, cada caso com uma rota pública própria. Um seletor de moedas está disponível como widget e como o shortcode `[aiowc_currency_switcher]`.

## Tratamento de SEO {#seo-handling}

O módulo se liga a `get_canonical_url`, a `woocommerce_structured_data_product` e aos hooks `wpseo_canonical` e `wpseo_sitemap_entry` do Yoast. A ideia é que um rastreador veja uma única página canônica, com dados estruturados consistentes, e não um preço diferente a cada visita.

## Tela de administração {#admin-screen}

A aba **Várias moedas** gerencia as moedas (criação, edição, ações em massa, definição da moeda padrão), mostra uma visão geral, lista os provedores de câmbio e a situação da configuração de cada um, define uma taxa à mão, dispara uma atualização das taxas, mostra o histórico de taxas por moeda, gerencia os preços fixos por produto e configura em quais moedas cada gateway fica disponível.

## Endpoints da API REST {#rest-api-endpoints}

Todas as rotas ficam em `aiowc/v1` e respondem com o envelope `{ success, data, message }`.

### Rotas de administrador — `manage_woocommerce` {#administrator-routes--manage_woocommerce}

| Método | Caminho | Finalidade |
| --- | --- | --- |
| GET / POST | `/multi-currency/currencies` | Lista e cria moedas. |
| GET / PATCH / PUT / POST / DELETE | `/multi-currency/currencies/{id}` | Gerencia uma moeda. |
| POST | `/multi-currency/currencies/{id}/set-default` | Torna uma moeda a moeda base. |
| POST | `/multi-currency/currencies/bulk` | Age sobre várias moedas de uma vez. |
| GET | `/multi-currency/overview` | Um resumo da configuração. |
| GET | `/multi-currency/providers` | Os provedores de câmbio e se cada um está configurado. |
| PATCH / PUT / POST | `/multi-currency/rates/{currency}` | Define uma taxa à mão. |
| GET | `/multi-currency/rates/history` | As taxas passadas de uma moeda. |
| POST | `/multi-currency/rates/update` | Busca as taxas agora. |
| GET / POST | `/multi-currency/products/{product_id}/prices` | Lê e define preços fixos. |
| DELETE | `/multi-currency/products/{product_id}/prices/{currency}` | Remove um preço fixo. |
| GET | `/multi-currency/gateways` | A disponibilidade dos gateways por moeda. |
| PATCH / PUT / POST | `/multi-currency/gateways/{gateway_id}` | Define o modo de um gateway. |
| GET / PATCH / PUT / POST | `/multi-currency/settings` | Lê e grava as configurações. |

### Rotas da loja — públicas, com limite de requisições {#storefront-routes--public-rate-limited}

| Método | Caminho | Finalidade |
| --- | --- | --- |
| GET | `/public/currencies` | As moedas oferecidas. |
| GET | `/public/currency` | A moeda atual do visitante. |
| POST | `/public/currency/switch` | Troca a moeda (`code`). |
| POST | `/public/currency/detect` | Detecta uma moeda pela localização. |
| GET | `/public/currency/suggest` | Sugere uma moeda sem trocar. |
| GET | `/public/currency/gateways` | Quais gateways funcionam na moeda atual. |
| GET | `/public/convert` | Converte um preço (`price`). |
| POST | `/public/convert/batch` | Converte vários preços de uma vez (`prices`). |

A rota em lote existe para que uma página de catálogo faça a conversão em uma só requisição, e não em uma por produto.

## Integração com o WooCommerce {#woocommerce-integration}

| Área | Hooks |
| --- | --- |
| Moeda | `woocommerce_currency`, `woocommerce_currency_symbol`, `wc_price_args` |
| Preço do produto | `woocommerce_product_get_price`, `_get_regular_price`, `_get_sale_price`, os três equivalentes `product_variation_get_*`, `woocommerce_variation_prices`, `woocommerce_get_variation_prices_hash` |
| Exibição | `woocommerce_get_price_html`, `woocommerce_cart_item_price`, `_cart_item_subtotal` |
| Carrinho | `woocommerce_before_calculate_totals`, `woocommerce_before_cart`, `woocommerce_add_to_cart_fragments`, `woocommerce_widget_shopping_cart_before_buttons` |
| Finalização da compra | `woocommerce_before_checkout_form`, `_checkout_process`, `_checkout_create_order`, `_checkout_order_created` |
| Gateways | `woocommerce_available_payment_gateways` |
| Frete | `woocommerce_package_rates` |
| Cupons | `woocommerce_coupon_get_amount` |
| Pedido | `woocommerce_admin_order_data_after_billing_address`, `woocommerce_email_order_meta_fields` |
| SEO | `get_canonical_url`, `woocommerce_structured_data_product`, `wpseo_canonical`, `wpseo_sitemap_entry` |
| Outros | `widgets_init`, `wp_head`, `wp_enqueue_scripts`, `wp_ajax_aiowc_get_mini_cart` e a versão `nopriv` dele |

O filtro do **hash** dos preços das variações é importante: sem ele, o WooCommerce guardaria em cache os preços das variações em uma única moeda e os serviria a todo mundo.

## Esquema do banco de dados {#database-schema}

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_currencies` | As moedas: código, nome, símbolo e posição dele, separadores e casas decimais, taxa e quando ela foi definida, indicadores de padrão e de ativada, prioridade, arredondamento, acréscimo, bandeira. |
| `{prefix}aiowc_exchange_rate_history` | Cada taxa buscada: a moeda, a base, a taxa, o provedor e quando. |
| `{prefix}aiowc_currency_fixed_prices` | As substituições por produto e por moeda: preço normal, preço promocional e período da promoção. |

## Tarefas em segundo plano {#background-jobs}

| Hook | O que faz |
| --- | --- |
| `aiowc_multi_currency_rate_update` | Busca as taxas no provedor configurado. |
| `aiowc_multi_currency_history_cleanup` | Enxuga o histórico de taxas. |

Elas rodam no Action Scheduler. O módulo registra o próprio conjunto de intervalos (de hora em hora, duas vezes por dia, diário e semanal), então a frequência de atualização é uma escolha da loja, e não um valor fixo.

## Hooks de ação para integradores {#action-hooks-for-integrators}

| Hook | Finalidade |
| --- | --- |
| `aiowc_currency_changed` | O visitante trocou de moeda. |
| `aiowc_multi_currency_order_created` | Um pedido foi criado, com a moeda em que foi feito. |
| `aiowc_mini_cart_fragments` | Filtro: ajusta os fragmentos do minicarrinho que o módulo atualiza. |
| `aiowc_track_event`, `aiowc_capture_error` | O ciclo de vida do módulo e os erros capturados. |

Este módulo também **oferece** `aiowc_get_enabled_currencies` e `aiowc_get_exchange_rate`, que o [Vales-presente e crédito na loja](/modules/reference/gift-cards) lê para dar preço a um vale na moeda do cliente.

## Limites da licença {#entitlement-limits}

`multi_currency` é liberado por inteiro ou não é liberado, sem limite para o número de moedas, taxas ou preços fixos.

## Verificação de saúde {#health-check}

O módulo informa um aviso quando as tabelas dele estão faltando ou o WooCommerce está inativo; fora isso, informa que está funcionando normalmente.

## Limitações conhecidas {#known-gaps}

- **A atualização automática das taxas precisa de uma chave de API de um dos dois provedores, e nenhuma é fornecida.** Sem chave, a tarefa agendada não busca nada, e as taxas ficam como foram definidas pela última vez, sem nenhum aviso. Defina as taxas à mão ou acrescente uma chave. O endpoint que lista os provedores informa quais estão configurados, então isso pode ser conferido.
- O módulo filtra os preços dos produtos com os mesmos hooks do WooCommerce que os dois módulos de preços usam. Usar o Várias moedas junto com [Preços dinâmicos](/modules/reference/dynamic-pricing) ou [Regras de preços dinâmicos](/modules/reference/dynamic-pricing-rules) significa vários filtros ajustando o mesmo preço, e o resultado depende da ordem dos filtros.
- O acréscimo e a regra de arredondamento valem por moeda, e não por produto ou categoria, então uma loja não consegue aplicar o acréscimo só aos itens cujo envio para o exterior é caro.
- O histórico de taxas é enxugado por agendamento, sem nenhuma configuração de retenção ao lado das outras opções de moeda.

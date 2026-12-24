---
id: dynamic-pricing-rules
title: "Regras de preços dinâmicos"
description: "O motor premium de preços por quantidade: regras por faixa conforme produto, categoria ou função do cliente, com selo de desconto, preço antigo riscado e cache de preços."
keywords:
  - woocommerce bulk pricing
  - tiered pricing
  - role based pricing
  - quantity discounts
format: md
---
## Visão geral {#overview}

O módulo Regras de preços dinâmicos é o mecanismo de preços premium, voltado para preço por quantidade: quem compra mais paga menos. Uma regra tem faixas, um tipo de desconto e um alvo (produtos, categorias ou funções de cliente específicos, cada um na própria tabela), e o preço calculado fica em cache, para que uma página do catálogo não reavalie todas as regras para cada produto a cada requisição.

Enquanto o módulo gratuito [Preços dinâmicos](/modules/reference/dynamic-pricing) abrange preços de produtos, descontos no carrinho e brindes, este se concentra no preço do produto e faz mais com ele: um selo de desconto com texto configurável, o preço original riscado, uma escolha explícita sobre acumular regras e um cache com duração configurável.

Ele serve para lojas que vendem em volume, em que o preço depende da quantidade e de quem está comprando.

## Disponibilidade {#availability}

| Item | Valor |
| --- | --- |
| Chave do módulo | `dynamic-pricing-rules` |
| Nível | Premium |
| Chave de liberação | `dynamic-pricing-rules` |
| Aba de administração | `pricing-rules` |
| Opção de ativação | `aiowc_module_enabled_dynamic-pricing-rules` (desligada até ser ligada) |
| Namespace REST | `aiowc/v1` |

Ativar o módulo cria as seis tabelas abaixo, grava os valores padrão e agenda as duas tarefas.

`registerHooks()` retorna antes do fim em dois pontos: quando a licença não libera `dynamic-pricing-rules` e, de novo, quando `enable_dynamic_pricing` está desligado. Assim, desligar essa configuração tira da requisição, por completo, as rotas REST e todos os filtros de preço.

## Configurações {#settings}

Gravadas na linha de opção única `aiowc_dpr_settings`.

| Chave armazenada | Padrão | Significado |
| --- | --- | --- |
| `enable_dynamic_pricing` | `true` | Chave geral. Desligada, não há hooks, nem rotas, nem mudanças de preço. |
| `show_discount_badge` | `true` | Se um selo aparece em um produto com desconto. |
| `badge_text` | `Save {amount}!` | O texto do selo. `{amount}` é substituído pela economia. |
| `show_original_price` | `true` | Se o preço sem desconto aparece junto com o novo. |
| `apply_to_sale_products` | `false` | Se produtos que já estão em promoção recebem mais desconto. **Desligada por padrão.** |
| `stack_rules` | `false` | Se várias regras que se aplicam se somam ou se só a melhor vale. **Desligada por padrão.** |
| `cache_duration` | `3600` | Por quanto tempo um preço calculado fica em cache, em segundos: uma hora. |

As três últimas são passadas ao serviço de preços quando o módulo inicia, então mudá-las muda a forma como os preços são calculados, e não só como eles aparecem.

## Regras {#rules}

| Campo | Significado |
| --- | --- |
| `rule_type` | O tipo de regra. O padrão é `bulk`. |
| `discount_type` | `percentage` ou `fixed`. O padrão é porcentagem. |
| `discount_value` | O valor, gravado com quatro casas decimais. |
| `tiers` | As faixas de uma regra “Faixas de quantidade”: de, até e desconto. |
| `priority` | Qual regra tem preferência quando várias se aplicam. |
| `stack_rules` | Uma substituição, por regra, da configuração geral de acúmulo. |
| `apply_to_sale_products` | Uma substituição, por regra, da configuração geral para itens em promoção. |
| `date_from`, `date_to` | O período em que a regra vale. |
| `status` | O padrão é `active`: ao contrário do módulo gratuito, uma regra nova aqui já vale na hora. |

A segmentação é relacional, e não em JSON: os produtos, as categorias e as funções de uma regra ficam cada um na própria tabela, então uma regra pode citar vários de cada, e a correspondência é um join, e não um blob decodificado.

## Quando uma regra se aplica {#when-a-rule-starts}

| Gatilho | O que você informa | Vale quando |
| ------------------------- | ---------------------------------------------------- | -------------------------------------------------------------------------- |
| A quantidade comprada | A partir da quantidade | uma linha do carrinho chega a essa quantidade |
| Faixas de quantidade | Faixas: a partir de qual quantidade, e o desconto de cada uma | uma linha do carrinho chega a uma faixa; vale a mais alta alcançada |
| O total do carrinho | A partir de qual total | os produtos do carrinho somam esse valor, antes de descontos, extras, frete e impostos |
| Uma combinação de produtos | Pelo menos dois IDs de produto | todos os produtos listados estão no carrinho; o desconto sai desses produtos |
| Uma categoria de produtos | Pelo menos um ID de categoria | o produto está em uma delas |
| A função do cliente | Pelo menos uma função | o comprador tem uma delas |
| Um período de datas | Uma data de início, uma de fim ou as duas | o dia de início chega, e até o dia de fim terminar |

Uma regra sem o seu número é recusada ao salvar, porque daria desconto em todos os itens da loja.

## Como o preço é escolhido {#how-a-price-is-chosen}

As regras candidatas são reunidas para o produto e ordenadas por prioridade e, então, **vale a melhor** ou **todas se somam**, conforme a configuração de acúmulo. O resultado fica em cache sob uma chave derivada do produto, da variação, do preço base e do contexto da requisição, então dois clientes com funções diferentes não compartilham um preço em cache.

O cache é renovado por uma tarefa em segundo plano e pode ser invalidado diretamente. Criar, atualizar ou excluir uma regra o invalida, e o TTL fica como garantia extra (veja a mudança registrada abaixo).

## Tela de administração {#admin-screen}

A aba **Regras de preço** lista as regras, cria e edita cada uma com as faixas e a segmentação, e mostra o uso de cada regra. As sete configurações do módulo são editadas na mesma tela.

## Endpoints da API REST {#rest-api-endpoints}

Todas as rotas ficam em `aiowc/v1` e respondem com o envelope `{ success, data, message }`.

| Método | Caminho | Finalidade | Permissão | Argumentos obrigatórios |
| --- | --- | --- | --- | --- |
| GET | `/pricing-rules` | Todas as regras. | `manage_woocommerce` | – |
| POST | `/pricing-rules` | Cria uma regra. | `manage_woocommerce` | – |
| PUT, PATCH, POST | `/pricing-rules/{id}` | Atualiza uma regra. | `manage_woocommerce` | `id` |
| DELETE | `/pricing-rules/{id}` | Exclui uma regra. | `manage_woocommerce` | `id` |
| GET | `/pricing-rules/{id}/usage` | Quantas vezes a regra foi aplicada. | `manage_woocommerce` | `id` |
| GET / PATCH / PUT / POST | `/pricing-rules/settings` | Lê e grava as configurações do módulo. | `manage_woocommerce` | – |
| POST | `/pricing-rules/calculate` | Calcula o preço de um produto com as regras atuais. | Pública, com limite de requisições | `product_id` |

`/calculate` é pública e tem limite de requisições para que a página do produto possa mostrar o preço da faixa em tempo real enquanto o cliente muda a quantidade.

## Integração com o WooCommerce {#woocommerce-integration}

| Hook | O que o módulo faz |
| --- | --- |
| `woocommerce_product_get_price` | Devolve o preço de um produto ajustado pelas regras. |
| `woocommerce_product_variation_get_price` | O mesmo para uma variação. |
| `woocommerce_before_calculate_totals` | Aplica o preço ajustado às linhas do carrinho. |
| `woocommerce_get_price_html` | Mostra o selo e o preço original ao lado do novo. |

Uma superfície estreita de propósito, em comparação com o módulo gratuito: este muda o preço e a forma como ele aparece, e não mexe na exibição do carrinho e do pedido.

## Esquema do banco de dados {#database-schema}

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_dpr_pricing_rules` | A regra: nome, tipo, tipo e valor do desconto, faixas, prioridade, as duas substituições, período de validade, situação. |
| `{prefix}aiowc_pricing_rule_conditions` | As condições de uma regra: tipo, operador e valor. |
| `{prefix}aiowc_pricing_rule_products` | Os produtos que uma regra tem como alvo. |
| `{prefix}aiowc_pricing_rule_categories` | As categorias que uma regra tem como alvo. |
| `{prefix}aiowc_pricing_rule_roles` | As funções de cliente que uma regra tem como alvo. |
| `{prefix}aiowc_pricing_rule_usage` | Uma linha por aplicação: a regra, o cliente, o pedido e o valor descontado. |

A tabela de regras leva o prefixo `dpr_` porque o nome mais simples, `aiowc_pricing_rules`, pertence ao módulo gratuito [Preços dinâmicos](/modules/reference/dynamic-pricing). Os dois módulos nunca compartilham uma linha.

## Tarefas em segundo plano {#background-jobs}

| Hook | Intervalo | O que faz |
| --- | --- | --- |
| `aiowc_pricing_cache_refresh` | de hora em hora | Remonta o cache de preços calculados. |
| `aiowc_pricing_rules_cleanup` | diário | Remove as regras expiradas e as linhas de uso antigas. |

As duas rodam no WP-Cron, agendadas pela primeira vez uma hora depois de o módulo ser ativado.

## Hooks de ação para integradores {#action-hooks-for-integrators}

| Hook | Disparado quando |
| --- | --- |
| `aiowc_track_event` | O módulo é ativado ou desativado. |

Ao contrário do módulo gratuito, este **não** oferece nenhum filtro para acrescentar um tipo de condição ou mudar o acúmulo: essas coisas são configurações, e não pontos de extensão.

## Limites da licença {#entitlement-limits}

`dynamic-pricing-rules` é liberado por inteiro ou não é liberado, sem limite para o número de regras, faixas ou alvos.

## Verificação de saúde {#health-check}

O módulo informa um aviso quando as tabelas dele estão faltando ou o WooCommerce está inativo; fora isso, informa que está funcionando normalmente. Um módulo desativado informa que está desativado.

## Limitações conhecidas {#known-gaps}

- **Dois módulos filtram `woocommerce_product_get_price`**: este e o gratuito [Preços dinâmicos](/modules/reference/dynamic-pricing). Com os dois ativados, ambos ajustam o mesmo preço sem que um saiba do outro, então o resultado depende da ordem dos filtros. Uma loja deve usar um ou o outro.
- Não há ferramenta de prévia ou de teste; o efeito de uma regra é conferido olhando um produto.
- `badge_text` só aceita o marcador `{amount}`, então um selo não consegue citar a quantidade ou a faixa que gerou a economia.

## O que mudou em 13 de setembro de 2026 {#changed-on-2026-09-13}

- 🔴 **Editar uma regra agora vale na hora.** O cache de preços era baseado só em tempo, então uma mudança podia levar até `cache_duration` (uma hora, por padrão) para aparecer. Criar, atualizar ou excluir uma regra agora invalida o cache, e o TTL fica como garantia extra. Havia uma segunda camada nisso: o próprio método de invalidação não fazia nada em qualquer cache de objetos sem limpeza por grupo, porque apagava uma chave que nada jamais gravava. Agora ele incrementa uma geração incorporada à chave do cache, o que funciona em qualquer backend de cache.
- **A rota de atualização aceita `PATCH` e `POST`, além de `PUT`**, como os módulos parecidos. Um cliente da API escrito para esses métodos agora funciona aqui sem mudanças.

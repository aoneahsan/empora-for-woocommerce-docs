---
id: shipping-rules
title: "Regras de frete condicionais"
description: "Mostre, esconda ou mude o custo das tarifas de frete que o WooCommerce já calculou, com regras que têm condições sobre o carrinho, o destino, o cliente e os cupons."
keywords:
  - woocommerce conditional shipping
  - hide shipping method
  - shipping rules
  - free shipping rule
format: md
---
## Visão geral {#overview}

Regras de frete condicionais não cria um método de entrega. Ele edita as tarifas que o WooCommerce já calculou: esconde um método quando o carrinho não se qualifica para ele, revela um que normalmente fica escondido, substitui um custo, soma um valor a ele ou torna o frete grátis.

Como ele filtra `woocommerce_package_rates`, funciona com os métodos que a loja já tem (taxa fixa, frete grátis, o plugin de uma transportadora), em vez de substituí-los. Uma regra define uma ação, um método-alvo opcional, um custo, uma prioridade e as condições em que é aplicada.

Ele serve para lojas cujos métodos estão certos, mas cuja disponibilidade depende do carrinho.

Para criar um método novo com preço definido por regras, veja [Regras de frete avançadas](/modules/reference/advanced-shipping).

## Disponibilidade {#availability}

| Item | Valor |
| --- | --- |
| Chave do módulo | `shipping-rules` |
| Nível | Premium |
| Chave de liberação | `shipping-rules` |
| Aba de administração | `shipping-rules` |
| Opção de ativação | `aiowc_module_enabled_shipping-rules` (desligada até ser ligada) |
| Namespace REST | `aiowc/v1` |

Ativar o módulo cria as três tabelas abaixo, grava os valores padrão e agenda a tarefa de atualização do cache.

`registerHooks()` retorna antes do fim quando a licença não libera `shipping-rules`. Em seguida, as rotas REST são registradas, e o filtro de tarifas só é registrado quando `enable_filter` está ligado. Assim, desligar essa configuração impede o módulo de mexer na finalização da compra, mas mantém as telas e as rotas dele funcionando.

## Configurações {#settings}

Gravadas na linha de opção única `aiowc_as_settings`.

| Chave armazenada | Padrão | Significado |
| --- | --- | --- |
| `enable_filter` | `true` | Se as regras chegam a ser aplicadas às tarifas da finalização da compra. |
| `dimensional_weight_enabled` | `false` | Se um peso cúbico é calculado e oferecido como condição. |
| `dimensional_weight_factor` | `5000.0` | O divisor usado nesse cálculo. |
| `free_shipping_threshold` | `0.0` | Um total de carrinho acima do qual o frete é grátis. Zero significa nenhum valor mínimo. |

## Regras {#rules}

Uma regra traz uma ação:

| Ação | Efeito nas tarifas que o WooCommerce calculou |
| --- | --- |
| `show` | Revela o método-alvo. |
| `hide` | Tira o método-alvo da finalização da compra. |
| `set_cost` | Troca o custo do método pelo custo da regra. |
| `add_cost` | Soma o custo da regra ao custo do próprio método. |
| `free` | Zera o custo. |
| `disable` | Desliga a regra sem excluí-la. |

As regras são ordenadas por prioridade, e cada uma pode ficar restrita a uma área personalizada definida por este módulo, em vez de a uma área de entrega do WooCommerce.

## Condições {#conditions}

As condições são guardadas por regra e avaliadas com os operadores `>=`, `<=`, `=`, `!=`, `in`, `not_in` e `between`.

| Categoria de condição | Tipos |
| --- | --- |
| Numérica | `cart_total`, `weight`, `item_count`, `dimensional_weight` |
| Texto | `country`, `state`, `postcode` |
| Lista | `category`, `product`, `user_role`, `coupon_applied` |

`dimensional_weight` só faz sentido quando `dimensional_weight_enabled` está ligado; com ela desligada, o valor não é calculado.

## Áreas personalizadas {#custom-zones}

O módulo mantém a própria tabela de áreas, então uma regra pode mirar um conjunto de países, estados e CEPs que não corresponde a nenhuma área de entrega do WooCommerce. Uma área tem um nome, as listas de países, estados e CEPs, uma prioridade e um indicador de ativa.

## Tela de administração {#admin-screen}

Este módulo tem **duas** interfaces de administração, e elas não são a mesma tela.

- **Regras de frete**, na administração do Empora, é a tela em React aberta pela aba do próprio módulo.
- Um item de menu **Regras de frete** separado, de primeiro nível, é registrado na própria administração do WordPress pelo handler de administração em PHP do módulo, com um ícone de avião na posição 58 do menu. Ele mostra uma tabela simples de regras e um formulário de criação, que salva por `admin_post_aiowc_as_save_rule` e exclui por `admin_post_aiowc_as_delete_rule`, os dois protegidos por um nonce e por uma verificação da capacidade `manage_woocommerce`.

As duas leem e gravam a mesma tabela de regras, então uma regra criada em uma aparece na outra.

## Endpoints da API REST {#rest-api-endpoints}

Todas as rotas ficam em `aiowc/v1`, respondem com o envelope `{ success, data, message }` e exigem `manage_woocommerce`.

| Método | Caminho | Finalidade | Argumentos obrigatórios |
| --- | --- | --- | --- |
| GET | `/shipping/rules` | Todas as regras. | – |
| POST | `/shipping/rules` | Cria uma regra. | `name` |
| PATCH / PUT / POST | `/shipping/rules/{id}` | Atualiza uma regra. Os três verbos estão registrados. | `id` |
| DELETE | `/shipping/rules/{id}` | Exclui uma regra. | `id` |
| GET / PATCH / PUT / POST | `/shipping/rules/settings` | Lê e grava as configurações do módulo. | – |
| GET | `/shipping/zones` | Todas as áreas personalizadas. | – |
| POST | `/shipping/zones` | Cria uma área personalizada. | `name` |
| PATCH / PUT / POST | `/shipping/zones/{id}` | Atualiza uma área personalizada. | `id` |
| DELETE | `/shipping/zones/{id}` | Exclui uma área personalizada. | `id` |
| POST | `/shipping/calculate` | Avalia as regras com um contexto de carrinho informado. | – |

Elas ficam em `/shipping/`, enquanto o módulo separado [Regras de frete avançadas](/modules/reference/advanced-shipping) é dono de `/shipping-rules/`. Os dois prefixos são diferentes de propósito, para que nenhum módulo encubra as rotas do outro.

## Integração com o WooCommerce {#woocommerce-integration}

| Hook | O que o módulo faz |
| --- | --- |
| `woocommerce_package_rates` | Aplica as regras correspondentes às tarifas que o WooCommerce calculou: é o recurso inteiro. |
| `admin_menu` | Registra a página avulsa na administração do WordPress. |
| `admin_post_aiowc_as_save_rule` / `_delete_rule` | Processa os envios de formulário dessa página. |

## Esquema do banco de dados {#database-schema}

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_shipping_rules` | A regra: nome, ação, id do método-alvo, custo, prioridade, indicador de ativa e a área a que se aplica. |
| `{prefix}aiowc_shipping_conditions` | Uma linha por condição de uma regra: tipo, operador, valor, ordem. |
| `{prefix}aiowc_shipping_zones_custom` | As áreas próprias do módulo: nome, países, estados, CEPs, prioridade, indicador de ativa. |

## Tarefas em segundo plano {#background-jobs}

| Hook | Intervalo | O que faz |
| --- | --- | --- |
| `aiowc_shipping_cache_refresh` | de hora em hora | Refaz o conjunto de regras em cache que o filtro de tarifas lê. |

Esta tarefa roda no WP-Cron, agendada para uma hora depois da ativação do módulo.

## Hooks de ação para integradores {#action-hooks-for-integrators}

| Hook | Disparado quando |
| --- | --- |
| `aiowc_track_event` | O módulo é ativado ou desativado. |

O módulo não oferece nenhum filtro para acrescentar um tipo de condição próprio.

## Limites da licença {#entitlement-limits}

`shipping-rules` é liberado por inteiro ou não é liberado, sem teto para o número de regras, condições ou áreas.

## Verificação de saúde {#health-check}

O módulo informa um aviso quando as tabelas dele estão faltando ou o WooCommerce está inativo; fora isso, informa que está funcionando normalmente. Um módulo desativado informa que está desativado.

## Limitações conhecidas {#known-gaps}

- **Existem duas interfaces de administração para um único módulo** (a aba do Empora e um menu separado, de primeiro nível, no WordPress), sem nenhum link entre elas, então um administrador pode facilmente encontrar uma e nunca descobrir que a outra existe.
- O prefixo das configurações é `aiowc_as_`, que se lê como “advanced shipping”, e não como este módulo. Nada colide hoje, porque o módulo [Regras de frete avançadas](/modules/reference/advanced-shipping) guarda as configurações dele em `aiowc_ash_`, mas o nome não combina e colidiria se aquele módulo um dia gravasse com o prefixo óbvio.
- `free_shipping_threshold` é guardado como configuração, e não expresso como regra, então é configurado em um lugar diferente de todas as outras condições.
- Não há filtro de condições, então uma loja não consegue acrescentar um tipo de condição próprio sem modificar o módulo.

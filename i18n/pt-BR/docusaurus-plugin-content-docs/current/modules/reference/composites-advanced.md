---
id: composites-advanced
title: "Produtos compostos (avançado)"
description: "Monte um produto do WooCommerce com partes escolhidas: componentes com limites de quantidade, produtos permitidos e dependências, e o preço de cada escolha no item do pedido."
keywords:
  - woocommerce composite products
  - configurable products
  - product builder
  - component pricing
format: md
---
## Visão geral {#overview}

O módulo Produtos compostos monta um produto a partir de peças escolhidas. Um produto composto define componentes (cada um com nome, um indicador de obrigatório, quantidade mínima e máxima, uma lista de produtos permitidos e uma dependência opcional de outro componente), e o cliente escolhe um produto para cada um. O conjunto de escolhas recebe um preço, vai para o carrinho e fica gravado na linha do pedido.

Ele serve para produtos configuráveis: uma bicicleta montada com quadro, rodas e selim, uma cesta de presentes montada a partir de uma lista fixa, uma máquina com peças obrigatórias e opcionais.

## Disponibilidade {#availability}

| Item | Valor |
| --- | --- |
| Chave do módulo | `composites-advanced` |
| Nível | Premium |
| Chave de liberação | `composites-advanced` |
| Aba de administração | `composite`, em **Experiência do produto** |
| Opção de ativação | `aiowc_module_enabled_composites-advanced` (desligada até ser ligada) |
| Namespace REST | `aiowc/v1` |

`registerHooks()` confere de novo a liberação na licença e retorna na hora quando ela não existe, e `onEnable()` faz o mesmo antes de criar as tabelas. Desinstalar apaga as três tabelas e exclui a linha de configurações.

## Configurações {#settings}

Gravadas na linha de opção única `aiowc_cp_settings`.

| Chave armazenada | Padrão | Significado |
| --- | --- | --- |
| `enable_composites` | `true` | Indicador gravado do montador de produtos compostos. |

Desde 14 de setembro de 2026, essa configuração pode ser editada na aba **Configurações**, por `GET`/`PATCH /composites/settings`.

⚠️ **Esta página listava antes três configurações e dizia que nenhuma delas tinha rota.** As duas metades estavam
erradas. Existe uma configuração, não três: `allow_save_configs` e `allow_share_configs` não são declaradas em
nenhum lugar do módulo nem usadas por nenhum código, então quase com certeza foram removidas na limpeza de 2 de
setembro de 2026, que tirou 51 configurações sem efeito, e esta página continuou descrevendo as duas. Documentar uma
configuração que a loja não consegue encontrar é pior do que não documentar nenhuma.

## Modos de preço {#pricing-modes}

Um produto composto tem um `pricing_mode`, um `base_price` e um `discount_percent`.

| Modo | Total |
| --- | --- |
| `fixed` | `base_price`, ignorando o que foi escolhido. |
| `sum` | A soma do preço unitário de cada escolha multiplicado pela quantidade dela. |
| `sum_with_discount` | Essa soma, menos `discount_percent` dela. |

Qualquer valor diferente de `fixed` é tratado como soma; o desconto só é aplicado com `sum_with_discount` e só quando a porcentagem é maior que zero.

## Telas de administração {#admin-screens}

### Aba de administração do plugin {#plugin-admin-tab}

A aba **Produtos compostos** lista os produtos compostos com modo de preço, preço base, desconto e situação, e oferece uma ação de excluir e um link para editar o produto por trás de cada um. Ela não tem formulário de criação: com a lista vazia, a tela orienta a criar um produto e acrescentar componentes.

### Tela de edição do produto {#product-edit-screen}

O módulo acrescenta uma aba **Composto** ao painel de dados do produto do WooCommerce. Ela mostra a caixa de seleção “Produto composto?” e, depois que o produto é marcado, uma tabela somente leitura com os componentes dele (nome, obrigatório, mín./máx., produtos permitidos, depende de).

A caixa aparece, mas não é salva: o módulo não registra nenhum handler de `woocommerce_process_product_meta`, então marcá-la e salvar o produto deixa `_aiowc_is_composite` como estava. Como o montador na loja só aparece quando esse meta é `yes`, hoje não há como ligar o montador por esta tela.

## Endpoints da API REST {#rest-api-endpoints}

Todas as rotas ficam em `aiowc/v1`.

| Método | Caminho | Finalidade | Argumentos obrigatórios | Permissão |
| --- | --- | --- | --- | --- |
| GET | `/composites` | Lista os produtos compostos. | – | Gerenciar |
| POST | `/composites` | Cria um produto composto; aceita `product_id`, `base_price`, `discount_percent`, `allow_save_config`, `is_active`, `components`. | `name`, `pricing_mode` | Gerenciar |
| GET | `/composites/{id}` | Lê um produto composto com os componentes dele. | `id` | Leitura aberta, com limite de requisições |
| PATCH | `/composites/{id}` | Atualiza um produto composto e os componentes dele. | – | Gerenciar |
| DELETE | `/composites/{id}` | Exclui um produto composto. | `id` | Gerenciar |
| GET / PATCH / PUT / POST | `/composites/settings` | Lê e grava as configurações do módulo. | – | Gerenciar |
| POST | `/composites/{id}/configure` | Valida um conjunto de escolhas e calcula o preço, sem salvar. | `id`, `selections` | Escrita pública |
| POST | `/configurations/save` | Salva um conjunto de escolhas para o usuário atual ou a sessão do visitante; aceita `name`. | `composite_id`, `selections` | Escrita pública |
| GET | `/configurations/{share_token}` | Carrega uma configuração salva pelo token de compartilhamento. | `share_token` | Leitura aberta, com limite de requisições |

As leituras abertas são limitadas a 120 requisições por minuto para cada chamador; as escritas públicas, a 30 por minuto, e elas exigem um nonce REST. Uma configuração salva é identificada por um token de compartilhamento único e pertence a um id de usuário ou a um id de sessão do WooCommerce.

`configure` e `configurations/save` aceitam um `price` opcional em cada escolha e o usam no total que devolvem e gravam. Por isso, o total que essas rotas informam é uma prévia que quem faz a requisição consegue influenciar, e não um preço confiável.

## Integração com o WooCommerce {#woocommerce-integration}

| Hook | Prioridade | O que o módulo faz |
| --- | --- | --- |
| `woocommerce_single_product_summary` | 28 | Mostra o montador de componentes, só quando o meta `_aiowc_is_composite` do produto é `yes`. |
| `woocommerce_add_cart_item_data` | 10 | Lê o id do produto composto e as escolhas enviadas e grava as escolhas, junto com um snapshot do produto composto, no item do carrinho. |
| `woocommerce_get_cart_item_from_session` | 10 | Restaura esses dados quando o carrinho é remontado a partir da sessão. |
| `woocommerce_before_calculate_totals` | 30 | Recalcula o preço da linha a partir do snapshot e das escolhas gravados e o aplica ao item do carrinho. |
| `woocommerce_get_item_data` | 10 | Mostra os componentes escolhidos abaixo da linha, no carrinho e na finalização da compra. |
| `woocommerce_checkout_create_order_line_item` | 10 | Grava a configuração na linha do pedido. |
| `woocommerce_product_data_tabs` | 10 | Acrescenta a aba Composto ao painel de dados do produto. |
| `woocommerce_product_data_panels` | 10 | Mostra esse painel. |

O fluxo do carrinho lê só `product_id` e `qty` das escolhas enviadas e busca de novo cada preço no próprio produto, então um formulário de adicionar ao carrinho forjado não consegue definir um preço. Ele também não registra nenhum callback de `woocommerce_add_to_cart_validation`, então uma escolha que quebra as regras de um componente é descartada sem aviso, em vez de ser recusada com uma mensagem.

### Shortcode {#shortcode}

| Shortcode | Mostra |
| --- | --- |
| `[aiowc_composite id="123"]` | O formulário do montador de um produto composto. Não mostra nada sem um `id` válido. |

## Esquema do banco de dados {#database-schema}

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_composites` | As definições dos produtos compostos: nome, produto vinculado, modo de preço, preço base, desconto, indicador de ativo. |
| `{prefix}aiowc_composite_components` | Os componentes: indicador de obrigatório, quantidade mínima e máxima, ordem de exibição, ids dos produtos permitidos, dependência opcional de outro componente. |
| `{prefix}aiowc_configurations` | Os conjuntos de escolhas salvos, com o usuário ou a sessão, o token de compartilhamento, as seleções, o nome e o total. |

## Tarefas em segundo plano {#background-jobs}

O módulo não registra nenhuma.

## Limites da licença {#entitlement-limits}

`composites-advanced` é liberado por inteiro ou não é liberado, e isso é conferido quando o módulo é ativado, de novo em `registerHooks()` e mais uma vez em `onEnable()`. A licença não impõe teto para produtos compostos, componentes ou configurações salvas. Os únicos limites por produto composto são os valores `min_quantity` e `max_quantity` de cada componente.

## Verificação de saúde {#health-check}

O módulo informa um aviso quando as tabelas dele estão faltando ou o WooCommerce está inativo; fora isso, informa que está funcionando normalmente.

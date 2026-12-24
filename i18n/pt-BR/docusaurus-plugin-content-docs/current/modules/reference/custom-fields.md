---
id: custom-fields
title: "Campos personalizados de produto"
description: "Dados de produto que a loja preenche, e não o cliente: um ISBN, um material, um código de fornecedor. Definidos uma vez, usados por produto ou variação e pesquisáveis por REST."
keywords:
  - woocommerce custom fields
  - product attributes
  - product metadata
  - searchable product fields
format: md
---
## Visão geral {#overview}

O módulo Campos personalizados de produto acrescenta aos produtos campos estruturados que pertencem à própria loja: um ISBN, um material, um prazo de garantia, um código de fornecedor. Ao contrário dos [Complementos de produto](/modules/reference/addons), eles não são perguntas feitas ao cliente e não mudam o preço: são atributos do produto, preenchidos por quem o edita.

Um campo é definido uma vez, com uma chave, um tipo e as regras de validação, e depois preenchido produto por produto em um painel na tela de edição do produto. Os valores podem aparecer na página do produto e ficar pesquisáveis pela consulta REST de produtos do WooCommerce.

Ele serve para lojas cujo catálogo tem dados para os quais o WooCommerce não oferece campo.

## Disponibilidade {#availability}

| Item | Valor |
| --- | --- |
| Chave do módulo | `custom-fields` |
| Nível | Premium |
| Chave de liberação | `custom-fields` |
| Aba de administração | `custom-fields` |
| Opção de ativação | `aiowc_module_enabled_custom-fields` (desligada até ser ligada) |
| Namespace REST | `aiowc/v1` |

Ativar o módulo cria as duas tabelas abaixo e grava os valores padrão.

`registerHooks()` retorna antes do fim quando a licença não libera `custom-fields`. As rotas REST e o painel na edição do produto são sempre registrados; os dois handlers opcionais só são registrados quando a configuração de cada um está ligada.

## Configurações {#settings}

Gravadas na linha de opção única `aiowc_cf_settings`.

| Chave armazenada | Padrão | Significado |
| --- | --- | --- |
| `allow_frontend_display` | `true` | Se os campos marcados para exibição aparecem na página individual do produto. |
| `search_custom_fields` | `true` | Se os campos marcados como pesquisáveis entram na consulta REST de produtos do WooCommerce. |

Cada configuração liga ou desliga um handler inteiro, então desligar uma delas tira os hooks dela da requisição, em vez de esconder a saída mais tarde.

## Campos {#fields}

Uma definição de campo tem:

| Campo | Significado |
| --- | --- |
| `name`, `label` | O nome interno e o rótulo mostrado a quem preenche o campo. |
| `field_key` | A chave estável sob a qual o valor é gravado e consultado. |
| `field_type` | O controle usado. O padrão é `text`. |
| `options` | As opções, para um tipo de campo que tenha opções. |
| `validation_rules` | As regras aplicadas a um valor enviado. |
| `is_searchable` | Se o valor entra na busca de produtos. |
| `is_frontend_display` | Se o valor aparece na página do produto. Ligado por padrão. |
| `scope` | A que o campo se liga. O padrão é `product`. |
| `applies_to` | Restringe o campo a produtos ou categorias específicos. |
| `sort_order` | A ordem em que os campos aparecem no painel de edição. |

Um valor é gravado por produto e, se for o caso, por variação, então um produto variável pode ter um valor diferente em cada variação.

## Tela de administração {#admin-screen}

A aba **Campos personalizados** define os campos: cria, edita, exclui e edita em massa. Os valores em si são preenchidos em outro lugar: o módulo acrescenta uma aba e um painel próprios à **tela de edição do produto** do WooCommerce e salva o que é digitado ali em `woocommerce_process_product_meta`.

## Endpoints da API REST {#rest-api-endpoints}

Todas as rotas ficam em `aiowc/v1` e respondem com o envelope `{ success, data, message }`.

| Método | Caminho | Finalidade | Permissão | Argumentos obrigatórios |
| --- | --- | --- | --- | --- |
| GET | `/custom-fields` | Todas as definições de campo. | `manage_woocommerce` | – |
| POST | `/custom-fields` | Cria uma definição de campo. | `manage_woocommerce` | `name`, `key`, `label`, `field_type` |
| PATCH | `/custom-fields/{id}` | Atualiza uma definição de campo. | `manage_woocommerce` | `id` |
| DELETE | `/custom-fields/{id}` | Exclui uma definição de campo e os valores dela. | `manage_woocommerce` | – |
| POST | `/custom-fields/bulk` | Aplica uma ação a várias definições de uma vez. | `manage_woocommerce` | – |
| GET / PATCH / PUT / POST | `/custom-fields/settings` | Lê e grava as configurações do módulo. | `manage_woocommerce` | – |
| GET | `/products/{id}/fields` | Os valores dos campos de um produto. | Pública, com limite de requisições | `id` |
| PUT | `/products/{id}/fields` | Grava os valores dos campos de um produto. | `edit_products` | `id` |

A rota de gravação exige `edit_products`, e não `manage_woocommerce`, então um editor da loja com permissão para editar produtos consegue preencher os valores sem receber o gerenciamento completo da loja.

## Integração com o WooCommerce {#woocommerce-integration}

| Hook | O que o módulo faz |
| --- | --- |
| `woocommerce_product_data_tabs` | Acrescenta a aba de campos personalizados à tela de edição do produto. |
| `woocommerce_product_data_panels` | Desenha os campos nessa aba. |
| `woocommerce_process_product_meta` | Salva os valores digitados quando o produto é salvo. |
| `woocommerce_product_meta_end` | Mostra os valores exibíveis na página individual do produto. |
| `woocommerce_rest_product_object_query` | Amplia a consulta REST de produtos para que os campos pesquisáveis possam servir de filtro. |

## Esquema do banco de dados {#database-schema}

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_custom_fields` | As definições de campo: nome, chave, rótulo, tipo, opções, regras de validação, indicadores de pesquisável e de exibição, escopo, segmentação e ordem de exibição. |
| `{prefix}aiowc_custom_field_values` | Os valores: o campo, o produto, a variação (quando houver) e o próprio valor. |

## Tarefas em segundo plano {#background-jobs}

Este módulo não agenda nenhuma tarefa em segundo plano.

## Hooks de ação para integradores {#action-hooks-for-integrators}

| Hook | Disparado quando |
| --- | --- |
| `aiowc_track_event` | O módulo é ativado ou desativado. |

## Limites da licença {#entitlement-limits}

`custom-fields` é liberado por inteiro ou não é liberado, sem limite para o número de definições ou de valores.

## Verificação de saúde {#health-check}

O módulo informa um aviso quando as tabelas dele estão faltando ou o WooCommerce está inativo; fora isso, informa que está funcionando normalmente. Um módulo desativado informa que está desativado.

## Limitações conhecidas {#known-gaps}

- Excluir uma definição de campo remove junto os valores gravados dela; não há arquivamento nem exportação antes.
- `is_searchable` só chega à consulta **REST** de produtos do WooCommerce. Ele não amplia a caixa de busca comum da loja, então um campo marcado como pesquisável não é necessariamente encontrado por um cliente que digita na busca do site.
- O módulo não oferece nenhum filtro para acrescentar um tipo de campo ou uma regra de validação próprios.
- Não há preenchimento em massa: os valores são digitados produto por produto na tela de edição ou gravados um produto por vez pela API REST.

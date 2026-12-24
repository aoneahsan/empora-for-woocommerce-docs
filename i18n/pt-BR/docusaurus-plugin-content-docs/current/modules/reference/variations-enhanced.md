---
id: variations-enhanced
title: "Variações de produto aprimoradas"
description: "Amostras no lugar das listas suspensas de atributos, o preço, o estoque e a descrição da variação escolhida abaixo do formulário e a edição de variações em massa."
keywords:
  - woocommerce variation swatches
  - variable products
  - bulk edit variations
  - colour swatches
format: md
---
## Visão geral {#overview}

O módulo Variações de produto aprimoradas faz três coisas nos produtos variáveis do WooCommerce: troca as listas suspensas de atributos por amostras, mostra o preço, o estoque e a descrição da variação escolhida abaixo do formulário de variações e permite editar os campos das variações em massa, em vez de uma variação por vez.

Ele serve para lojas cujos produtos variam por cor, material ou tamanho, em que uma fileira de amostras de cor se lê melhor que um `<select>`, e cujo catálogo tem tantas variações que editá-las uma a uma não é prático.

As amostras ficam presas aos **termos** dos atributos, e não aos produtos, então uma definição de amostra vale para todos os produtos que usam aquele termo.

## Disponibilidade {#availability}

| Item | Valor |
| --- | --- |
| Chave do módulo | `variations-enhanced` |
| Nível | Premium |
| Chave de liberação | `variations-enhanced` |
| Aba de administração | `variations-enhanced`, em **Experiência do produto** |
| Opção de ativação | `aiowc_module_enabled_variations-enhanced` (desligada até ser ligada) |
| Namespace REST | `aiowc/v1` |

Ativar o módulo cria as duas tabelas abaixo e grava os valores padrão. Desinstalar apaga as tabelas e a linha de configurações. `registerHooks()` retorna na hora quando a licença não libera `variations-enhanced`.

## Configurações {#settings}

Gravadas na linha de opção única `aiowc_ve_settings`.

| Chave armazenada | Padrão | Significado |
| --- | --- | --- |
| `enable_swatches` | `true` | Registra o renderizador de amostras. Desligada, deixa as listas suspensas do WooCommerce como estão. |
| `swatch_size` | `medium` | A classe de tamanho aplicada às amostras. |
| `enable_tooltips` | `true` | Mostra o texto de dica da amostra ao passar o mouse. |
| `show_variation_stock` | `true` | Mostra a disponibilidade da variação escolhida abaixo do formulário. |
| `show_variation_price` | `true` | Mostra o preço da variação escolhida abaixo do formulário. |
| `enable_bulk_update` | `true` | Registra o controle de atualização em massa na tela de edição do produto. |

`enable_swatches` e `enable_bulk_update` são lidas uma vez, quando os hooks são registrados. Quando `show_variation_stock` e `show_variation_price` estão as duas desligadas, o bloco de detalhes nem é impresso.

## Tipos de amostra {#swatch-types}

| Tipo | Aparece como | Campo usado |
| --- | --- | --- |
| `color` | Uma amostra de cor. | `color_value`, validado como um valor hexadecimal de 3 ou 6 dígitos. |
| `image` | Uma miniatura. | `image_url` |
| `button` | Um botão com rótulo. | `button_label` |
| `label` | Um rótulo de texto. | `button_label` |

Cada amostra também traz uma dica opcional e uma ordem, e é única pela combinação do slug do atributo com o id do termo.

## Tela de administração {#admin-screen}

A aba **Variações de produto aprimoradas** tem duas subabas e existe porque as rotas de administrador do módulo não tinham quem as chamasse.

**Amostras** cria, edita e exclui as amostras de um atributo, com `POST`, `PATCH` e `DELETE` em `/variations/swatches`.

**Dados das variações** edita os metadados das variações: `PATCH /variations/{id}/meta` para uma variação e `POST /variations/bulk-update` para várias.

As amostras também podem ser editadas onde os termos ficam: o módulo acrescenta campos de amostra aos formulários de adicionar e de editar termo de todas as taxonomias de atributo de produto do WooCommerce, então uma amostra de cor pode ser definida já na criação do termo da cor.

## Atualização em massa {#bulk-update}

`POST /variations/bulk-update` recebe uma lista de atualizações e aplica só estes campos; qualquer outra coisa em uma atualização é ignorada:

`price`, `regular_price`, `sale_price`, `stock_quantity`, `stock_status`, `sku`, `description`, `weight`, `dimensions`, `custom_meta`.

`stock_status` aceita `instock`, `outofstock` ou `onbackorder`. Os metadados personalizados são gravados na tabela de metadados de variação do próprio módulo, e não no post meta.

## Endpoints da API REST {#rest-api-endpoints}

Todas as rotas ficam em `aiowc/v1` e respondem com o envelope `{ success, data, message }`.

| Método | Caminho | Finalidade | Permissão | Argumentos obrigatórios |
| --- | --- | --- | --- | --- |
| GET | `/variations/{id}/meta` | Lê os metadados extras de uma variação. | Leitura aberta, 120 por minuto | `id` |
| PATCH | `/variations/{id}/meta` | Grava os metadados extras de uma variação. | `edit_products` | `id`, `fields` |
| POST | `/variations/bulk-update` | Aplica os campos permitidos a várias variações. | `edit_products` | `updates` |
| GET | `/variations/swatches/{attribute_slug}` | Lista as amostras de um atributo. | Leitura aberta, 120 por minuto | `attribute_slug` |
| POST | `/variations/swatches` | Cria uma amostra. | `manage_woocommerce` | `attribute_slug`, `term_id`, `swatch_type` |
| PATCH | `/variations/swatches/{id}` | Atualiza uma amostra. | `manage_woocommerce` | `id` |
| DELETE | `/variations/swatches/{id}` | Exclui uma amostra. | `manage_woocommerce` | `id` |
| GET / PATCH / PUT / POST | `/variations/settings` | Lê e grava as configurações do módulo. | `manage_woocommerce` | – |

As duas rotas de gravação dos dados das variações exigem `edit_products`, e não `manage_woocommerce`, então um gerente de loja ou um editor com permissão para editar produtos pode usá-las.

## Integração com o WooCommerce {#woocommerce-integration}

| Hook | O que o módulo faz |
| --- | --- |
| `woocommerce_dropdown_variation_attribute_options_html` | Troca a lista suspensa do atributo por amostras, quando esse atributo tem alguma. |
| `woocommerce_after_variations_form` | Imprime o bloco de preço, estoque e descrição, preenchido pelo evento `found_variation`. |
| `wp_enqueue_scripts` | Enfileira a folha de estilo e o script das amostras, só nas páginas de produto. |
| `admin_init` | Acrescenta os campos de amostra aos formulários de termo de todas as taxonomias de atributo de produto. |
| `created_pa_*` / `edited_pa_*` | Grava os campos de amostra junto com o termo. |
| `woocommerce_product_options_general_product_data` | Mostra o controle de atualização em massa na tela de edição do produto. |
| `admin_enqueue_scripts` | Enfileira os arquivos desse controle. |

Um atributo sem amostras fica como está: o filtro devolve o próprio HTML do WooCommerce sem mudanças.

## Esquema do banco de dados {#database-schema}

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_variation_swatches` | Uma linha por termo de atributo: tipo, cor, URL da imagem, rótulo do botão, dica, ordem. Única pela combinação do slug do atributo com o id do termo. |
| `{prefix}aiowc_variation_meta` | Metadados extras por variação, como chave e valor, únicos pela combinação do id da variação com a chave. |

## Tarefas em segundo plano {#background-jobs}

Nenhuma. O módulo não tem trabalho agendado, e `onDisable()` só registra o evento.

## Limites da licença {#entitlement-limits}

`variations-enhanced` é liberado por inteiro ou não é liberado, sem teto numérico. Não há limite para o número de amostras, variações ou atualizações em massa.

## Verificação de saúde {#health-check}

O módulo informa um aviso quando as tabelas dele estão faltando ou o WooCommerce está inativo. Fora isso, informa que está funcionando normalmente.

## Limitações conhecidas {#known-gaps}

- O bloco de detalhes da variação é preenchido por um script embutido, ligado ao evento jQuery `found_variation` do WooCommerce, então depende do formulário de variações padrão; um tema que substitua esse formulário não vai preenchê-lo.
- `swatch_size` é passado ao renderizador como nome de classe; o módulo traz uma folha de estilo e não valida o valor de nenhuma outra forma.

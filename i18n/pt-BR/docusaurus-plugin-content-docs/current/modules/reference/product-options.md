---
id: product-options
title: "Opções de produto: conjuntos reutilizáveis"
sidebar_label: "Opções de produto"
description: "Um conjunto de opções, como Gravação ou Moldura, atribuído a muitos produtos, categorias ou tags, com campos condicionais, arquivos e preços fixos ou por fórmula."
keywords:
  - woocommerce product options
  - option sets
  - configurable products
  - formula pricing
format: md
---
## Visão geral {#overview}

O módulo Opções de produto agrupa campos configuráveis em **conjuntos de opções** que são ligados a produtos, categorias, tags ou a tudo de uma vez. Enquanto o [Complementos de produto](/modules/reference/addons) define cada campo separadamente, um conjunto de opções é um pacote reutilizável (“Gravação”, “Embrulho para presente”, “Moldura”), atribuído onde quer que se aplique e editado em um só lugar.

Os campos de um conjunto ficam guardados em JSON no próprio conjunto, junto com a lógica condicional, então acrescentar um campo a um conjunto muda todos os produtos a que ele está ligado. O preço aceita um valor fixo, uma porcentagem e uma **fórmula** calculada a partir do preço do produto e do valor digitado.

Ele serve para lojas em que a mesma configuração se repete pelo catálogo.

## Disponibilidade {#availability}

| Item | Valor |
| --- | --- |
| Chave do módulo | `product_options` |
| Nível | Premium |
| Chave de liberação | `product_options` |
| Aba de administração | `product-options` |
| Opção de ativação | `aiowc_module_enabled_product_options` (desligada até ser ligada) |
| Namespace REST | `aiowc/v1` |

Ativar o módulo cria as três tabelas abaixo e agenda a tarefa de limpeza de arquivos.

`registerHooks()` não faz nenhuma verificação de licença própria; o registro de módulos aplica o bloqueio por liberação de forma central antes de chamá-lo.

## Configurações {#settings}

Duas configurações de envio de arquivos, que valem para a loja toda, ficam juntas na opção `aiowc_popt_settings`, gravada no primeiro carregamento:

| Chave | Padrão | O que faz |
| --- | --- | --- |
| `max_upload_mb` | `5` | O maior arquivo que um comprador pode enviar, de 1 a 50 MB. A regra `max_size` de cada campo continua valendo dentro desse limite. |
| `allow_pdf_uploads` | `true` | Se o PDF entra na lista de tipos aceitos, ao lado dos tipos de imagem. |

Elas são editadas na aba **Configurações** da tela de administração ou por `/product-options/settings`. Todo o resto é configurado por conjunto de opções; veja *Envios de arquivo*, abaixo, para entender como os dois filtros ficam por cima disso.

## Conjuntos de opções {#option-sets}

| Campo | Significado |
| --- | --- |
| `name`, `slug` | Como o conjunto se chama e o identificador estável dele. |
| `description` | Uma nota interna. |
| `is_global` | Se o conjunto vale para todos os produtos, independentemente das atribuições. |
| `priority` | A ordem em que os conjuntos são aplicados quando vários chegam a um mesmo produto. |
| `status` | `draft`, `active` ou `archived`. **Um conjunto novo é `draft` por padrão.** |
| `fields` | Os campos do conjunto, guardados em JSON. |
| `conditional_logic` | Regras que mostram ou escondem campos com base em outras respostas, guardadas em JSON. |

Um conjunto fica como `draft` até ser ativado, então criar um conjunto e atribuí-lo não basta, sozinho, para fazê-lo aparecer na loja.

## Atribuições {#assignments}

Uma atribuição liga um conjunto a um alvo:

| `target_type` | Liga o conjunto a |
| --- | --- |
| `product` | Um produto, pelo id. |
| `category` | Todos os produtos de uma categoria. |
| `tag` | Todos os produtos com uma tag. |
| `all` | Todos os produtos. |

As atribuições têm prioridade própria, então uma atribuição no nível do produto pode vir antes de uma no nível da categoria.

## Validação dos campos {#field-validation}

Cada campo tem regras de validação, aplicadas quando o cliente envia: `required`, valor mínimo e máximo, comprimento mínimo e máximo e um `pattern` de expressão regular. Um padrão sem delimitadores recebe os delimitadores antes do uso, então uma expressão simples funciona do jeito que foi escrita.

## Preço {#pricing}

| Tipo | Efeito |
| --- | --- |
| `fixed` | Acrescenta um valor fixo. |
| `percent` | Acrescenta uma porcentagem do preço do produto. |
| `formula` | Calcula uma expressão aritmética. |

Uma fórmula pode usar os marcadores `{base_price}`, `{value}` e `{qty}` e os operadores `+`, `-`, `*`, `/`, com parênteses. Ela é dividida em tokens e calculada pelo próprio módulo, **e não** pelo avaliador do PHP, e o tokenizador só aceita dígitos, ponto decimal, esses quatro operadores, parênteses e espaços, então uma fórmula não pode ser usada para executar código. Uma divisão por zero dá `0.0`, em vez de um erro, e um valor digitado que não é numérico é tratado como `0`.

## Envios de arquivo {#uploads}

Um campo de arquivo envia para `/product-options/upload`. Os envios aceitam `image/jpeg`, `image/png`, `image/gif` e `image/webp`, além de `application/pdf` enquanto `allow_pdf_uploads` estiver ligado, até `max_upload_mb` (**5 MB** por padrão). A lista resultante e o limite em bytes passam depois por `aiowc_product_options_allowed_mime_types` e `aiowc_product_options_max_upload_bytes`, então um trecho de código ainda pode ajustar qualquer um dos dois.

Um arquivo enviado é registrado na sessão do visitante, com uma expiração, e é vinculado a um pedido quando a finalização da compra termina. Os arquivos que nunca são vinculados são removidos pela tarefa de limpeza.

## Tela de administração {#admin-screen}

A aba **Opções de produto** lista os conjuntos de opções e cria, edita, duplica e exclui conjuntos, edita os campos e a lógica condicional de cada um e gerencia as atribuições que decidem a quais produtos um conjunto chega. Uma aba **Configurações** edita o limite de tamanho dos envios e se PDFs são aceitos.

## Endpoints da API REST {#rest-api-endpoints}

Todas as rotas ficam em `aiowc/v1` e respondem com o envelope `{ success, data, message }`.

| Método | Caminho | Finalidade | Permissão | Argumentos obrigatórios |
| --- | --- | --- | --- | --- |
| GET | `/product-options/option-sets` | Todos os conjuntos de opções. | `manage_woocommerce` | – |
| POST | `/product-options/option-sets` | Cria um conjunto de opções. | `manage_woocommerce` | `name` |
| GET | `/product-options/option-sets/{id}` | Um conjunto de opções. | `manage_woocommerce` | `id` |
| PATCH / PUT / POST | `/product-options/option-sets/{id}` | Atualiza um conjunto. Os três verbos estão registrados. | `manage_woocommerce` | `id` |
| DELETE | `/product-options/option-sets/{id}` | Exclui um conjunto. | `manage_woocommerce` | `id` |
| POST | `/product-options/option-sets/{id}/duplicate` | Copia um conjunto, com os campos. | `manage_woocommerce` | `id` |
| GET | `/product-options/option-sets/{id}/assignments` | As atribuições do conjunto. | `manage_woocommerce` | `id` |
| POST | `/product-options/option-sets/{id}/assignments` | Liga o conjunto a um alvo. | `manage_woocommerce` | `id`, `target_type` |
| DELETE | `/product-options/assignments/{id}` | Remove uma atribuição. | `manage_woocommerce` | `id` |
| GET | `/product-options/products/{id}/option-sets` | Os conjuntos que valem para um produto. | Pública, com limite de requisições | `id` |
| POST | `/product-options/upload` | Envia um arquivo para um campo de arquivo. | Verificação de envio | – |
| DELETE | `/product-options/upload/{fileId}` | Descarta um envio antes da finalização da compra. | Verificação de envio | `fileId` |
| GET | `/product-options/settings` | O pacote de configurações, normalizado e dentro dos limites. | `manage_woocommerce` | – |
| POST / PUT / PATCH | `/product-options/settings` | Grava só as chaves enviadas; responde com o que foi gravado. | `manage_woocommerce` | – |

## Integração com o WooCommerce {#woocommerce-integration}

| Hook | O que o módulo faz |
| --- | --- |
| `woocommerce_before_add_to_cart_button` | Desenha os campos de opção na página do produto. |
| `woocommerce_add_to_cart_validation` | Recusa a adição quando um campo obrigatório está vazio ou uma regra falha. |
| `woocommerce_add_cart_item_data` | Guarda as respostas no item do carrinho. |
| `woocommerce_cart_item_key` | Torna as respostas parte da identidade do item do carrinho, para que duas cópias de um mesmo produto configuradas de jeitos diferentes fiquem em linhas separadas. |
| `woocommerce_before_calculate_totals` | Aplica o preço. |
| `woocommerce_get_item_data` | Mostra as respostas no carrinho e na finalização da compra. |
| `woocommerce_checkout_create_order_line_item` | Grava as respostas no item do pedido. |
| `woocommerce_checkout_order_processed` | Vincula os arquivos enviados ao pedido. |
| `woocommerce_order_item_name` / `_meta_end` | Mostra a configuração no pedido. |
| `woocommerce_before_order_itemmeta` | Mostra a configuração na tela do pedido na administração. |
| `wp_enqueue_scripts` | Carrega os arquivos dos campos de opção. |

## Esquema do banco de dados {#database-schema}

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_option_sets` | O conjunto: nome, slug, descrição, indicador de global, prioridade, situação, e os campos e a lógica condicional em JSON. |
| `{prefix}aiowc_option_set_assignments` | Quais conjuntos chegam a quais alvos: o conjunto, o tipo e o id do alvo, uma prioridade. |
| `{prefix}aiowc_uploaded_files` | Arquivos à espera de um pedido: o id do arquivo, a sessão, o conjunto e o campo, o nome original, o tamanho e o tipo MIME, o pedido que o vinculou e uma expiração. |

As colunas `fields` e `conditional_logic` são do tipo `JSON` do MySQL, então este módulo precisa de um banco de dados que aceite esse tipo.

## Tarefas em segundo plano {#background-jobs}

| Hook | O que faz |
| --- | --- |
| `aiowc_product_options_file_cleanup` | Exclui os arquivos enviados que passaram da expiração sem ser vinculados a um pedido. |

## Hooks de ação para integradores {#action-hooks-for-integrators}

| Hook | Finalidade |
| --- | --- |
| `aiowc_product_options_max_upload_bytes` | Filtro: o limite de tamanho dos envios em bytes, depois de `max_upload_mb`. |
| `aiowc_product_options_allowed_mime_types` | Filtro: os tipos MIME aceitos. |
| `aiowc_product_options_set_created` | Um conjunto de opções é criado. |
| `aiowc_product_options_set_updated` | Um conjunto de opções é atualizado. |
| `aiowc_product_options_set_deleted` | Um conjunto de opções é excluído. |
| `aiowc_product_options_set_duplicated` | Um conjunto de opções é copiado. |
| `aiowc_product_options_assignment_created` | Um conjunto é ligado a um alvo. |
| `aiowc_product_options_assignment_deleted` | Uma atribuição é removida. |
| `aiowc_product_options_delete_file` | Um envio não vinculado é descartado. |
| `aiowc_track_event`, `aiowc_capture_error` | Eventos do ciclo de vida do módulo e erros capturados. |

Esta é a superfície para integradores mais completa entre os módulos de configuração de produto; uma loja pode reagir a cada mudança em conjuntos e atribuições sem precisar consultar nada periodicamente.

## Limites da licença {#entitlement-limits}

`product_options` é liberado por inteiro ou não é liberado, sem limite para o número de conjuntos, campos ou atribuições.

## Verificação de saúde {#health-check}

O módulo informa um aviso quando as tabelas dele estão faltando ou o WooCommerce está inativo; fora isso, informa que está funcionando normalmente. Um módulo desativado informa que está desativado.

## Limitações conhecidas {#known-gaps}

- **Um conjunto de opções novo é criado como rascunho**, e um conjunto em rascunho não é aplicado na loja. Criar um conjunto e atribuí-lo não basta; ele também precisa ser ativado, o que é fácil de esquecer.
- Tipos de imagem além dos quatro listados só podem ser acrescentados pelo filtro de MIME; as configurações só ligam e desligam o PDF.
- As configurações não têm uma chave para desligar o módulo só na loja: ou ele está ligado, com todos os hooks, ou está totalmente desativado.
- Dois módulos podem acrescentar campos ao mesmo produto, este e o [Complementos de produto](/modules/reference/addons), e eles mantêm tabelas separadas, telas de administração separadas e dados separados nos itens do pedido. Nada concilia os dois nem avisa que ambos estão ativos.

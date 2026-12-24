---
id: store-locator
title: "Localizador de lojas: horários e retirada"
sidebar_label: "Localizador de lojas"
description: "Mostre suas lojas físicas com endereço geocodificado, horários, dados de retirada e estoque por loja, e deixe os clientes encontrarem a mais próxima."
keywords:
  - woocommerce store locator
  - find a store
  - store finder map
  - per store inventory
format: md
---
## Visão geral {#overview}

O Localizador de lojas guarda os endereços físicos da loja e deixa o cliente encontrar o mais próximo. Cada loja física traz o endereço, as coordenadas, os contatos, o horário de funcionamento (inclusive um intervalo no meio do dia) e se ela é um ponto de retirada, com instruções próprias.

Ele também guarda o **estoque por loja**: quantas unidades de um produto cada endereço tem, com um limite de estoque baixo, atualizado por uma tarefa em segundo plano. É isso que permite à página do produto responder “qual loja tem isto em estoque”.

Uma tarefa de geocodificação transforma os endereços em coordenadas, então uma loja é cadastrada pelo endereço e aparece no mapa sem que ninguém precise digitar latitudes.

Ele serve para varejistas com lojas físicas, pontos de retirada ou revendedores.

## Disponibilidade {#availability}

| Item | Valor |
| --- | --- |
| Chave do módulo | `store_locator` |
| Nível | Premium |
| Chave de liberação | `store_locator` |
| Aba de administração | `store-locator` |
| Opção de ativação | `aiowc_module_enabled_store_locator` (desligada até ser ligada) |
| Namespace REST | `aiowc/v1` |

Ativar o módulo cria as três tabelas abaixo e agenda as tarefas de geocodificação e de estoque.

`registerHooks()` não faz nenhuma verificação de licença própria; o registro de módulos aplica o bloqueio por liberação de forma central antes de chamá-lo.

## Configurações {#settings}

Gravadas na linha de opção única **`aiowc_storelocator_settings`**, de propósito, e não em `aiowc_sl_settings`, porque esse prefixo pertence ao módulo Login social e os dois podem estar registrados ao mesmo tempo.

| Chave armazenada | Padrão | Significado |
| --- | --- | --- |
| `google_maps_api_key` | `''` | A chave do Google Maps. **Vazia por padrão**: veja *Geocodificação* abaixo. |
| `default_zoom` | `12` | O zoom inicial do mapa. |
| `default_radius` | `25` | Até que distância vai uma busca por proximidade. |
| `radius_unit` | `km` | A unidade em que esse raio é expresso. |
| `max_results` | `20` | Quantas lojas uma busca devolve. |
| `enable_inventory_check` | `true` | Se o estoque por loja é mostrado. |
| `show_store_hours` | `true` | Se o horário de funcionamento é mostrado. |
| `show_directions` | `true` | Se é oferecido um link para traçar a rota até a loja. |
| `sync_interval_hours` | `6` | Com que frequência o estoque por loja é atualizado. |

## Geocodificação {#geocoding}

Um endereço é convertido em coordenadas pela tarefa de geocodificação ou, sob demanda, para uma loja específica.

🔴 **Nenhuma chave de API do Google Maps vem configurada, e o módulo funciona sem uma.** Com uma chave, ele faz a geocodificação pela Geocoding API do Google. Com a chave vazia, ele recorre ao **Nominatim**, o geocodificador gratuito do OpenStreetMap.

É essa alternativa que deixa o módulo utilizável logo depois da instalação, e ela tem duas consequências práticas que vale conhecer. O Nominatim é um serviço mantido por voluntários, com uma política de uso rígida e um limite de requisições baixo, então geocodificar em massa uma rede grande por ele não é rápido nem educado. E o mapa em si é uma questão separada da geocodificação: uma loja que queira exibir o mapa do Google precisa da chave de qualquer jeito.

Nos dois casos, cada endereço é enviado a um serviço de geocodificação de terceiros. Isso é inerente a transformar um endereço em coordenadas, mas deve ser uma escolha consciente, e não uma surpresa.

## Lojas {#stores}

| Campo | Significado |
| --- | --- |
| `name`, `slug`, `description` | O nome e a descrição da loja. |
| `address_line_1`, `_2`, `city`, `state`, `postal_code`, `country` | O endereço postal. |
| `latitude`, `longitude` | Preenchidas pela geocodificação, com oito casas decimais cada. |
| `phone`, `email`, `website` | Os contatos. |
| `is_active` | Se a loja aparece na lista. |
| `is_pickup_location` | Se os clientes podem retirar pedidos ali. **Ligado por padrão.** |
| `pickup_instructions` | O que dizer a um cliente que vai retirar um pedido. |
| `meta_data` | Dados extras livres, em JSON. |

## Horário de funcionamento {#opening-hours}

O horário é definido por loja e por dia da semana, com hora de abertura e de fechamento, um indicador de fechado para os dias em que a loja não abre e um **intervalo**, então uma loja que fecha para o almoço fica registrada do jeito certo, e não como duas linhas separadas.

## Estoque por loja {#per-store-inventory}

Uma linha de estoque registra a quantidade de um produto ou de uma variação em uma loja, um limite de estoque baixo, um indicador de disponibilidade e quando foi a última sincronização. A quantidade passa pelo filtro `aiowc_store_locator_inventory_quantity`, então uma loja que controla o estoque em um sistema externo pode informar o número real no lugar do gravado.

## Tela de administração {#admin-screen}

A aba **Localizador de lojas** gerencia os locais, os horários e o estoque de cada um, dispara a geocodificação de uma loja e edita as nove configurações do módulo.

## Endpoints da API REST {#rest-api-endpoints}

Todas as rotas ficam em `aiowc/v1` e respondem com o envelope `{ success, data, message }`.

| Método | Caminho | Finalidade | Permissão | Argumentos obrigatórios |
| --- | --- | --- | --- | --- |
| GET | `/store-locator/stores` | Todas as lojas. | `manage_woocommerce` | – |
| GET / POST | `/store-locator/locations` | Lista e cria locais. | `manage_woocommerce` | `name` na criação |
| PATCH / PUT / POST / DELETE | `/store-locator/locations/{id}` | Gerencia um local. | `manage_woocommerce` | `id` |
| POST | `/store-locator/stores/{id}/geocode` | Geocodifica uma loja agora. | `manage_woocommerce` | `id` |
| GET / PATCH / PUT / POST | `/store-locator/stores/{id}/hours` | Lê e grava o horário de funcionamento. | `manage_woocommerce` | `id` |
| GET / PATCH / PUT / POST | `/store-locator/stores/{id}/inventory` | Lê e grava o estoque por loja. | `manage_woocommerce` | `id` |
| GET / PATCH / PUT / POST | `/store-locator/settings` | Lê e grava as configurações. | `manage_woocommerce` | – |
| GET | `/store-locator/nearby` | As lojas perto de um ponto (`lat`, `lng`). | Pública, com limite de requisições | `lat`, `lng` |
| GET | `/store-locator/geocode` | Transforma um lugar digitado em coordenadas (`q`). | Pública, com limite de requisições | `q` |

As duas rotas públicas são as que o mapa mostrado aos visitantes usa: o visitante digita um lugar, `/geocode` o localiza e `/nearby` devolve as lojas ao redor. As duas têm limite de requisições, o que importa porque cada uma pode disparar uma requisição para um serviço de geocodificação externo.

## Integração com o WooCommerce {#woocommerce-integration}

| Hook | O que o módulo faz |
| --- | --- |
| `woocommerce_single_product_summary` | Mostra a disponibilidade por loja do produto que está sendo visto. |
| `wp_enqueue_scripts` | Carrega os arquivos do mapa. |

**Shortcode**: `[empora_store_locator]` mostra o localizador (o mapa, a busca e os resultados) em qualquer página.

Repare que o prefixo do shortcode é `empora_`, o mesmo dos dois shortcodes do módulo Gestão de vendedores; os shortcodes dos outros módulos usam `aiowc_`.

## Esquema do banco de dados {#database-schema}

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_stores` | As lojas: nome, slug, descrição, endereço completo, coordenadas, contatos, indicadores de ativa e de retirada, instruções de retirada, metadados livres em JSON. |
| `{prefix}aiowc_store_hours` | O horário de funcionamento por loja e dia da semana, com horas de abertura e de fechamento, um indicador de fechado e um intervalo. |
| `{prefix}aiowc_store_inventory` | O estoque por loja: o produto ou a variação, a quantidade, o limite de estoque baixo, a disponibilidade, a hora da última sincronização. |

## Tarefas em segundo plano {#background-jobs}

| Hook | Intervalo do cron | O que faz |
| --- | --- | --- |
| `aiowc_store_locator_geocode` | de hora em hora | Geocodifica as lojas que têm endereço, mas ainda não têm coordenadas. |
| `aiowc_store_locator_sync_inventory` | de hora em hora | Atualiza o estoque por loja, mas só depois que `sync_interval_hours` tiver passado. |

As duas rodam no WP-Cron e começam de propósito em momentos diferentes (uma cinco minutos depois da ativação do módulo, a outra quinze), para não rodarem juntas na mesma execução.

O agendamento da tarefa de estoque e a frequência **real** dela são coisas diferentes. O evento do cron dispara a cada hora; a tarefa então confere quanto tempo passou desde a última sincronização e **retorna sem fazer nada** até que `sync_interval_hours` tenha passado. Por isso, mudar essa configuração vale na hora, sem precisar reagendar o evento do cron, e é também por isso que a configuração e o agendamento discordam no papel e concordam na prática.

## Hooks de ação para integradores {#action-hooks-for-integrators}

| Hook | Finalidade |
| --- | --- |
| `aiowc_store_locator_inventory_quantity` | Filtro: informa a quantidade real vinda de um sistema de estoque externo. |
| `aiowc_track_event` | O módulo é ativado ou desativado. |

## Limites da licença {#entitlement-limits}

`store_locator` é liberado por inteiro ou não é liberado, sem teto para o número de lojas, horários ou linhas de estoque. O raio de busca e o número de resultados são configurações que a loja define.

## Verificação de saúde {#health-check}

O módulo informa um aviso quando as tabelas dele estão faltando ou o WooCommerce está inativo; fora isso, informa que está funcionando normalmente. Um módulo desativado informa que está desativado.

## Limitações conhecidas {#known-gaps}

- **A geocodificação envia cada endereço a um serviço de terceiros**: o Google, com uma chave, ou o Nominatim, sem ela. A política de uso do Nominatim o torna inadequado para geocodificar em massa uma rede grande.
- A tarefa de geocodificação roda de hora em hora, sem uma configuração de intervalo própria, então, com muitos endereços ainda sem coordenadas, ela avança por eles uma hora de cada vez.
- O shortcode é `[empora_store_locator]`, enquanto os da maioria dos módulos começam com `aiowc_` (os dois do módulo Gestão de vendedores também usam `empora_`), o que é fácil de errar de memória.
- Não há importação de lojas em massa, então uma rede é cadastrada um endereço de cada vez ou pelas rotas REST.
- O horário de funcionamento não tem suporte a feriados nem a fechamentos temporários, só ao padrão semanal.

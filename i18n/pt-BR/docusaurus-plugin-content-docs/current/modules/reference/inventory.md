---
id: inventory
title: "Gestão de estoque avançada"
description: "Conte o estoque do WooCommerce por local, e não por produto, mova-o entre locais com transferências registradas e guarde um registro de auditoria de cada alteração."
keywords:
  - woocommerce multi location stock
  - inventory transfers
  - stock audit log
  - low stock alerts
format: md
---
## Visão geral {#overview}

O módulo Gestão de estoque avançada conta o estoque por local, e não só por produto. Uma loja que guarda
mercadoria em mais de um lugar (uma loja física e um depósito, várias filiais) passa a ter uma quantidade em
estoque por local, transferências que movem o estoque entre eles com um ciclo de vida próprio, um registro de
auditoria que anota cada mudança com o motivo e um e-mail diário de alerta de estoque baixo.

É um módulo premium. Ative-o em **Empora → Módulos** quando a sua licença incluir `inventory`; ao ser ativado,
ele cria as três tabelas e grava as configurações iniciais.

Para achar um produto lendo a caixa dele, adicione [Código de barras e SKU](/modules/reference/barcode). Ele guarda um código por produto ou variação e encontra o produto a partir de uma leitura.

## Disponibilidade {#availability}

| Item | Valor |
| --- | --- |
| Chave do módulo | `inventory` |
| Nível | Premium |
| Chave de liberação | `inventory` |
| Aba de administração | `inventory`, em **Operações** |
| Opção de ativação | `aiowc_module_enabled_inventory` (desligada até ser ativada) |
| Namespace REST | `aiowc/v1` |

## Configurações {#settings}

Gravadas na linha de opção única `aiowc_iv_settings`. O prefixo mudou porque o antigo colidia com o
armazenamento do módulo Faturas em PDF e romaneios; nas instalações existentes, as opções separadas por chave
são copiadas para a nova linha na primeira requisição depois da atualização.

| Chave armazenada | Padrão | Significado |
| --- | --- | --- |
| `enable_multi_location` | `true` | Conta o estoque por local. |
| `enable_transfers` | `true` | Permite transferências de estoque entre locais. |
| `enable_audit_log` | `true` | Registra cada mudança de estoque. |
| `enable_low_stock_alerts` | `true` | Envia o e-mail de estoque baixo. |
| `low_stock_threshold` | `5` | Um produto com essa quantidade ou menos conta como estoque baixo. |
| `alert_email` | o e-mail do administrador do site | Para onde vai o e-mail de estoque baixo. |
| `show_location_stock` | `false` | Mostra o estoque por local na página do produto. |
| `show_stock_status_label` | `true` | Mostra um selo de estoque na listagem da loja. |
| `enable_auto_sync` | `true` | Deixa a tarefa de sincronização rodar. |
| `sync_interval` | `hourly` | `hourly`, `twicedaily` ou `daily`; qualquer outro valor volta para de hora em hora. |

## Tela de administração {#admin-screen}

A aba **Inventário** tem cinco subabas, e a que está aberta fica guardada na URL: **Visão geral**, **Locais**, **Registros de auditoria**, **Transferências** e **Configurações**. As cinco chamam as rotas abaixo.

## Endpoints da API REST {#rest-api-endpoints}

Registradas por `InventoryRest` em `rest_api_init` e listadas no arquivo de contratos REST. Cada uma passa pela verificação de permissão compartilhada `manage_woocommerce`, que também confere o nonce REST nas requisições autenticadas por cookie. Ao contrário da maior parte do plugin, essas rotas devolvem o conteúdo diretamente, sem o envelope de resposta compartilhado; veja [Limitações conhecidas](#known-gaps).

| Método | Caminho | Finalidade | Argumentos obrigatórios |
| --- | --- | --- | --- |
| GET | `/inventory/summary` | Os números da visão geral. | – |
| GET | `/inventory/locations` | Lista os locais; aceita `active_only`. | – |
| POST | `/inventory/locations` | Cria um local; aceita endereço, contato, `is_default`, `is_active`, `priority`. | `name` |
| GET | `/inventory/locations/{id}` | Lê um local. | `id` |
| PUT | `/inventory/locations/{id}` | Atualiza um local. | `id` |
| DELETE | `/inventory/locations/{id}` | Exclui um local. | `id` |
| GET | `/inventory/logs` | O registro de auditoria; aceita `product_id`, `location_id`, `change_type`, `start_date`, `end_date`, `limit`, `offset`. | – |
| POST | `/inventory/sync` | Roda agora a sincronização de estoque. | – |
| GET | `/inventory/low-stock` | Os produtos com quantidade igual ou abaixo de um limite; aceita `threshold`, `limit`. | – |
| POST | `/inventory/products/{product_id}/adjust` | Ajusta o estoque; aceita `reason` e `location_id`. | `product_id`, `quantity` |
| GET | `/inventory/products/{product_id}/history` | O histórico de estoque de um produto; aceita `limit`. | `product_id` |
| GET | `/inventory/transfers` | Lista as transferências; aceita `status`, `limit`, `offset`. | – |
| POST | `/inventory/transfers` | Cria uma transferência; aceita `notes`. | `from_location_id`, `to_location_id`, `product_id`, `quantity` |
| GET | `/inventory/transfers/{id}` | Lê uma transferência. | `id` |
| POST | `/inventory/transfers/{id}/ship` | Passa uma transferência para em trânsito. | `id` |
| POST | `/inventory/transfers/{id}/complete` | Conclui uma transferência. | `id` |
| POST | `/inventory/transfers/{id}/cancel` | Cancela uma transferência; aceita `reason`. | `id` |
| GET | `/inventory/settings` | Lê as configurações acima. | – |
| POST | `/inventory/settings` | Atualiza as configurações acima. | – |

Uma transferência passa por `pending`, `in_transit`, `completed` e `cancelled`; só uma transferência pendente ou em trânsito pode ser cancelada.

## Integração com o WooCommerce {#woocommerce-integration}

Conectados por `registerHooks()` quando o módulo está ativado e a licença o libera.

| Hook | Finalidade |
| --- | --- |
| `woocommerce_product_set_stock` | Registra uma mudança de estoque. |
| `woocommerce_variation_set_stock` | Registra uma mudança no estoque de uma variação. |
| `woocommerce_order_status_changed` | Registra a movimentação de estoque causada por uma mudança na situação do pedido. |
| `admin_init` | Registra as configurações. |
| `woocommerce_get_stock_html` | Substitui a mensagem de estoque. |
| `woocommerce_after_add_to_cart_form` | Mostra o estoque por local. |
| `woocommerce_before_shop_loop_item_title` | Mostra um selo de estoque na listagem. |
| `manage_product_posts_columns` e `manage_product_posts_custom_column` | Acrescenta uma coluna de estoque à lista de produtos. |
| `wp_enqueue_scripts` | Carrega os arquivos que exibem o estoque. |

## Esquema do banco de dados {#database-schema}

Criadas por `Schema/DatabaseSchema.php` quando o módulo é ativado.

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_inventory_locations` | Os locais: nome, código, endereço, contato, indicador de padrão, indicador de ativo, prioridade. |
| `{prefix}aiowc_inventory_logs` | As mudanças de estoque, com produto, local, tipo de mudança e motivo. |
| `{prefix}aiowc_inventory_transfers` | As transferências entre locais, com a situação de cada uma. |

## Tarefas em segundo plano {#background-jobs}

Registradas quando o módulo é ativado; o agendamento delas é cancelado quando ele é desativado.

| Hook | Agenda | Finalidade |
| --- | --- | --- |
| `aiowc_inventory_low_stock_alerts` | Diária | Envia por e-mail para `alert_email` até 100 produtos com estoque baixo. Retorna na hora quando `enable_low_stock_alerts` está desligado. |
| `aiowc_inventory_stock_sync` | Conforme `sync_interval` | Confere os níveis de estoque e processa as transferências paradas. Retorna na hora quando `enable_auto_sync` está desligado. |
| `aiowc_inventory_cleanup` | Diária | Exclui as linhas de registro com mais de 90 dias e as transferências concluídas ou canceladas com mais de 180 dias. Os dois prazos são fixos na tarefa. |

## Limites da licença {#entitlement-limits}

A liberação é do tipo tudo ou nada: sem `inventory`, o módulo continua bloqueado e, enquanto ela não existir, nada do que está acima é carregado. Nada no código aplica uma cota do lado da licença a locais, transferências ou linhas de registro.

## Limitações conhecidas {#known-gaps}

As rotas REST do módulo respondem só com o conteúdo, enquanto o resto do plugin embrulha a resposta em um envelope compartilhado. Um cliente que leia esses endpoints deve esperar o corpo sem envelope.

Desativar o módulo cancela o agendamento das tarefas, mas mantém as três tabelas e as linhas delas, então o histórico de estoque continua lá quando o módulo é desligado e ligado de novo.

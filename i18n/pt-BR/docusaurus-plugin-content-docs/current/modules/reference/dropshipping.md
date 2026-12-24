---
id: dropshipping
title: "Automação de dropshipping"
description: "Gestão de fornecedores com vínculo entre produto e fornecedor, encaminhamento automático de pedidos por e-mail, API ou webhook, retorno do rastreamento ao pedido e lucro por pedido."
keywords:
  - woocommerce dropshipping
  - supplier management
  - order forwarding
  - dropship tracking
format: md
---
## Visão geral {#overview}

O módulo Automação de dropshipping gerencia os fornecedores que atendem os pedidos da loja. Um produto é vinculado a um fornecedor, com um custo; quando um pedido chega, as linhas correspondentes são encaminhadas a esse fornecedor e acompanhadas até a entrega, e o código de rastreamento é registrado de volta no pedido do WooCommerce.

Como cada vínculo traz o **custo** do fornecedor, o módulo consegue informar o **lucro** de um pedido (o que o cliente pagou comparado com o que os fornecedores cobraram), que é o número com que uma loja de dropshipping de fato trabalha.

Os fornecedores são genéricos, e não presos a um marketplace. Cada um tem um método de notificação: **e-mail**, uma chamada de **API**, um **webhook** ou **manual**, para um fornecedor com quem você simplesmente fala por telefone.

Ele serve para lojas cujo estoque é guardado e enviado por terceiros.

## Disponibilidade {#availability}

| Item | Valor |
| --- | --- |
| Chave do módulo | `dropshipping` |
| Nível | Premium |
| Chave de liberação | `dropshipping` |
| Aba de administração | `dropshipping` |
| Opção de ativação | `aiowc_module_enabled_dropshipping` (desligada até ser ligada) |
| Namespace REST | `aiowc/v1` |

Ativar o módulo cria as três tabelas abaixo e agenda as tarefas dele.

`registerHooks()` não faz nenhuma verificação de licença própria; o registro de módulos aplica o bloqueio pela licença de forma central.

## Configurações {#settings}

Gravadas com o prefixo `aiowc_ds_` e registradas pela própria API de configurações do WordPress em `admin_init`, além da rota REST de configurações.

| Chave armazenada | Padrão | Significado |
| --- | --- | --- |
| `auto_forward` | `true` | Se os pedidos são encaminhados aos fornecedores automaticamente. |
| `auto_forward_statuses` | `['processing']` | Quais situações do pedido disparam o encaminhamento. |
| `notify_supplier` | `true` | Se o fornecedor é notificado. |
| `notification_method` | `email` | O método de notificação padrão para um fornecedor que não define nenhum. |
| `enable_inventory_sync` | `true` | Se o estoque do fornecedor é sincronizado. |
| `sync_interval` | `hourly` | Com que frequência essa sincronização roda. |
| `low_stock_threshold` | `5` | O nível em que o estoque do fornecedor passa a contar como baixo. |
| `default_margin_type` | `percentage` | Como a margem padrão é expressa: uma porcentagem ou um valor fixo. |
| `default_margin_value` | `20` | A margem padrão, ou seja, 20% sobre o custo do fornecedor, a menos que um produto defina outra. |
| `order_email_template` | `''` | O template usado para avisar um fornecedor sobre um pedido. **Vazio por padrão.** |
| `tracking_email_template` | `''` | O template usado para uma atualização de rastreamento. **Vazio por padrão.** |

Uma margem também pode ser definida por produto, substituindo `default_margin_value`; o tipo e o valor da margem ficam no vínculo do produto, além de nestes padrões.

## Fornecedores {#suppliers}

| Campo | Significado |
| --- | --- |
| `name`, `email`, `phone`, `website` | Quem é o fornecedor e como falar com ele. |
| `api_url`, `api_key`, `api_secret` | Credenciais de um fornecedor notificado por API. **Veja as limitações.** |
| `notification_method` | `email`, `api`, `webhook` ou `manual`. E-mail por padrão. |
| `webhook_url` | Para onde a notificação de webhook é enviada. |
| `default_shipping_method` | Como ele costuma enviar. |
| `processing_time_days` | Quanto tempo ele leva, que é a base da estimativa de entrega. |
| Campos de endereço | De onde ele envia. |
| `notes`, `is_active` | Observações internas e se o fornecedor está em uso. |

Ter quatro métodos de notificação, incluindo `manual`, é uma escolha honesta: nem todo fornecedor tem API, e um módulo que presumisse uma seria inútil para a maioria dos fornecedores reais.

## Encaminhamento de pedidos {#order-forwarding}

Quando a situação de um pedido muda, o módulo examina as linhas dele e cria um pedido de dropshipping por fornecedor, com o custo do fornecedor, a quantidade e uma situação que passa por `pending`, `sent`, `confirmed`, `processing`, `shipped`, `delivered` e `cancelled` ou `failed`.

O encaminhamento também roda como tarefa em segundo plano e pode ser disparado para um pedido com `POST /dropshipping/orders/{wc_order_id}/forward`, que é o que o administrador usa quando um fornecedor deixou passar uma notificação.

## Rastreamento {#tracking}

Um pedido de dropshipping registra o código de rastreamento, a URL dele, a transportadora e o horário do envio. O rastreamento é gravado de volta por `POST /dropshipping/orders/{id}/tracking`, então a resposta do fornecedor chega ao pedido do WooCommerce e, por ele, ao cliente.

## Lucro {#profit}

`GET /dropshipping/orders/{wc_order_id}/profit` calcula quanto o pedido rendeu: o pagamento do cliente comparado com os custos dos fornecedores. Como o custo fica no vínculo e é copiado para o pedido de dropshipping, o número reflete o que o fornecedor cobrava **na hora do pedido**, e não o que cobra hoje.

## Tela de administração {#admin-screen}

A aba **Dropshipping** gerencia os fornecedores e os vínculos de produtos, lista os pedidos de dropshipping com a situação de cada um, encaminha um pedido, registra o rastreamento e mostra o lucro de um pedido. O módulo também acrescenta uma meta box ao produto para vinculá-lo ao fornecedor, uma coluna na lista de pedidos do WooCommerce e um painel na tela de detalhes do pedido.

## Endpoints da API REST {#rest-api-endpoints}

Todas as rotas ficam em `aiowc/v1`, respondem com o envelope `{ success, data, message }` e exigem um administrador.

| Método | Caminho | Finalidade | Argumentos obrigatórios |
| --- | --- | --- | --- |
| GET | `/dropshipping/orders` | Todos os pedidos de dropshipping. | – |
| POST | `/dropshipping/orders/{wc_order_id}/forward` | Encaminha um pedido aos fornecedores dele. | `wc_order_id` |
| POST / PUT | `/dropshipping/orders/{id}/tracking` | Registra o rastreamento em um pedido de dropshipping. | `id`, `tracking_number` |
| GET | `/dropshipping/orders/{wc_order_id}/profit` | O lucro de um pedido. | `wc_order_id` |
| GET | `/dropshipping/stats` | Totais para o resumo da administração. | – |
| POST | `/dropshipping/sync-inventory` | Roda agora a sincronização de estoque. | – |
| GET / PATCH / PUT / DELETE | `/dropshipping/suppliers/{id}` | Gerencia um fornecedor. | `id` |
| GET / POST | `/dropshipping/suppliers` | Lista e adiciona fornecedores. | `name` |
| GET | `/dropshipping/products/{product_id}/mapping` | O vínculo de um produto com o fornecedor. | `product_id` |
| POST / PUT | `/dropshipping/products/{product_id}/mapping` | Vincula um produto a um fornecedor. | `product_id`, `supplier_id` |
| DELETE | `/dropshipping/products/{product_id}/mapping` | Remove o vínculo. | `product_id` |
| GET | `/dropshipping/settings` | Lê as configurações. | – |

## Integração com o WooCommerce {#woocommerce-integration}

| Hook | O que o módulo faz |
| --- | --- |
| `woocommerce_order_status_changed` | Encaminha as linhas do pedido aos fornecedores delas. |
| `add_meta_boxes` | Acrescenta a caixa de vínculo com o fornecedor à tela do produto. |
| `woocommerce_process_product_meta` | Salva esse vínculo. |
| `woocommerce_admin_order_data_after_order_details` | Mostra a situação do dropshipping na tela do pedido. |
| `manage_shop_order_posts_custom_column` | Acrescenta uma coluna de dropshipping à lista de pedidos. |
| `admin_init` | Registra as configurações. |
| `admin_notices` | Mostra os problemas na administração. |

O módulo não registra nenhum shortcode e não mostra nada na loja: o cliente nunca vê que o pedido dele foi enviado por dropshipping, e é exatamente essa a ideia.

## Esquema do banco de dados {#database-schema}

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_dropship_suppliers` | Os fornecedores: dados de contato, credenciais de API, método de notificação e URL do webhook, envio padrão, prazo de processamento, endereço, observações, indicador de ativo. |
| `{prefix}aiowc_dropship_orders` | Uma linha por fornecedor em cada pedido: o pedido e o item do WooCommerce, o fornecedor e o id do pedido dele, produto e variação, quantidade, custo e total, situação, código de rastreamento, URL e transportadora, horário do envio. |
| `{prefix}aiowc_dropship_products` | Os vínculos entre produto e fornecedor, com o custo. |

## Tarefas em segundo plano {#background-jobs}

| Hook | O que faz |
| --- | --- |
| Tarefa de encaminhamento de pedidos | Envia os pedidos de dropshipping pendentes aos fornecedores. |
| `aiowc_dropshipping_sync_inventory` | Atualiza os níveis de estoque dos fornecedores. |

As duas rodam no Action Scheduler, no grupo do próprio módulo, e a sincronização começa dez minutos depois de o módulo ser ativado, para não disputar espaço com a ativação.

## Hooks de ação para integradores {#action-hooks-for-integrators}

| Hook | Disparado quando |
| --- | --- |
| `aiowc_track_event` | O módulo é ativado ou desativado. |

O módulo não dispara nenhum evento de fornecedor ou de pedido, então uma integração não consegue reagir a um pedido encaminhado ou à chegada de um código de rastreamento.

## Limites da licença {#entitlement-limits}

`dropshipping` é liberado por inteiro ou não é liberado, sem limite para fornecedores, vínculos ou pedidos de dropshipping.

## Verificação de saúde {#health-check}

O módulo informa um aviso quando as tabelas dele estão faltando ou o WooCommerce está inativo; fora isso, informa que está funcionando normalmente.

## Limitações conhecidas {#known-gaps}

- As chaves e os segredos de API dos fornecedores são **criptografados em repouso** (AES-256-GCM, com chave derivada do `AUTH_KEY` do site). A API REST nunca os devolve (um fornecedor é lido de volta com os booleanos `api_key_set` / `api_secret_set` no lugar), e enviar um valor em branco mantém o valor gravado, em vez de apagá-lo. Uma credencial que não pode ser descriptografada, porque as chaves do site mudaram ou a linha foi adulterada, é recusada em vez de usada, e o fornecedor aparece como sem integração por API.
- 🔴 A criptografia usa uma chave derivada do `AUTH_KEY`. **Mudar essa constante torna ilegíveis todas as credenciais de fornecedor gravadas**, e elas precisam ser digitadas de novo. É a mesma troca que a credencial da licença já faz, e é por isso que os salts de um site devem ser tratados como parte do backup dele, e não trocados sem necessidade.
- **Nenhuma integração com marketplace vem com o módulo.** Ele é uma gestão genérica de fornecedores: não há importador do AliExpress, da Spocket ou da CJ, nem importação de produtos de nenhum tipo. Os produtos são criados no WooCommerce como sempre e depois vinculados a um fornecedor.
- **Dados do cliente são enviados aos fornecedores** quando um pedido é encaminhado: no mínimo um endereço de entrega, já que é o fornecedor quem despacha o pacote. Isso é uma transferência de dados pessoais a terceiros e precisa constar no aviso de privacidade da loja.
- Nenhum hook de ciclo de vida é disparado, então uma integração não consegue acompanhar o encaminhamento ou o rastreamento sem consultar as tabelas de tempos em tempos.
- O lucro é por pedido. Não há relatório de margem da loja inteira.
- **Os dois templates de e-mail vêm vazios por padrão**, então uma loja que depende da notificação por e-mail deve preenchê-los antes de ligar o encaminhamento automático.
- As configurações de margem descrevem o acréscimo pretendido sobre o custo do fornecedor, mas o módulo não define o preço dos produtos a partir delas: o preço de venda de um produto é definido no WooCommerce como sempre, e a margem serve para relatórios, e não para calcular quanto o cliente paga.

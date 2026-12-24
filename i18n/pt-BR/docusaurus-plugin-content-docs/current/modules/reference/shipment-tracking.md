---
id: shipment-tracking
title: "Rastreamento de envios"
description: "Adicione o código de rastreio da transportadora a um pedido do WooCommerce e mostre o link ao cliente nos e-mails do pedido, na página de agradecimento e em Minha conta."
keywords:
  - woocommerce shipment tracking
  - tracking number
  - carrier tracking
  - order tracking
format: md
---
## Visão geral {#overview}

O módulo Rastreamento de envios permite que os lojistas acrescentem dados de rastreamento aos pedidos do WooCommerce e mostrem automaticamente os links de rastreamento aos clientes, nos e-mails e nas páginas de Minha conta.

## Recursos {#features}

### Recursos principais {#core-features}

- **Vários registros de rastreamento**: mais de um registro de rastreamento de envio por pedido
- **Transportadoras incluídas**: URLs de rastreamento já configuradas para as principais transportadoras (FedEx, UPS, USPS, DHL etc.)
- **Transportadoras personalizadas**: transportadoras próprias, com modelos de URL de rastreamento personalizados
- **Integração com e-mails**: os dados de rastreamento entram automaticamente nos e-mails de pedido do WooCommerce
- **Exibição em Minha conta**: os dados de rastreamento aparecem na página de visualização do pedido do cliente
- **Página Pedido recebido**: o rastreamento aparece na página de agradecimento

### Recursos da administração {#admin-features}

- **Painel no pedido**: um painel “Rastreamento de envios” na tela de edição do pedido, abaixo do endereço de entrega (compatível com o HPOS)
- **Página de administração**: uma interface central de gerenciamento, com 4 abas:
  - **Visão geral**: estatísticas e a atividade recente de rastreamento
  - **Transportadoras**: gerencia as transportadoras padrão e as personalizadas
  - **Configurações**: as configurações de e-mail e de exibição
  - **Diagnóstico**: verificações de saúde e ações de manutenção

## Estrutura de arquivos {#file-structure}

```
includes/Modules/ShipmentTracking/
├── ShipmentTrackingModule.php          # Main module entry point
├── Schema/
│   └── DatabaseSchema.php              # Database table schema
├── DTO/
│   └── TrackingEntry.php               # Tracking entry data structure
├── Repository/
│   └── TrackingRepository.php          # CRUD operations for tracking entries
├── Service/
│   ├── ProviderRegistry.php            # Provider management and URL building
│   ├── TrackingService.php             # Business logic
│   └── DiagnosticsService.php          # Health checks
├── Frontend/
│   ├── EmailHandler.php                # Email injection
│   └── AccountHandler.php              # My Account display
├── Admin/
│   └── OrderMetaBox.php                # Order edit screen panel
├── Jobs/
│   └── TrackingCleanupJob.php          # Cleanup orphaned entries
└── Rest/
    └── ShipmentTrackingRest.php        # REST API endpoints
```

## Esquema do banco de dados {#database-schema}

### Tabela: `{prefix}aiowc_shipment_tracking_entries` {#table-prefixaiowc_shipment_tracking_entries}

| Coluna | Tipo | Descrição |
| --- | --- | --- |
| `id` | BIGINT PK | Autoincremento |
| `order_id` | BIGINT | ID do pedido do WC (indexado) |
| `provider_key` | VARCHAR(50) | Slug da transportadora (por exemplo, 'fedex') |
| `provider_name` | VARCHAR(100) | Nome exibido |
| `tracking_number` | VARCHAR(100) | Código de rastreamento |
| `tracking_url` | VARCHAR(500) NULL | URL personalizada (substitui o padrão da transportadora) |
| `shipped_at` | DATETIME NULL | Data de envio |
| `created_at` | DATETIME | Criação do registro |
| `updated_at` | DATETIME | Última alteração |

## Transportadoras padrão {#default-shipping-providers}

| Transportadora | Chave | URL de rastreamento |
| --- | --- | --- |
| FedEx | `fedex` | `https://www.fedex.com/fedextrack/?trknbr={tracking_number}` |
| UPS | `ups` | `https://www.ups.com/track?tracknum={tracking_number}` |
| USPS | `usps` | `https://tools.usps.com/go/TrackConfirmAction?tLabels={tracking_number}` |
| DHL | `dhl` | `https://www.dhl.com/en/express/tracking.html?AWB={tracking_number}` |
| DHL eCommerce | `dhl_ecommerce` | `https://webtrack.dhlecs.com/orders?trackingNumber={tracking_number}` |
| Royal Mail | `royal_mail` | `https://www.royalmail.com/track-your-item#/tracking-results/{tracking_number}` |
| Australia Post | `australia_post` | `https://auspost.com.au/mypost/track/#/details/{tracking_number}` |
| Canada Post | `canada_post` | `https://www.canadapost-postescanada.ca/track-reperage/en#/search?searchFor={tracking_number}` |
| Deutsche Post | `deutsche_post` | `https://www.deutschepost.de/sendung/simpleQuery.html?locale=en_GB&form.sendungsnummer={tracking_number}` |
| Aramex | `aramex` | `https://www.aramex.com/track/shipments?ShipmentNumber={tracking_number}` |

## Endpoints da API REST {#rest-api-endpoints}

Todos os endpoints exigem a capacidade `manage_woocommerce`.

### Configurações {#settings}

| Método | Endpoint | Descrição |
| --- | --- | --- |
| GET | `/aiowc/v1/shipment-tracking/settings` | Lê as configurações do módulo |
| PUT | `/aiowc/v1/shipment-tracking/settings` | Atualiza as configurações |

### Transportadoras {#providers}

| Método | Endpoint | Descrição |
| --- | --- | --- |
| GET | `/aiowc/v1/shipment-tracking/providers` | Lista todas as transportadoras |
| POST | `/aiowc/v1/shipment-tracking/providers` | Acrescenta uma transportadora personalizada |
| PUT | `/aiowc/v1/shipment-tracking/providers/{key}` | Atualiza uma transportadora |
| DELETE | `/aiowc/v1/shipment-tracking/providers/{key}` | Exclui uma transportadora personalizada |
| POST | `/aiowc/v1/shipment-tracking/providers/{key}/toggle` | Liga ou desliga uma transportadora |

### Estatísticas e diagnóstico {#statistics--diagnostics}

| Método | Endpoint | Descrição |
| --- | --- | --- |
| GET | `/aiowc/v1/shipment-tracking/statistics` | Estatísticas da visão geral |
| GET | `/aiowc/v1/shipment-tracking/diagnostics` | Verificação de saúde |
| POST | `/aiowc/v1/shipment-tracking/cleanup` | Dispara a tarefa de limpeza |

### Registros de rastreamento {#tracking-entries}

| Método | Endpoint | Descrição |
| --- | --- | --- |
| GET | `/aiowc/v1/shipment-tracking/orders/{orderId}/entries` | Lê os registros de um pedido |
| POST | `/aiowc/v1/shipment-tracking/orders/{orderId}/entries` | Acrescenta um registro de rastreamento |
| GET | `/aiowc/v1/shipment-tracking/entries/{id}` | Lê um registro |
| PUT | `/aiowc/v1/shipment-tracking/entries/{id}` | Atualiza um registro |
| DELETE | `/aiowc/v1/shipment-tracking/entries/{id}` | Exclui um registro |
| GET | `/aiowc/v1/shipment-tracking/entries/recent` | Lê os registros recentes |

## Configurações {#settings-1}

### Configurações de e-mail {#email-settings}

- **E-mail de pedido concluído**: inclui o rastreamento no e-mail de pedido concluído
- **E-mail de pedido enviado**: inclui o rastreamento no e-mail de pedido enviado (se a situação de enviado for usada)
- **E-mail de pedido em processamento**: inclui o rastreamento no e-mail de pedido em processamento

### Configurações de exibição {#display-settings}

- **Mostrar na visualização do pedido**: mostra o rastreamento na visualização do pedido em Minha conta
- **Mostrar nos e-mails do pedido**: mostra os dados de rastreamento nos e-mails
- **Mostrar o logotipo da transportadora**: mostra os logotipos das transportadoras, quando houver
- **Formato de data**: o formato em que as datas de envio aparecem

## Como usar {#usage}

### Adicionar o rastreamento pela administração {#adding-tracking-from-admin}

1. Vá em WooCommerce > Pedidos
2. Edite um pedido
3. Encontre o painel “Rastreamento de envios” abaixo do endereço de entrega
4. Escolha uma transportadora, digite o código de rastreamento e, se quiser, defina a data de envio
5. Clique em “Adicionar rastreamento”

### Ver o rastreamento como cliente {#viewing-tracking-as-customer}

Os clientes podem ver os dados de rastreamento:

- Nos e-mails de confirmação e de conclusão do pedido
- Na página de agradecimento, depois da finalização da compra
- Em Minha conta > Pedidos > Visualizar

## Hooks do WooCommerce {#woocommerce-hooks}

### Integração com os e-mails {#email-integration}

```php
// Add tracking to order emails
add_action('woocommerce_email_after_order_table', [$this, 'displayTrackingInEmail']);
```

### Integração com a página da conta {#account-page-integration}

```php
// Display on order view page
add_action('woocommerce_order_details_after_order_table', [$this, 'displayTrackingOnOrderView']);

// Display on thank you page
add_action('woocommerce_thankyou', [$this, 'displayTrackingOnThankYou']);
```

## Compatibilidade com o HPOS {#hpos-compatibility}

O módulo é totalmente compatível com o armazenamento de pedidos de alto desempenho do WooCommerce (HPOS):

- Usa `$order->get_meta()` e `$order->update_meta_data()` em vez das funções de post meta
- Usa hooks de ação em vez de `add_meta_box()` na tela de edição do pedido

## Tarefas em segundo plano {#background-jobs}

### Tarefa de limpeza do rastreamento {#tracking-cleanup-job}

- **Hook**: `aiowc_shipment_tracking_cleanup`
- **Agenda**: diária
- **Finalidade**: remove os registros de rastreamento órfãos (os de pedidos excluídos)

## Eventos de observabilidade {#observability-events}

| Evento | Descrição |
| --- | --- |
| `shipment_tracking_page_viewed` | Um administrador abriu a página de rastreamento |
| `shipment_tracking_settings_saved` | As configurações foram atualizadas |
| `shipment_tracking_entry_added` | Um registro de rastreamento foi acrescentado |
| `shipment_tracking_entry_updated` | Um registro de rastreamento foi atualizado |
| `shipment_tracking_entry_deleted` | Um registro de rastreamento foi excluído |
| `shipment_tracking_provider_added` | Uma transportadora personalizada foi acrescentada |
| `shipment_tracking_provider_deleted` | Uma transportadora personalizada foi excluída |
| `shipment_tracking_provider_toggled` | Uma transportadora foi ligada ou desligada |
| `shipment_tracking_cleanup_run` | A tarefa de limpeza foi executada |
| `shipment_tracking_diagnostics_run` | A verificação de diagnóstico foi executada |

## Documentação relacionada {#related-documentation}

- [Arquitetura dos módulos](/reference/architecture)

---
id: reporting
title: "Relatórios e análises avançados"
description: "Gere relatórios de vendas, clientes e estoque além do que o WooCommerce oferece por padrão, guarde snapshots periódicos, exporte um relatório e envie um por e-mail em horários agendados."
keywords:
  - woocommerce reports
  - sales analytics
  - scheduled report email
  - inventory report
format: md
---
## Objetivo {#goal}

Gerar relatórios de vendas, clientes e estoque além do que o WooCommerce mostra por padrão, guardar snapshots periódicos para que as tendências não se percam, exportar um relatório e enviar um por e-mail em horários agendados.

## Nível e liberação {#tier-and-entitlement}

| Campo | Valor |
| --- | --- |
| Nível | Premium |
| Chave de liberação | `reporting` |
| Aba de administração | `reporting` |
| Chave do módulo | `reporting` |
| Prefixo das configurações | `aiowc_rep_` |

Os hooks só são registrados quando `aiowc_module_enabled_reporting` é verdadeiro e a licença permite a liberação `reporting`.

## Relatórios {#reports}

Três serviços produzem os números: `SalesReportService`, `CustomerReportService` e `InventoryReportService`. A camada de exportação reconhece onze tipos de relatório:

| Grupo | Tipos de relatório |
| --- | --- |
| Vendas | `sales_overview`, `revenue_by_period`, `top_products`, `top_categories` |
| Clientes | `new_customers`, `customer_ltv`, `customer_segments` |
| Inventário | `low_stock`, `out_of_stock`, `stock_value`, `stock_movement` |

Os endpoints de vendas e de clientes recebem `start_date`, `end_date` e `group_by`; o endpoint de estoque recebe um `threshold` de estoque.

## Formatos de exportação: o que de fato acontece {#export-formats--what-actually-happens}

`Service/ExportService.php` monta uma tabela HTML para o relatório escolhido e depois:

- Se a classe `TCPDF` estiver disponível, gera um PDF A4 em paisagem a partir desse HTML.
- Se não estiver, devolve o próprio HTML, para que quem fez a exportação o imprima como PDF.

**O TCPDF não é uma dependência deste plugin.** Ele não está no `composer.json` nem na pasta vendor, e o manifesto do módulo registra essa falta como `missing classes: TCPDF`. Então, em uma instalação padrão, uma exportação em PDF devolve um HTML pronto para imprimir, e não um arquivo PDF. Um site que instale o TCPDF por conta própria passa a receber o PDF.

## Configurações {#settings}

Lidas por `ModuleSettings`, com o prefixo `aiowc_rep_`; os padrões ficam em `ReportingModule::DEFAULTS`.

| Configuração | Padrão | Significado |
| --- | --- | --- |
| `snapshot_frequency` | `daily` | Com que frequência um snapshot é tirado |
| `email_reports` | `false` | Se os e-mails de relatório agendados são enviados |
| `default_date_range` | `30` | Quantos dias um relatório cobre quando nenhum intervalo é informado |
| `currency_display` | `symbol` | Se os valores aparecem com o símbolo da moeda ou com o código |
| `cleanup_days` | `90` | A idade a partir da qual os dados de trabalho dos relatórios são apagados |
| `snapshot_retention` | `365` | Por quantos dias os snapshots são guardados |

## Tela de administração {#admin-screen}

Aba de administração `reporting`. Ela mostra os relatórios de vendas, de clientes e de estoque em um intervalo de datas escolhido, gerencia os envios agendados por e-mail e traz o formulário de configurações.

O módulo também acrescenta um cartão **Visão geral da loja** ao Painel do WordPress, registrado pelo `DashboardCardRegistry` compartilhado do plugin. O registro cuida do hook `wp_dashboard_setup` e da verificação de capacidade; o módulo fornece só o cartão.

## Esquema do banco de dados {#database-schema}

Criadas por `Schema/DatabaseSchema.php` na versão de esquema `1.0.0`.

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_report_snapshots` | Snapshots periódicos dos números dos relatórios |
| `{prefix}aiowc_report_schedules` | Os envios agendados de relatórios por e-mail: tipo, frequência, destinatários e formato |

## Endpoints REST {#rest-endpoints}

Namespace `aiowc/v1`. Todas as respostas usam o envelope compartilhado.

### Relatórios {#reports-1}

Permissão: visualizar.

| Método | Caminho | Finalidade | Argumentos obrigatórios |
| --- | --- | --- | --- |
| GET | `/reporting/sales` | Os números de vendas entre `start_date` e `end_date`, agrupados por `group_by` | — |
| GET | `/reporting/customers` | Os números de clientes com os mesmos parâmetros | — |
| GET | `/reporting/inventory` | Os números de estoque para um `threshold` de estoque | — |

### Exportação e agendamentos {#export-and-schedules}

Permissão: gerenciar.

| Método | Caminho | Finalidade | Argumentos obrigatórios |
| --- | --- | --- | --- |
| GET | `/reporting/export` | Exporta um `report_type` em um `format`, com um intervalo de datas opcional | `report_type` |
| GET | `/reporting/schedules` | Lista os envios agendados por e-mail | — |
| POST | `/reporting/schedules` | Cria um agendamento; também aceita `frequency` e `format` | `report_type`, `recipients` |
| DELETE | `/reporting/schedules/{id}` | Exclui um agendamento | — |
| GET | `/reporting/settings` | Lê as configurações | — |
| PUT / PATCH / POST | `/reporting/settings` | Atualiza as configurações | — |

Não há endpoint para atualizar um agendamento existente; para mudar um, é preciso excluí-lo e criá-lo de novo.

## Integração com o WooCommerce e o WordPress {#woocommerce-and-wordpress-integration}

O módulo não registra nenhum hook na loja, nenhum shortcode e nenhum bloco. Ele lê os dados de pedidos e produtos do WooCommerce pelos serviços de relatório e acrescenta o cartão do Painel descrito acima.

## Tarefas em segundo plano {#background-jobs}

As três rodam pelo Action Scheduler, no grupo `aiowc`, em intervalos fixos definidos como constantes nas próprias tarefas, e não como configurações.

| Hook | Intervalo | Finalidade |
| --- | --- | --- |
| `aiowc_report_snapshot` | 6 horas (21.600 s) | Grava uma linha de snapshot |
| `aiowc_report_email` | 1 hora (3.600 s) | Envia os relatórios agendados cujo horário chegou |
| `aiowc_report_cleanup` | 24 horas (86.400 s) | Apaga os snapshots e os dados de trabalho que passaram do prazo de retenção |

A configuração `snapshot_frequency` descreve a frequência pretendida; a recorrência real da tarefa de snapshot é o intervalo fixo de 6 horas acima.

## Limites da licença {#entitlement-limits}

A liberação `reporting` controla o módulo como um todo. O código do módulo não implementa nenhum teto para execuções de relatório, agendamentos ou linhas de snapshot; a retenção é definida por `cleanup_days` e `snapshot_retention`.

## Documentação relacionada {#related-documentation}

- [Arquitetura dos módulos](/reference/architecture)

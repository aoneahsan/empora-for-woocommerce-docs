---
id: tax-advanced
title: "Calculadora de impostos avançada"
description: "Isenção de impostos por cliente, reverse charge na UE com base em um número de IVA em formato válido da UE e um relatório mensal de impostos montado a partir de pedidos reais."
keywords:
  - woocommerce tax
  - eu vat reverse charge
  - vat validation
  - tax report
format: md
---
## Visão geral {#overview}

O módulo Calculadora de impostos avançada acrescenta três coisas que o WooCommerce não faz sozinho: isenção de impostos por cliente, o reverse charge da UE (a autoliquidação do IVA pelo comprador) com base em um número de IVA em formato válido da UE e um relatório mensal de impostos montado a partir de pedidos reais.

Ele também mantém uma tabela própria de regras de imposto por localização e oferece um endpoint de cálculo que as aplica. Esse mecanismo de regras pode ser acessado pela API REST e é usado pelo endpoint de cálculo; ele não substitui as tabelas de alíquotas do próprio WooCommerce no carrinho. Veja [Limitações conhecidas](#known-gaps).

Ele serve para lojas que vendem para outras empresas, ou entre países da UE, em que não se pode cobrar imposto de alguns clientes e a loja precisa de um registro auditável do motivo.

O relatório mensal cobre só impostos. Os números de vendas, clientes e estoque estão em [Relatórios e análises avançados](/modules/reference/reporting).

## Disponibilidade {#availability}

| Item | Valor |
| --- | --- |
| Chave do módulo | `tax-advanced` |
| Nível | Premium |
| Chave de liberação | `tax-advanced` |
| Aba de administração | `tax`, em **Operações** |
| Opção de ativação | `aiowc_module_enabled_tax-advanced` (desligada até ser ligada) |
| Namespace REST | `aiowc/v1` |

Ativar o módulo cria as três tabelas abaixo, grava os valores padrão e agenda a tarefa do relatório. Desativá-lo cancela o agendamento dessa tarefa. Desinstalar apaga as tabelas e a linha de configurações.

`registerHooks()` retorna na hora quando a licença não libera `tax-advanced`, então, em uma loja sem essa liberação, nem os filtros nem as rotas existem.

## Configurações {#settings}

Gravadas na linha de opção única `aiowc_tx_settings`.

| Chave armazenada | Padrão | Significado |
| --- | --- | --- |
| `enable_engine` | `true` | Registra os handlers do carrinho, da finalização da compra e de Minha conta. Desligado, nenhum deles é criado. |
| `eu_reverse_charge` | `false` | Permite o reverse charge para clientes de outro país da UE com um certificado de IVA aprovado. |
| `store_country` | `''` | O código ISO do país da própria loja, usado para decidir o que é “outro país”. Em branco, vale o país base do WooCommerce. |
| `auto_exempt_roles` | `[]` | As funções do WordPress que ficam isentas sem enviar um certificado. |
| `enable_reports` | `true` | Se a tarefa do relatório mensal produz alguma coisa. |

## Tela de administração {#admin-screen}

A aba **Automação de impostos** tem duas subabas.

**Configurações** traz o interruptor do mecanismo de impostos, o do reverse charge da UE e o dos relatórios mensais, o campo do país da loja e um seletor de funções para as isenções automáticas. Ela chama `GET /tax/settings` e `PUT /tax/settings`.

**Certificados de isenção** lista o que os clientes enviaram, com filtro por _Aguardando análise_, _Aprovado_, _Recusado_ ou _Todos_, e aprova ou recusa cada um. Como `GET /tax/certificates` passa a abranger todos os certificados quando o usuário tem `manage_woocommerce`, a mesma rota atende esta tela e a lista do próprio cliente.

## Isenções {#exemptions}

Um cliente fica isento quando uma destas condições é atendida:

1. Uma das funções dele no WordPress está em `auto_exempt_roles`.
2. Existe uma linha de isenção ativa para ele, correspondente à classe de imposto e ao país.

Uma linha de isenção traz um tipo (`permanent` por padrão), um escopo e o valor do escopo, um id de certificado opcional e um vencimento opcional. As isenções são criadas e revogadas por um administrador pela API REST.

## Certificados e reverse charge da UE {#certificates-and-eu-reverse-charge}

O cliente envia um certificado (número do certificado, país, número de IVA, razão social e uma URL de comprovação opcional) pela página **Tax Certificates** em Minha conta ou pela API REST. Ele chega com a situação `pending`, e um administrador o aprova ou recusa.

O reverse charge só vale quando todas as condições abaixo são atendidas, e isso é conferido a cada cálculo:

- `eu_reverse_charge` está ligado;
- o país da loja (`store_country` ou, em branco, o país base do WooCommerce) é um Estado-membro da UE;
- o país do cliente é um Estado-membro da UE e não é o país da loja;
- o cliente tem um certificado **aprovado** para esse país, com um número de IVA em formato válido da UE.

Na finalização da compra, um campo **VAT Number** é acrescentado à seção de cobrança. O valor enviado é gravado no pedido como `_aiowc_tx_vat_number`, e o pedido recebe também a marcação `_aiowc_tx_reverse_charge` quando as condições acima são atendidas.

## Regras de imposto {#tax-rules}

Uma linha de regra traz nome, país, estado e CEP, classe de imposto, alíquota, rótulo, indicadores de composta e de frete, uma prioridade e um indicador de ativa. `TaxCalculationService::calculateTaxForLine()` seleciona as regras ativas para uma localização e uma classe de imposto e as soma: as regras não compostas incidem sobre o preço líquido, e as compostas, sobre o preço líquido mais o imposto acumulado até ali. Uma regra que não vale para o frete é pulada em uma linha de frete. O resultado informa o imposto, as regras aplicadas e se a linha ficou isenta, e por quê.

## Endpoints da API REST {#rest-api-endpoints}

Todas as rotas ficam em `aiowc/v1` e respondem com o envelope `{ success, data, message }`.

| Método | Caminho | Finalidade | Permissão | Argumentos obrigatórios |
| --- | --- | --- | --- | --- |
| POST | `/tax/calculate` | Roda o mecanismo de regras sobre um preço líquido, uma classe de imposto e um endereço. | Leitura aberta, com limite de requisições | – |
| GET | `/tax/rules` | Lista as regras de imposto. | `manage_woocommerce` | – |
| POST | `/tax/rules` | Cria uma regra. | `manage_woocommerce` | `name` |
| PUT / PATCH / POST | `/tax/rules/{id}` | Atualiza uma regra. | `manage_woocommerce` | `id` |
| DELETE | `/tax/rules/{id}` | Exclui uma regra. | `manage_woocommerce` | `id` |
| GET | `/tax/exemptions` | Lista as isenções. | `manage_woocommerce` | – |
| POST | `/tax/exemptions` | Cria uma isenção. | `manage_woocommerce` | `user_id` |
| DELETE | `/tax/exemptions/{id}` | Revoga uma isenção. | `manage_woocommerce` | `id` |
| GET | `/tax/certificates` | Com dois alcances: um administrador recebe todos os certificados, com o nome e o e-mail de quem enviou, filtrados por `status`; qualquer outro usuário logado recebe só os próprios. | Usuário logado | – |
| POST | `/tax/certificates` | Envia um certificado. | Usuário logado | `certificate_number`, `country`, `business_name` |
| POST | `/tax/certificates/{id}/approve` | Aprova um certificado. | `manage_woocommerce` | `id` |
| POST | `/tax/certificates/{id}/reject` | Recusa um certificado, com um `reason` opcional. | `manage_woocommerce` | `id` |
| GET | `/tax/report` | Um relatório mensal para `year` e `month`. | `manage_woocommerce` | – |
| GET | `/tax/settings` | Lê as configurações acima. | `manage_woocommerce` | – |
| PUT / PATCH / POST | `/tax/settings` | Atualiza as configurações acima. | `manage_woocommerce` | – |

## Integração com o WooCommerce {#woocommerce-integration}

Registrados só quando `enable_engine` está ligado.

| Hook | O que o módulo faz |
| --- | --- |
| `woocommerce_product_get_tax_class` | Devolve uma classe de imposto vazia para um cliente logado isento. |
| `woocommerce_calc_taxes` | Devolve `false` para um cliente logado isento, então o WooCommerce não calcula imposto nenhum. |
| `woocommerce_checkout_fields` | Acrescenta o campo de cobrança **VAT Number**, com prioridade 125. |
| `woocommerce_checkout_create_order` | Grava o número de IVA e, quando se aplica, a marcação de reverse charge. |
| `woocommerce_account_menu_items` | Acrescenta **Tax Certificates** a Minha conta, depois de **Pedidos**. |
| `woocommerce_account_aiowc-tax-certificates_endpoint` | Mostra a página de certificados; o POST dela tem o nonce verificado. |

O relatório mensal lê os pedidos por `wc_get_orders()` e pela API `WC_Order`, então funciona certo nos dois modos de armazenamento de pedidos, inclusive o HPOS. Ele lê um número limitado de pedidos por relatório, e o resultado registra quando esse limite foi atingido.

## Esquema do banco de dados {#database-schema}

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_tax_rules` | As regras por localização: país, estado, CEP, classe de imposto, alíquota, rótulo, indicadores de composta e de frete, prioridade. |
| `{prefix}aiowc_tax_exemptions` | As isenções por usuário: tipo, escopo, valor do escopo, id do certificado, vencimento. |
| `{prefix}aiowc_tax_certificates` | Os certificados enviados: número (único), país, número de IVA, razão social, URL de comprovação, situação, vencimento. |

## Tarefas em segundo plano {#background-jobs}

| Hook | Intervalo | O que faz |
| --- | --- | --- |
| `aiowc_tax_reports_generate` | `monthly` (um intervalo de 30 dias que o módulo registra) | Reúne os pedidos do mês anterior em `aiowc_tx_report_YYYY_MM` e dispara `aiowc_tax_report_ready`. Não faz nada quando `enable_reports` está desligado. |

## Hooks de ação para integradores {#action-hooks-for-integrators}

| Hook | Disparado quando |
| --- | --- |
| `aiowc_tax_certificate_submitted` | Um cliente envia um certificado. |
| `aiowc_tax_certificate_approved` | Um certificado é aprovado. |
| `aiowc_tax_certificate_rejected` | Um certificado é recusado, com o motivo. |
| `aiowc_tax_report_ready` | Um relatório mensal foi gravado. |

## Limites da licença {#entitlement-limits}

`tax-advanced` é liberado por inteiro ou não é liberado, sem teto numérico. O único limite do módulo é o número de pedidos que um relatório mensal lê, e o resultado do relatório informa esse limite, em vez de escondê-lo.

## Limitações conhecidas {#known-gaps}

- **A tabela de regras não define os totais do carrinho do WooCommerce.** `CalcHandler` só retira o imposto dos clientes isentos; ele não injeta as alíquotas do próprio módulo no cálculo do WooCommerce, então a loja continua mantendo as alíquotas nas tabelas de impostos padrão do WooCommerce. O mecanismo de regras responde a `POST /tax/calculate` e a nada mais.
- Não há tela de administração para a tabela de regras. As regras só podem ser criadas, editadas e excluídas pela API REST.
- Os números de IVA são conferidos só quanto ao **formato**. Nada valida um número no VIES nem em qualquer outro cadastro.
- Os relatórios mensais são gravados em uma linha de opção por mês (`aiowc_tx_report_YYYY_MM`), sem um índice do que existe; `GET /tax/report` precisa receber um ano e um mês específicos.

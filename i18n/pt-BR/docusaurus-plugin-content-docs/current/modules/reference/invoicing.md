---
id: invoicing
title: "Faturas em PDF e romaneios"
description: "Numere e guarde uma fatura ou um romaneio para cada pedido do WooCommerce a partir de um modelo, com um link para o cliente nos e-mails do pedido e em Minha conta."
keywords:
  - woocommerce pdf invoice
  - packing slip
  - invoice numbering
  - order documents
format: md
---
## Visão geral {#overview}

O módulo de faturas numera e guarda os documentos de um pedido (uma fatura, uma nota de crédito, um romaneio ou uma nota de entrega), montados a partir de um template, e dá ao cliente um link para a fatura nos e-mails do pedido e em Minha conta. A equipe da loja gera, lista, visualiza e exclui os documentos na tela de administração.

Ele serve para lojas que precisam de um documento numerado por pedido, com os dados da própria empresa, o número de identificação fiscal e o layout dela.

## O que o módulo gera {#what-the-module-produces}

O documento abre como **PDF**, criado no seu próprio servidor com o Dompdf, que vem com a edição premium. Os clientes o abrem em Minha conta e nos e-mails do pedido; a equipe, na aba Faturas e na tela do pedido. Ele mostra o logotipo, o endereço e o número fiscal da loja, os itens, o frete, os impostos e o total, e a data de emissão.

Um documento com texto em árabe, urdu, hebraico, hindi ou outra escrita da Índia, tailandês, chinês, japonês ou coreano abre como página da web, porque as fontes do PDF não compõem essas escritas corretamente. O navegador imprime ou salva em PDF com as letras certas.

Uma cópia em HTML de cada documento fica em `wp-content/uploads/aiowc-invoices/`. A pasta é fechada por um arquivo `.htaccess`, e os nomes dos arquivos não podem ser adivinhados, então as cópias continuam privadas também nos servidores que ignoram o `.htaccess`.

## Disponibilidade {#availability}

| Item | Valor |
| --- | --- |
| Chave do módulo | `invoicing` |
| Nível | Premium |
| Chave de liberação | `invoicing` |
| Aba de administração | `invoicing`, em **Operações** |
| Opção de ativação | `aiowc_module_enabled_invoicing` (desligada até ser ligada) |
| Namespace REST | `aiowc/v1` |

Ativar o módulo cria as duas tabelas abaixo, grava os valores padrão e agenda as duas tarefas.

## Configurações {#settings}

Gravadas na linha de opção única `aiowc_inv_settings`; as opções antigas separadas por chave, `aiowc_inv_<key>`, são migradas na primeira leitura.

| Nome na API | Chave armazenada | Padrão | Significado |
| --- | --- | --- | --- |
| `companyName` | `company_name` | o título do site | O nome da empresa impresso no documento. |
| `companyAddress` | `company_address` | vazio | O bloco de endereço da empresa. |
| `companyLogoUrl` | `company_logo_url` | vazio | O logotipo mostrado no documento. |
| `taxNumber` | `tax_number` | vazio | O número de identificação fiscal ou de VAT. |
| `invoicePrefix` | `invoice_prefix` | `INV-` | O prefixo dos números gerados. |
| `nextInvoiceNumber` | `next_invoice_number` | `1` | O próximo número da sequência. |
| `templateId` | `template_id` | `0` | Um template seu, da tabela de templates; `0` é o documento que já vem pronto. |
| `autoAttachEmail` | `auto_attach_email` | `true` | Se um link para a fatura é acrescentado aos e-mails de pedido do cliente. |
| `paperSize` | `paper_size` | `a4` | Tamanho do papel do PDF: A4 ou US Letter. |

## Telas de administração {#admin-screens}

A aba **Faturas** tem duas subabas:

| Subaba | O que oferece |
| --- | --- |
| **Faturas** | A lista de faturas com os filtros, a geração para um pedido, a visualização e a exclusão. |
| **Configurações** | Um formulário com os dados da empresa, a numeração e as configurações de e-mail acima. |

A tela do pedido no WooCommerce também tem um quadro de faturas. Ele lista os documentos do pedido, abre cada um e gera qualquer um dos quatro tipos.

## Endpoints da API REST {#rest-api-endpoints}

Todas as rotas ficam em `aiowc/v1`. “Gerenciar” significa `manage_woocommerce` mais um nonce REST nas requisições autenticadas por cookie.

| Método | Caminho | Finalidade | Argumentos obrigatórios | Permissão |
| --- | --- | --- | --- | --- |
| POST | `/invoicing/generate` | Gera um documento para um pedido; `type` escolhe entre fatura, nota de crédito, romaneio e nota de entrega. | `order_id` | Gerenciar |
| GET | `/invoicing/invoices` | Lista os documentos; aceita `page`, `per_page`, `type`, `status`, `order_id`, `search`. | – | Gerenciar |
| GET | `/invoicing/invoices/{id}` | Lê o registro de um documento. | `id` | Gerenciar |
| DELETE | `/invoicing/invoices/{id}` | Exclui o registro e o arquivo guardado. | `id` | Gerenciar |
| GET | `/invoicing/invoices/{id}/download` | Devolve o documento: `html`, e `pdf` em base64, ou `null` quando ele abre como página da web. | `id` | Veja abaixo |
| GET | `/invoicing/overview` | As contagens da visão geral da administração. | – | Gerenciar |
| GET | `/invoicing/settings` | Lê as configurações acima. | – | Gerenciar |
| PUT / PATCH / POST | `/invoicing/settings` | Atualiza as configurações acima. | – | Gerenciar |

A rota de download tem a própria verificação: um usuário com `manage_woocommerce` tem acesso; fora isso, quem chama precisa estar logado, a fatura precisa existir e o pedido dela precisa ser de quem chama. Uma chamada anônima é recusada com 401, uma fatura inexistente com 404 e uma fatura do pedido de outra pessoa com 403.

## Integração com o WooCommerce {#woocommerce-integration}

| Hook | O que o módulo faz |
| --- | --- |
| `woocommerce_email_after_order_table` | Acrescenta um link para a fatura aos e-mails de pedido do cliente, tanto em HTML quanto em texto simples. |
| `woocommerce_my_account_my_orders_actions` | Acrescenta um botão de ação de fatura à lista de pedidos de Minha conta. |
| `woocommerce_order_details_after_order_table` | Mostra uma seção de download da fatura na página de detalhes do pedido, só para o próprio cliente do pedido. |
| `template_redirect` | Serve `?aiowc_invoice=<id>&key=<order key>`. |

O link no e-mail só é acrescentado quando `autoAttachEmail` está ligado, só nas mensagens para o cliente (nunca na cópia do administrador) e só nos e-mails ao cliente de pedido concluído, pedido em processamento, fatura e pedido aguardando. Ele aponta para o primeiro documento não cancelado do tipo `invoice` daquele pedido.

O caminho público de visualização recebe o id da fatura e a chave do pedido do WooCommerce. A chave do pedido funciona como credencial e é comparada com `hash_equals`; quem tem `manage_woocommerce` ou é o próprio cliente do pedido tem acesso. Uma fatura ou um pedido que não existe dá 404.

## Esquema do banco de dados {#database-schema}

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_invoices` | Uma linha por documento: pedido, número, tipo, situação, caminho do arquivo guardado, total, total de impostos, moeda, data de emissão. |
| `{prefix}aiowc_invoice_templates` | Os templates de documento. |

## Tarefas em segundo plano {#background-jobs}

As duas são ações recorrentes do Action Scheduler, no grupo `aiowc-invoicing`.

| Hook | Intervalo | O que faz |
| --- | --- | --- |
| `aiowc_invoice_cleanup` | Semanal | Exclui os documentos com mais de 365 dias. O prazo de retenção é fixo na tarefa, e não uma configuração. |
| `aiowc_invoice_number_reset` | Diária | Uma vez por ano civil, coloca o novo ano antes do prefixo das faturas e volta o próximo número para 1. |

A fatura é gerada automaticamente quando um pedido passa para processando ou concluído, a menos que ele já tenha uma. Isso segue a configuração `autoAttachEmail`: com ela desligada, as faturas só são feitas quando alguém pede.

## Limites da licença {#entitlement-limits}

`invoicing` é liberado por inteiro ou não é liberado, sem limite do lado da licença para o número de documentos. A retenção é limitada pelos 365 dias fixos da tarefa de limpeza.

## Verificação de saúde {#health-check}

O módulo informa um aviso quando as tabelas dele estão faltando, quando o WooCommerce está inativo ou quando não é possível gravar no diretório onde as faturas ficam guardadas; fora isso, informa que está funcionando normalmente.

---
id: barcode
title: "Código de barras e SKU"
description: "Guarde um código de barras em cada produto e variação do WooCommerce, gere em segundo plano os que faltam e ache um produto a partir de um código lido."
keywords:
  - woocommerce barcode
  - sku management
  - barcode lookup
  - product labels
format: md
---
## Visão geral {#overview}

O módulo Código de barras dá a cada produto e variação um valor de código de barras guardado, gera os que faltam em segundo plano, encontra um produto a partir de um código lido e monta os dados de uma etiqueta para impressão.

Ele serve para lojas que separam e embalam o próprio estoque e querem um código que possam ler para chegar ao produto. O módulo guarda e resolve os _valores_ dos códigos de barras; desenhar as barras e imprimir a folha fica a cargo do cliente que usa os dados de impressão.

## Disponibilidade {#availability}

| Item | Valor |
| --- | --- |
| Chave do módulo | `barcode` |
| Nível | Premium |
| Chave de liberação | `barcode` |
| Aba de administração | `barcode`, em **Operações** |
| Opção de ativação | `aiowc_module_enabled_barcode` (desligada até ser ligada) |
| Namespace REST | `aiowc/v1` |

Ativar o módulo cria a tabela dele, grava os padrões e agenda a tarefa que gera os códigos que faltam; desativá-lo cancela o agendamento da tarefa.

## Simbologias aceitas {#supported-symbologies}

| Valor | Simbologia |
| --- | --- |
| `code128` | Code 128. Gerado com um prefixo, uma semente numérica e um sufixo alfanumérico aleatório. |
| `ean13` | EAN-13, montado com um prefixo pseudoaleatório de 200 a 299 (a faixa de uso interno) e um dígito verificador. |
| `upc-a` | UPC-A, montado a partir da semente, com um dígito verificador. |
| `code39` | Code 39, semente mais um sufixo alfanumérico aleatório. |

Os valores EAN-13 e UPC-A gerados são códigos internos: são bem formados e têm um dígito verificador válido, mas não estão registrados na GS1 e não servem como identificadores de varejo fora da loja.

A geração é idempotente. Se o produto ou a variação já tem uma linha, o valor existente é devolvido sem mudança. Um valor novo que colida com uma linha existente é montado de novo, em até cinco tentativas.

## Configurações {#settings}

Gravadas na linha de opção única `aiowc_bc_settings`; as opções antigas separadas por chave, `aiowc_bc_<key>`, são migradas na primeira leitura.

| Chave armazenada | Padrão | Significado |
| --- | --- | --- |
| `enable_barcodes` | `true` | Lida e gravada pelas rotas de configuração e mostrada no formulário de administração. |
| `barcode_type` | `code128` | Simbologia usada quando um código de barras é gerado na página do produto, em massa ou pela tarefa. |
| `auto_generate` | `true` | Se a tarefa em segundo plano preenche os códigos de barras que faltam. |
| `include_variations` | `true` | Se a tarefa também gera códigos para as variações de um produto variável. |

`enable_barcodes` é gravada e devolvida, mas nenhum trecho do código a lê: o campo do produto, as rotas REST e a tarefa rodam qualquer que seja o valor dela. Hoje, desligá-la não desativa nada.

## Tela de administração {#admin-screen}

A aba **Código de barras** tem três cartões:

- **Configurações**: um formulário com as quatro configurações acima, validado no navegador e salvo pela rota de configurações.
- **Gerar para um produto**: gera e guarda um código de barras para um produto ou uma variação.
- **Consultar um código**: encontra o produto a que um código pertence.

## Tela de edição do produto {#product-edit-screen}

No painel de dados do produto do WooCommerce, o módulo acrescenta à aba **Inventário** uma seleção de tipo de código de barras e um campo para o valor, com um botão Gerar ao lado do campo. O valor tem no máximo 64 caracteres, e o salvamento confere o próprio nonce.

| Hook | O que o módulo faz |
| --- | --- |
| `woocommerce_product_options_inventory_product_data` | Mostra os campos de tipo e de valor do código de barras. |
| `woocommerce_process_product_meta` | Salva o código de barras enviado. |

## Endpoints da API REST {#rest-api-endpoints}

Todas as rotas ficam em `aiowc/v1` e exigem `manage_woocommerce`, mais um nonce REST nas requisições autenticadas por cookie. O módulo não tem nenhuma rota pública: ler um código é uma ação autenticada da equipe, não do cliente.

| Método | Caminho | Finalidade | Argumentos obrigatórios |
| --- | --- | --- | --- |
| POST | `/barcodes/generate` | Gera e guarda um código de barras; aceita `variation_id` e `type`. | `product_id` |
| GET | `/barcodes/lookup` | Encontra um código de barras por `sku` ou por `value`. | – |
| POST | `/barcodes/scan` | Resolve um código lido para o produto, a variação, o SKU, o nome e a situação do estoque. | `value` |
| POST | `/barcodes/print` | Monta os dados de uma etiqueta; `layout` é um destes: `4x6`, `2x1`, `3x2`, `a4-sheet`, com padrão `4x6`. | `ids` |
| GET | `/barcodes/settings` | Lê as configurações acima. | – |
| PUT / PATCH / POST | `/barcodes/settings` | Atualiza as configurações acima. | – |

`POST /barcodes/print` devolve o layout escolhido e, para cada id pedido, o valor do código de barras, o tipo dele, o nome do produto e o SKU. Não devolve nenhuma imagem nem PDF.

## Esquema do banco de dados {#database-schema}

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_barcodes` | Uma linha por produto ou variação: o valor do código de barras, o tipo e os ids a que ele pertence. |

## Tarefas em segundo plano {#background-jobs}

| Hook | Agenda | O que faz |
| --- | --- | --- |
| `aiowc_barcodes_generate_missing` | Diária | Retorna na hora quando `auto_generate` está desligado. Fora isso, gera códigos para até 200 produtos que não têm um e, quando `include_variations` está ligado, para até 200 variações por produto variável. As falhas vão para o log, sem interromper a tarefa. |

## Limites da licença {#entitlement-limits}

`barcode` é liberado por inteiro ou não é liberado, sem cota por código. O único limite é o tamanho de lote da tarefa: 200 por execução.

## Verificação de saúde {#health-check}

O módulo informa um aviso quando a tabela dele está faltando ou o WooCommerce está inativo; fora isso, informa que está funcionando normalmente.

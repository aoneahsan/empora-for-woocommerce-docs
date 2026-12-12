---
id: import-export
title: "Importação e exportação de produtos"
description: "Leve produtos para dentro e para fora como CSV ou XML em tarefas por lotes: os campos básicos no plano gratuito e todos os campos, com variações, em um plano pago, com validação por linha, um registro e mapeamentos de colunas reutilizáveis."
keywords:
  - woocommerce product import
  - csv export
  - xml product feed
  - catalogue migration
format: md
---
## Visão geral {#overview}

O módulo Importação e exportação de produtos leva produtos para dentro e para fora de uma loja como CSV ou XML. Um envio de arquivo vira uma tarefa; a tarefa é processada em lotes, e cada linha é validada e gravada pela API de produtos do WooCommerce, com um registro por linha. Os mapeamentos de colunas podem ser detectados a partir dos próprios cabeçalhos do arquivo e salvos para reutilização.

Ele serve para migrar catálogos e fazer manutenção em massa: trazer o feed de um fornecedor, tirar uma cópia do catálogo, levar um catálogo para outra loja e repetir qualquer uma dessas coisas sem descrever as colunas de novo a cada vez.

## O que cada plano transfere {#what-each-plan-moves}

| | Plano Free e versão do WordPress.org | Qualquer plano pago, versão premium |
| --- | --- | --- |
| Campos | 12: `id`, `type`, `sku`, `name`, `status`, `short_description`, `description`, `regular_price`, `sale_price`, `stock_quantity`, `stock_status`, `categories` | Todos os 50, abaixo |
| Variações | Não são exportadas | Uma linha para cada, logo depois do produto pai |
| Produtos exportados | Todas as situações, exceto lixeira: publicado, agendado, rascunho, pendente e privado | Igual |
| Uma coluna de importação fora do plano | Ignorada; a linha é salva mesmo assim | Lida |
| Execuções por mês | Sem limite | Sem limite |

Os 50 campos, na ordem em que uma exportação os grava: `id`, `type`, `sku`, `global_unique_id` (GTIN, UPC, EAN ou ISBN, no WooCommerce 9.2 ou mais recente), `name`, `slug`, `parent`, `status`, `featured`, `catalog_visibility`, `short_description`, `description`, `regular_price`, `sale_price`, `date_on_sale_from`, `date_on_sale_to`, `tax_status`, `tax_class`, `manage_stock`, `stock_quantity`, `stock_status`, `low_stock_amount`, `backorders`, `sold_individually`, `virtual`, `downloadable`, `downloads`, `download_limit`, `download_expiry`, `weight`, `length`, `width`, `height`, `shipping_class`, `categories`, `tags`, `brands`, `images`, `attributes`, `default_attributes`, `upsells`, `cross_sells`, `grouped_products`, `product_url`, `button_text`, `purchase_note`, `reviews_allowed`, `menu_order`, `date_created`, `meta`.

Como os campos mais difíceis são escritos, para que um arquivo possa ser preparado à mão:

- **Produtos vinculados** (`parent`, `upsells`, `cross_sells`, `grouped_products`) pelo SKU, ou `id:123` para um produto sem SKU. Um vínculo com um produto que a loja ainda não tem é ignorado, então mantenha os produtos pai acima das variações.
- **Categorias** como caminhos, `Clothing > Shirts`; uma categoria que falta é criada sob a categoria pai certa.
- **Atributos** em JSON: uma lista de `{name, taxonomy, options, visible, variation}` em um produto e um objeto de atributo para valor em uma variação (`{"pa_colour": "red"}`). Um atributo global que a loja não tem é criado.
- **Downloads** como uma lista JSON de `{name, file}`; o WooCommerce continua conferindo cada arquivo com as pastas de download aprovadas dele.
- **Campos personalizados** (`meta`) como um objeto JSON. As chaves que começam com sublinhado guardam o estado interno de outros plugins e não são exportadas nem importadas.
- **Campos de sim/não** como `yes` ou `no`; datas em ISO 8601.

A contagem de vendas e as notas não são transferidas: elas descrevem pedidos e avaliações, e não o produto.

## Disponibilidade {#availability}

| Item | Valor |
| --- | --- |
| Chave do módulo | `import_export` |
| Nível | Free (os campos básicos); um plano pago transfere todos os campos |
| Chave de liberação | `import_export` |
| Aba de administração | `import-export`, em **Operações** |
| Opção de ativação | `aiowc_module_enabled_import_export` (desligada até ser ligada) |
| Namespace REST | `aiowc/v1` |

Ativar o módulo cria as três tabelas abaixo, grava a linha de configurações e agenda a tarefa de limpeza.

## Configurações {#settings}

Gravadas na linha de opção `aiowc_ie_settings`.

| Chave | Padrão | Significado |
| --- | --- | --- |
| `default_format` | `csv` | O formato oferecido primeiro. |
| `batch_size` | `50` | Linhas processadas por lote, tanto pela tarefa quanto pela rota de processamento. |
| `enable_scheduled_imports` | `false` | Indicador gravado. Nenhum caminho de importação agendada o lê nesta versão. |
| `import_images` | `true` | Se uma importação busca as imagens dos produtos. |
| `update_existing` | `true` | Se um produto correspondente é atualizado em vez de ignorado. |
| `export_fields` | `id`, `name`, `sku`, `regular_price`, `sale_price`, `stock_quantity`, `categories` | Os campos que uma exportação inclui por padrão. |

## Formatos e arquivos {#formats-and-files}

Os envios só são aceitos com extensão `.csv` ou `.xml`; qualquer outra coisa é recusada. As exportações são gravadas como `export-<jobId>-<hash>.<format>`, também em CSV ou XML, em uma pasta de uploads protegida; o hash impede que o nome seja adivinhado em um servidor que ignora o `.htaccess`.

## Como uma tarefa roda {#how-a-job-runs}

1. `POST /import-export/import` envia e valida o arquivo, conta as linhas e cria uma linha de tarefa com o formato, o caminho, o total de linhas, o mapeamento de colunas e as opções.
2. `POST /import-export/jobs/{id}/process` processa um lote de `batch_size` linhas e devolve o novo estado da tarefa.
3. O primeiro lote é agendado quando a tarefa é criada e, enquanto o estado ainda for `processing`, a tarefa em segundo plano se reagenda para o lote seguinte, então uma tarefa termina sem que a tela de administração precise ficar aberta.
4. `GET /import-export/jobs/{id}` informa o progresso; `GET /import-export/jobs/{id}/logs` devolve o registro por linha; `GET /import-export/jobs/{id}/download` devolve uma exportação concluída.

As exportações seguem o mesmo formato, por `POST /import-export/export`.

## Mapeamentos {#mappings}

`POST /import-export/detect-mapping` lê os cabeçalhos de um arquivo e propõe um mapeamento para os campos de produto. Um mapeamento pode ser salvo, listado e excluído, então o mesmo arquivo de fornecedor pode ser importado de novo sem refazer o trabalho com as colunas.

## Tela de administração {#admin-screen}

A aba **Importação/exportação** conduz o fluxo inteiro: enviar um arquivo, revisar o mapeamento detectado, iniciar uma importação ou uma exportação, acompanhar a lista de tarefas e gerenciar os mapeamentos salvos e as configurações.

## Endpoints da API REST {#rest-api-endpoints}

Todas as rotas ficam em `aiowc/v1` e exigem `manage_woocommerce`, além de um nonce REST nas requisições autenticadas por cookie. Assim como as rotas de edição em massa, estas devolvem o conteúdo diretamente, e não dentro do envelope de resposta comum.

| Método | Caminho | Finalidade |
| --- | --- | --- |
| POST | `/import-export/import` | Envia um arquivo e cria uma tarefa de importação. O arquivo vai como `file`. |
| POST | `/import-export/export` | Cria uma tarefa de exportação. |
| POST | `/import-export/detect-mapping` | Propõe um mapeamento de colunas a partir dos cabeçalhos de um arquivo. |
| GET | `/import-export/fields` | Os campos de produto disponíveis para mapear ou exportar. |
| GET | `/import-export/jobs` | Lista as tarefas. |
| GET | `/import-export/jobs/{id}` | Lê a situação e o progresso de uma tarefa. |
| POST | `/import-export/jobs/{id}/process` | Processa o próximo lote dessa tarefa. |
| GET | `/import-export/jobs/{id}/logs` | O registro por linha dessa tarefa. |
| GET | `/import-export/jobs/{id}/download` | Baixa uma exportação concluída. |
| GET | `/import-export/mappings` | Lista os mapeamentos salvos. |
| POST | `/import-export/mappings` | Salva um mapeamento. |
| DELETE | `/import-export/mappings/{id}` | Exclui um mapeamento. |
| GET | `/import-export/settings` | Lê as configurações acima. |
| POST | `/import-export/settings` | Atualiza as configurações acima. |

Nenhuma dessas rotas declara argumentos individuais; os dados são lidos do corpo JSON, da query string ou do arquivo enviado.

## Integração com o WooCommerce {#woocommerce-integration}

O módulo não registra nenhum hook na loja, nenhum shortcode e nenhum bloco. Os produtos são lidos e gravados pela API de produtos do WooCommerce, então uma importação respeita a validação do próprio WooCommerce, e uma exportação reflete o que o WooCommerce informa, e não linhas cruas do banco de dados.

## Esquema do banco de dados {#database-schema}

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_import_jobs` | As tarefas: tipo, formato, caminho do arquivo, linhas totais e processadas, mapeamento, opções e situação. |
| `{prefix}aiowc_import_mappings` | Os mapeamentos de colunas salvos. |
| `{prefix}aiowc_import_logs` | Uma linha para cada linha processada, com o resultado. |

## Tarefas em segundo plano {#background-jobs}

| Hook | Frequência | O que faz |
| --- | --- | --- |
| `aiowc_ie_process_import` | Ação única, que se repete sozinha | Processa um lote de importação e se reagenda enquanto a tarefa ainda está em processamento. |
| `aiowc_ie_process_export` | Ação única, que se repete sozinha | O mesmo para as exportações. |
| `aiowc_ie_cleanup` | Diária | Exclui os arquivos enviados e exportados com mais de 7 dias e as linhas de registro com mais de 30 dias. As duas idades são fixas na tarefa, e não configurações. |

## Limites da licença {#entitlement-limits}

`import_export` está liberado em todos os planos, e nenhum plano limita quantas execuções ele faz; o único limite de uma tarefa é `batch_size` por lote. O que o plano decide é o conjunto de campos da tabela acima.

## Verificação de saúde {#health-check}

O módulo informa um aviso quando as tabelas dele estão faltando; fora isso, informa que está funcionando normalmente.

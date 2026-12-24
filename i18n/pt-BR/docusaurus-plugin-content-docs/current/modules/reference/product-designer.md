---
id: product-designer
title: "Personalizador de produtos"
description: "Os clientes colocam texto e imagens nas áreas de impressão que você define. A arte vai do carrinho ao pedido com uma prévia e um arquivo de produção no seu site."
keywords:
  - woocommerce product designer
  - product personalisation
  - custom t-shirt designer
  - print areas
format: md
---
## Visão geral {#overview}

O módulo Personalizador de produtos permite que o cliente personalize um produto, com textos e imagens
colocados dentro das áreas de impressão que você define, antes de adicioná-lo ao carrinho. O design é salvo
com uma imagem de prévia, acompanha o item do carrinho até o pedido e aparece na tela do pedido, com a prévia e
o arquivo de produção para você baixar.

Os arquivos ficam no seu próprio site, na pasta de uploads do WordPress. Nada é enviado a um serviço de
armazenamento externo.

É um módulo premium. Ative-o em **Empora → Módulos** quando a sua licença incluir `product-designer`;
ao ser ativado, ele cria as duas tabelas e agenda a tarefa diária de limpeza.

## Disponibilidade {#availability}

| Item | Valor |
| --- | --- |
| Chave do módulo | `product-designer` |
| Nível | Premium — plano mínimo **Business** |
| Chave de liberação | `product-designer` |
| Opção de ativação | `aiowc_module_enabled_product-designer` (desligada até ser ativada) |
| Namespace REST | `aiowc/v1` |

## Templates de produto {#product-templates}

O personalizador é ligado produto a produto, pelo template de cada produto.

| Campo do template | Valores |
| --- | --- |
| Ativado | Mostra o personalizador neste produto. |
| Obrigatório | O produto não pode ser adicionado ao carrinho sem um design. |
| Áreas de impressão | De 1 a 10 áreas, cada uma com nome, posição na imagem do produto e largura e altura impressas. |
| Fontes | Até 20 fontes que os clientes podem usar. |
| Cores de tinta | Até 50 cores que os clientes podem usar. |
| Envios de arquivo | De 0 a 20 imagens por design; tipos permitidos `png`, `jpg` e `svg` (PNG e JPG por padrão); de 1 a 50 MB cada (10 por padrão). |
| Nitidez mínima | De 300 a 10.000 px (1.500 por padrão). Um envio menor é aceito, com um aviso de que a impressão pode sair sem nitidez. |
| Formato de produção | `png300` (padrão), `pdf` ou `svg`, registrado no template. Hoje o arquivo de produção é salvo como PNG. |

Um design só pode ter camadas de texto e camadas de imagem. Uma camada de imagem só pode apontar para um
arquivo que o próprio módulo guardou, nunca para uma URL externa, e toda posição é mantida dentro da área de
impressão correspondente.

:::note Envios de SVG
O SVG fica desligado, a menos que um template o permita. Quando é permitido, cada SVG é reconstruído a partir
de uma lista de elementos e atributos de desenho seguros: scripts, handlers de eventos, conteúdo incorporado e
links externos são removidos, e um arquivo que não pode ser reduzido a essa forma segura é recusado.
:::

## Configurações {#settings}

Gravadas na linha de opção única `aiowc_pd_settings`.

| Chave | Padrão | O que faz |
| --- | --- | --- |
| `max_design_kb` | `200` | O maior design salvo (de 10 a 2.048 KB). |
| `max_preview_kb` | `2048` | A maior imagem de prévia (de 100 a 8.192 KB). |
| `max_layers` | `50` | Camadas por design (de 1 a 200). |
| `draft_retention_days` | `30` | Designs que nunca foram pedidos e envios que nenhum pedido usa são excluídos depois desse prazo (de 1 a 365 dias). |
| `ordered_upload_retention` | `90d` | Os arquivos enviados pelo cliente em um pedido são excluídos `90d` ou `1y` depois que o pedido é concluído, ou mantidos (`never`). O design e o arquivo de produção dele são sempre mantidos. |

A resposta das configurações também informa onde os arquivos ficam guardados: `uploads`.

## Onde os arquivos ficam {#where-files-are-kept}

Os arquivos são salvos em `wp-content/uploads/aiowc-designs/`, em pastas de ano e mês, com nomes aleatórios de
32 caracteres, um `.htaccess` que bloqueia requisições diretas no Apache e um `index.php` vazio.

:::caution Servidores que ignoram o .htaccess
No nginx e em outros servidores que ignoram o `.htaccess`, o nome aleatório do arquivo é a única coisa que
impede um download direto. Acrescente uma regra que negue o acesso direto a `wp-content/uploads/aiowc-designs/`.
Os administradores baixam os arquivos por rotas REST autenticadas, e os caminhos dos arquivos nunca são
mostrados aos clientes.
:::

## Endpoints da API REST {#rest-api-endpoints}

| Método | Caminho | Quem | Finalidade |
| --- | --- | --- | --- |
| POST | `/product-designer/designs` | Loja, inclusive visitantes sem conta | Salva um design com a prévia; devolve uma chave de design. |
| POST | `/product-designer/uploads` | Loja, inclusive visitantes sem conta | Envia uma imagem; devolve a chave, o tamanho, o DPI efetivo e os avisos, se houver. |
| GET | `/product-designer/uploads/{key}` | Loja, inclusive visitantes sem conta | Lê uma imagem enviada a partir da chave dela. |
| GET | `/product-designer/products/{id}/template` | Administrador | Lê o template de um produto. |
| PUT / PATCH / POST | `/product-designer/products/{id}/template` | Administrador | Salva o template de um produto. |
| GET | `/product-designer/products` | Administrador | Produtos que podem ser personalizados. |
| GET | `/product-designer/orders` | Administrador | Pedidos que contêm designs. |
| POST | `/product-designer/designs/{key}/production/retry` | Administrador | Refaz os arquivos de impressão de um design. |
| GET | `/product-designer/orders/{order_id}/designs` | Administrador | Os designs de um pedido. |
| GET | `/product-designer/designs/{key}/preview` | Administrador | Baixa a imagem de prévia. |
| GET | `/product-designer/designs/{key}/production` | Administrador | Baixa o arquivo de produção. |
| GET | `/product-designer/settings` | Administrador | Lê as configurações. |
| PUT / PATCH / POST | `/product-designer/settings` | Administrador | Atualiza as configurações. |

As duas rotas da loja exigem o nonce REST do WordPress e têm limite de requisições por endereço IP.

## Esquema do banco de dados {#database-schema}

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_product_designs` | Uma linha por design: a chave, o produto, o cliente, os dados do design, os caminhos dos arquivos, o pedido e a situação. |
| `{prefix}aiowc_product_design_uploads` | Uma linha por arquivo enviado pelo cliente: a chave, o dono, o tipo, o tamanho e o caminho do arquivo. |

## Integração com o WooCommerce {#woocommerce-integration}

- A configuração do personalizador só é carregada nos produtos em que ele está ativado; todas as outras páginas
  ficam como estão.
- Adicionar ao carrinho leva junto a chave do design. Ela precisa pertencer a um rascunho de design desse mesmo
  produto, e um produto cujo template exige um design recusa a adição sem ele.
- Na finalização da compra, o design é anexado ao item do pedido e marcado como pedido.
- A tela do pedido mostra, para cada item personalizado, a prévia e os links do arquivo de produção. Os pedidos
  são lidos pela API de pedidos do WooCommerce, então lojas com HPOS são compatíveis.

## Tarefas em segundo plano {#background-jobs}

`DraftCleanupJob` (`aiowc_product_designer_cleanup`) roda diariamente, 200 linhas por vez. Ela exclui os
rascunhos vencidos e os envios sem uso, aplica a retenção dos arquivos enviados em pedidos e nunca remove um
design que foi pedido. O agendamento dela é cancelado quando o módulo é desativado; as linhas e os arquivos
ficam.

## Limites da licença {#entitlement-limits}

A liberação é do tipo tudo ou nada. Sem `product-designer`, o módulo continua bloqueado, e nada do que está
acima é carregado.

---
id: google-shopping-feed
title: "Feed do Google Shopping"
description: "Um feed público de produtos com GTIN, MPN, marca e categoria do Google por produto, mapeamento de categorias, validação do feed e sincronização opcional pela Content API."
keywords:
  - google shopping feed
  - product feed xml
  - gtin mpn
  - merchant feed
format: md
---
## Visão geral {#overview}

O módulo Feed do Google Shopping gera um feed de produtos em uma URL pública que o Google Merchant Center, ou qualquer outro serviço que consuma feeds de produtos, pode buscar periodicamente. É o mais simples dos dois jeitos de levar um catálogo ao Google, e não precisa de OAuth.

Os produtos trazem os identificadores de que um feed de compras precisa: **GTIN**, **MPN**, marca e uma categoria de produto do Google, editáveis produto por produto na aba de inventário do WooCommerce. Uma tabela de mapeamento traduz as categorias e os valores da própria loja para os do Google.

Um produto pode ser tirado do feed individualmente, e cada produto registra quando foi sincronizado pela última vez e qual erro encontrou.

O módulo também pode enviar direto para a Content API quando recebe um id de comerciante e um token de acesso, mas veja nas limitações como esse token é guardado.

Ele serve para lojas que querem um feed de compras sem uma conexão OAuth.

## Disponibilidade {#availability}

| Item | Valor |
| --- | --- |
| Chave do módulo | `google-shopping-feed` |
| Nível | Premium |
| Chave de liberação | `google-shopping-feed` |
| Aba de administração | `google-shopping-feed` |
| Opção de ativação | `aiowc_module_enabled_google-shopping-feed` (desligada até ser ligada) |
| Namespace REST | `aiowc/v1` |

Ativar o módulo cria as três tabelas abaixo, grava os valores padrão e agenda as duas tarefas.

`registerHooks()` retorna antes do fim quando a licença não libera `google-shopping-feed`.

## Configurações {#settings}

Gravadas na linha de opção única `aiowc_gs_settings`.

| Chave armazenada | Padrão | Significado |
| --- | --- | --- |
| `auto_sync` | `false` | Se os produtos são enviados à API automaticamente. **Desligada por padrão.** |
| `include_variations` | `true` | Se as variações aparecem como itens separados. |
| `exclude_out_of_stock` | `true` | Se os produtos fora de estoque ficam de fora. **Ligada por padrão.** |
| `default_brand` | `''` | A marca usada quando um produto não tem uma. |
| `default_condition` | `new` | A condição declarada para os itens. |
| `default_google_category` | `''` | A categoria usada quando um produto não tem uma. |
| `merchant_id` | `''` | A conta do Merchant Center, para a sincronização pela API. |
| `access_token` | `''` | O token da API. **Veja as limitações abaixo.** |
| `feed_url` | `''` | Onde o feed gerado é servido. |
| `feed_name` | `aiowc-google-shopping` | O nome do feed. |

## Dados por produto {#per-product-data}

Cada produto pode ter os próprios identificadores de feed, editados na aba **Inventário** da tela do produto do WooCommerce:

| Campo | Significado |
| --- | --- |
| `gtin` | O número global de item comercial. |
| `mpn` | O número de peça do fabricante. |
| `brand` | Substitui `default_brand`. |
| `google_category` | Substitui `default_google_category`. |
| `is_excluded` | Deixa o produto fora do feed. |
| `last_synced_at`, `last_error` | Quando ele foi enviado pela última vez e o que deu errado. |

Colocar esses campos na aba Inventário, e não em uma tela separada, faz com que eles sejam editados onde fica o SKU, que é onde quem cuida dos identificadores dos produtos já trabalha.

## O feed público {#the-public-feed}

O feed é servido em uma rota pública com limite de requisições e por um handler do front-end registrado em `template_redirect`, com a própria variável de consulta, então o feed tem uma URL limpa para o Google consultar periodicamente, e não só um caminho REST.

Como o feed é público, tudo o que está nele é público: títulos dos produtos, preços, disponibilidade e os identificadores acima. É para isso que serve um feed de compras, mas vale usar `is_excluded` com atenção nos produtos que não devem aparecer.

## Validação {#validation}

`POST /feeds/validate` confere o feed com os requisitos antes que o Google confira, e é assim que uma loja encontra um GTIN faltando ou uma categoria sem mapeamento sem esperar uma reprovação do Merchant Center.

## Tela de administração {#admin-screen}

A aba **Feed do Google Shopping** lista os produtos do feed e edita os identificadores deles, gerencia os mapeamentos de categorias e de valores, gera o feed, roda uma sincronização, valida o feed e mostra os registros das execuções.

## Endpoints da API REST {#rest-api-endpoints}

Todas as rotas ficam em `aiowc/v1` e respondem com o envelope `{ success, data, message }`.

| Método | Caminho | Finalidade | Permissão | Argumentos obrigatórios |
| --- | --- | --- | --- | --- |
| GET | `/feeds/google-shopping` | O feed gerado. | Pública, com limite de requisições | – |
| POST | `/feeds/generate` | Gera o feed de novo, na hora. | `manage_woocommerce` | – |
| POST | `/feeds/sync` | Envia para a Content API. | `manage_woocommerce` | – |
| POST | `/feeds/validate` | Procura problemas no feed. | `manage_woocommerce` | – |
| GET | `/feeds/products` | Os produtos e os identificadores de feed deles. | `manage_woocommerce` | – |
| PATCH | `/feeds/products/{product_id}` | Edita os identificadores de um produto. | `manage_woocommerce` | `product_id` |
| GET | `/feeds/mappings` | Os mapeamentos de um tipo. | `manage_woocommerce` | `type` |
| POST | `/feeds/mappings` | Cria um mapeamento. | `manage_woocommerce` | `type`, `local_value`, `mapped_value` |
| DELETE | `/feeds/mappings/{id}` | Remove um mapeamento. | `manage_woocommerce` | `id` |
| GET | `/feeds/logs` | As gerações e sincronizações anteriores. | `manage_woocommerce` | – |
| GET / PATCH / PUT / POST | `/feeds/settings` | Lê e grava as configurações do módulo. | `manage_woocommerce` | – |

## Integração com o WooCommerce {#woocommerce-integration}

| Hook | O que o módulo faz |
| --- | --- |
| `woocommerce_product_options_inventory_product_data` | Acrescenta os campos de identificadores do feed à aba Inventário. |
| `woocommerce_process_product_meta` | Salva esses campos quando o produto é salvo. |
| `init`, `query_vars`, `template_redirect` | Serve o feed na própria URL dele. |

## Esquema do banco de dados {#database-schema}

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_feed_products` | Os dados de feed por produto: GTIN, MPN, marca, categoria do Google, indicador de exclusão, última sincronização e último erro. |
| `{prefix}aiowc_feed_mappings` | As traduções de valores: o tipo de mapeamento, o valor local e o valor para o qual ele é mapeado. |
| `{prefix}aiowc_feed_logs` | Cada execução: tipo, situação, mensagem, número de produtos, duração e horários. |

## Tarefas em segundo plano {#background-jobs}

| Hook | Intervalo | O que faz |
| --- | --- | --- |
| `aiowc_feeds_regenerate` | de hora em hora | Remonta o arquivo do feed. |
| `aiowc_feeds_sync_google` | diário | Envia para a Content API, onde ela estiver configurada. |

As duas rodam no WP-Cron, em horários defasados uma da outra.

## Hooks de ação para integradores {#action-hooks-for-integrators}

| Hook | Disparado quando |
| --- | --- |
| `aiowc_track_event` | O módulo é ativado ou desativado. |

O módulo não dispara nenhum evento de feed ou de sincronização, então uma integração não consegue ver um feed sendo gerado de novo ou uma sincronização falhando.

## Limites da licença {#entitlement-limits}

`google-shopping-feed` é liberado por inteiro ou não é liberado, sem limite para produtos, mapeamentos ou linhas de registro.

## Verificação de saúde {#health-check}

O módulo informa um aviso quando as tabelas dele estão faltando ou o WooCommerce está inativo; fora isso, informa que está funcionando normalmente.

## Limitações conhecidas {#known-gaps}

- O token de acesso da Content API é **criptografado em repouso** (AES-256-GCM, com chave derivada do `AUTH_KEY` do site) e nunca é devolvido por uma leitura das configurações: no lugar dele vem o booleano `access_token_set`. Um token gravado em texto puro por uma versão anterior é migrado para a forma criptografada na primeira vez em que é lido. Um token que não pode ser descriptografado, porque as chaves do site mudaram, é recusado em vez de usado: a sincronização informa que faltam credenciais, em vez de enviar um token de portador corrompido.
- 🔴 A criptografia usa uma chave derivada do `AUTH_KEY`. **Mudar essa constante torna o token gravado ilegível**, e ele precisa ser colado de novo.
- Aqui não há fluxo OAuth: `access_token` precisa ser obtido em outro lugar e colado, e nada o renova; por isso, a sincronização pela API para quando o token expira, e a falha aparece como um erro de sincronização, e não como um aviso de expiração.
- **Um segundo módulo, que se sobrepõe a este, também envia produtos ao Google**: o [Google Listings & Ads](/modules/reference/google-listings-ads). Usar os dois significa ter dois conjuntos de vínculos de produtos e duas programações de sincronização apontando para a mesma conta do Merchant Center. Uma loja deve escolher um.
- Nenhum evento de feed ou de sincronização é disparado, então as falhas só aparecem nos registros.
- O feed é público de propósito; não há URL de feed assinada ou com token para uma loja que prefira não publicar o catálogo abertamente.

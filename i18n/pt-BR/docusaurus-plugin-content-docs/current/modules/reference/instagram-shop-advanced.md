---
id: instagram-shop-advanced
title: "Integração com o Instagram Shop (avançado)"
description: "Mostre na loja uma grade com as mídias de uma conta conectada do Instagram, registre visualizações e cliques e envie produtos ao catálogo do Facebook que abastece o Instagram Shop."
keywords:
  - woocommerce instagram
  - instagram shop
  - facebook catalogue
  - social commerce
format: md
---
## Visão geral {#overview}

O módulo do Instagram traz para a loja as mídias recentes de uma conta conectada do Instagram, mostra essas mídias em grade, registra as visualizações e os cliques nesses posts, envia os produtos do WooCommerce ao catálogo do Facebook que abastece o Instagram Shop e marca um produto em um post, em uma posição definida.

Ele serve para lojas que já vendem pelo Instagram e querem as mesmas mídias e o mesmo catálogo no próprio site.

## Disponibilidade {#availability}

| Item | Valor |
| --- | --- |
| Chave do módulo | `instagram-shop-advanced` |
| Nível | Premium |
| Chave de liberação | `instagram-shop-advanced` |
| Aba de administração | `instagram`, em **Integrações** |
| Opção de ativação | `aiowc_module_enabled_instagram-shop-advanced` (desligada até ser ligada) |
| Namespace REST | `aiowc/v1` |

`registerHooks()` e `onEnable()` conferem de novo a liberação e retornam na hora quando ela não existe.

## Conexão {#connection}

O módulo conversa com a Graph API do Facebook, versão 18.0, nas duas metades do trabalho: `<ig_user_id>/media` para ler o feed e `<media_id>/product_tags` para marcar um post, e `<catalog_id>/products` para enviar produtos ao catálogo. As requisições têm tempo limite de dez segundos, e uma resposta fora da faixa 2xx volta como falha, em vez de ser lançada como exceção.

Os dados de conexão são informados pelo dono da loja e ficam nas opções do próprio site, na linha de opção única das configurações.

## Configurações {#settings}

Gravadas na linha de opção única `aiowc_ig_settings`.

| Chave armazenada | Padrão | Significado |
| --- | --- | --- |
| `access_token` | vazio | A credencial da Graph API do Instagram para ler as mídias e marcar os posts. |
| `ig_user_id` | vazio | A conta do Instagram cujas mídias são lidas. |
| `facebook_access_token` | vazio | A credencial usada no envio ao catálogo. |
| `facebook_catalog_id` | vazio | O catálogo para onde os produtos são enviados. |
| `show_feed_on_site` | `false` | Quando ligado, a grade do feed é impressa no rodapé do site. |
| `feed_count` | `12` | Quantos posts aparecem por padrão; limitado entre 1 e 50. |
| `auto_sync_catalog` | `true` | Indicador gravado para a tarefa do catálogo. |
| `auto_refresh_feed` | `true` | Indicador gravado para a tarefa do feed. |

Sem credenciais gravadas, o serviço da API se declara não configurado, e a busca e o envio falham sem fazer nada. Este módulo não tem rota REST de configurações, então esses valores não podem ser alterados pela API.

Os dois indicadores `auto_*` são gravados, mas ninguém os lê: as duas tarefas são agendadas sempre que o módulo é ativado e rodam de qualquer forma.

## Tela de administração {#admin-screen}

A aba **Instagram** é provisória. Ela mostra um título, um botão “Sincronizar agora”, um campo somente leitura que exibe um texto fixo no lugar de uma credencial, um botão “Reconectar conta do Instagram” e quatro quadros de imagem vazios. Nada nela está ligado a uma requisição. As rotas abaixo só podem ser alcançadas chamando a API diretamente, e as configurações de conexão só podem ser alteradas no banco de dados.

## Endpoints da API REST {#rest-api-endpoints}

Todas as rotas ficam em `aiowc/v1`.

| Método | Caminho | Finalidade | Argumentos obrigatórios | Permissão |
| --- | --- | --- | --- | --- |
| GET | `/instagram/feed` | Os posts recentes gravados; aceita `limit`. | – | Leitura aberta, com limite de requisições |
| POST | `/instagram/posts/{id}/track-click` | Soma um clique à contagem de um post. Responde 404 para um post desconhecido. | `id` | Gravação pública |
| POST | `/instagram/sync` | Envia produtos ao catálogo do Facebook, até 500 por execução. | – | Gerenciar |
| POST | `/instagram/tag-products` | Marca um produto em um post, nas coordenadas `x` e `y`. | `post_id`, `product_id` | Gerenciar |
| DELETE | `/instagram/tags/{id}` | Remove uma marcação. | `id` | Gerenciar |
| GET | `/instagram/analytics` | Visualizações e cliques em uma janela fixa de 30 dias. | – | Gerenciar |

“Gerenciar” significa `manage_woocommerce` mais um nonce REST nas requisições autenticadas por cookie. As leituras abertas têm limite de 120 requisições por minuto para cada chamador; as gravações públicas, de 30 por minuto, e elas exigem um nonce REST.

A janela das análises é fixada em 30 dias no controller e não pode ser configurada.

## O que aparece na loja {#storefront-output}

| Hook | O que o módulo faz |
| --- | --- |
| `wp_footer` | Imprime a grade do feed, mas só quando `show_feed_on_site` está ligado. Nada é impresso dentro do `wp-admin`, e nada é impresso quando não há posts gravados. |

A grade é um CSS grid responsivo, com os estilos embutidos no próprio HTML, montada a partir das linhas de posts gravadas, e não de uma chamada à API em tempo real.

### Shortcodes {#shortcodes}

| Shortcode | Mostra |
| --- | --- |
| `[aiowc_instagram_feed count="12"]` | Uma grade de posts recentes. `count` é limitado entre 1 e 50. |
| `[aiowc_instagram_post]` | Um único post gravado. |

## Esquema do banco de dados {#database-schema}

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_ig_posts` | As mídias trazidas da conta, com os contadores de visualizações e de cliques. |
| `{prefix}aiowc_ig_products` | A situação de envio de cada produto do WooCommerce em relação ao catálogo do Facebook. |
| `{prefix}aiowc_ig_tags` | As marcações de produto feitas em um post, com as coordenadas. |

## Tarefas em segundo plano {#background-jobs}

| Hook | Agenda | O que faz |
| --- | --- | --- |
| `aiowc_instagram_refresh_feed` | De hora em hora | Busca as mídias recentes e grava na tabela de posts. |
| `aiowc_instagram_sync_catalog` | Diária | Envia os produtos ao catálogo do Facebook. |

As duas são eventos do WP-Cron, agendados na ativação e removidos na desativação. Sem credenciais gravadas, as duas rodam e falham sem gravar nada.

## Limites da licença {#entitlement-limits}

`instagram-shop-advanced` é liberado por inteiro ou não é liberado, sem cota do lado da licença. Os limites que existem são do próprio módulo: 500 produtos por sincronização do catálogo, de 1 a 50 posts por exibição do feed e uma janela de análises de 30 dias. Os limites de requisições da própria API do Facebook valem por cima disso e não são controlados aqui.

## Verificação de saúde {#health-check}

O módulo informa um aviso quando as tabelas dele estão faltando ou o WooCommerce está inativo; fora isso, informa que está funcionando normalmente.

---
id: gallery
title: "Galeria de produto: vídeo e visão em 360°"
sidebar_label: "Galeria de produto"
description: "Troque a galeria de produto do WooCommerce por uma que aceita vídeo e visão em 360 graus, com ordem e texto alternativo próprios e um layout escolhido para cada produto."
keywords:
  - woocommerce product gallery
  - product video
  - 360 product view
  - gallery layout
format: md
---
## Visão geral {#overview}

O módulo Galeria de produto troca a galeria de produto do WooCommerce por uma que também aceita vídeos e itens em 360 graus, mantém a própria ordem e o próprio texto alternativo e pode ter um layout por produto. URLs do YouTube e do Vimeo são interpretadas e viram um embed e uma miniatura.

Ele serve para lojas cujas mídias de produto vão além de uma fileira de fotos: um vídeo de demonstração ao lado das fotografias, uma visão giratória, um produto com layout diferente do resto.

## Disponibilidade {#availability}

| Item | Valor |
| --- | --- |
| Chave do módulo | `gallery` |
| Nível | Premium |
| Chave de liberação | `gallery` |
| Aba de administração | `gallery`, em **Experiência do produto** |
| Opção de ativação | `aiowc_module_enabled_gallery` (desligada até ser ligada) |
| Namespace REST | `aiowc/v1` |

Ativar o módulo cria as duas tabelas abaixo, grava os valores padrão e agenda a tarefa de limpeza de miniaturas.

## Configurações {#settings}

Padrões para a loja inteira, gravados na linha de opção única `aiowc_gal_settings`; as opções antigas separadas por chave, `aiowc_gal_<key>`, são migradas na primeira leitura.

| Nome na API | Chave armazenada | Padrão | Significado |
| --- | --- | --- | --- |
| `enableZoom` | `enable_zoom` | `true` | Zoom na imagem principal. |
| `enableLightbox` | `enable_lightbox` | `true` | Abre as mídias em um lightbox. |
| `enableVideo` | `enable_video` | `true` | Permite itens de vídeo na galeria. |
| `enable360` | `enable_360` | `false` | Permite itens em 360 graus. |
| `thumbnailPosition` | `thumbnail_position` | `bottom` | Onde fica a faixa de miniaturas: `bottom`, `top`, `left` ou `right`. |
| `galleryLayout` | `gallery_layout` | `slider` | Layout padrão da loja inteira. |
| `zoomType` | `zoom_type` | `inner` | `inner`, `window` ou `lens`. |
| `lightboxAnimation` | `lightbox_animation` | `fade` | `fade`, `slide` ou `zoom`. |
| `videoAutoplay` | `video_autoplay` | `false` | Se um vídeo incorporado começa sozinho. |
| `thumbnailsPerRow` | `thumbnails_per_row` | `4` | Miniaturas por linha na faixa. |

Um produto pode substituir o layout e ter as próprias opções pelas rotas de configuração por produto; essas linhas ficam em uma tabela separada, com uma chave única por produto.

## Itens de mídia {#media-items}

Cada item pertence a um produto e tem um tipo, a URL da mídia, uma URL de miniatura opcional, texto alternativo, uma posição na ordem e um blob de opções em JSON. O tipo é `image`, `video` ou `360`, e a própria definição da coluna garante isso.

As URLs de vídeo são interpretadas para o YouTube (nos formatos watch, embed, curto e Shorts) e para o Vimeo. O serviço extrai o id do vídeo, monta o código de incorporação no tamanho pedido, com reprodução automática opcional, e obtém uma miniatura para o item.

## Telas de administração {#admin-screens}

### Aba de administração do plugin {#plugin-admin-tab}

A aba **Galeria** traz o formulário de configurações da loja inteira: layout, posição e quantidade de miniaturas, zoom ligado ou desligado e o tipo dele, lightbox ligado ou desligado e a animação dele, suporte a vídeo e a 360 graus e reprodução automática de vídeo. Ela salva pela rota de configurações.

### Tela de edição do produto {#product-edit-screen}

O módulo acrescenta uma meta box **Galeria de produto aprimorada** à coluna lateral do editor de produtos, que lista as mídias do produto e oferece controles para acrescentar, remover e escolher o layout do produto. Ela salva em `save_post_product`.

## Endpoints da API REST {#rest-api-endpoints}

Todas as rotas ficam em `aiowc/v1` e exigem `manage_woocommerce` (além de um nonce REST nas requisições autenticadas por cookie), exceto a leitura das mídias do produto, que é aberta e tem limite de 120 requisições por minuto.

| Método | Caminho | Finalidade | Argumentos obrigatórios |
| --- | --- | --- | --- |
| GET | `/gallery/products/{product_id}/media` | Os itens da galeria do produto. Leitura aberta. | `product_id` |
| POST | `/gallery/products/{product_id}/media` | Acrescenta um item; aceita `media_type`, `thumbnail_url`, `alt_text`, `sort_order`. | `product_id`, `media_url` |
| PUT / PATCH / POST | `/gallery/media/{id}` | Atualiza a URL, a miniatura, o texto alternativo ou a posição de um item. | `id` |
| DELETE | `/gallery/media/{id}` | Exclui um item. | `id` |
| PUT / PATCH / POST | `/gallery/products/{product_id}/reorder` | Reordena os itens de um produto. | `product_id`, `order` |
| GET | `/gallery/products/{product_id}/settings` | Lê as configurações de galeria do próprio produto. | `product_id` |
| POST | `/gallery/products/{product_id}/settings` | Atualiza essas configurações; aceita `layout`. | `product_id` |
| GET | `/gallery/settings` | Lê as configurações da loja inteira acima. | – |
| POST | `/gallery/settings` | Atualiza as configurações da loja inteira acima. | – |

## Integração com o WooCommerce {#woocommerce-integration}

Os handlers da loja são ignorados dentro do `wp-admin`, e o handler da administração só roda lá.

| Hook | Prioridade | O que o módulo faz |
| --- | --- | --- |
| `wp_enqueue_scripts` | 10 | Carrega os arquivos da galeria. |
| `woocommerce_single_product_image_thumbnail_html` | 10 | Filtra o código das miniaturas do próprio WooCommerce. |
| `woocommerce_before_single_product_summary` | 5 | Troca a galeria padrão pela deste módulo. |
| `add_meta_boxes` | 10 | Acrescenta a meta box da galeria ao editor de produtos. |
| `save_post_product` | 10 | Salva a meta box. |
| `admin_enqueue_scripts` | 10 | Carrega os arquivos da meta box. |

O módulo não registra nenhum shortcode nem bloco.

## Esquema do banco de dados {#database-schema}

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_gallery_media` | Os itens da galeria: produto, tipo (`image`, `video`, `360`), URL da mídia, URL da miniatura, posição na ordem, texto alternativo, opções em JSON. |
| `{prefix}aiowc_gallery_settings` | Layout e opções por produto, uma linha por produto. |

## Tarefas em segundo plano {#background-jobs}

| Hook | Intervalo | Grupo | O que faz |
| --- | --- | --- | --- |
| `aiowc_gallery_thumbnail_cleanup` | 24 horas | `aiowc-gallery` | Remove as miniaturas geradas que nenhum item da galeria usa. |

## Limites da licença {#entitlement-limits}

`gallery` é liberado por inteiro ou não é liberado, sem teto imposto pela licença para itens de mídia ou produtos. `thumbnailsPerRow` é uma configuração de exibição, e não um limite de quantas mídias um produto pode ter.

## Verificação de saúde {#health-check}

O módulo informa um aviso quando as tabelas dele estão faltando ou o WooCommerce está inativo; fora isso, informa que está funcionando normalmente.

---
id: reviews
title: "Avaliações aprimoradas"
description: "Amplie as avaliações do WooCommerce em vez de substituí-las: prós e contras, notas por critério, um indicador de recomendação e fotos ligados ao comentário do WordPress."
keywords:
  - woocommerce reviews
  - verified purchase
  - review photos
  - sub-ratings
format: md
---
## Objetivo {#goal}

Ampliar as próprias avaliações de produto do WooCommerce em vez de substituí-las. Uma avaliação continua sendo um comentário do WordPress; este módulo acrescenta a ela informações estruturadas (prós e contras, notas por critério, um indicador de recomendação, fotos e vídeos, votos de utilidade e uma resposta da loja) e mostra um resumo das notas acima da lista de avaliações.

## Nível e liberação {#tier-and-entitlement}

| Campo | Valor |
| --- | --- |
| Nível | **Núcleo gratuito** |
| Chave de liberação | `reviews` |
| Aba de administração | `reviews` |
| Chave do módulo | `reviews` |
| Prefixo das configurações | `aiowc_rev_` |

Este é um dos cinco módulos deste grupo que vêm no nível gratuito; os outros são premium. Mesmo assim, os hooks só são registrados quando `aiowc_module_enabled_reviews` é verdadeiro.

## O que o código faz {#what-the-code-does}

- Campos extras acrescentados ao formulário de avaliação do WooCommerce e salvos em `comment_post`, junto ao comentário.
- Um resumo das notas mostrado acima da lista de avaliações do produto.
- Um selo de compra verificada inserido no texto da avaliação pelo filtro `comment_text`.
- As mídias da avaliação e os botões de voto de utilidade mostrados depois do texto de cada avaliação.
- Votos de utilidade registrados por avaliação e um endpoint que devolve as avaliações mais úteis de um produto.
- Uma resposta da loja guardada junto à avaliação, com data e hora próprias.
- Moderação de mídias: os envios ficam aguardando aprovação, a menos que `auto_approve_media` esteja ligado, e a loja pode listá-los, aprová-los ou excluí-los.
- Quando o comentário de uma avaliação é excluído, as linhas do próprio módulo ligadas a ele são removidas (`delete_comment`).

### Campos estruturados guardados por avaliação {#structured-fields-stored-per-review}

`pros`, `cons`, `quality_rating`, `value_rating`, `features_rating` e `recommended`.

### Tratamento do envio de mídias {#media-upload-handling}

Os envios passam pelo tratamento de mídia do WordPress em `wp_handle_upload()`. A verificação do tipo é feita nos bytes gravados em disco, com `wp_check_filetype_and_ext()`, e não no `Content-Type` informado pelo cliente, e só `image/jpeg`, `image/png`, `image/gif`, `image/webp` e `video/mp4` são aceitos. É o tipo verificado que segue para o WordPress.

## Configurações {#settings}

Opções individuais, cada uma com o prefixo `aiowc_rev_`, registradas no grupo `aiowc_reviews` em `admin_init`. Os padrões vêm de `ReviewsModule::getDefaultSettings()`.

| Opção (`aiowc_rev_` + chave) | Padrão | Significado |
| --- | --- | --- |
| `enable_pros_cons` | `true` | Oferece os campos de prós e contras |
| `enable_sub_ratings` | `true` | Oferece as notas de qualidade, custo-benefício e recursos |
| `enable_recommendations` | `true` | Oferece o indicador “would recommend” |
| `enable_voting` | `true` | Oferece os votos de utilidade |
| `enable_photos` | `true` | Aceita o envio de fotos |
| `enable_videos` | `false` | Aceita o envio de vídeos |
| `auto_approve_media` | `false` | Publica as mídias enviadas sem moderação |
| `max_photos` | `5` | Fotos permitidas por avaliação |
| `enable_reminders` | `true` | Envia e-mails de lembrete pedindo uma avaliação |
| `reminder_days` | `7` | Dias após um pedido em que o lembrete é enviado |
| `auto_hide_reports` | `5` | O número de denúncias com o qual uma avaliação é ocultada automaticamente |
| `verified_badge_only` | `false` | Mostra só as avaliações de compradores verificados |

## Tela de administração {#admin-screen}

Aba de administração `reviews`. São três abas, e a aba ativa fica no hash da URL, em `reviewsTab`:

- **Visão geral**: a atividade das avaliações.
- **Mídia das avaliações**: a fila de moderação de mídias, com aprovar e excluir.
- **Configurações**: as opções acima.

## Esquema do banco de dados {#database-schema}

Criadas por `Schema/DatabaseSchema.php` na versão de esquema `1.0.0`. A avaliação em si continua sendo um comentário do WordPress; estas tabelas guardam só os extras.

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_reviews_meta` | Prós, contras, notas por critério e o indicador de recomendação, identificados pelo ID do comentário |
| `{prefix}aiowc_reviews_votes` | Os votos de utilidade e as denúncias |
| `{prefix}aiowc_reviews_media` | As fotos e os vídeos enviados, com a situação de aprovação |

## Endpoints REST {#rest-endpoints}

Namespace `aiowc/v1`. Estes endpoints devolvem um corpo de resposta simples, sem o envelope compartilhado.

### Público e cliente {#public-and-customer}

| Método | Caminho | Finalidade | Argumentos obrigatórios | Permissão |
| --- | --- | --- | --- | --- |
| GET | `/products/{product_id}/reviews/summary` | O resumo das notas de um produto | `product_id` | Leitura pública, com limite de requisições |
| GET | `/products/{product_id}/reviews/helpful` | As avaliações mais úteis, até `limit` | `product_id` | Leitura pública, com limite de requisições |
| GET | `/reviews/{id}` | Lê os extras de uma avaliação | `id` | Leitura pública, com limite de requisições |
| POST | `/reviews/{id}/vote` | Registra um voto de utilidade ou uma denúncia; `reason` é opcional | `id`, `vote_type` | Verificação de gravação pública |
| POST | `/reviews/{id}/meta` | Salva os prós, os contras, as notas por critério e o indicador de recomendação | `id` | Autor da avaliação |
| POST | `/reviews/{id}/media` | Envia uma foto ou um vídeo | `id` | Autor da avaliação |

### Equipe da loja {#shop}

Permissão: administrador.

| Método | Caminho | Finalidade | Argumentos obrigatórios |
| --- | --- | --- | --- |
| POST | `/reviews/{id}/reply` | Publica a resposta da loja a uma avaliação | `id`, `reply` |
| GET | `/reviews/media` | A fila de mídias, com filtro por `status`, até `limit` | — |
| POST | `/reviews/media/{id}/approve` | Aprova uma mídia | `id` |
| GET | `/reviews/summary` | Totais das avaliações da loja inteira | — |
| DELETE | `/reviews/media/{id}` | Exclui uma mídia | `id` |
| GET | `/reviews/settings` | Lê as configurações | — |
| POST | `/reviews/settings` | Atualiza as configurações | — |

## Integração com o WooCommerce e o WordPress {#woocommerce-and-wordpress-integration}

| Hook | Efeito |
| --- | --- |
| `woocommerce_before_single_product_reviews` | Mostra o resumo das notas |
| `woocommerce_product_review_comment_form_args` | Ajusta os argumentos do formulário de avaliação |
| `comment_form_before_fields` | Acrescenta os campos estendidos ao formulário |
| `comment_post` | Salva os campos estendidos junto ao novo comentário |
| `comment_text` | Acrescenta o selo de compra verificada |
| `woocommerce_review_after_comment_text` | Mostra as mídias da avaliação e os botões de voto |
| `wp_enqueue_scripts` | Carrega os arquivos do módulo |
| `delete_comment` | Remove as linhas do módulo de uma avaliação excluída |

Nenhum shortcode e nenhum bloco são registrados.

## Tarefas em segundo plano {#background-jobs}

As duas rodam pelo Action Scheduler, no grupo `aiowc-reviews`.

| Hook | Agenda | Finalidade |
| --- | --- | --- |
| `aiowc_reviews_moderation` | De hora em hora | Oculta as avaliações cujo número de denúncias chegou a `auto_hide_reports`; o aviso para a loja é limitado a uma vez por dia por avaliação |
| `aiowc_reviews_send_reminders` | Diária, com a primeira execução às 10h | Envia aos clientes, `reminder_days` dias depois do pedido, um e-mail pedindo uma avaliação |

## Limites da licença {#entitlement-limits}

`reviews` é uma liberação do nível gratuito, então o módulo está disponível sem uma licença premium. `max_photos` é uma configuração por avaliação, e não um limite da licença, e não há nenhum teto implementado para avaliações, votos ou o total de mídias.

## Documentação relacionada {#related-documentation}

- [Arquitetura dos módulos](/reference/architecture)

---
id: social-advanced
title: "Integração com redes sociais (avançado)"
description: "Botões de compartilhamento com contagem, fotos de compradores com moderação e envio do catálogo para Facebook, Instagram e Pinterest."
keywords:
  - woocommerce social sharing
  - user generated content
  - product catalogue feed
format: md
---
## Visão geral {#overview}

O módulo de redes sociais faz três coisas separadas: mostra botões de compartilhamento na página do produto e conta o que é compartilhado; aceita fotos ou vídeos que os compradores enviam sobre um produto e os segura para moderação; e envia o catálogo de produtos para Facebook, Instagram e Pinterest. Os botões de login são do módulo [Login social](/modules/reference/social-login).

Ele serve para lojas que querem páginas de produto com contagem de compartilhamentos e fotos de compradores, e que já têm credenciais de desenvolvedor da Meta e do Pinterest. Nada externo acontece sem essas credenciais: a sincronização do catálogo devolve zero itens sincronizados, em vez de falhar.

Este é um módulo do nível gratuito: ele vem nas liberações padrão, então funciona sem licença.

## Disponibilidade {#availability}

| Item | Valor |
| --- | --- |
| Chave do módulo | `social-advanced` |
| Nível | Free |
| Chave de liberação | `social-advanced` |
| Aba de administração | `social-advanced`, em **Marketing e e-mail** |
| Opção de ativação | `aiowc_module_enabled_social-advanced` (desligada até ser ligada) |
| Namespace REST | `aiowc/v1` |

Ativar o módulo cria as duas tabelas abaixo, grava os padrões e agenda a tarefa do catálogo. Desativá-lo remove a tarefa.

## Configurações {#settings}

Gravadas na linha de opção única `aiowc_soc_settings`; as antigas opções separadas por chave, `aiowc_soc_<key>`, são migradas na primeira leitura.

| Chave armazenada | Padrão | Significado |
| --- | --- | --- |
| `enable_share_buttons` | `true` | Mostra os botões de compartilhamento e as contagens na página do produto. |
| `enable_user_content` | `true` | Aceita fotos e vídeos dos compradores. Desligada, a rota responde 403. |
| `facebook_access_token` | `''` | O token da Graph API usado pela sincronização do catálogo. |
| `facebook_catalog_id` | `''` | O catálogo de destino da sincronização com Facebook e Instagram. |
| `pinterest_feed_key` | `''` | A condição para gravar o arquivo de feed do Pinterest; vazia, o feed é pulado. |

A configuração dos botões de compartilhamento é lida uma vez, no registro dos hooks: com ela desligada, os botões não são adicionados naquela requisição.

A subaba **Configurações** edita esses valores por `GET` e `PATCH`/`POST`/`PUT` em `/social/settings`, só para administradores. 🔴 **A leitura oculta as credenciais**: `facebook_access_token` e `pinterest_feed_key` são aceitos na gravação e nunca devolvidos na leitura.

## Tela de administração {#admin-screen}

A aba **Redes sociais** tem duas subabas.

**Revisão de conteúdo** tem dois cartões. **Conteúdos enviados** é a fila de moderação, lida de `GET /social/content/queue`: uma tabela paginada com id, produto, tipo, conteúdo, legenda e data de envio, filtrada pela situação do envio (aguardando revisão, aprovado ou recusado), com aprovar e recusar em cada linha. As duas decisões valem na hora e não podem ser desfeitas. Abaixo dela, um segundo cartão lê o conteúdo _aprovado_ de um id de produto, para que uma aprovação possa ser conferida como um comprador a veria.

**Sincronização do catálogo** envia o catálogo para uma plataforma ou para todas e informa o resultado de cada uma. Uma plataforma que não aparece na resposta não foi executada, e a tela distingue isso de uma plataforma que rodou e não sincronizou nada.

## Contagem de compartilhamentos {#share-tracking}

Seis plataformas são reconhecidas: `facebook`, `twitter`, `pinterest`, `linkedin`, `whatsapp`, `email`. Qualquer outra é recusada. Cada compartilhamento é contado por produto e por plataforma em uma única linha, com uma chave única para o par, então as contagens se acumulam, em vez de se duplicarem.

## Sincronização do catálogo {#catalogue-sync}

| Plataforma | O que acontece |
| --- | --- |
| Facebook | Envia os produtos para `graph.facebook.com/v18.0/{catalog_id}/products`. Precisa do token e do id do catálogo; sem eles, devolve zero itens sincronizados e nenhum erro. |
| Instagram | Repassa para a sincronização do Facebook: é o mesmo catálogo, e não uma integração separada. |
| Pinterest | Grava um arquivo de feed XML na pasta de uploads. Precisa que `pinterest_feed_key` esteja definido. |

## Endpoints da API REST {#rest-api-endpoints}

Todas as rotas ficam em `aiowc/v1` e respondem com o envelope `{ success, data, message }`.

| Método | Caminho | Finalidade | Permissão | Argumentos obrigatórios |
| --- | --- | --- | --- | --- |
| POST | `/social/share` | Registra o compartilhamento de um produto em uma plataforma e devolve a nova contagem. | Aberta a visitantes, nonce REST, 30 requisições por minuto | `product_id`, `platform` |
| GET | `/social/content/{product_id}` | Lista o conteúdo **aprovado** de um produto, até 50 linhas. | Leitura aberta, 120 requisições por minuto | `product_id` |
| GET | `/social/content/queue` | A fila de moderação: os envios por `status` (padrão `pending`), paginados com `page` e `per_page` (no máximo 50). | `manage_woocommerce` | – |
| POST | `/social/content` | Envia um conteúdo sobre um produto; ele é guardado com a situação `pending`. | Usuário logado | `product_id`, `content_url` |
| POST | `/social/content/{id}/approve` | Aprova um envio. | `manage_woocommerce` | `id` |
| POST | `/social/content/{id}/reject` | Recusa um envio. | `manage_woocommerce` | `id` |
| POST | `/social/sync-catalog` | Roda a sincronização do catálogo para `facebook`, `instagram`, `pinterest` ou `all`. | `manage_woocommerce` | – |

## Integração com o WooCommerce {#woocommerce-integration}

| Hook | Prioridade | O que o módulo faz |
| --- | --- | --- |
| `woocommerce_single_product_summary` | 38 | Mostra os seis botões de compartilhamento (só quando `enable_share_buttons` está ligado). |
| `woocommerce_product_meta_end` | 10 | Mostra as contagens de compartilhamento abaixo dos metadados do produto. |

**Shortcodes**

| Shortcode | Mostra |
| --- | --- |
| `[aiowc_social_share product_id="123"]` | Os botões de compartilhamento de um produto indicado. |
| `[aiowc_social_gallery product_id="123" limit="12"]` | O conteúdo aprovado dos compradores sobre um produto. |

## Esquema do banco de dados {#database-schema}

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_social_shares` | Uma linha por produto e plataforma, com a contagem de compartilhamentos e a última atualização. |
| `{prefix}aiowc_user_content` | Os envios dos compradores: produto, usuário, tipo, URL, legenda e situação. |

## Tarefas em segundo plano {#background-jobs}

| Hook | Intervalo | O que faz |
| --- | --- | --- |
| `aiowc_social_sync_catalog` | diário | Roda as sincronizações do Facebook, do Instagram e do Pinterest e registra as contagens. |

## Limites da licença {#entitlement-limits}

`social-advanced` é concedida no nível gratuito, então a liberação não impõe nada. Os limites práticos são os do próprio módulo: 50 itens aprovados por leitura de produto e 2.000 produtos no feed do Pinterest.

## Limitações conhecidas {#known-gaps}

- **A leitura pública de um produto só traz o que foi aprovado.** `listContent` fixa a situação em `approved` no código e não recebe nenhum argumento de situação, o que é o certo para uma página da loja. Todo o resto (pendente ou recusado) só pode ser acessado pela rota da fila do administrador.
- O Instagram não é uma integração separada: ele reaproveita a chamada de catálogo do Facebook.

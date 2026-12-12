---
id: seo
title: "SEO e marcação de schema"
description: "Meta títulos e meta descrições por objeto, dados estruturados de produto, tags Open Graph, um sitemap XML e redirecionamentos com registro de 404. Núcleo gratuito."
keywords:
  - woocommerce seo
  - product schema
  - open graph
  - xml sitemap
format: md
---
## Objetivo {#goal}

Dar a uma loja WooCommerce o básico de SEO sem um plugin de SEO à parte: meta títulos e meta descrições por objeto, dados estruturados de produto, tags Open Graph, um sitemap XML, redirecionamentos com registro de 404 e uma pontuação por página que mostra o que está faltando.

## Nível e liberação {#tier-and-entitlement}

| Campo | Valor |
| --- | --- |
| Nível | **Núcleo gratuito** |
| Chave de liberação | `seo` |
| Aba de administração | `seo` |
| Chave do módulo | `seo` |
| Prefixo das configurações | `aiowc_seo_` |

Este é um dos cinco módulos deste grupo que vêm no nível gratuito. Mesmo assim, os hooks só são registrados quando `aiowc_module_enabled_seo` é verdadeiro.

## O que o código faz {#what-the-code-does}

### Meta tags e títulos {#meta-tags-and-titles}

`Frontend/MetaTagHandler.php` escreve as meta tags em `wp_head`, com prioridade 1, e substitui o título do documento tanto por `pre_get_document_title` quanto por `document_title_parts`, com prioridade 20. Os metadados ficam guardados por objeto, identificados pelo tipo e pelo ID do objeto, então um produto, um post, uma página ou um termo podem ter cada um os seus.

### Dados estruturados {#structured-data}

`Frontend/SchemaHandler.php` escreve JSON-LD em `wp_head`, com prioridade 5, emitindo `Product` (com `Offer`, `Brand` e `AggregateRating` aninhados), `Organization`, `WebSite` e `BreadcrumbList`.

**Ele desliga os equivalentes do próprio WooCommerce**, para que a página não carregue dois grafos concorrentes:

```php
add_filter('woocommerce_structured_data_product', '__return_empty_array');
add_filter('woocommerce_structured_data_breadcrumblist', '__return_empty_array');
```

Vale saber disso antes de ativar o módulo junto com outro plugin de SEO que também emita schema de produto.

### Sitemap {#sitemap}

Duas regras de reescrita, acrescentadas em `init` e servidas em `template_redirect`:

| URL | Serve |
| --- | --- |
| `/aiowc-sitemap.xml` | O índice de sitemaps |
| `/aiowc-sitemap-{type}-{page}.xml` | Um sitemap paginado por tipo de objeto |

Os tipos de post incluídos vêm da configuração `sitemap_post_types`. O sitemap em cache é invalidado em `save_post`, `delete_post`, `edited_term` e `delete_term`, todos com prioridade 20.

Repare nos nomes dos arquivos: este é o sitemap do próprio plugin, em `aiowc-sitemap.xml`, e não o `wp-sitemap.xml` do núcleo do WordPress.

### Redirecionamentos e 404 {#redirects-and-404s}

`Frontend/RedirectHandler.php` processa os redirecionamentos em `template_redirect`, com prioridade 1, e registra os erros 404 com prioridade 99. Ele observa `post_updated` para que um link permanente alterado possa gerar um redirecionamento, e acrescenta um filtro `allowed_redirect_hosts` para que um destino fora do site seja permitido quando houver um configurado. Cada linha de redirecionamento tem o próprio `redirect_type`, então o código de status é definido por redirecionamento, e não de forma geral.

### Pontuação {#score}

`Service/ScoreService.php` dá a um objeto uma nota de 0 a 100 e devolve também uma nota em letra. As verificações são: o tamanho do meta título (30 a 60 caracteres), o tamanho da meta descrição (120 a 160), a presença de uma palavra-chave de foco, a palavra-chave aparecer no título, na descrição e no conteúdo, o tamanho do conteúdo, uma imagem destacada para o compartilhamento em redes sociais, as tags Open Graph e a presença de links internos.

## Configurações {#settings}

Lidas por `ModuleSettings`, com o prefixo `aiowc_seo_`; os padrões vêm de `SeoModule::defaults()`. Duas delas são guardadas em JSON.

| Configuração | Padrão | Significado |
| --- | --- | --- |
| `enable_schema` | `true` | Emite dados estruturados em JSON-LD |
| `enable_og` | `true` | Emite as tags Open Graph |
| `enable_sitemap` | `true` | Serve o sitemap XML |
| `enable_redirects` | `true` | Processa os redirecionamentos e registra os erros 404 |
| `default_og_image` | vazio | A imagem usada quando um objeto não tem nenhuma |
| `schema_organization` | JSON: nome do site, URL da página inicial e um logotipo vazio | O nó `Organization` do grafo |
| `sitemap_post_types` | JSON: `["product","post","page"]` | Quais tipos o sitemap cobre |
| `auto_redirect_404` | `false` | Se um 404 registrado vira um redirecionamento automaticamente |
| `replace_woo_schema` | `true` | Remove os dados estruturados de produto e de trilha de navegação do próprio WooCommerce, para que o schema deste módulo seja o único |

## Tela de administração {#admin-screen}

Aba de administração `seo`. Ela lista os metadados de cada objeto com a pontuação, gerencia os redirecionamentos, mostra uma prévia do schema de um produto, dispara a geração de um novo sitemap e traz o formulário de configurações.

## Esquema do banco de dados {#database-schema}

Criadas por `Schema/DatabaseSchema.php` na versão de esquema `1.0.0`.

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_seo_meta` | O meta título, a meta descrição, a palavra-chave de foco e a pontuação de cada objeto |
| `{prefix}aiowc_seo_redirects` | A URL de origem, a URL de destino e o tipo de redirecionamento |

## Endpoints REST {#rest-endpoints}

Namespace `aiowc/v1`. Todas as respostas usam o envelope compartilhado, e todas as rotas exigem a permissão de gerenciar.

### Metadados e pontuação {#meta-and-score}

| Método | Caminho | Finalidade | Argumentos obrigatórios |
| --- | --- | --- | --- |
| GET | `/seo/meta` | Lista as linhas de metadados, com filtro por `object_type`, paginadas | — |
| GET | `/seo/meta/{object_type}/{object_id}` | Lê os metadados de um objeto | — |
| POST | `/seo/meta/{object_type}/{object_id}` | Salva os metadados de um objeto | — |
| DELETE | `/seo/meta/{object_type}/{object_id}` | Exclui os metadados de um objeto | — |
| GET | `/seo/score/{object_type}/{object_id}` | A pontuação e o detalhe de cada verificação de um objeto | — |
| GET | `/seo/overview` | Os números consolidados da visão geral da administração | — |

### Redirecionamentos {#redirects}

| Método | Caminho | Finalidade | Argumentos obrigatórios |
| --- | --- | --- | --- |
| GET | `/seo/redirects` | Lista os redirecionamentos, paginados | — |
| POST | `/seo/redirects` | Cria um redirecionamento; `redirect_type` é opcional | `source_url`, `target_url` |
| PUT / PATCH / POST | `/seo/redirects/{id}` | Atualiza um redirecionamento | — |
| DELETE | `/seo/redirects/{id}` | Exclui um redirecionamento | — |

### Schema, sitemap e configurações {#schema-sitemap-and-settings}

| Método | Caminho | Finalidade | Argumentos obrigatórios |
| --- | --- | --- | --- |
| GET | `/seo/schema/preview/{product_id}` | O JSON-LD que seria emitido para um produto | — |
| POST | `/seo/sitemap/regenerate` | Reconstrói o sitemap agora | — |
| GET | `/seo/settings` | Lê as configurações | — |
| PUT / PATCH / POST | `/seo/settings` | Atualiza as configurações | — |

## Integração com o WordPress e o WooCommerce {#wordpress-and-woocommerce-integration}

| Hook | Prioridade | Efeito |
| --- | --- | --- |
| `wp_head` | 1 | Meta tags e Open Graph |
| `wp_head` | 5 | Dados estruturados em JSON-LD |
| `pre_get_document_title` | 20 | Substitui o título do documento |
| `document_title_parts` | 20 | Ajusta as partes do título |
| `woocommerce_structured_data_product` | — | Esvaziado, para que o WooCommerce não emita também o schema de produto |
| `woocommerce_structured_data_breadcrumblist` | — | Esvaziado, pelo mesmo motivo, para a trilha de navegação |
| `template_redirect` | 1 | Aplica um redirecionamento correspondente |
| `template_redirect` | 99 | Registra um 404 |
| `post_updated` | 10 | Percebe uma mudança de link permanente |
| `init` | — | Acrescenta as duas regras de reescrita do sitemap |
| `query_vars` | — | Registra `aiowc_sitemap` e `aiowc_sitemap_page` |
| `save_post` / `delete_post` / `edited_term` / `delete_term` | 20 | Invalida o sitemap em cache |

Nenhum shortcode e nenhum bloco são registrados.

## Tarefas em segundo plano {#background-jobs}

As duas rodam pelo Action Scheduler, no grupo `aiowc-seo`.

| Hook | Agenda | Finalidade |
| --- | --- | --- |
| `aiowc_seo_sitemap_regenerate` | Diária, a partir da meia-noite | Reconstrói o sitemap |
| `aiowc_seo_score_recalculate` | Semanal, a partir da meia-noite de domingo | Recalcula as pontuações de todos os objetos |

## Limites da licença {#entitlement-limits}

`seo` é uma liberação do nível gratuito, então o módulo está disponível sem uma licença premium. Não há nenhum teto implementado para linhas de metadados, redirecionamentos ou entradas do sitemap; o tamanho do sitemap é resolvido pela paginação.

## Documentação relacionada {#related-documentation}

- [Arquitetura dos módulos](/reference/architecture)

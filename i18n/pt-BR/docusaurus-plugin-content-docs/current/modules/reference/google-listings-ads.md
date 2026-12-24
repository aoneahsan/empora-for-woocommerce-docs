---
id: google-listings-ads
title: "Google Listings & Ads"
description: "Sincronização com o Google Merchant Center conectada por OAuth, com envio incremental de produtos, leitura de volta da situação dos anúncios e dos problemas de validação e armazenamento criptografado dos tokens."
keywords:
  - google merchant center
  - woocommerce google shopping
  - product sync
  - google content api
format: md
---
## Visão geral {#overview}

O módulo Google Listings & Ads conecta a loja a uma conta do Google Merchant Center por **OAuth** e envia os produtos para ela pela Content API. Cada produto ganha uma linha de vínculo que registra o id da oferta no Google, a situação do anúncio conforme o Google informa (pendente, aprovado, reprovado ou expirando) e os problemas de validação que o Google apontar.

A sincronização é incremental de propósito: cada vínculo tem um **hash de sincronização**, então uma execução só envia o que de fato mudou, e não o catálogo inteiro.

Cada sincronização grava um registro com o que foi processado, o que falhou e por quê, e o módulo tem um diagnóstico com uma ação de reparo para corrigir o próprio estado.

Ele serve para lojas que anunciam o catálogo pelo Google.

## Disponibilidade {#availability}

| Item | Valor |
| --- | --- |
| Chave do módulo | `google_listings_ads` |
| Nível | Premium |
| Chave de liberação | `google_listings_ads` |
| Aba de administração | `google-listings-ads` |
| Opção de ativação | `aiowc_module_enabled_google_listings_ads` (desligada até ser ligada) |
| Namespace REST | `aiowc/v1` |

`registerHooks()` registra só as rotas REST e as tarefas. **Este módulo não se liga a nada no WooCommerce**: ele não filtra preços, não altera o carrinho nem mostra nada na loja. Ele lê os produtos e conversa com o Google.

## Configurações {#settings}

As configurações do feed e as de sincronização são separadas, cada uma com as próprias rotas.

| Configuração do feed | Padrão | Significado |
| --- | --- | --- |
| `target_country` | `US` | O país que o feed tem como alvo. |
| `content_language` | `en` | O idioma do feed. |
| `channel` | `online` | `online` ou `local`. |
| `include_variations` | `true` | Se as variações são enviadas como ofertas separadas. |
| `include_out_of_stock` | `false` | Se produtos fora de estoque são enviados. **Desligada por padrão.** |
| `shipping_settings`, `tax_settings`, `category_mappings` | – | Configuração do feed, gravada como valores estruturados. |

## Conexão {#connecting}

O módulo implementa um fluxo OAuth completo com o Google:

- `POST /google-listings-ads/connect` inicia o fluxo.
- `GET /google-listings-ads/oauth/callback` recebe o redirecionamento do Google. É uma rota **pública e com limite de requisições** porque o Google a chama no navegador do usuário, e não como uma requisição autenticada.
- `POST /google-listings-ads/disconnect` revoga os tokens.

Ele pede os escopos `content` e `userinfo.email` e, ao desconectar, revoga pelo endpoint de revogação do Google, em vez de só esquecer o token localmente.

🔴 **Os tokens são guardados criptografados.** O módulo os mantém em um repositório próprio, que criptografa antes de gravar e descriptografa na leitura, em vez de guardá-los como uma configuração comum. É uma situação bem melhor que a do módulo irmão [Feed do Google Shopping](/modules/reference/google-shopping-feed); veja as limitações daquela página.

## Sincronização {#syncing}

Uma sincronização é `full`, `incremental` ou `single`, e cada execução grava uma linha de registro com a contagem de itens processados e com falha, os horários de início e de conclusão, uma mensagem de erro e detalhes.

Os vínculos trazem de volta a visão do próprio Google: `listing_status` reflete o que o Merchant Center diz sobre a oferta, e `validation_issues` guarda as objeções dele, então um produto reprovado pelo Google aparece no WordPress sem que seja preciso entrar no Merchant Center.

## Tela de administração {#admin-screen}

A aba **Google Listings & Ads** gerencia a conexão, mostra a conta do comerciante e uma visão geral, edita as configurações do feed e da sincronização, mostra a prévia do feed gerado e permite baixá-lo, roda uma sincronização na hora, mostra a situação e os registros da sincronização, lista os vínculos de produtos e roda o diagnóstico com uma ação de reparo.

## Endpoints da API REST {#rest-api-endpoints}

Todas as rotas ficam em `aiowc/v1` e respondem com o envelope `{ success, data, message }`. Todas exigem `manage_woocommerce`, exceto o callback do OAuth.

| Método | Caminho | Finalidade |
| --- | --- | --- |
| POST | `/google-listings-ads/connect` | Inicia o fluxo OAuth. |
| GET | `/google-listings-ads/oauth/callback` | Recebe o redirecionamento do Google. Pública, com limite de requisições. |
| POST | `/google-listings-ads/disconnect` | Revoga e esquece os tokens. |
| GET | `/google-listings-ads/connection` | Se a loja está conectada. |
| GET | `/google-listings-ads/merchant` | A conta do Merchant Center conectada. |
| GET | `/google-listings-ads/overview` | Resumo dos anúncios e do estado da sincronização. |
| GET / POST | `/google-listings-ads/feed/settings` | Lê e grava as configurações do feed. |
| GET | `/google-listings-ads/feed/preview` | Prévia do feed gerado. |
| GET | `/google-listings-ads/feed/download` | Baixa o feed. |
| GET / POST | `/google-listings-ads/sync/settings` | Lê e grava as configurações de sincronização. |
| POST | `/google-listings-ads/sync/now` | Roda uma sincronização na hora. |
| GET | `/google-listings-ads/sync/status` | Se há uma sincronização em andamento. |
| GET | `/google-listings-ads/sync/logs` | As sincronizações anteriores. |
| GET | `/google-listings-ads/sync/logs/{id}` | Uma execução em detalhe. |
| POST | `/google-listings-ads/sync/logs/clear` | Limpa o log de sincronização. |
| GET | `/google-listings-ads/mappings` | Os vínculos entre produtos e o Google, com a situação de cada um. |
| GET | `/google-listings-ads/diagnostics` | Os problemas detectados. |
| POST | `/google-listings-ads/diagnostics/repair` | Corrige esses problemas. |

## Integração com o WooCommerce {#woocommerce-integration}

Nenhuma. O módulo não registra nenhum hook do WooCommerce: ele lê os produtos pelas próprias APIs do WooCommerce quando uma sincronização roda e, fora isso, fica fora da requisição.

## Esquema do banco de dados {#database-schema}

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_google_feed_settings` | A configuração do feed: país-alvo, idioma, canal, indicadores de inclusão, frete, impostos e mapeamento de categorias. |
| `{prefix}aiowc_google_product_mappings` | Uma linha por produto: os ids do produto e da oferta no Google, a situação do anúncio, o horário da última sincronização, um hash de sincronização e os problemas de validação. |
| `{prefix}aiowc_google_sync_logs` | Cada execução: tipo, situação, itens processados e com falha, horários, mensagem de erro e detalhes. |

Os tokens OAuth **não** ficam nessas tabelas: eles ficam em uma opção própria, criptografada.

## Tarefas em segundo plano {#background-jobs}

| Hook | Intervalo | O que faz |
| --- | --- | --- |
| `aiowc_google_product_sync` | configurável, a partir de 1 hora | Envia ao Merchant Center os produtos que mudaram. |
| `aiowc_google_sync_cleanup` | diário | Apaga os registros de sincronização antigos. |

O intervalo de sincronização é uma configuração, e não uma constante, então um catálogo grande pode sincronizar com menos frequência.

## Hooks de ação para integradores {#action-hooks-for-integrators}

| Hook | Disparado quando |
| --- | --- |
| `aiowc_google_feed_settings_created` / `_updated` | As configurações do feed mudam. |
| `aiowc_google_mapping_created` / `_updated` / `_deleted` | Um vínculo de produto muda. |
| `aiowc_google_sync_log_created` / `_updated` | Uma sincronização começa ou termina. |
| `aiowc_track_event` | O módulo é ativado ou desativado. |

## Limites da licença {#entitlement-limits}

`google_listings_ads` é liberado por inteiro ou não é liberado, sem limite para produtos, vínculos ou execuções de sincronização. As cotas do próprio Merchant Center valem do lado do Google.

## Verificação de saúde {#health-check}

A rota de diagnóstico informa o estado do próprio módulo (conexão, tokens, vínculos), e a ação de reparo corrige o que for possível.

## Limitações conhecidas {#known-gaps}

- **Conectar exige uma conta do Google com acesso ao Merchant Center e um cliente OAuth.** Nada disso vem com o plugin, então o módulo não faz nada até a loja concluir essa configuração do lado do Google.
- **Um segundo módulo, que se sobrepõe a este, também envia produtos ao Google**: o [Feed do Google Shopping](/modules/reference/google-shopping-feed). Os dois mantêm tabelas, configurações e tarefas de sincronização separadas, e nada detecta que os dois estão ativos. Uma loja deve escolher um; este é a implementação mais segura.
- Nada está ligado ao WooCommerce, então um produto editado na administração só é enviado na próxima sincronização agendada. O hash de sincronização garante que a mudança seja detectada, mas não na hora.
- A situação dos anúncios no Google só é tão atual quanto a última sincronização, então uma reprovação feita pelo Google entre duas execuções só aparece na seguinte.

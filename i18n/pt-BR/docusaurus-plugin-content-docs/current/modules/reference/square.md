---
id: square
title: "Sincronização com o Square: estoque em dia"
sidebar_label: "Sincronização com o Square"
description: "Conecte um ponto do Square por OAuth e mantenha iguais, nos dois sentidos, os estoques do WooCommerce e do Square, com um webhook assinado e renovação automática do token."
keywords:
  - square woocommerce
  - square inventory sync
  - pos integration
  - square oauth
format: md
---
## Visão geral {#overview}

Sincronização com o Square conecta a loja a uma conta do Square por **OAuth** e mantém o estoque igual dos dois lados. Uma loja que vende ao mesmo tempo na loja física, pelo Square, e on-line, pelo WooCommerce, tem um único nível de estoque em dois sistemas; o trabalho deste módulo é impedir que eles discordem.

A sincronização é **nos dois sentidos** (cada execução registra uma direção), e cada produto tem um mapeamento para o item e a variação correspondentes no Square, com um hash de sincronização, então uma execução só leva o que mudou.

Um endpoint de **webhook** permite que o Square envie as mudanças na hora em que acontecem, sem esperar a próxima execução agendada, e uma **tarefa de renovação do token** mantém a conexão OAuth ativa sem que ninguém precise reconectá-la à mão.

Ele serve para varejistas que vendem na loja física e on-line.

## Disponibilidade {#availability}

| Item | Valor |
| --- | --- |
| Chave do módulo | `square` |
| Nível | Premium |
| Chave de liberação | `square` |
| Aba de administração | `square` |
| Opção de ativação | `aiowc_module_enabled_square` (desligada até ser ligada) |
| Namespace REST | `aiowc/v1` |

`registerHooks()` registra só as rotas REST e as tarefas. **Este módulo não se liga a nada no WooCommerce**: ele não acrescenta um gateway de pagamento à finalização da compra nem muda a loja. Apesar de levar o nome do Square, o que ele implementa é a metade da **sincronização**.

## Configurações {#settings}

As configurações de sincronização são lidas e gravadas por `GET`/`POST /square/sync/settings`, e as configurações do webhook têm um par de rotas próprio. O intervalo de sincronização é uma configuração, e não uma constante.

## Conexão {#connecting}

- `POST /square/connect` inicia o fluxo OAuth com o endpoint de autorização do Square.
- `GET /square/oauth/callback` recebe o redirecionamento. Ela é **pública e tem limite de requisições**, porque o Square a chama no navegador.
- `POST /square/disconnect` encerra a conexão.
- `POST /square/locations/select` escolhe com qual **local** do Square a loja sincroniza: uma conta do Square pode ter vários, e o estoque é por local, então essa escolha decide de qual loja física o WooCommerce espelha o estoque.

Os tokens ficam em um repositório próprio para eles, e uma **tarefa de renovação do token** roda duas vezes por dia para renová-los antes que vençam.

## Sincronização {#syncing}

Cada execução grava uma linha de registro com o tipo, a **direção**, a situação, as contagens de itens processados e com falha, os tempos e uma mensagem de erro.

Os mapeamentos ligam um produto do WooCommerce a um id de item e a um id de variação do Square, com um hash de sincronização. Como o Square modela um item com variações de um jeito parecido com o do WooCommerce, o mapeamento guarda os dois níveis.

## O webhook {#the-webhook}

`POST /square/webhook` é uma rota pública, com limite de requisições, que recebe as notificações do Square, com um par de rotas de configurações próprio. É isso que transforma um espelho agendado em um espelho quase em tempo real: uma venda registrada em um terminal do Square pode baixar o estoque do WooCommerce sem esperar a próxima execução.

As notificações recebidas são autenticadas por uma **assinatura HMAC-SHA256** no cabeçalho `x-square-hmacsha256-signature`, conferida com uma chave de assinatura das configurações do webhook. 🔴 **Quando nenhuma chave de assinatura está configurada, a verificação é pulada**: o código trata isso como uma facilidade para desenvolvimento. Configure a chave de assinatura como parte da configuração do webhook; veja as limitações abaixo.

## Tela de administração {#admin-screen}

A aba **Square** gerencia a conexão, lista os locais do Square e seleciona um, navega pelo catálogo do Square, gerencia os mapeamentos de produtos, edita as configurações de sincronização e do webhook, roda uma sincronização na hora, mostra a situação e os registros da sincronização e roda um diagnóstico com uma ação de reparo.

## Endpoints da API REST {#rest-api-endpoints}

Todas as rotas ficam em `aiowc/v1` e respondem com o envelope `{ success, data, message }`. Todas exigem um administrador, exceto o callback OAuth e o webhook.

| Método | Caminho | Finalidade |
| --- | --- | --- |
| POST | `/square/connect` | Inicia o fluxo OAuth. |
| GET | `/square/oauth/callback` | Recebe o redirecionamento do Square. Pública, com limite de requisições. |
| POST | `/square/disconnect` | Encerra a conexão. |
| GET | `/square/connection` | Se a loja está conectada. |
| GET | `/square/locations` | Os locais da conta do Square. |
| POST | `/square/locations/select` | Escolhe o local com o qual sincronizar. |
| GET | `/square/catalog` | O catálogo do Square. |
| GET / POST | `/square/mappings` | Lista e cria mapeamentos de produtos. |
| DELETE | `/square/mappings/{id}` | Remove um mapeamento. |
| GET / POST | `/square/sync/settings` | Lê e grava as configurações de sincronização. |
| POST | `/square/sync/now` | Roda uma sincronização na hora. |
| GET | `/square/sync/status` | Se uma sincronização está rodando. |
| GET | `/square/sync/logs` | As execuções anteriores. |
| GET | `/square/sync/logs/{id}` | Uma execução em detalhe. |
| POST | `/square/webhook` | Recebe uma notificação do Square. Pública, com limite de requisições. |
| GET / POST | `/square/webhook/settings` | Lê e grava as configurações do webhook. |
| GET | `/square/diagnostics` | Os problemas detectados. |
| POST | `/square/diagnostics/repair` | Corrige esses problemas. |

## Integração com o WooCommerce {#woocommerce-integration}

Nenhuma. O módulo registra `cron_schedules` para acrescentar o intervalo de sincronização dele e, fora isso, fica fora da requisição, lendo e gravando produtos quando uma sincronização roda.

## Esquema do banco de dados {#database-schema}

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_square_product_mappings` | O produto do WooCommerce ligado ao item e à variação do Square, com um hash de sincronização e o horário da última sincronização. |
| `{prefix}aiowc_square_sync_logs` | Cada execução: tipo, direção, situação, itens processados e com falha, tempos, erro e detalhes. |

Os tokens OAuth ficam em um repositório próprio, e não nestas tabelas.

## Tarefas em segundo plano {#background-jobs}

| Hook | Intervalo | O que faz |
| --- | --- | --- |
| `aiowc_square_inventory_sync` | configurável | Sincroniza o estoque entre o WooCommerce e o Square. |
| `aiowc_square_token_refresh` | duas vezes por dia | Renova os tokens OAuth antes que vençam. |
| `aiowc_square_sync_cleanup` | diário | Apaga os registros de sincronização antigos. |

A tarefa de renovação do token é o que impede esta integração de parar em silêncio depois de algumas semanas; vale confirmar que ela está de fato rodando em um site onde o WP-Cron não é confiável.

## Hooks de ação para integradores {#action-hooks-for-integrators}

| Hook | Disparado quando |
| --- | --- |
| `aiowc_square_mapping_created` / `_updated` / `_deleted` | Um mapeamento de produto muda. |
| `aiowc_square_sync_log_created` / `_updated` / `_deleted` | Uma execução de sincronização muda de estado. |
| `aiowc_track_event` | O módulo é ativado ou desativado. |

## Limites da licença {#entitlement-limits}

`square` é liberado por inteiro ou não é liberado, sem teto para mapeamentos ou execuções de sincronização. Os limites de requisições da própria API do Square valem do lado dele.

## Verificação de saúde {#health-check}

A rota de diagnóstico informa o estado do próprio módulo (conexão, tokens, mapeamentos), e a ação de reparo corrige o que for possível.

## Limitações conhecidas {#known-gaps}

- **Este módulo sincroniza estoque e catálogo. Ele não recebe pagamentos**, então não registra nenhum gateway de pagamento no WooCommerce.
- **É preciso ter uma conta do Square e um aplicativo OAuth**, e nenhum dos dois vem com o plugin, então o módulo não faz nada até a loja concluir essa configuração do lado do Square.
- Só um local é sincronizado por vez, então uma rede com vários locais no Square espelha um deles no WooCommerce, e não a soma de todos.
- A sincronização do estoque depende de a tarefa de renovação do token rodar. Se o WP-Cron não disparar, o token vence e a sincronização para, e isso aparece como uma falha de sincronização, e não como um vencimento.
- 🔴 **O webhook pula a validação da assinatura quando nenhuma chave de assinatura está configurada.** A rota é pública, então, sem a chave, ela aceita qualquer requisição que chegue até ela e a trata como uma notificação do Square, e são essas notificações que mudam o estoque. Definir a chave de assinatura não é um reforço opcional; faz parte de ativar o webhook.

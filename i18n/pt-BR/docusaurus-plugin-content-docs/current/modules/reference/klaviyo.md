---
id: klaviyo
title: "Integração com o Klaviyo"
description: "Envie ao Klaviyo os eventos da loja, os perfis de clientes e o catálogo de produtos, com entrega em fila idempotente, novas tentativas registradas e consentimentos separados para e-mail e SMS."
keywords:
  - klaviyo woocommerce
  - email marketing integration
  - customer profile sync
  - catalog sync
format: md
---
## Visão geral {#overview}

O módulo Integração com o Klaviyo envia a atividade da loja ao Klaviyo, para que os fluxos de e-mail e SMS de lá possam agir com base nela. Três coisas são enviadas: **eventos** (um produto visualizado ou adicionado ao carrinho, um pedido feito, cancelado ou reembolsado), **perfis** (o cadastro do cliente, com os consentimentos) e o **catálogo** (os produtos, para que o Klaviyo possa mostrá-los em um e-mail).

O que diferencia este módulo de um simples webhook é que a entrega é tratada como algo que pode falhar. Cada evento entra em uma fila, em uma tabela local, com uma **chave de idempotência**, uma situação, uma contagem de tentativas e o horário da próxima tentativa, e uma tarefa de novas tentativas cuida das falhas. A resposta do Klaviyo fica guardada junto com o evento, então uma falha pode ser diagnosticada, em vez de adivinhada.

O consentimento é modelado de forma explícita: o vínculo de perfil registra separadamente o consentimento para e-mail e o consentimento para SMS.

Ele serve para lojas que fazem o marketing pelo Klaviyo.

## Disponibilidade {#availability}

| Item | Valor |
| --- | --- |
| Chave do módulo | `klaviyo` |
| Nível | Premium |
| Chave de liberação | `klaviyo` |
| Aba de administração | `klaviyo` |
| Opção de ativação | `aiowc_module_enabled_klaviyo` (desligada até ser ligada) |
| Namespace REST | `aiowc/v1` |

`registerHooks()` registra as rotas REST e as tarefas e depois registra os listeners de eventos do WooCommerce **só quando a loja está conectada**. É a abordagem certa: sem credenciais, nenhum evento da loja é capturado, e nenhuma fila se acumula atrás de uma conexão que não existe.

## Configurações {#settings}

As configurações são lidas e gravadas por `GET`/`POST /klaviyo/settings`. As credenciais ficam em um repositório de credenciais próprio, e não junto com as configurações comuns.

## Eventos {#events}

O listener captura estes eventos do WooCommerce e do WordPress:

| Hook | O que significa para o Klaviyo |
| --- | --- |
| `woocommerce_add_to_cart` | Um produto foi adicionado a um carrinho. |
| `woocommerce_checkout_init` | Uma finalização de compra foi iniciada. |
| `woocommerce_checkout_order_processed` | Um pedido foi feito. |
| `woocommerce_order_status_completed` | Um pedido foi concluído. |
| `woocommerce_order_status_cancelled` | Um pedido foi cancelado. |
| `woocommerce_order_status_refunded` | Um pedido foi reembolsado. |
| `woocommerce_created_customer` | Uma conta de cliente foi criada. |
| `woocommerce_customer_save_address`, `profile_update` | Os dados de um cliente mudaram. |

Cada um vira uma linha com o tipo e o nome, o e-mail e o id do cliente, o conteúdo em JSON e uma **chave de idempotência**. É a chave que impede que um hook disparado de novo ou uma tarefa repetida registre o mesmo evento duas vezes no Klaviyo.

## Entrega e novas tentativas {#delivery-and-retries}

A situação de um evento é `pending`, `sent`, `failed` ou `retrying`, com uma contagem de tentativas, o horário da última tentativa e o da próxima. Uma tarefa de envio esvazia a fila, e uma tarefa de novas tentativas cuida das falhas, guardando na linha a mensagem de erro e a resposta do próprio Klaviyo.

As novas tentativas também podem ser feitas à mão: `/klaviyo/events/retry` tenta de novo um evento, e `/klaviyo/events/retry-all` tenta de novo tudo o que está pendente. É isso que um administrador usa depois de corrigir uma credencial ou depois de uma queda do serviço.

## Perfis e consentimento {#profiles-and-consent}

Um vínculo de perfil liga um cliente do WooCommerce a um id de perfil do Klaviyo e registra o e-mail, o telefone, **o consentimento para e-mail e o consentimento para SMS, separadamente**, além de um hash das propriedades enviadas por último, para que um perfil que não mudou não seja enviado de novo.

Indicadores de consentimento separados fazem diferença: consentir com e-mail não é consentir com SMS, e um módulo que junta os dois coloca a loja do lado errado dessa distinção.

## Catálogo {#catalogue}

Os itens do catálogo ligam um produto do WooCommerce a um id de item do Klaviyo, com um hash de sincronização e a situação `pending`, `synced` ou `failed`, além do erro, quando a sincronização falhou.

## Tela de administração {#admin-screen}

A aba **Klaviyo** conecta e desconecta a conta, mostra a conexão e uma visão geral, lista as listas do Klaviyo e os perfis vinculados, roda uma sincronização de perfis ou do catálogo e mostra a situação do catálogo, lê e limpa o registro de eventos, tenta de novo os eventos que falharam, um a um ou em massa, edita as configurações e roda um diagnóstico com uma ação de reparo.

## Endpoints da API REST {#rest-api-endpoints}

Todas as rotas ficam em `aiowc/v1`, respondem com o envelope `{ success, data, message }` e exigem um administrador.

| Método | Caminho | Finalidade |
| --- | --- | --- |
| POST | `/klaviyo/connect` | Conecta a conta. |
| POST | `/klaviyo/disconnect` | Desconecta a conta. |
| GET | `/klaviyo/connection` | Se a loja está conectada. |
| GET | `/klaviyo/overview` | Um resumo da situação dos eventos, dos perfis e do catálogo. |
| GET | `/klaviyo/lists` | As listas da conta conectada. |
| GET | `/klaviyo/profiles` | Os perfis de cliente vinculados. |
| POST | `/klaviyo/profiles/sync` | Sincroniza os perfis agora. |
| GET | `/klaviyo/catalog/status` | A situação da sincronização do catálogo. |
| POST | `/klaviyo/catalog/sync` | Sincroniza o catálogo agora. |
| GET | `/klaviyo/events/logs` | A fila de eventos e o histórico dela. |
| POST | `/klaviyo/events/retry` | Tenta de novo um evento. |
| POST | `/klaviyo/events/retry-all` | Tenta de novo tudo o que está pendente. |
| POST | `/klaviyo/events/logs/clear` | Limpa o registro. |
| GET / POST | `/klaviyo/settings` | Lê e grava as configurações. |
| GET | `/klaviyo/diagnostics` | Os problemas encontrados. |
| POST | `/klaviyo/diagnostics/repair` | Corrige esses problemas. |

## Integração com o WooCommerce {#woocommerce-integration}

Além dos hooks de eventos listados acima, o módulo registra `cron_schedules` para acrescentar o intervalo em que as tarefas de sincronização rodam. Ele não mostra nada na loja e não muda nenhum comportamento do WooCommerce: ele observa e informa.

## Esquema do banco de dados {#database-schema}

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_klaviyo_event_logs` | A fila de eventos: tipo e nome, e-mail e id do cliente, conteúdo, chave de idempotência, situação, tentativas, última tentativa e próxima tentativa, mensagem de erro e resposta do Klaviyo. |
| `{prefix}aiowc_klaviyo_profile_mappings` | Cliente ligado ao perfil do Klaviyo: id do perfil, e-mail, telefone, consentimentos para e-mail e SMS, um hash das propriedades, horário da última sincronização. |
| `{prefix}aiowc_klaviyo_catalog_items` | Produto ligado ao item do Klaviyo: id do item, hash de sincronização, situação, horário da última sincronização e o erro, se houver. |

## Tarefas em segundo plano {#background-jobs}

| Hook | O que faz |
| --- | --- |
| `aiowc_klaviyo_send_event` | Esvazia a fila de eventos pendentes. |
| `aiowc_klaviyo_retry_failed` | Tenta de novo os eventos que falharam, conforme a agenda de novas tentativas. |
| `aiowc_klaviyo_profile_sync` | Sincroniza os perfis de clientes. |
| `aiowc_klaviyo_catalog_sync` | Sincroniza o catálogo de produtos. |
| `aiowc_klaviyo_log_cleanup` | Apaga as linhas de eventos antigas. |

## Hooks de ação para integradores {#action-hooks-for-integrators}

| Hook | Disparado quando |
| --- | --- |
| `aiowc_klaviyo_event_log_created` / `_updated` | Um evento entra na fila ou muda de situação. |
| `aiowc_track_event` | O módulo é ativado ou desativado. |

## Limites da licença {#entitlement-limits}

`klaviyo` é liberado por inteiro ou não é liberado, sem limite para eventos, perfis ou itens do catálogo. Os limites da própria conta do Klaviyo valem do lado deles.

## Verificação de saúde {#health-check}

A rota de diagnóstico informa o estado do próprio módulo, e a ação de reparo corrige o que for possível.

## Limitações conhecidas {#known-gaps}

- **É preciso ter uma conta no Klaviyo e credenciais da API**, e o plugin não vem com nenhuma. Até a loja conectar uma conta, o módulo não captura nenhum evento. Esse é o comportamento correto, mas significa que “nada está acontecendo” é o estado esperado antes da conexão.
- 🔴 **Dados pessoais dos clientes saem da loja.** Os eventos levam o e-mail do cliente e um conteúdo em JSON; os perfis levam e-mail e telefone. Esse é todo o propósito da integração, mas é uma transferência de dados identificáveis de clientes para terceiros e precisa constar no aviso de privacidade da loja, com uma base legal e, quando for o caso, um acordo de processamento de dados com o Klaviyo.
- O módulo registra no perfil os consentimentos para e-mail e SMS, mas esse consentimento precisa ser coletado em algum lugar; nada neste módulo pede isso ao cliente.
- O conteúdo dos eventos fica guardado por inteiro no próprio site, então o registro de eventos é, ele mesmo, um depósito de dados de clientes, e só a tarefa de limpeza remove as linhas antigas dele.
- Não há nenhum filtro para alterar ou descartar um evento antes que ele entre na fila, então deixar de fora um tipo de evento específico exige desativar o hook no código.

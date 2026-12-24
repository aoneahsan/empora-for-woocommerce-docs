---
id: stock-alerts
title: "Avisos de volta ao estoque"
description: "O módulo mais completo de volta ao estoque: inscrição com dupla confirmação, e-mail quando o estoque volta, registro de cada aviso e um relatório do que os clientes esperam."
keywords:
  - woocommerce back in stock
  - notify me
  - stock alerts
  - restock email
format: md
---
## Visão geral {#overview}

O módulo Avisos de volta ao estoque coloca um formulário “avise-me” nos produtos esgotados, mantém a lista de quem está esperando e manda um e-mail para essas pessoas quando o produto volta. Ele funciona com produtos simples e com variações individuais de um produto variável.

Ele serve para lojas que perdem vendas em páginas de produto esgotado e querem saber por quais produtos as pessoas estão de fato esperando. O módulo também soma essa demanda, e assim a lista de espera funciona também como sinal de reposição.

A [Lista de espera de produtos](/modules/reference/waitlist) faz o mesmo de um jeito mais simples: uma caixa de consentimento, sem dupla confirmação e sem relatório de demanda.

Uma inscrição pode exigir um clique de confirmação antes de valer (double opt-in, ligado por padrão), e todo e-mail de aviso traz um link de descadastro que funciona sem login.

## Disponibilidade {#availability}

| Item | Valor |
| --- | --- |
| Chave do módulo | `stock_alerts` |
| Nível | Premium |
| Chave de liberação | `stock_alerts` |
| Aba de administração | `stock-alerts`, em **Experiência do produto** |
| Opção de ativação | `aiowc_module_enabled_stock_alerts` (desligada até ser ligada) |
| Namespace REST | `aiowc/v1` |

Ativar o módulo cria as duas tabelas abaixo, grava os valores padrão e agenda as duas tarefas pelo Action Scheduler, no grupo `aiowc`. Desativá-lo cancela as duas.

## Configurações {#settings}

Gravadas na linha de opção única `aiowc_bis_settings`, com o autoload desligado.

| Chave armazenada | Padrão | Significado |
| --- | --- | --- |
| `enable_guest_subscriptions` | `true` | Aceita inscrições de clientes que não fizeram login. |
| `require_double_optin` | `true` | Uma inscrição só vale depois que o cliente abre o link de confirmação enviado por e-mail. |
| `notification_email_template` | `default` | Qual template o e-mail de aviso usa. |
| `batch_size` | `50` | O máximo de avisos enviados em uma passada para um produto. |
| `auto_unsubscribe_after_days` | `90` | A idade a partir da qual a tarefa de limpeza remove as inscrições antigas. |
| `show_waitlist_count` | `false` | Mostra na página do produto quantas pessoas já estão esperando. |

## Tela de administração {#admin-screen}

A aba **Alertas de estoque** é uma tela só: uma tabela paginada das inscrições de aviso de reposição, com uma caixa de busca por endereço de e-mail e um filtro de situação com _Aguardando reposição_, _Notificado_, _Descadastrado_ e _Todos_. Cada linha mostra quando a inscrição foi feita, o produto (com o id da variação, quando houver), o e-mail do cliente, a situação e a data do aviso.

Ela chama `GET /stock-alerts/subscriptions` com `page`, `per_page`, `status` e `search`. As rotas de análise de demanda e de histórico de avisos abaixo não têm tela.

## Estados da inscrição {#subscription-states}

| Situação | Significado |
| --- | --- |
| `active` | Esperando o produto voltar. |
| `notified` | O e-mail de volta ao estoque já foi enviado. |
| `unsubscribed` | Removida pelo cliente ou pela tarefa de limpeza, depois que a inscrição passa do prazo de validade. |

Com o double opt-in ligado, uma linha nova é gravada com um `optin_token` e não recebe aviso enquanto `optin_confirmed_at` não for preenchido. Quando o double opt-in é exigido, `NotificationService` lê só as inscrições confirmadas.

## Links de descadastro e de confirmação {#unsubscribe-and-confirmation-links}

Um link de descadastro é aberto a partir de um programa de e-mail, então não pode levar um nonce do WordPress: os nonces ficam presos a uma sessão e vencem em menos de um dia. Em vez disso, o módulo gera um token com `wp_hash()`, no esquema `nonce`, a partir do endereço de e-mail, do id do produto e do id da variação. O token é a credencial. Sem ele, o handler aceitaria um endereço e um id de produto direto da query string, o que permitiria a qualquer pessoa descadastrar qualquer outra.

Os dois lados normalizam o endereço com `sanitize_email()` e convertem os ids em inteiros antes de calcular o hash, porque o handler recebe o endereço já decodificado da URL, enquanto quem monta o link o recebe do jeito que está gravado.

## Endpoints da API REST {#rest-api-endpoints}

Todas as rotas ficam em `aiowc/v1` e respondem com o envelope `{ success, data, message }`. As rotas de administrador exigem `manage_woocommerce`, mais um nonce REST nas requisições autenticadas por cookie.

| Método | Caminho | Finalidade | Permissão | Argumentos obrigatórios |
| --- | --- | --- | --- | --- |
| GET | `/stock-alerts/subscriptions` | As inscrições, paginadas; filtros `status`, `product_id`, `search`. | `manage_woocommerce` | – |
| GET | `/stock-alerts/subscriptions/{id}` | Lê uma inscrição. | `manage_woocommerce` | – |
| DELETE | `/stock-alerts/subscriptions/{id}` | Exclui uma inscrição. | `manage_woocommerce` | – |
| GET | `/stock-alerts/demand` | A demanda no catálogo: os produtos mais esperados, os totais e as estatísticas de avisos. | `manage_woocommerce` | – |
| GET | `/stock-alerts/demand/{product_id}` | A demanda de um produto: quantas pessoas esperam, situação do estoque, conversão, tendência. | `manage_woocommerce` | – |
| GET | `/stock-alerts/notifications` | O histórico de avisos; filtros `status`, `product_id`, `search`. | `manage_woocommerce` | – |
| GET | `/stock-alerts/settings` | Lê as configurações acima. | `manage_woocommerce` | – |
| PUT / PATCH / POST | `/stock-alerts/settings` | Atualiza as configurações acima. | `manage_woocommerce` | – |
| POST | `/stock-alerts/subscribe` | Inscreve um endereço para um produto ou uma variação. Responde `201`. | Aberta a visitantes, nonce REST, 30 requisições por minuto | `product_id`, `email` |
| POST | `/stock-alerts/unsubscribe` | Descadastra um endereço de um produto. | Leitura aberta, 120 requisições por minuto | `email`, `product_id` |
| POST | `/stock-alerts/confirm` | Confirma uma inscrição com double opt-in a partir do token dela. | Leitura aberta, 120 requisições por minuto | `token` |

## Integração com o WooCommerce {#woocommerce-integration}

| Hook | Prioridade | O que o módulo faz |
| --- | --- | --- |
| `woocommerce_single_product_summary` | 31 | Mostra o formulário de aviso, mas só quando o produto é simples e está esgotado. |
| `woocommerce_after_variations_form` | 10 | Mostra o formulário de aviso por variação nos produtos variáveis. |
| `wp_enqueue_scripts` | 10 | Enfileira os arquivos do front-end. |
| `wp_loaded` | 10 | Processa um envio do formulário feito sem JavaScript. |
| `wp_ajax_aiowc_bis_subscribe` / `wp_ajax_nopriv_aiowc_bis_subscribe` | 10 | Processa a inscrição por AJAX de clientes logados e de visitantes. |
| `init` | 10 | Processa os links de descadastro e de confirmação enviados por e-mail. |

O e-mail de aviso é enviado com `wp_mail()`, então sai pelo mesmo meio de envio de e-mail que a loja já usa.

## Esquema do banco de dados {#database-schema}

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_stock_subscriptions` | Uma linha por cliente à espera: produto, variação, e-mail, id do usuário, situação, token e confirmação do opt-in, data do aviso. |
| `{prefix}aiowc_stock_notification_log` | Cada tentativa de aviso, com a situação e a mensagem de erro. |

## Tarefas em segundo plano {#background-jobs}

| Hook | Intervalo | Grupo | O que faz |
| --- | --- | --- | --- |
| `aiowc_bis_stock_check` | 30 minutos | `aiowc` | Encontra os produtos com inscritos à espera que voltaram ao estoque e envia o lote. |
| `aiowc_bis_cleanup` | diário | `aiowc` | Remove as inscrições mais antigas que `auto_unsubscribe_after_days`. |

## Limites da licença {#entitlement-limits}

`stock_alerts` é liberado por inteiro ou não é liberado, sem teto numérico. O único limite numérico é `batch_size`, que é uma configuração da loja, e não da licença, e define quantos e-mails uma passada envia para um produto.

## Verificação de saúde {#health-check}

O módulo informa um aviso quando as tabelas dele estão faltando ou o WooCommerce está inativo. Fora isso, informa que está funcionando normalmente.

## Limitações conhecidas {#known-gaps}

- A tela de administração lista só as inscrições. A análise de demanda e o histórico de avisos podem ser consultados pela API REST, mas não têm tela.
- `notification_email_template` aceita um valor, mas o e-mail de aviso é montado em `NotificationService`, e não escolhido em um conjunto de templates.
- `StockCheckJob` também traz um método auxiliar `schedule()` próprio, que registraria um `wp_schedule_event` de hora em hora. O módulo não o chama (o agendamento passa pela fila de tarefas, a cada 30 minutos), então esse método fica sem uso.

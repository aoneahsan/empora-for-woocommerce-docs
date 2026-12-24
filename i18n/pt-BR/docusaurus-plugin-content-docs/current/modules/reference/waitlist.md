---
id: waitlist
title: "Lista de espera de produtos"
description: "A lista de espera mais simples: uma caixa de consentimento, um formulário por produto ou variação e o e-mail de volta ao estoque, enviado sozinho ou quando você decidir."
keywords:
  - woocommerce waitlist
  - out of stock
  - back in stock email
  - product interest
format: md
---
## Visão geral {#overview}

O módulo Lista de espera de produtos deixa o cliente registrar interesse em um produto esgotado e receber um e-mail quando ele voltar. Um formulário de inscrição aparece na página do produto, as inscrições ficam guardadas por produto ou por variação, e os e-mails saem automaticamente quando o estoque volta ou sob demanda, pela tela de administração.

Ele serve para lojas que querem uma fila nos produtos esgotados e querem controlar quando sai o e-mail de “voltou ao estoque”. A configuração de atraso existe para que a reposição possa ser conferida antes de centenas de clientes serem avisados.

Ele se sobrepõe a [Avisos de volta ao estoque](/modules/reference/stock-alerts), que faz o mesmo trabalho com double opt-in, análise de demanda e um registro de avisos. Este módulo é o mais simples dos dois: o consentimento é uma única caixa de seleção obrigatória, e não há etapa de confirmação do opt-in.

## Disponibilidade {#availability}

| Item | Valor |
| --- | --- |
| Chave do módulo | `waitlist` |
| Nível | Premium |
| Chave de liberação | `waitlist` |
| Aba de administração | `waitlist`, em **Experiência do produto** |
| Opção de ativação | `aiowc_module_enabled_waitlist` (desligada até ser ligada) |
| Namespace REST | `aiowc/v1` |

Ativar o módulo cria as duas tabelas abaixo, grava os valores padrão e agenda as duas tarefas. Desativá-lo cancela o agendamento delas.

## Configurações {#settings}

Gravadas na linha de opção `aiowc_wl_settings`, com o autoload desligado. Os valores padrão só são gravados quando essa linha está vazia.

| Chave armazenada | Padrão | Significado |
| --- | --- | --- |
| `enable_waitlist` | `true` | Aceita inscrições novas. Desligada, toda tentativa de inscrição falha com `waitlist_disabled`. |
| `require_login` | `false` | Recusa a inscrição de um visitante com `login_required`. |
| `auto_notify` | `true` | Envia automaticamente quando o estoque volta. Desligada, só o controle da administração envia. |
| `notification_delay` | `0` | Os minutos de espera depois de uma reposição antes do envio. Acima de zero, um evento único é agendado, em vez de o envio acontecer na hora. |
| `max_waitlist_size` | `0` | O limite por produto; `0` significa sem limite. Uma lista cheia recusa com `waitlist_full`. |
| `priority_window_hours` | `24` | Gravada, mas não é lida em lugar nenhum. Veja [Limitações conhecidas](#known-gaps). |

> O prefixo de configurações `aiowc_wl_` é compartilhado com o módulo [Lista de desejos](/modules/reference/wishlist), então os dois gravam na mesma linha `aiowc_wl_settings`. Veja [Limitações conhecidas](#known-gaps).

## Inscrição {#joining}

`WaitlistService::joinWaitlist()` recusa nesta ordem, cada caso com o próprio código de erro: um endereço de e-mail inválido, a falta de consentimento, o módulo desativado, um visitante quando `require_login` está ligado, um produto desconhecido, um produto que **já está em estoque**, um endereço que já está na lista daquele produto e uma lista que chegou a `max_waitlist_size`. Só então a inscrição é gravada, com a situação `active` e o consentimento registrado.

## Tela de administração {#admin-screen}

A aba **Lista de espera de produtos** envia os e-mails de volta ao estoque. Você informa o id de um produto e, se quiser, o id de uma variação, e então usa **Mostrar quem está esperando**, que lê `GET /waitlist/entries` para esse produto, ou **Avisar todos que estão esperando**, que envia depois de uma confirmação. A tela diz com clareza que e-mails de verdade chegam a clientes de verdade e que não há como desfazer, e informa quantos foram enviados e quantos falharam.

## Endpoints da API REST {#rest-api-endpoints}

Todas as rotas ficam em `aiowc/v1` e respondem com o envelope `{ success, data, message }`.

| Método | Caminho | Finalidade | Permissão | Argumentos obrigatórios |
| --- | --- | --- | --- | --- |
| POST | `/waitlist/join` | Entra na lista de espera de um produto ou de uma variação. | Aberta a visitantes, nonce REST, 30 requisições por minuto | `product_id`, `email`, `consent` |
| DELETE | `/waitlist/{id}/leave` | Sai de uma inscrição. A posse é conferida com o usuário logado. | Usuário logado | `id` |
| GET | `/waitlist/my-items` | As inscrições do próprio usuário logado. | Usuário logado | – |
| GET | `/waitlist/entries` | Uma página de inscrições, que pode ser restrita por `product_id`. `per_page` tem limite de 50 e padrão de 20. | `manage_woocommerce` | – |
| POST | `/waitlist/notify-all` | Envia um e-mail a todos que esperam por um produto. Envia na hora; devolve `sent` e `failed`. | `manage_woocommerce` | `product_id` |
| GET | `/waitlist/settings` | Lê as configurações. | `manage_woocommerce` | – |
| PUT / PATCH / POST | `/waitlist/settings` | Atualiza as configurações. | `manage_woocommerce` | – |

`notify-all` não faz nada e informa zero quando o produto não está em estoque no momento em que roda.

## Integração com o WooCommerce {#woocommerce-integration}

| Hook | Prioridade | O que o módulo faz |
| --- | --- | --- |
| `woocommerce_single_product_summary` | 32 | Mostra o formulário de inscrição. |
| `woocommerce_product_set_stock_status` | 10 | Com `instock`, dispara os avisos desse produto. |
| `woocommerce_variation_set_stock_status` | 10 | Com `instock`, dispara os avisos do produto pai dessa variação e da própria variação. |

Os dois hooks de estoque respeitam `auto_notify`. Quando `notification_delay` está acima de zero, eles agendam um evento único `aiowc_waitlist_check_stock`, em vez de enviar na hora.

**Shortcode**: `[aiowc_waitlist_form]` mostra o formulário de inscrição fora da página do produto.

Os e-mails são enviados com `wp_mail()`.

## Esquema do banco de dados {#database-schema}

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_waitlists` | Uma linha por cliente à espera: produto, variação, id do usuário, e-mail, situação, consentimento, data do aviso. |
| `{prefix}aiowc_waitlist_notifications` | Uma linha por aviso enviado, com uma coluna `opened_at`. |

## Tarefas em segundo plano {#background-jobs}

| Hook | Intervalo | O que faz |
| --- | --- | --- |
| `aiowc_waitlist_check_stock` | de hora em hora | Percorre os produtos com inscrições ativas e avisa sobre os que voltaram ao estoque. Retorna na hora quando `auto_notify` está desligado. |
| `aiowc_waitlist_cleanup` | diário | Remove as inscrições antigas. |

## Limites da licença {#entitlement-limits}

`waitlist` é liberado por inteiro ou não é liberado, sem teto numérico. Os únicos limites numéricos são `max_waitlist_size`, uma configuração da loja, e o teto de 50 linhas por página na rota de inscrições.

## Verificação de saúde {#health-check}

O módulo informa um aviso quando as tabelas dele estão faltando ou o WooCommerce está inativo. Fora isso, informa que está funcionando normalmente.

## Limitações conhecidas {#known-gaps}

- **O prefixo de configurações colide com o da Lista de desejos.** Os dois módulos declaram `SETTINGS_PREFIX = 'aiowc_wl_'` e os dois gravam em `aiowc_wl_settings`. A Lista de espera só grava os valores padrão quando essa linha está vazia, então, se a Lista de desejos for ativada primeiro, a linha já existe e as chaves da Lista de espera nunca são gravadas. O serviço dela passa então a usar os próprios valores padrão fixos no código, e o administrador não consegue mudá-los.
- ~~Não há rota nem tela de configurações.~~ **Corrigido em 14 de setembro de 2026:** as configurações podem ser editadas na aba **Configurações**, por `GET`/`PATCH /waitlist/settings`. 🔴 A colisão de prefixo acima continua valendo: um formulário não resolve se a Lista de desejos é a dona da linha em que os valores são gravados.
- `priority_window_hours` é gravada e nunca lida.
- A tabela de avisos tem uma coluna `opened_at`, mas nada grava nela: não há rastreamento de abertura.
- O caminho com atraso agenda o hook da tarefa de hora em hora como um evento único, então ele avisa sobre todos os produtos que voltaram ao estoque, e não só sobre o que o disparou.

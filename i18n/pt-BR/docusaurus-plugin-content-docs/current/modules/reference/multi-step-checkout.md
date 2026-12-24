---
id: multi-step-checkout
title: "Pagamento em várias etapas"
description: "Divida o checkout clássico do WooCommerce em etapas salvas ao longo do caminho, valide cada etapa, recupere o andamento e ofereça um produto como oferta adicional."
keywords:
  - woocommerce multi step checkout
  - checkout steps
  - save checkout progress
  - order bump
format: md
---
## Visão geral {#overview}

O módulo Pagamento em várias etapas divide a página única de finalização da compra do WooCommerce em uma sequência de etapas (por padrão, Cart, Shipping, Payment e Review) e salva o progresso conforme o cliente avança. Um cliente que sai e volta retoma a etapa em que tinha parado, com o que já tinha preenchido.

Como cada etapa é validada separadamente, o cliente fica sabendo de um problema na etapa que o causou, em vez de encontrar todos os erros de uma vez ao enviar.

O módulo também traz dois recursos de conversão: selos de confiança mostrados ao lado da etapa de pagamento e um **order bump**, um único produto oferecido durante a finalização da compra.

Ele serve para finalizações de compra longas, em que um formulário único faz clientes desistirem.

## Disponibilidade {#availability}

| Item | Valor |
| --- | --- |
| Chave do módulo | `multi-step-checkout` |
| Nível | Premium |
| Chave de liberação | `multi-step-checkout` |
| Aba de administração | `multi-step-checkout` |
| Opção de ativação | `aiowc_module_enabled_multi-step-checkout` (desligada até ser ligada) |
| Namespace REST | `aiowc/v1` |

Ativar o módulo cria as duas tabelas abaixo, grava os valores padrão e agenda a tarefa de limpeza das sessões.

`registerHooks()` retorna antes do fim quando a licença não libera `multi-step-checkout`.

## Configurações {#settings}

Gravadas na linha de opção única `aiowc_msc_settings`.

| Chave armazenada | Padrão | Significado |
| --- | --- | --- |
| `enable_multi_step` | `true` | Se a finalização da compra é dividida em etapas. |
| `step_labels` | `['Cart','Shipping','Payment','Review']` | Os quatro nomes de etapa mostrados no indicador de progresso. |
| `show_trust_badges` | `true` | Se os selos de confiança aparecem. |
| `trust_badges` | Secure Checkout (lock) | Os próprios selos: um rótulo e um nome de ícone em cada um. |
| `order_bump_product_id` | `0` | O produto oferecido como order bump. `0` significa nenhum. |
| `session_ttl_days` | `30` | Por quanto tempo uma sessão de finalização da compra salva é guardada. |

## Etapas e progresso salvo {#steps-and-saved-progress}

Cada etapa é salva na tabela de sessões do módulo assim que o cliente a conclui, identificada por um id de sessão e, no caso de um cliente logado, pelo id de usuário dele. Os dados gravados das etapas e a última etapa alcançada são o que `GET /checkout/restore` devolve, então o indicador de progresso e o formulário voltam ao ponto em que o cliente parou.

As sessões têm uma data de expiração calculada a partir de `session_ttl_days` e são removidas pela tarefa de limpeza quando passam dela.

## Campos por etapa {#step-fields}

O módulo mantém uma tabela de campos própria, para que um campo possa ser atribuído a uma etapa específica, com rótulo, tipo, indicador de obrigatório, opções, regras de validação e ordem próprios. É assim que se faz um campo aparecer na etapa 2, e não onde o formulário da finalização da compra o colocaria.

## Order bump {#order-bump}

Quando `order_bump_product_id` indica um produto, ele é oferecido em `woocommerce_review_order_before_payment`, ao lado da seção de pagamento, no momento em que o cliente está fechando a compra. Um produto, e não uma lista.

## Tela de administração {#admin-screen}

A aba **Pagamento em várias etapas** edita os nomes das etapas, os selos de confiança, o produto do order bump e a duração das sessões, e gerencia os campos por etapa.

## Endpoints da API REST {#rest-api-endpoints}

Todas as rotas ficam em `aiowc/v1` e respondem com o envelope `{ success, data, message }`.

| Método | Caminho | Finalidade | Permissão | Argumentos obrigatórios |
| --- | --- | --- | --- | --- |
| GET | `/checkout/steps/fields` | Todas as definições de campo das etapas. | `manage_woocommerce` | – |
| POST | `/checkout/steps/fields` | Cria um campo de etapa. | `manage_woocommerce` | – |
| PATCH | `/checkout/steps/fields/{id}` | Atualiza um campo de etapa. | `manage_woocommerce` | `id` |
| DELETE | `/checkout/steps/fields/{id}` | Exclui um campo de etapa. | `manage_woocommerce` | `id` |
| GET / PATCH / PUT / POST | `/checkout/steps/settings` | Lê e grava as configurações do módulo. | `manage_woocommerce` | – |
| POST | `/checkout/save-step` | Salva o progresso do cliente em uma etapa. | Nonce, com limite de requisições | – |
| POST | `/checkout/validate-step` | Valida uma etapa sem enviar o pedido. | Nonce, com limite de requisições | – |
| GET | `/checkout/restore` | Restaura a etapa e os dados de uma sessão salva. | Pública, com limite de requisições | – |

Estas ficam em `/checkout/steps/` e nos três verbos de etapa, enquanto o módulo separado [Campos personalizados na finalização da compra](/modules/reference/checkout) é dono de `/checkout/fields` e `/checkout/settings`, então nenhum encobre o outro.

## Integração com o WooCommerce {#woocommerce-integration}

| Hook | O que o módulo faz |
| --- | --- |
| `woocommerce_before_checkout_form` | Desenha o indicador de progresso das etapas acima do formulário. |
| `woocommerce_checkout_fields` | Atribui os campos configurados às etapas deles. |
| `woocommerce_checkout_process` | Valida o envio considerando todas as etapas. |
| `woocommerce_review_order_before_payment` | Mostra os selos de confiança e o order bump. |
| `wp_enqueue_scripts` | Carrega os arquivos da navegação entre etapas e do salvamento do progresso. |

## Esquema do banco de dados {#database-schema}

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_checkout_sessions` | O progresso salvo: o id da sessão, o cliente, se estiver logado, os dados das etapas, a última etapa alcançada e uma data de expiração. |
| `{prefix}aiowc_msc_checkout_fields` | As definições dos campos das etapas: chave, rótulo, tipo, a etapa a que o campo pertence, indicador de obrigatório, opções, regras de validação, ordem, indicador de ativado. |

A tabela de campos tem o prefixo `msc_` porque o nome mais simples pertence ao módulo separado [Campos personalizados na finalização da compra](/modules/reference/checkout).

## Tarefas em segundo plano {#background-jobs}

| Hook | Intervalo | O que faz |
| --- | --- | --- |
| `aiowc_checkout_cleanup_sessions` | diário | Exclui as sessões salvas que passaram da expiração. |

A tarefa roda no WP-Cron, com o primeiro agendamento uma hora depois que o módulo é ativado.

## Hooks de ação para integradores {#action-hooks-for-integrators}

| Hook | Disparado quando |
| --- | --- |
| `aiowc_track_event` | O módulo é ativado ou desativado. |

## Limites da licença {#entitlement-limits}

`multi-step-checkout` é liberado por inteiro ou não é liberado, sem limite para o número de campos de etapa ou de sessões salvas. O order bump tem **um** produto por decisão de projeto, e não por um limite imposto pela licença.

## Verificação de saúde {#health-check}

O módulo informa um aviso quando as tabelas dele estão faltando ou o WooCommerce está inativo; fora isso, informa que está funcionando normalmente. Um módulo desativado informa que está desativado.

## Limitações conhecidas {#known-gaps}

- **Dois módulos filtram `woocommerce_checkout_fields`**: este e [Campos personalizados na finalização da compra](/modules/reference/checkout). Com os dois ativados, ambos alteram o mesmo array de campos, e nada coordena o resultado nem avisa que os dois estão ativos.
- O número de etapas é fixo em quatro, definido pelos nomes padrão; a configuração renomeia as etapas, mas não acrescenta nem remove nenhuma.
- O order bump é um único id de produto, sem segmentação: ele é oferecido a todos os clientes, seja o que for que esteja no carrinho.
- Uma sessão salva guarda o que o cliente preencheu até expirar, o que leva 30 dias por padrão. São dados da finalização da compra armazenados, e vale considerá-los na política de retenção e de privacidade da loja.

## O que mudou em 12 de dezembro de 2026 {#changed-on-2026-12-12}

O selo de confiança `Money-Back Guarantee` deixou de vir como padrão; agora o padrão é só **Secure Checkout**.

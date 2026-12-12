---
id: checkout
title: "Campos personalizados na finalização da compra"
description: "Acrescente campos à finalização da compra do WooCommerce, com lógica condicional e validação, guardados no pedido e mostrados na tela do pedido, na página da conta e nos e-mails."
keywords:
  - woocommerce checkout fields
  - custom checkout
  - checkout validation
  - conditional checkout fields
format: md
---
## Visão geral {#overview}

Campos personalizados na finalização da compra acrescenta campos à finalização da compra do WooCommerce: uma instrução de entrega, um número de identificação fiscal (VAT), uma referência de ordem de compra, a data até a qual o cliente precisa do pedido. Cada campo declara onde fica, se é obrigatório, como é validado e em que condições ele aparece.

Os valores ficam guardados no pedido, na tabela própria do módulo, e aparecem onde quer que o pedido apareça: a tela do pedido na administração, a página de detalhes do pedido do cliente e os e-mails do pedido.

Um layout pode ser salvo, para que a disposição do formulário da finalização da compra seja ela mesma algo guardado e que se pode trocar, em vez de um conjunto de posições de campos avulsas.

Ele serve para lojas que precisam coletar algo que a finalização da compra do WooCommerce não pede.

## Disponibilidade {#availability}

| Item | Valor |
| --- | --- |
| Chave do módulo | `checkout` |
| Nível | Premium |
| Chave de liberação | `checkout` |
| Aba de administração | `checkout` |
| Opção de ativação | `aiowc_module_enabled_checkout` (desligada até ser ligada) |
| Namespace REST | `aiowc/v1` |

Ativar o módulo cria as três tabelas abaixo, grava os padrões e agenda a tarefa de limpeza.

`registerHooks()` não faz nenhuma verificação de licença própria; o registro de módulos aplica o bloqueio por liberação de forma central antes de chamá-lo.

## Configurações {#settings}

Gravadas na linha de opção única `aiowc_co_settings`. Os padrões são gerados por um método, e não declarados como constante, porque um deles é codificado em JSON em tempo de execução.

| Chave armazenada | Padrão | Significado |
| --- | --- | --- |
| `field_positions` | `["billing","shipping","order"]` | As seções em que os campos podem ser colocados, gravadas como uma string JSON. |
| `enable_field_validation` | `true` | Se as regras de validação próprias do módulo são aplicadas. |
| `enable_conditional_logic` | `true` | Se as regras condicionais são avaliadas. |

## Campos {#fields}

| Campo | Significado |
| --- | --- |
| `field_key` | A chave estável sob a qual o valor é guardado. |
| `label` | O rótulo mostrado ao cliente. |
| `field_type` | O controle usado. O padrão é `text`. |
| `placeholder` | O texto de exemplo do controle. |
| `required` | Se a finalização da compra se recusa a seguir sem ele. |
| `section` | `billing`, `shipping` ou `order`. O padrão é `billing`. |
| `position` | Onde o campo fica dentro dessa seção. O padrão é `after_billing_form`. |
| `priority` | A ordem em que os campos aparecem. |
| `options` | As opções, para um tipo de campo que as tenha. Gravadas em JSON. |
| `conditional_rules` | Quando o campo é mostrado. Gravadas em JSON. |
| `validation_rules` | Como um valor enviado é conferido. Gravadas em JSON. |
| `enabled` | Se o campo está no formulário. |

## Layouts {#layouts}

Um layout é uma disposição do formulário da finalização da compra, com nome e guardada, e `is_active` decide qual está valendo. **Nenhum layout vem ativo por padrão**, então uma loja que não escolheu um fica com as posições definidas campo a campo, e não com um layout.

## Validação {#validation}

A validação roda em `woocommerce_after_checkout_validation`, então um valor que falha aparece junto com os outros erros da finalização da compra do próprio WooCommerce, e não em uma etapa separada. O módulo também oferece `POST /checkout/validate` para conferir um valor antes do envio, e é isso que permite ao formulário apontar um problema enquanto o cliente digita.

## Tela de administração {#admin-screen}

A aba **Finalizar compra** define os campos (criar, editar, excluir e reordenar), gerencia os layouts e edita as configurações do módulo. Um endpoint de visão geral sustenta um resumo do que está configurado, e os valores coletados de cada campo podem ser consultados na mesma tela.

## Endpoints da API REST {#rest-api-endpoints}

Todas as rotas ficam em `aiowc/v1` e respondem com o envelope `{ success, data, message }`. Todas as rotas exigem `manage_woocommerce`, exceto `/checkout/validate`.

| Método | Caminho | Finalidade |
| --- | --- | --- |
| GET | `/checkout/fields` | Todas as definições de campo. |
| POST | `/checkout/fields` | Cria um campo. |
| GET | `/checkout/fields/{id}` | Um campo. |
| PATCH / PUT / POST | `/checkout/fields/{id}` | Atualiza um campo. Os três verbos estão registrados. |
| DELETE | `/checkout/fields/{id}` | Exclui um campo. |
| GET | `/checkout/fields/{id}/values` | Os valores coletados para um campo. |
| POST | `/checkout/fields/reorder` | Reordena os campos. |
| GET | `/checkout/overview` | Um resumo da finalização da compra configurada. |
| GET / PATCH / PUT / POST | `/checkout/settings` | Lê e grava as configurações do módulo. |
| POST | `/checkout/validate` | Valida um valor antes do envio. Nonce, com limite de requisições. |

Estas ficam em `/checkout/`, enquanto o módulo separado [Pagamento em várias etapas](/modules/reference/multi-step-checkout) é dono de `/checkout/steps/` e das próprias rotas de etapas, então nenhum encobre o outro.

## Integração com o WooCommerce {#woocommerce-integration}

| Hook | O que o módulo faz |
| --- | --- |
| `woocommerce_checkout_fields` | Acrescenta os campos configurados ao formulário da finalização da compra. |
| `woocommerce_billing_fields` / `woocommerce_shipping_fields` | Coloca campos dentro dessas duas seções. |
| `woocommerce_before_checkout_form` / `_after_checkout_form` | Mostra os campos posicionados fora das seções padrão. |
| `woocommerce_after_checkout_validation` | Aplica as regras de validação junto com as do próprio WooCommerce. |
| `woocommerce_checkout_create_order` | Guarda no pedido os valores enviados. |
| `woocommerce_admin_order_data_after_billing_address` / `_shipping_address` | Mostra os valores na tela do pedido na administração. |
| `woocommerce_order_details_after_order_table` | Mostra os valores na página do pedido do cliente. |
| `woocommerce_email_after_order_table` | Acrescenta os valores aos e-mails do pedido. |
| `wp_enqueue_scripts`, `wp_footer` | Carrega os arquivos da lógica condicional e da validação. |

## Esquema do banco de dados {#database-schema}

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_checkout_fields` | As definições de campo: chave, rótulo, tipo, texto de exemplo, indicador de obrigatório, seção e posição, prioridade, opções, regras condicionais e de validação em JSON, indicador de ativado. |
| `{prefix}aiowc_checkout_layouts` | Layouts de formulário com nome, dos quais um pode estar ativo, com a disposição guardada como configuração. |
| `{prefix}aiowc_checkout_field_values` | Uma linha por valor coletado: o campo, o pedido e o valor. |

A tabela de campos se chama `aiowc_checkout_fields`. O módulo separado [Pagamento em várias etapas](/modules/reference/multi-step-checkout) mantém a própria tabela de campos com o prefixo `msc_`, então os dois nunca compartilham uma linha.

## Tarefas em segundo plano {#background-jobs}

| Hook | Intervalo | O que faz |
| --- | --- | --- |
| `aiowc_checkout_field_cleanup` | diário | Exclui os valores coletados cuja **definição de campo** não existe mais. |

A tarefa roda no Action Scheduler, no grupo `aiowc`.

## Hooks de ação para integradores {#action-hooks-for-integrators}

| Hook | Disparado quando |
| --- | --- |
| `aiowc_track_event` | O módulo é ativado ou desativado. |

O módulo não oferece nenhum filtro para acrescentar um tipo de campo ou uma regra de validação.

## Limites da licença {#entitlement-limits}

`checkout` é liberado por inteiro ou não é liberado, sem limite para o número de campos, layouts ou valores guardados.

## Verificação de saúde {#health-check}

O módulo informa um aviso quando as tabelas dele estão faltando ou o WooCommerce está inativo; fora isso, informa que está funcionando normalmente. Um módulo desativado informa que está desativado.

## Limitações conhecidas {#known-gaps}

- **Dois módulos filtram `woocommerce_checkout_fields`**: este e [Pagamento em várias etapas](/modules/reference/multi-step-checkout). Com os dois ativados, ambos alteram o mesmo array de campos, e nada coordena o resultado nem avisa que os dois estão ativos.
- Nenhum layout vem ativo por padrão, então o recurso de layouts não faz nada até que um seja escolhido de forma explícita, o que é fácil de confundir com o recurso não funcionando.
- Não há filtro para tipos de campo nem para regras de validação, então qualquer coisa que o módulo ainda não implementa exige modificá-lo.
- **Excluir um campo exclui os valores coletados nele**, inclusive os de pedidos concluídos, então o que um cliente digitou no passado se perde junto com a definição. Não há confirmação dessa consequência nem exportação antes.
- Mover um pedido para a lixeira **não** remove os valores dos campos da finalização da compra; excluí-lo
  permanentemente remove. Isso é proposital: um pedido na lixeira pode ser restaurado, e esses valores não podem
  ser recuperados depois de excluídos, então removê-los ao mover para a lixeira destruiria dados que a loja ainda
  acredita ter. Esvaziar a lixeira os exclui.

## O que mudou em 13 de setembro de 2026 {#changed-on-2026-09-13}

Esta página registrava antes que **excluir um pedido não removia os valores dos campos da finalização da compra
dele**: o repositório tinha um método de exclusão por pedido que ninguém chamava, e a tarefa de limpeza só removia
os valores que ficavam órfãos quando um *campo* era excluído, o que é outra questão. Agora a exclusão permanente de
um pedido os remove, tanto para pedidos em `wp_posts` quanto para pedidos nas tabelas do HPOS. A mudança é
registrada aqui, em vez de sumir sem aviso, porque esta página publicou a informação anterior e porque ela muda o
que uma resposta sobre retenção de dados deve dizer.

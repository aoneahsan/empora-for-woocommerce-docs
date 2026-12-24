---
id: abandoned-cart
title: "Recuperação de carrinhos abandonados"
description: "Registre os carrinhos deixados antes da finalização da compra e mande ao cliente um link que restaura o carrinho, se quiser com um cupom de uso único, na programação que você definir."
keywords:
  - woocommerce abandoned cart
  - cart recovery email
  - recovery coupon
  - empora abandoned cart
format: md
---
## Visão geral {#overview}

O módulo Recuperação de carrinhos abandonados registra os carrinhos que os clientes deixam sem finalizar a compra e envia a esses clientes um e-mail com um link que restaura o carrinho, opcionalmente com um cupom do WooCommerce de uso único. O acompanhamento segue uma programação definida pelo dono da loja.

Ele serve para lojas que querem ir atrás das compras não finalizadas sem acrescentar um serviço externo. A captura, o agendamento, o envio e a limpeza rodam todos dentro da própria instalação do WordPress da loja, e o e-mail sai pelo `wp_mail`.

Este módulo envia lembretes de carrinho e nada mais. Para escrever aos clientes depois de outros eventos, como um primeiro pedido, um reembolso ou um produto de volta ao estoque, monte um fluxo em [E-mail e automações](/modules/reference/email-automation).

## Disponibilidade {#availability}

| Item | Valor |
| --- | --- |
| Chave do módulo | `abandoned_cart` |
| Nível | Premium |
| Chave de liberação | `abandoned_cart` |
| Aba de administração | `abandoned-cart`, em **Marketing e e-mail** |
| Opção de ativação | `aiowc_module_enabled_abandoned_cart` (desligada até ser ligada) |
| Namespace REST | `aiowc/v1` |

A classe do módulo é construída na inicialização, mas não registra hooks, rotas REST nem tarefas até que o módulo seja ligado na tela Módulos, e ele só pode ser ligado enquanto a licença tiver `abandoned_cart` entre os módulos liberados. Ativá-lo cria as três tabelas listadas abaixo, grava as configurações padrão e agenda as três tarefas em segundo plano. Desativá-lo cancela o agendamento delas; as tabelas e as linhas delas continuam onde estão.

## Configurações {#settings}

As configurações ficam em uma única linha de opção, `aiowc_ac_settings`, gravada com `autoload=false`. Instalações anteriores a essa linha única mantêm opções separadas por chave, com o nome `aiowc_ac_<key>`; elas são migradas na primeira leitura depois da atualização.

| Nome na API | Chave armazenada | Padrão | Significado |
| --- | --- | --- | --- |
| `abandonTimeout` | `abandon_timeout` | `60` | Minutos de inatividade depois dos quais um carrinho capturado passa a ser considerado abandonado. |
| `enableGuestCapture` | `enable_guest_capture` | `true` | Se o script da finalização da compra captura o e-mail de visitantes que não fizeram login. |
| `emailSequence` | `email_sequence` | `[1, 3, 7]` | Intervalos, **em horas**, contados a partir do abandono, em que cada e-mail de recuperação é agendado. |
| `autoCoupon` | `auto_coupon` | `true` | Se um cupom de recuperação é criado e incluído no e-mail. |
| `couponDiscountType` | `coupon_discount_type` | `percent` | `percent` cria um cupom percentual; qualquer outro valor cria um desconto fixo no carrinho. |
| `couponValue` | `coupon_value` | `10` | Valor do desconto, lido de acordo com o tipo acima. |
| `couponExpiry` | `coupon_expiry` | `7` | Dias até o cupom gerado expirar. |
| `cleanupDays` | `cleanup_days` | `30` | Idade, em dias, a partir da qual a tarefa de limpeza exclui as linhas de carrinhos não recuperados. |
| `emailFromName` | `email_from_name` | título do site | Nome do remetente nos e-mails de recuperação. |
| `emailFromAddress` | `email_from_address` | e-mail do administrador do site | Endereço do remetente nos e-mails de recuperação. |

`emailSequence` é gravado na opção como um array JSON e lido de volta como array. Cada valor é passado para `strtotime()` como um número de horas, então o padrão de fábrica envia por volta de 1, 3 e 7 horas depois de o carrinho ser marcado como abandonado. Horas, não dias.

O módulo vem com três assuntos de e-mail (“Você deixou algo para trás.”, “Seu carrinho está esperando”, “Última chance de concluir sua compra”). Eles são atribuídos pela posição, e uma sequência com mais de três itens reutiliza o primeiro assunto em todas as mensagens seguintes. Os assuntos não são configuráveis.

## Tela de administração {#admin-screen}

A aba **Carrinhos abandonados** mostra as estatísticas de recuperação e os carrinhos capturados:

- Números de resumo lidos de `GET /abandoned-carts/stats`.
- Uma tabela paginada de carrinhos (cliente, quantidade de itens, valor do carrinho, tempo desde o abandono e situação), com um filtro de situação que oferece todos os carrinhos, abandonados, recuperados, convertidos e expirados.
- Um controle para atualizar e, quando uma requisição falha, outro para tentar de novo.

A tela só faz leituras. Os endpoints de configuração abaixo existem, mas nenhum controle desta tela grava neles, então os padrões de fábrica valem, a menos que a rota de configurações seja chamada diretamente.

## Endpoints da API REST {#rest-api-endpoints}

Todas as rotas ficam no namespace `aiowc/v1`. Abaixo, “Gerenciar” significa que quem chama precisa de `manage_woocommerce`, além de um nonce REST válido quando a requisição é autenticada por cookie.

| Método | Caminho | Finalidade | Argumentos obrigatórios |
| --- | --- | --- | --- |
| GET | `/abandoned-carts` | Lista os carrinhos; aceita `page`, `per_page`, `status`. | – |
| GET | `/abandoned-carts/{id}` | Lê um carrinho. | `id` |
| POST | `/abandoned-carts/capture` | Captura um carrinho e o e-mail dele na finalização da compra. | `email` |
| GET | `/abandoned-carts/overview` | Contagens para a visão geral da administração. | – |
| GET / POST | `/abandoned-carts/unsubscribe` | Interrompe os lembretes para o endereço de um link de e-mail assinado; pública e com limite de requisições. | `e`, `t` |
| GET | `/abandoned-carts/stats` | Estatísticas de recuperação. | – |
| GET | `/abandoned-carts/settings` | Lê as configurações acima. | – |
| PUT / PATCH / POST | `/abandoned-carts/settings` | Atualiza as configurações acima. | – |
| GET | `/abandoned-carts/track/open/{email_id}` | Registra a abertura de um e-mail. | `email_id` |
| GET | `/abandoned-carts/track/click/{email_id}` | Registra o clique em um link. | `email_id` |

As permissões variam por rota:

| Grupo de rotas | Permissão |
| --- | --- |
| Tudo, exceto captura e rastreamento | Gerenciar (`manage_woocommerce`). |
| `/abandoned-carts/capture` | Aberta a visitantes, mas exige um nonce REST e tem limite de 10 requisições por minuto. |
| As duas rotas `/abandoned-carts/track/...` | Leituras abertas, com limite de 120 requisições por minuto para cada chamador. |

## Integração com o WooCommerce {#woocommerce-integration}

| Hook | O que o módulo faz |
| --- | --- |
| `wp_enqueue_scripts` | Só na página de finalização da compra, carrega `assets/js/cart-capture.js` e passa para ele a URL de captura, um nonce REST, a configuração de captura de visitantes e se o visitante está logado. |
| `woocommerce_checkout_order_processed` | Registra que o carrinho chegou a virar um pedido. |
| `woocommerce_order_status_completed` | Marca o carrinho correspondente como convertido. |
| `woocommerce_payment_complete` | Marca o carrinho correspondente como convertido. |
| `template_redirect` | Trata um link de recuperação que chega à loja. |
| `woocommerce_applied_coupon` | Registra o uso de um cupom de recuperação. |

### Links de recuperação {#recovery-links}

Um link de recuperação leva `aiowc_recover` (o id do carrinho), `aiowc_t` (uma assinatura sobre os ids do carrinho e do e-mail) e, opcionalmente, `email_id` e `coupon`. A assinatura é verificada antes de qualquer registro ser carregado, porque os ids de carrinho são sequenciais e a restauração grava o endereço do cliente original na sessão do WooCommerce do visitante atual. Um link sem assinatura ou alterado retorna sem nenhum efeito colateral.

### Cupons {#coupons}

Quando `autoCoupon` está ligado, o módulo cria um `WC_Coupon` de verdade, com um código no formato `AIOWC-XXXXXXXX`, marcado como de uso individual, com limite de uso 1 e validade definida a partir de `couponExpiry`. O mesmo cupom é reaproveitado para um carrinho enquanto não for usado.

## Esquema do banco de dados {#database-schema}

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_abandoned_carts` | Os carrinhos capturados, com conteúdo, valor, endereço do cliente e situação. |
| `{prefix}aiowc_recovery_emails` | As mensagens de recuperação agendadas e enviadas, com a situação de cada uma. |
| `{prefix}aiowc_recovery_coupons` | Os cupons gerados para um carrinho, com tipo, valor, validade e uso. |

## Tarefas em segundo plano {#background-jobs}

As três são ações recorrentes do Action Scheduler no grupo `aiowc`, agendadas quando o módulo é ativado e desagendadas quando ele é desativado.

| Hook | Intervalo | O que faz |
| --- | --- | --- |
| `aiowc_ac_detect_abandoned` | 15 minutos | Marca os carrinhos capturados como abandonados depois que o `abandonTimeout` passa e agenda a sequência de e-mails. |
| `aiowc_ac_send_recovery_email` | 5 minutos | Envia as mensagens cuja hora chegou. Um carrinho que deixou de estar abandonado tem as mensagens pendentes canceladas. |
| `aiowc_ac_cleanup` | 24 horas | Exclui as linhas de carrinho mais antigas que `cleanupDays`, as linhas de rastreamento expiradas e os cupons do WooCommerce expirados cujo código começa com `AIOWC-`. |

## Limites da licença {#entitlement-limits}

A liberação é de tudo ou nada: sem `abandoned_cart`, o módulo fica bloqueado e, enquanto ele faltar, nada do que está acima é carregado. A licença não traz nenhuma cota por registro para este módulo: o volume de carrinhos, e-mails e cupons só é limitado pelas configurações acima.

## Verificação de saúde {#health-check}

O módulo informa um aviso quando as tabelas dele estão faltando ou quando o WooCommerce não está ativo; fora isso, informa que está funcionando normalmente.

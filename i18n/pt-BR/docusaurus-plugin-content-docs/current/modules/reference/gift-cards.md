---
id: gift-cards
title: "Vales-presente e crédito na loja"
description: "Um tipo de produto vale-presente com extrato de saldo, uso parcial, várias moedas, entrega agendada, vales em PDF e crédito na loja emitido pelo administrador."
keywords:
  - woocommerce gift cards
  - gift card balance
  - store credit
  - gift voucher pdf
format: md
---
## Visão geral {#overview}

O módulo Vales-presente e crédito na loja acrescenta ao WooCommerce um **tipo de produto vale-presente**. Cada compra emite um vale com código, saldo, destinatário e uma mensagem pessoal opcional, entregue por e-mail, na hora ou em uma data escolhida por quem compra.

O vale tem um extrato de verdade, e não é um cupom: cada resgate grava uma transação com o valor, o saldo antes e depois e o pedido a que ela pertence. O uso parcial deixa o restante no vale, e o vale tem a própria moeda, com a taxa de câmbio travada na emissão, então um vale comprado em uma moeda mantém o valor quando é gasto em outra.

A mesma tabela também pode guardar **crédito na loja**: um vale do tipo `store_credit`, emitido por um administrador em vez de comprado. Quem cuida do crédito na loja é o módulo [Crédito na loja](/modules/reference/store-credit), então isso só vale enquanto o extrato dele não está pronto; veja *Crédito na loja e o extrato* abaixo.

Ele serve para lojas que vendem vales-presente e emitem crédito na conta do cliente.

Este é o maior dos dois módulos de vale-presente; [Vales-presente e cupons](/modules/reference/gift-cards-advanced) é o menor, feito em torno de designs com a sua marca.

## Crédito na loja e o extrato {#store-credit-and-the-ledger}

Assim que o extrato do módulo Crédito na loja está pronto (o módulo ligado na versão atual), o crédito na loja deste módulo passa por `StoreCreditLedger`, com chaves de idempotência que começam com `gift_cards:`:

- **Crédito na loja novo** (a rota `/store-credit/issue` ou um reembolso recebido como crédito na loja) é um crédito no extrato, e não um vale novo.
- **Um vale `store_credit` que já existe** passa para o extrato na primeira vez em que o saldo do dono é lido, na primeira vez em que o código dele é tentado na finalização da compra ou por um lote limitado durante o carregamento das páginas de administração (opção `aiowc_gc_ledger_migration_version`). O extrato recebe um crédito com chave; o vale registra um débito `adjustment`, então o próprio histórico dele mostra para onde o dinheiro foi. O vale, o código e as transações dele continuam lá.
- Um vale em uma moeda diferente da moeda da loja **não** é transferido; ele continua sendo um vale que pode ser gasto.

Se o módulo Crédito na loja nunca foi ligado, este módulo continua emitindo e resgatando vales de crédito na loja como antes, os saldos não são somados aos de nenhum outro módulo, e um aviso para o administrador na tela do Empora e no Painel informa isso.

## Disponibilidade {#availability}

| Item | Valor |
| --- | --- |
| Chave do módulo | `gift_cards` |
| Nível | Premium |
| Chave de liberação | 🔴 **`vouchers`**, e não `gift_cards` |
| Aba de administração | `gift-cards` |
| Opção de ativação | `aiowc_module_enabled_gift_cards` (desligada até ser ligada) |
| Namespace REST | `aiowc/v1` |
| Tipo de produto | `gift_card` |

**A chave de liberação é `vouchers`, e não a chave do módulo.** Uma licença que libera `vouchers` desbloqueia este módulo; uma licença que cita `gift_cards`, não. Vale saber disso ao ler o payload de uma licença ou ao investigar por que o módulo não ativa.

`registerHooks()` não faz nenhuma verificação de licença própria; o registro de módulos aplica o bloqueio pela licença de forma central antes de chamá-lo.

## Configurações {#settings}

Este módulo não tem a constante `DEFAULTS`. As configurações dele são lidas e gravadas por `GET`/`PUT /gift-cards/settings` e guardadas pelo próprio tratamento de configurações do módulo, em vez de declaradas como constante na classe do módulo.

## O vale {#the-card}

| Campo | Significado |
| --- | --- |
| `code` | O código de resgate, gerado pelo módulo. |
| `type` | `purchased` por padrão, ou `store_credit` para um vale emitido por um administrador. |
| `status` | `active` e os outros estados do ciclo de vida. |
| `initial_balance`, `current_balance` | Quanto ele valia e quanto ainda resta, com quatro casas decimais. |
| `currency_code`, `locked_exchange_rate` | A moeda do próprio vale e a taxa fixada na emissão. |
| `purchaser_*`, `recipient_*` | Quem comprou e para quem é, por id de usuário e e-mail. |
| `personal_message`, `sender_name` | O que quem comprou escreveu. |
| `delivery_date`, `delivered_at` | Quando ele deve ser enviado e quando foi. |
| `expires_at`, `reminder_sent_at` | Quando ele vence e se o cliente já foi avisado. |
| `is_transferable` | Se o destinatário pode repassá-lo. Ligado por padrão, **exceto** no crédito na loja, que nunca é transferível. |
| `is_physical` | Se o vale é um item físico, e não um e-mail. |
| `template_id` | O design de vale usado no PDF dele. |

## Resgate {#redeeming}

O cliente aplica um código no carrinho ou na finalização da compra. O uso parcial é aceito: gastar menos que o saldo deixa o restante, e cada movimentação grava uma linha de transação com o saldo antes e depois, então o extrato se reconstrói sozinho.

Os reembolsos também são tratados: o módulo se liga a `woocommerce_order_refunded` e `woocommerce_create_refund`, então um pedido reembolsado pode devolver o valor ao vale, em vez de deixá-lo perdido.

## Vales, PDFs e códigos QR {#vouchers-pdfs-and-qr-codes}

Um vale pode ser gerado em PDF a partir de um design gravado. A geração de PDF usa o **Dompdf**, que vem com o plugin; o TCPDF é usado no lugar dele quando o site por acaso o tem.

O código QR do vale é gerado pela biblioteca que estiver disponível, nesta ordem: `chillerlan/php-qrcode`, depois `endroid/qr-code` e, se nenhuma das duas estiver instalada, o módulo recorre a **uma URL de imagem do Google Charts**.

🔴 **Nenhuma das duas bibliotecas de QR vem com o plugin**, então, em uma instalação padrão, é essa alternativa que roda. Isso tem duas consequências, e as duas importam:

- A imagem do QR do vale é carregada de um **endpoint de terceiros, do Google**, e a URL de resgate, que contém o código do vale-presente, vai na query string dessa requisição. Quem trata o código de um vale-presente como um token ao portador precisa levar isso em conta.
- Esse endpoint é o antigo serviço Image Charts do Google. Uma loja que precisa de um código QR confiável deve instalar uma das duas bibliotecas de QR, o que faz o módulo gerar a imagem localmente.

## Várias moedas {#multi-currency}

O módulo tem o próprio serviço de moedas e lê a configuração de moedas da loja pelos filtros `aiowc_get_enabled_currencies` e `aiowc_get_exchange_rate`, os mesmos que o módulo [Várias moedas](/modules/reference/multi-currency) oferece. Um vale registra a própria moeda e a taxa travada na emissão, e uma transação registra o valor e a moeda originais junto com o valor convertido.

## Tela de administração {#admin-screen}

A aba **Vales-presente** lista os vales e emite, edita e exclui vales, ajusta um saldo, reenvia um vale e mostra as transações de um vale. Ela também gerencia os **templates** de vale, com prévia, mostra estatísticas de todos os vales e tem um endpoint de **diagnóstico** para conferir a configuração do próprio módulo em uma loja.

## Endpoints da API REST {#rest-api-endpoints}

Todas as rotas ficam em `aiowc/v1` e respondem com o envelope `{ success, data, message }`.

### Rotas de administrador — `manage_woocommerce` {#administrator-routes--manage_woocommerce}

| Método | Caminho | Finalidade |
| --- | --- | --- |
| GET / POST | `/gift-cards` | Lista os vales; emite um (`amount`, `recipient_email`). |
| GET | `/gift-cards/{id}` | Um vale. |
| PATCH / PUT / POST | `/gift-cards/{id}` | Atualiza um vale. |
| DELETE | `/gift-cards/{id}` | Exclui um vale. |
| POST | `/gift-cards/{id}/adjust` | Muda um saldo (`amount`). |
| POST | `/gift-cards/{id}/resend` | Envia o vale de novo. |
| GET | `/gift-cards/{id}/transactions` | O extrato desse vale. |
| GET | `/gift-cards/statistics` | Totais de todos os vales. |
| GET | `/gift-cards/diagnostics` | O detalhe de saúde do próprio módulo. |
| GET / PATCH / PUT / POST | `/gift-cards/settings` | Lê e grava as configurações. |
| GET / POST | `/gift-cards/templates` | Lista e cria designs de vale. |
| GET / PATCH / PUT / POST / DELETE | `/gift-cards/templates/{id}` | Gerencia um design. |
| GET | `/gift-cards/templates/{id}/preview` | Mostra um design para revisão. |
| GET | `/store-credit/customer/{user_id}` | O crédito na loja de um cliente. |
| POST | `/store-credit/issue` | Emite crédito na loja (`user_id`, `amount`). |

### Rotas do cliente {#customer-routes}

| Método | Caminho | Finalidade | Permissão |
| --- | --- | --- | --- |
| GET | `/public/gift-cards/check` | Consulta o saldo de um código (`code`). | Pública, com limite de requisições |
| POST | `/public/gift-cards/apply` | Aplica um código ao carrinho (`code`). | Nonce, com limite de requisições |
| DELETE | `/public/gift-cards/remove` | Remove um código aplicado (`code`). | Nonce, com limite de requisições |
| GET | `/public/gift-cards/applied` | O que está aplicado a este carrinho. | Pública, com limite de requisições |
| GET | `/public/gift-cards/my-cards` | Os vales do cliente logado. | Usuário logado |
| POST | `/public/gift-cards/transfer` | Repassa um vale para outra pessoa. | Usuário logado |

A transferência exige um cliente logado, e é isso que liga uma transferência a uma identidade que responde por ela.

## Integração com o WooCommerce {#woocommerce-integration}

| Área | Hooks |
| --- | --- |
| Tipo de produto | `product_type_selector`, `woocommerce_product_class`, `woocommerce_product_data_tabs` / `_panels`, `woocommerce_product_options_general_product_data`, `woocommerce_process_product_meta_gift_card` |
| Carrinho | `woocommerce_add_cart_item_data`, `_get_cart_item_from_session`, `_get_item_data`, `_add_to_cart_validation`, `_after_cart_item_quantity_update`, `_cart_item_removed`, `_cart_emptied` |
| Totais | `woocommerce_before_calculate_totals`, `_cart_calculate_fees`, `_cart_totals_before_order_total`, `_review_order_before_order_total` |
| Cupons | `woocommerce_applied_coupon`, `_removed_coupon`, `_cart_coupon` |
| Pedido | `woocommerce_checkout_create_order_line_item`, `_order_status_processing`, `_order_status_completed`, para emitir o vale depois que o pedido é pago |
| Reembolsos | `woocommerce_create_refund`, `woocommerce_order_refunded` |
| Conta | `woocommerce_account_menu_items`, `woocommerce_account_dashboard` e o endpoint de conta do próprio módulo |
| Exibição do pedido | `woocommerce_order_details_after_order_table`, `woocommerce_admin_order_totals_after_total` |
| AJAX | `wp_ajax_aiowc_apply_gift_card` / `_remove_gift_card` e o par `nopriv` para clientes que não fizeram login |

O módulo também registra **gatilhos de automação de e-mail** por `aiowc_ea_register_triggers`, para que os eventos de vale-presente possam acionar as sequências do módulo E-mail e automações.

## Esquema do banco de dados {#database-schema}

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_gift_cards` | Os vales, inclusive o crédito na loja, com saldos, moeda, destinatário, entrega e validade. |
| `{prefix}aiowc_gift_card_transactions` | Cada movimentação: tipo, valor, saldo antes e depois, moeda e valor original, o pedido, um vale relacionado no caso de transferência e uma observação. |
| `{prefix}aiowc_gift_card_templates` | Os designs de vale: nome, slug, se é o padrão, a configuração do design em JSON, uma URL de prévia. |

Esses nomes são deste módulo. O módulo separado [Vales-presente e cupons](/modules/reference/gift-cards-advanced) mantém as próprias tabelas com o prefixo `gc_`, então os dois nunca compartilham uma linha.

## Tarefas em segundo plano {#background-jobs}

| Hook | Intervalo | O que faz |
| --- | --- | --- |
| `aiowc_gc_scheduled_delivery` | a cada 15 minutos | Envia os vales cuja data de entrega chegou. |
| `aiowc_gc_expiration_check` | diário, à meia-noite | Expira os vales que passaram da data. |
| `aiowc_gc_expiration_reminder` | diário, às 9h | Avisa os clientes cujo vale está para vencer. |
| `aiowc_gc_log_cleanup` | semanal | Apaga as linhas de registro antigas. |

As quatro rodam no WP-Cron em horários escolhidos de propósito, e não no horário em que o módulo por acaso foi ativado.

## Hooks de ação para integradores {#action-hooks-for-integrators}

Este módulo tem a maior superfície para integradores do plugin. Os eventos de ciclo de vida são `aiowc_gift_card_created`, `_delivered`, `_redeemed`, `_expiring`, `_expired`, `_transferred`, `_applied_to_cart`, `_removed_from_cart`, `_balance_adjusted`, `_code_generated` e `aiowc_store_credit_issued`.

Os filtros são `aiowc_gift_card_validation`, `_pdf_template`, `_email`, `_delivery_email`, `_reminder_email`, `_redemption_base_url`, além de `aiowc_get_enabled_currencies` e `aiowc_get_exchange_rate` para moeda e `aiowc_ea_fire_trigger` para a automação de e-mail.

## Limites da licença {#entitlement-limits}

A liberação `vouchers` é de tudo ou nada, sem limite para o número de vales, transações ou templates. Os limites de valor são configurações da loja.

## Verificação de saúde {#health-check}

O módulo informa um aviso quando as tabelas dele estão faltando ou o WooCommerce está inativo; fora isso, informa que está funcionando normalmente. A rota `/gift-cards/diagnostics` dá mais detalhes do que a verificação de saúde sozinha.

## Limitações conhecidas {#known-gaps}

- **A alternativa do código QR chama um endpoint de terceiros, do Google, com a URL de resgate na query string**, porque nenhuma biblioteca de QR vem com o plugin. Instale `chillerlan/php-qrcode` ou `endroid/qr-code` para gerar a imagem localmente.
- **A chave de liberação é `vouchers`, enquanto a chave do módulo é `gift_cards`**, o que é uma armadilha de verdade ao ler uma licença ou ao montar uma integração.
- Até o módulo Crédito na loja ser ligado, os vales de crédito na loja daqui ficam separados dos saldos do módulo [Cupons inteligentes avançados](/modules/reference/smart-coupons-advanced); o aviso na administração é o único sinal.
- As configurações não são declaradas como padrões no módulo, então não existe um lugar único no código que diga quais são as configurações do módulo e quais são os valores padrão delas.

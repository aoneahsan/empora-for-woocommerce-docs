---
id: sms-advanced
title: "Marketing e notificações por SMS"
description: "Escreva aos clientes por SMS com a sua própria conta da Twilio: uma lista de inscritos com consentimento, campanhas imediatas ou agendadas e mensagens quando um pedido muda."
keywords:
  - woocommerce sms
  - twilio integration
  - sms campaigns
  - order notifications
format: md
---
## Visão geral {#overview}

O módulo de SMS envia mensagens de texto da loja pela Twilio. Ele cobre três coisas: uma lista de inscritos formada pelos consentimentos dados na finalização da compra e por palavras-chave recebidas, campanhas de marketing que podem ser enviadas na hora ou agendadas, e mensagens automáticas sobre a situação do pedido para os clientes que deram consentimento.

Ele serve para lojas que já têm uma conta na Twilio. O módulo não tem credenciais próprias e não envia nada até que um Account SID, um auth token e um número de envio sejam informados.

As mensagens recebidas também são tratadas: um cliente que manda uma palavra-chave cadastrada para o número de envio pode se inscrever, cancelar a inscrição ou receber como resposta um código de cupom ou uma resposta fixa.

Se os clientes preferem acompanhar o pedido pelo WhatsApp, isso é um módulo à parte, com conta e modelos de mensagem próprios: [Mensagens pelo WhatsApp Cloud](/modules/reference/whatsapp-advanced).

Uma loja no Paquistão que prefira enviar os SMS do próprio celular Android e do próprio chip, sem conta da Twilio, pode usar o [SMS App](/ecosystem/smsapp), outro app da Zaions; ele não faz parte deste módulo.

## Disponibilidade {#availability}

| Item | Valor |
| --- | --- |
| Chave do módulo | `sms-advanced` |
| Nível | Premium |
| Chave de liberação | `sms-advanced` |
| Aba de administração | `sms`, em **Marketing e e-mail** |
| Opção de ativação | `aiowc_module_enabled_sms-advanced` (desligada até ser ligada) |
| Namespace REST | `aiowc/v1` |

Ativar o módulo cria as quatro tabelas abaixo, grava os valores padrão e agenda as duas tarefas em segundo plano. Desativá-lo cancela o agendamento delas. Desinstalar apaga as tabelas e exclui a linha de configurações.

Todos os hooks e todas as rotas REST dependem da liberação: `registerHooks()` retorna na hora quando a licença não libera `sms-advanced`, então, em uma loja sem ela, as rotas nem chegam a ser registradas.

## Configurações {#settings}

Gravadas na linha de opção única `aiowc_sms_settings`, com o autoload desligado; as antigas opções separadas por chave, `aiowc_sms_<key>`, são migradas na primeira leitura.

| Chave armazenada | Padrão | Significado |
| --- | --- | --- |
| `enable_sms` | `true` | A chave geral dos envios. |
| `twilio_account_sid` | `''` | O Account SID da Twilio. |
| `twilio_auth_token` | `''` | O auth token da Twilio. Pela REST, só pode ser gravado, nunca lido; um valor vazio mantém o que está guardado. |
| `from_number` | `''` | O número de envio, no formato E.164. |
| `opt_in_required` | `true` | Só envia mensagens para números que se inscreveram pela loja ou por uma palavra-chave. |
| `message_retention` | `180` | Dias de histórico de mensagens guardados antes de a tarefa de limpeza apagá-los. Ajustado para 1 a 3650 ao salvar. |

Se faltar o SID, o token ou o número de envio, `SMSGatewayService::send()` recusa o envio com `no_credentials`, e a verificação de saúde informa um aviso.

## Tela de administração {#admin-screen}

A aba **SMS** é uma tela única, sem subabas:

- **Conexão**: se está conectado ou não, o provedor, o número de envio e um aviso quando os envios estão desligados.
- **Saldo da conta**: o saldo que a Twilio informa ou o motivo de não ter sido possível lê-lo.
- **Configuração do provedor**: um formulário com as seis configurações acima, validado no navegador antes do envio.
- **Enviar SMS de teste**: uma janela que envia uma mensagem para um número que você digita, para confirmar que as credenciais funcionam.

A tela chama quatro rotas: `GET /sms/status`, `GET /sms/settings`, `PUT /sms/settings` e `POST /sms/send-test`. Campanhas, palavras-chave, inscritos e análises não têm tela; veja [Limitações conhecidas](#known-gaps).

## Ações das palavras-chave {#keyword-actions}

Uma linha de palavra-chave traz uma ação, e o handler de mensagens recebidas usa a primeira palavra-chave encontrada no corpo da mensagem, sem diferenciar maiúsculas de minúsculas:

| Ação | Efeito |
| --- | --- |
| `opt_in` | Inscreve o número que enviou a mensagem. |
| `opt_out` | Cancela a inscrição do número que enviou a mensagem. |
| `coupon` | Responde com o código de cupom da palavra-chave. |
| `info` / `custom` | Responde com o modelo de resposta da palavra-chave. |

## Endpoints da API REST {#rest-api-endpoints}

Todas as rotas ficam em `aiowc/v1`. Salvo indicação contrária, elas exigem `manage_woocommerce` (e também um nonce REST nas requisições autenticadas por cookie) e respondem com o envelope `{ success, data, message }`.

| Método | Caminho | Finalidade | Argumentos obrigatórios |
| --- | --- | --- | --- |
| GET | `/sms/settings` | Lê as configurações acima. | – |
| PUT / PATCH / POST | `/sms/settings` | Atualiza as configurações acima; só os campos enviados são gravados. | – |
| GET | `/sms/status` | O estado da conexão, o número de envio e o saldo da Twilio. | – |
| POST | `/sms/send-test` | Envia uma mensagem na hora. | `phone`, `message` |
| GET | `/sms/campaigns` | Lista as campanhas. | – |
| POST | `/sms/campaigns` | Cria uma campanha. | – |
| POST | `/sms/campaigns/{id}/send` | Coloca agora a campanha na fila para o segmento dela. | `id` |
| POST | `/sms/campaigns/{id}/schedule` | Agenda a campanha para um horário futuro. | `id`, `scheduled_for` |
| GET | `/sms/analytics` | Estatísticas das mensagens em `days` dias (30 por padrão). | – |
| GET | `/sms/keywords` | Lista as palavras-chave de entrada. | – |
| POST | `/sms/keywords` | Cria uma palavra-chave. | – |
| DELETE | `/sms/keywords/{id}` | Exclui uma palavra-chave. | `id` |
| POST | `/sms/subscribe` | Inscreve um número. Aberta a visitantes; exige um nonce REST, até 30 requisições por minuto. | `phone` |
| POST | `/sms/opt-out` | Cancela a inscrição de um número. Mesma proteção da inscrição. | `phone` |
| POST | `/sms/webhook` | O webhook de mensagens recebidas da Twilio. Responde em TwiML, e não com o envelope. | – |

A rota do webhook aceita requisições sem autenticação porque é a Twilio que as envia, e autentica cada uma recalculando o HMAC de `X-Twilio-Signature` com o auth token guardado e comparando os dois em tempo constante. Uma requisição que não passa nessa verificação é recusada com `403 invalid_signature`.

## Integração com o WooCommerce {#woocommerce-integration}

| Hook | O que o módulo faz |
| --- | --- |
| `woocommerce_checkout_after_terms_and_conditions` | Mostra a caixa de consentimento para SMS no formulário de finalização da compra. |
| `woocommerce_checkout_create_order` | Inscreve o telefone de cobrança quando a caixa foi marcada e registra `_aiowc_sms_opt_in` no pedido. |
| `woocommerce_order_status_changed` | Coloca na fila uma mensagem de situação para o número de cobrança, quando ele é um inscrito ativo. |

As mensagens de pedido são geradas para `processing`, `completed`, `on-hold`, `cancelled` e `refunded`. Nenhuma outra situação gera mensagem. Nada é enviado durante a própria requisição: as mensagens entram em uma fila que o cron esvazia.

**Shortcode**: `[aiowc_sms_subscribe]` mostra um formulário de inscrição; o POST dele é tratado em `init`.

## Esquema do banco de dados {#database-schema}

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_sms_subscribers` | Uma linha por número de telefone: situação, data e hora da inscrição e do cancelamento, id de usuário opcional. |
| `{prefix}aiowc_sms_campaigns` | O texto da campanha, o segmento, o agendamento, a situação e as contagens de mensagens enviadas, entregues e com falha. |
| `{prefix}aiowc_sms_messages` | Cada mensagem na fila, enviada e recebida, com o SID da Twilio e o texto do erro. |
| `{prefix}aiowc_sms_keywords` | A palavra-chave, a ação, o modelo de resposta e o código de cupom opcional. |

## Tarefas em segundo plano {#background-jobs}

| Hook | Intervalo | O que faz |
| --- | --- | --- |
| `aiowc_sms_send_queue` | 5 minutos (`aiowc_every_5_minutes`, acrescentado pela tarefa) | Envia até 50 mensagens da fila por rodada e atualiza as contagens das campanhas. |
| `aiowc_sms_cleanup` | diário | Apaga as mensagens entregues com mais de `message_retention` dias e marca como concluída uma campanha em envio ou agendada quando as contagens mostram que ela terminou. |

## Limites da licença {#entitlement-limits}

`sms-advanced` é liberado por inteiro ou não é liberado. Ele não tem uma cota de mensagens própria: o saldo e os preços da conta na Twilio são o teto real, e é por isso que a tela de administração lê o saldo. Os limites do plano na licença (produtos, pedidos, clientes, exportações) não são aplicados por este módulo.

## Verificação de saúde {#health-check}

O módulo informa um aviso quando as tabelas dele estão faltando, quando o WooCommerce está inativo ou quando o SID, o auth token ou o número de envio está vazio. Fora isso, informa que está funcionando normalmente.

## Limitações conhecidas {#known-gaps}

- A tela de administração cobre só a conexão, as configurações e um envio de teste. Campanhas, palavras-chave, inscritos e o registro de mensagens podem ser acessados por REST, mas não têm tela.
- O segmento de uma campanha é guardado como JSON livre na linha da campanha; não há um construtor de segmentos.
- A Twilio é o único gateway. `SMSGatewayService` envia direto para a API da Twilio e não tem uma camada de abstração de provedores.

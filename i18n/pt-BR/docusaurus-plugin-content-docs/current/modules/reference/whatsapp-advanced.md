---
id: whatsapp-advanced
title: "Mensagens pelo WhatsApp Cloud"
description: "Conecte o WooCommerce à API do WhatsApp Business Cloud: uma lista de contatos, mensagens em fila, sincronização de modelos, um webhook assinado e um botão de chat."
keywords:
  - woocommerce whatsapp
  - whatsapp business api
  - order notifications
  - chat button
format: md
---
## Visão geral {#overview}

O módulo Mensagens pelo WhatsApp Cloud conecta a loja à WhatsApp Business Cloud API. Ele mantém uma lista de contatos, põe as mensagens de saída em uma fila e as envia de forma agendada, sincroniza os templates de mensagem aprovados da conta comercial, recebe eventos de entrada por um webhook assinado e pode colocar na loja um botão flutuante de “conversar no WhatsApp”.

Ele serve para lojas que já têm uma conta do WhatsApp Business, um id de número de telefone e um token de acesso permanente da Meta. Nada é enviado enquanto esses dados não forem informados.

As mensagens sobre a situação do pedido são enviadas como **templates**, e não como texto livre, porque o WhatsApp só permite que uma empresa inicie uma conversa com um template aprovado.

## Disponibilidade {#availability}

| Item | Valor |
| --- | --- |
| Chave do módulo | `whatsapp-advanced` |
| Nível | Premium |
| Chave de liberação | `whatsapp-advanced` |
| Aba de administração | `whatsapp`, em **Marketing e e-mail** |
| Opção de ativação | `aiowc_module_enabled_whatsapp-advanced` (desligada até ser ligada) |
| Namespace REST | `aiowc/v1` |

Ativar o módulo cria as três tabelas abaixo, grava os valores padrão e agenda as duas tarefas. `registerHooks()` retorna na hora quando a licença não libera `whatsapp-advanced`, então, sem essa liberação, nem os hooks nem as rotas existem.

## Configurações {#settings}

Gravadas na linha de opção única `aiowc_wa_settings`. Os três segredos são só de gravação pela API REST: enviar um valor vazio mantém o que está guardado, e as leituras devolvem um booleano `*_set`, e não o valor.

| Chave armazenada | Padrão | Significado |
| --- | --- | --- |
| `enable_whatsapp` | `true` | O interruptor geral dos envios. |
| `phone_number_id` | `''` | O id do número de telefone da Cloud API de onde as mensagens saem. |
| `access_token` | `''` | O token de acesso da Meta. Só de gravação. |
| `business_account_id` | `''` | O id da conta do WhatsApp Business, usado pela sincronização de templates. |
| `business_phone` | `''` | O número público por trás do botão de conversa e do link `wa.me`. |
| `webhook_verify_token` | `''` | Protege só o handshake único de inscrição por `GET`. Só de gravação. |
| `app_secret` | `''` | O segredo do app da Meta, usado para verificar a assinatura de cada evento de entrada. Só de gravação. |
| `enable_chat_button` | `true` | Mostra o botão flutuante de conversa. |
| `chat_button_label` | `''` | O texto do botão; vazio, volta para “Chat on WhatsApp”. |
| `notify_order_status` | `true` | Envia um template quando um pedido muda de situação. |
| `status_templates` | `processing → order_confirmed`, `completed → order_delivered`, `shipped → order_shipped` | Qual template cada situação de pedido envia. |

`webhook_verify_token` e `app_secret` são credenciais diferentes, para verificações diferentes, e as duas são necessárias: a primeira é o que a Meta devolve quando o webhook é inscrito pela primeira vez; a segunda é o que prova que cada evento seguinte veio mesmo da Meta.

## Tela de administração {#admin-screen}

A aba **WhatsApp** tem três subabas.

**Conexão** mostra se o módulo está conectado (quando há um id de número de telefone e um token de acesso), a conta comercial e o telefone, a URL de conversa `wa.me`, a URL do webhook a ser registrada na Meta, se o token de verificação e o segredo do app estão definidos, as contagens de templates por situação, quando os templates foram sincronizados pela última vez e as contagens de contatos por situação.

**Templates** lista os templates sincronizados e dispara uma nova sincronização.

**Automações** traz os campos acima.

## Mensagens e contatos {#messages-and-contacts}

Um contato é um número de telefone com uma situação (`pending` até ficar ativo), um id do WhatsApp opcional, um nome e um usuário vinculado opcional.

As mensagens de saída nunca são enviadas junto com uma requisição de página. Elas são gravadas na tabela de mensagens com a situação `queued`, e a tarefa de envio esvazia a fila em lotes. Cada mensagem registra o id de mensagem do WhatsApp e, conforme o webhook os informa, os horários de envio, de entrega e de leitura.

As mensagens de situação do pedido só entram na fila quando o número de cobrança corresponde a um contato **ativo**: um cliente que nunca deu o opt-in não recebe mensagens.

## Webhook {#webhook}

Duas rotas dividem o mesmo caminho e as duas são abertas, porque a Meta as chama sem autenticação:

- `GET /whatsapp/webhook` responde ao handshake de inscrição da Meta devolvendo o desafio quando `hub_verify_token` corresponde a `webhook_verify_token`.
- `POST /whatsapp/webhook` verifica o `X-Hub-Signature-256` da Meta (um HMAC-SHA256 do corpo bruto da requisição, com `app_secret` como chave, comparado em tempo constante) antes de o conteúdo chegar a qualquer handler. **Sem um segredo do app configurado, a verificação bloqueia por padrão**: o evento é recusado com `403 whatsapp_app_secret_missing`, então a loja precisa definir o segredo para que os eventos de entrada funcionem.

## Endpoints da API REST {#rest-api-endpoints}

Todas as rotas ficam em `aiowc/v1`. Com exceção das duas rotas de webhook, todas exigem `manage_woocommerce`, mais um nonce REST nas requisições autenticadas por cookie, e respondem com o envelope `{ success, data, message }`.

| Método | Caminho | Finalidade | Argumentos obrigatórios |
| --- | --- | --- | --- |
| GET | `/whatsapp/status` | Estado da conexão, URL do webhook, indicadores das credenciais, contagens de templates e de contatos. | – |
| GET | `/whatsapp/settings` | As configurações, com cada segredo reduzido a um indicador `*_set`. | – |
| PUT / PATCH / POST | `/whatsapp/settings` | Atualiza as configurações; segredos vazios mantêm o valor guardado. | – |
| POST | `/whatsapp/send` | Põe na fila uma mensagem de texto simples para um número. | `to`, `body` |
| POST | `/whatsapp/template/send` | Põe na fila uma mensagem de template, com `variables` e `lang`. | `to`, `template` |
| GET | `/whatsapp/templates` | Os templates guardados localmente. | – |
| POST | `/whatsapp/templates/sync` | Traz os templates da conta comercial. | – |
| GET | `/whatsapp/webhook` | O handshake de inscrição da Meta. Responde com o desafio puro, e não com o envelope. | – |
| POST | `/whatsapp/webhook` | Os eventos de entrada, autenticados pela assinatura. | – |

## Integração com o WooCommerce {#woocommerce-integration}

| Hook | O que o módulo faz |
| --- | --- |
| `woocommerce_order_status_changed` | Põe na fila o template ligado à nova situação, só para contatos ativos. |
| `wp_footer` | Mostra o botão flutuante de conversa, com link para `wa.me/{number}`. |

O handler de pedidos nem é registrado quando `notify_order_status` está desligado ou o mapa de situações e templates está vazio, e o botão de conversa não é registrado quando está desligado ou quando nenhum telefone comercial foi definido.

**Shortcode**: `[aiowc_whatsapp_button]` coloca o mesmo link de conversa dentro do conteúdo.

## Esquema do banco de dados {#database-schema}

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_whatsapp_contacts` | Uma linha por número de telefone: id do WhatsApp, nome, usuário vinculado, hora do opt-in, última mensagem, situação. Única pelo número. |
| `{prefix}aiowc_whatsapp_messages` | Cada mensagem na fila, enviada ou recebida, com o template, as variáveis, o id do WhatsApp, o erro e os horários de envio, de entrega e de leitura. |
| `{prefix}aiowc_whatsapp_templates` | Os templates sincronizados: nome (único), idioma, categoria, corpo, variáveis, situação e hora da última sincronização. |

## Tarefas em segundo plano {#background-jobs}

| Hook | Intervalo | O que faz |
| --- | --- | --- |
| `aiowc_whatsapp_send_queue` | 5 minutos (`aiowc_every_5_minutes`, acrescentado pela tarefa) | Envia até 50 mensagens da fila por passada. |
| `aiowc_whatsapp_sync_templates` | diário | Traz os templates aprovados da conta comercial. |

## Limites da licença {#entitlement-limits}

`whatsapp-advanced` é liberado por inteiro ou não é liberado, sem cota de mensagens. O teto real são os preços por conversa e os limites de envio da própria Meta, além do processo de aprovação de templates dela: o módulo só consegue enviar templates que a conta comercial já tem aprovados.

## Limitações conhecidas {#known-gaps}

- Não há tela de gestão de contatos: os contatos são criados pelos eventos de entrada e pelas rotas de envio, e não há interface para dar ou retirar o opt-in de alguém.
- O registro de mensagens também não tem tela; os horários de entrega e de leitura são gravados, mas só podem ser lidos direto no banco de dados.
- A _criação_ de templates não é suportada: os templates são trazidos da Meta, nunca enviados para lá.

---
id: livechat
title: "Chat ao vivo e atendimento"
description: "Responda aos clientes dentro do WordPress: um widget de chat na loja, uma lista de atendentes, conversas atribuídas e transferidas, e nenhum serviço de chat externo."
keywords:
  - woocommerce live chat
  - customer support
  - support conversations
  - chat agents
format: md
---
## Visão geral {#overview}

O módulo Chat ao vivo e atendimento cuida das conversas de suporte com os clientes dentro do WordPress, e não por um serviço de chat de terceiros. Os visitantes abrem um chat em um widget na loja; a equipe responde pela tela de administração do plugin. A conversa fica no banco de dados do seu próprio site. A única exceção é o formulário off-line: as mensagens dele são enviadas por e-mail para `offline_email` ou, quando essa configuração está vazia, para o e-mail de administração do site.

É um módulo premium. Ative-o em **Empora → Módulos** quando a sua licença incluir `livechat`; ao ser ativado,
ele cria as três tabelas e grava as configurações padrão.

Aqui os chats começam e ficam no seu site. Para escrever aos clientes pelo WhatsApp, com a sua própria conta comercial, use [Mensagens pelo WhatsApp Cloud](/modules/reference/whatsapp-advanced).

## Como chega uma mensagem nova {#how-a-new-message-arrives}

- **Com um serviço de notificação conectado** (Pusher Channels, Ably ou o seu próprio servidor Soketi, em **Chat ao vivo → Configurações → Atualizações ao vivo**), a mensagem aparece do outro lado em cerca de um segundo. O serviço só fica sabendo que um chat mudou. Ele nunca recebe a mensagem, um nome nem um endereço.
- **Sem nenhum conectado**, cada lado vê as mensagens novas quando envia uma, abre o chat ou volta à página. A resposta também vai por e-mail para o visitante que deixou o endereço dele.

Os [Leilões](/modules/reference/auctions) usam a mesma conexão.

## Disponibilidade {#availability}

| Item | Valor |
| --- | --- |
| Chave do módulo | `livechat` |
| Nível | Premium |
| Chave de liberação | `livechat` |
| Aba de administração | `livechat`, em **Operações** |
| Opção de ativação | `aiowc_module_enabled_livechat` (desligada até ser ativada) |
| Namespace REST | `aiowc/v1` |

## O que ele faz {#what-it-does}

Com base na classe do módulo e nos serviços dela:

- Sessões de chat iniciadas pelo visitante, com a opção de pedir nome e e-mail antes da primeira mensagem.
- Uma lista de atendentes guardada em tabela própria, com nome de exibição, número máximo de chats
  simultâneos e status on-line/off-line para cada atendente.
- Atribuição de sessões: um atendente assume uma sessão pendente e pode transferi-la para outro atendente.
- Um formulário off-line que recebe uma mensagem quando não há atendente disponível.
- Anexos de arquivo em uma sessão, com limite de tamanho configurável.
- Uma avaliação e um campo de comentário pós-chat, registrados quando o visitante encerra a sessão.
- Retenção de sessões e mensagens, com limpeza agendada.
- Exclusão dos dados de chat de um usuário quando a conta dele no WordPress é excluída
  (`delete_user` → `ChatService::deleteUserData()`).

## Configurações {#settings}

As configurações são opções individuais, cada uma com o prefixo `aiowc_lc_`, registradas no grupo
`aiowc_livechat`. Os padrões vêm de `LiveChatModule::getDefaultSettings()` e só são gravados na ativação
quando a opção ainda não existe.

| Opção (`aiowc_lc_` + chave) | Padrão | Significado |
| --- | --- | --- |
| `enable_widget` | `true` | Se o widget de chat aparece na loja |
| `widget_position` | `bottom-right` | O canto em que o widget fica ancorado |
| `widget_color` | `#7f54b3` | A cor de destaque do widget |
| `welcome_message` | “Hello. How can we help you today?” | A primeira mensagem mostrada quando o widget abre |
| `enable_offline_form` | `true` | Se os visitantes podem deixar uma mensagem quando nenhum atendente está on-line |
| `offline_message` | “We are currently offline. Please leave a message.” | O texto mostrado acima do formulário off-line |
| `offline_email` | vazio | O endereço que recebe as mensagens do formulário off-line |
| `auto_popup_delay` | `0` | Segundos até o widget abrir sozinho; `0` desliga a abertura automática |
| `require_email` | `false` | Se o visitante precisa informar um e-mail para iniciar um chat |
| `enable_file_upload` | `true` | Se a sessão aceita anexos |
| `max_file_size` | `5` | O limite de tamanho dos anexos, em megabytes |
| `session_retention_days` | `90` | A idade a partir da qual as sessões encerradas podem ser limpas |
| `inactive_timeout_minutes` | `30` | O tempo sem atividade depois do qual a tarefa de tempo limite encerra a sessão |

A ativação não faz parte dessas configurações: como todo módulo, o Chat ao vivo e atendimento lê
`aiowc_module_enabled_livechat`, que tem `false` como padrão.

## Tela de administração {#admin-screen}

Aba de administração `livechat`. A tela tem quatro abas (um console ao vivo para as sessões pendentes e
aceitas, Histórico, Atendentes e Configurações) e chama os endpoints abaixo.

## Esquema do banco de dados {#database-schema}

Criadas por `Schema/DatabaseSchema.php` na versão de esquema `1.0.0`, que o módulo registra na própria opção
de versão. São três tabelas, cada uma com o prefixo de tabelas do WordPress:

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_chat_sessions` | Uma linha por conversa, identificada por uma chave de sessão pública |
| `{prefix}aiowc_chat_messages` | As mensagens, uma a uma, com o tipo de remetente, os campos de anexo e o estado de leitura |
| `{prefix}aiowc_chat_agents` | A lista de atendentes, identificada pelo ID de usuário do WordPress |

## Endpoints REST {#rest-endpoints}

Namespace `aiowc/v1`, conforme o arquivo de contratos REST do plugin. Todos estes endpoints devolvem o corpo
da resposta sem o envelope compartilhado, então um cliente que os leia deve esperar só o conteúdo.

### Endpoints do visitante {#visitor-endpoints}

| Método | Caminho | Finalidade | Argumentos obrigatórios |
| --- | --- | --- | --- |
| GET | `/livechat/availability` | Informa se algum atendente está on-line | — |
| POST | `/livechat/sessions` | Inicia uma sessão de chat | — |
| GET | `/livechat/sessions/{session_key}` | Lê uma sessão | `session_key` |
| POST | `/livechat/sessions/{session_key}/messages` | Envia uma mensagem do visitante | `session_key`, `message` |
| GET | `/livechat/sessions/{session_key}/poll` | Busca as mensagens mais novas que `last_message_id` | `session_key` |
| POST | `/livechat/sessions/{session_key}/upload` | Anexa um arquivo a uma sessão | `session_key` |
| POST | `/livechat/sessions/{session_key}/end` | Encerra uma sessão, com avaliação e comentário opcionais | `session_key` |
| POST | `/livechat/offline` | Envia o formulário off-line | `name`, `email`, `message` |

Aqui, os endpoints de leitura usam uma verificação de permissão pública com limite de requisições; os de
gravação usam uma verificação de gravação pública.

### Endpoints do atendente {#agent-endpoints}

Verificação de permissão: atendente.

| Método | Caminho | Finalidade | Argumentos obrigatórios |
| --- | --- | --- | --- |
| GET | `/livechat/agent/pending` | Lista as sessões que esperam ser assumidas | — |
| GET | `/livechat/agent/sessions` | Lista as sessões do atendente que fez a chamada | — |
| POST | `/livechat/agent/sessions/{id}/accept` | Assume uma sessão pendente | `id` |
| POST | `/livechat/agent/sessions/{id}/messages` | Envia uma mensagem do atendente | `id`, `message` |
| POST | `/livechat/agent/sessions/{id}/transfer` | Passa uma sessão para outro atendente | `id`, `agent_id` |
| POST | `/livechat/agent/status` | Define a disponibilidade do atendente que fez a chamada | `status` |
| GET | `/livechat/agents/online` | Lista os atendentes on-line agora | — |

### Endpoints de administração {#administrative-endpoints}

Verificação de permissão: administrador.

| Método | Caminho | Finalidade | Argumentos obrigatórios |
| --- | --- | --- | --- |
| GET | `/livechat/agents` | Lista todos os atendentes | — |
| POST | `/livechat/agents` | Acrescenta um atendente | `user_id` |
| PUT | `/livechat/agents/{user_id}` | Atualiza um atendente | `user_id` |
| DELETE | `/livechat/agents/{user_id}` | Remove um atendente | `user_id` |
| GET | `/livechat/history` | O histórico de sessões, paginado | — |
| GET | `/livechat/statistics` | Estatísticas das sessões em um período | — |
| GET | `/livechat/settings` | Lê as configurações do módulo | — |
| POST | `/livechat/settings` | Atualiza as configurações do módulo | — |

## Integração com o WordPress e o WooCommerce {#wordpress-and-woocommerce-integration}

- `wp_footer` — mostra o widget de chat na loja.
- `wp_enqueue_scripts` — carrega os arquivos do widget.
- `delete_user` — exclui os dados de chat desse usuário.
- `admin_init` — registra as configurações `aiowc_lc_*`.

O módulo não se liga a nenhuma ação de pedido, produto, carrinho ou e-mail do WooCommerce. Ele não registra
nenhum shortcode nem bloco.

## Tarefas em segundo plano {#background-jobs}

As duas tarefas rodam pelo Action Scheduler, no grupo `aiowc-livechat`.

| Hook | Agenda | Finalidade |
| --- | --- | --- |
| `aiowc_livechat_cleanup` | Diária, com a primeira execução às 03:00 | Exclui as sessões que passaram do prazo de retenção |
| `aiowc_livechat_timeout_check` | A cada 5 minutos | Encerra as sessões paradas além do tempo limite configurado |

As duas emitem eventos de observabilidade `aiowc_track_event` ao terminar
(`livechat_cleanup_completed`, `livechat_sessions_timed_out`).

## Limites da licença {#entitlement-limits}

A liberação é uma trava, e não uma cota. `ModuleRegistry::initializeModules()` só chama `registerHooks()`
para os módulos que estão ativados e permitidos pela licença ao mesmo tempo, então, sem a liberação
`livechat`, o módulo não acrescenta nada em tempo de execução. O código do módulo não implementa nenhum limite
de vagas, de sessões ou de mensagens.

## Documentação relacionada {#related-documentation}

- [Arquitetura dos módulos](/reference/architecture)

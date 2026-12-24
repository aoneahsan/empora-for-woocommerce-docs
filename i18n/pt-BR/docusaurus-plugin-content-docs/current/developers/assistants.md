---
id: assistants
title: "Claude e ChatGPT na sua conta do Empora"
sidebar_label: "Assistentes"
description: Conecte o Claude, o ChatGPT, o Claude Code ou o Cursor à sua conta do Empora, escolha o que cada um pode fazer e veja por que desconectar uma loja sempre espera o seu sim.
sidebar_position: 4
keywords:
  - empora mcp
  - empora claude connector
  - empora chatgpt connector
  - woocommerce mcp server
  - claude code mcp empora
last_update:
  date: 2026-11-21
---

# Assistentes

**O Claude, o ChatGPT, o Claude Code e o Cursor podem cuidar das suas licenças e conexões de loja do Empora para você.** O
assistente pede permissão ao Empora primeiro, você entra e escolhe o que ele pode acessar, e daí em diante ele trabalha
por um único endereço:

```text
https://empora-api.aoneahsan.com/mcp
```

Esse é um servidor MCP, o jeito padrão de esses assistentes acessarem serviços externos. Ele acessa as mesmas quatro
partes da sua conta que uma [chave de acesso](./access-keys.md), e nada na sua loja.

## Conectar {#connecting}

Os mesmos passos, com o endereço acima pronto para copiar, estão na sua conta em **Configurações,
[Outros aplicativos](https://empora.aoneahsan.com/dashboard/settings?tab=apps), Assistentes conectados**.

### Claude {#claude}

1. No Claude, abra **Configurações**, depois **Conectores**, e escolha **Adicionar conector personalizado**.
2. Dê o nome *Empora* e cole o endereço acima.
3. O Claude abre o Empora em uma nova janela. Entre, leia o que ele pede e aprove.

### ChatGPT {#chatgpt}

1. No ChatGPT, abra **Configurações**, depois **Conectores**, e adicione um novo conector.
2. Dê o nome *Empora*, cole o endereço acima e escolha **OAuth** para entrar.
3. O ChatGPT abre o Empora. Entre, leia o que ele pede e aprove.

### Claude Code {#claude-code}

1. Rode isto no seu terminal:

   ```bash
   claude mcp add --transport http empora https://empora-api.aoneahsan.com/mcp
   ```

2. Inicie o Claude Code, digite `/mcp` e escolha **empora** para entrar.
3. O seu navegador abre o Empora. Entre, leia o que ele pede e aprove.

### Cursor {#cursor}

1. No Cursor, abra **Configurações**, depois **MCP**, e adicione um novo servidor. Cole isto no arquivo que abrir:

   ```json
   { "mcpServers": { "empora": { "url": "https://empora-api.aoneahsan.com/mcp" } } }
   ```

2. Salve o arquivo. O Cursor mostra o Empora com um botão para entrar.
3. O seu navegador abre o Empora. Entre, leia o que ele pede e aprove.

Os nomes dos menus dentro de cada assistente são definidos por quem o faz e podem mudar de lugar de uma versão para
outra. O endereço não muda.

## O que você aprova {#what-you-approve}

A página de conexão diz qual assistente está pedindo, para qual endereço ele leva você de volta quando você terminar e
qual conta do Google você está conectando. Com a [verificação em duas etapas](./two-factor.md) ativada, a página só abre
depois que o seu login tiver passado por essa verificação.

Depois a página lista as quatro partes, cada uma com **Leitura**, **Alteração** e **Remoção** onde se aplicam. Desmarque o
que você não quiser. **Remoção** fica desmarcada a não ser que você marque, não importa o que o assistente tenha pedido.
Logo abaixo, a página lista o que nunca é compartilhado, não importa o que você marque: as suas chaves de licença, as
chaves do WooCommerce por trás de uma conexão de loja, os seus compradores e pedidos, os dados do cartão e o seu login
do Google.

Um assistente que se registrou sozinho dá o próprio nome a si mesmo, e o Empora não verificou quem o criou. Nesse caso,
a página avisa: aprove só um assistente que você mesmo adicionou, agora há pouco. Um pedido de conexão dura 10 minutos;
depois disso, comece de novo pelo assistente.

**Aprovar** conecta o assistente e leva você de volta a ele. **Recusar** não compartilha nada e avisa o assistente de
que você disse não. Nos dois casos, você pode fechar a janela. Depois de uma aprovação, o Empora manda um e-mail com o
nome do assistente, o endereço para onde ele leva você e o que ele pode fazer.

## O que um assistente pode fazer {#what-an-assistant-can-do}

Um assistente só vê as ferramentas que as opções marcadas permitem.

| Ferramenta | Precisa de | O que faz |
|---|---|---|
| `whoami` | Nada | Mostra o seu nome, o seu plano, o que esta conexão pode fazer e o uso de hoje dos limites do seu plano |
| `list_licences` | Licenças, Leitura | Lista as suas licenças com o plano, o status, a data de vencimento e quantos sites cada uma permite |
| `get_licence` | Licenças, Leitura | Mostra uma licença pelo id |
| `list_sites` | Sites, Leitura | Lista os sites em que as suas licenças estão ativadas, com as versões do WordPress, do WooCommerce e do Empora |
| `deactivate_site` | Sites, Alteração | Desativa um site em uma das suas licenças, o que libera a vaga dele na licença |
| `get_plan` | Plano e cobrança, Leitura | Mostra o seu plano, o status dele e a próxima data de renovação |
| `list_stores` | Conexões de loja, Leitura | Lista as suas conexões de loja com o endereço, a última sincronização e os totais mostrados |
| `get_store` | Conexões de loja, Leitura | Mostra uma conexão de loja pelo id |
| `rename_store` | Conexões de loja, Alteração | Renomeia uma conexão de loja. Só o nome no Empora muda |
| `prepare_disconnect_store` | Conexões de loja, Remoção | Pede para desconectar uma loja. Nada muda até você dizer sim no Empora, em até 10 minutos |
| `get_removal_request` | Nada | Mostra se uma desconexão pedida por esta conexão foi confirmada, se a loja continuou conectada ou se o pedido expirou |

Uma lista traz no máximo 50 resultados por vez. Um assistente pode fazer no máximo 10 alterações por minuto, e toda
chamada de ferramenta conta nas requisições por dia do seu plano, a mesma contagem que as suas chaves de acesso usam.

## Desconectar uma loja espera o seu sim {#disconnecting-waits-for-your-yes}

Quando você pede a um assistente que desconecte uma loja, ele só pode pedir ao Empora. O Empora responde com um link para
`https://empora.aoneahsan.com/dashboard/confirm/…`, que o assistente repassa a você. Abra o link com o login feito, leia o
que sai e o que fica, e escolha **Desconectar** ou **Manter conectada**. O assistente não consegue apertar nenhum dos dois
por você.

O pedido dura 10 minutos e depois expira sem mudar nada. Um pedido em espera também aparece no topo de Outros
aplicativos, como *“Um pedido espera o seu sim”*. A lista completa do que sai e do que fica está em
[As remoções esperam por você](./api.md#removals-wait-for-you).

## Renomear e desconectar {#renaming-and-disconnecting}

Cada assistente conectado tem uma linha em Assistentes conectados, com a data em que foi conectado e o endereço para
onde ele leva você.

- **Renomear** muda o nome que você vê no Empora. Só você vê esse nome; o assistente mantém o dele.
- **Desconectar** encerra a conexão na hora. O Empora confere a conexão em cada chamada, então a próxima requisição do
  assistente recebe uma resposta `401`, mesmo que seja enviada um segundo depois. Para usar o assistente de novo,
  conecte-o de novo.

Um assistente continua conectado renovando o próprio login em segundo plano. Se passar 30 dias sem fazer isso, ele
precisa se conectar de novo.

## Quantos você pode conectar {#how-many-you-can-connect}

O Free permite 3 conexões de assistentes, o Starter, o Professional e o Business permitem 10, e o Enterprise permite 25.
Desconectar um libera a vaga dele. Conectar o mesmo assistente de novo substitui a conexão antiga em vez de ocupar
uma segunda vaga. Quando todas estão em uso, a página de conexão avisa antes de você aprovar.

## O assistente lê as suas próprias palavras como dados {#your-own-words-as-data}

Os nomes das suas lojas e as notas da sua conta chegam ao assistente como simples dados. O Empora nunca repassa uma
instrução escrita dentro deles, e nenhuma ferramenta permite que uma conexão acesse a conta de outra pessoa. Mesmo
assim, um assistente pode entender errado o que vê, então leia o que ele propõe antes de dizer sim a uma alteração.

## Para quem desenvolve clientes MCP {#for-mcp-client-developers}

| Item | Valor |
|---|---|
| Transporte | Streamable HTTP, sem estado. Só `POST /mcp`; `GET` e `DELETE` respondem `405` |
| Versões do protocolo | `2026-07-28`, `2025-11-25`, `2025-06-18`, `2025-03-26` |
| Metadados do recurso protegido | `/.well-known/oauth-protected-resource` e `/.well-known/oauth-protected-resource/mcp` |
| Metadados do servidor de autorização | `/.well-known/oauth-authorization-server` |
| Autorização | Código de autorização OAuth 2.1 em `/oauth/authorize`, só PKCE `S256`, clientes públicos |
| Token | `/oauth/token`: concessões `authorization_code` e `refresh_token`. Os tokens de acesso duram 10 minutos |
| Registro de clientes | Registro dinâmico em `/oauth/register` (RFC 7591). Registrar-se não concede nada |
| Recurso | `resource` precisa ser `https://empora-api.aoneahsan.com/mcp` |
| Escopos | Os sete escopos de [Chaves de acesso](./access-keys.md#what-each-tick-reaches), mais `offline_access` para continuar conectado |
| Origens do navegador | Uma requisição com o cabeçalho `Origin` precisa vir de `https://claude.ai`, `https://chatgpt.com` ou `https://chat.openai.com`. Chamadas de servidor para servidor não enviam nenhum |
| Tamanhos | Corpo da requisição de até 64 KB; resultado de ferramenta de até 32 KB |

Todos os caminhos acima ficam em `https://empora-api.aoneahsan.com`. A resposta de autorização traz `iss` (RFC 9207).

---
id: move-to-the-new-api-address
title: "Mudar para o novo endereço da API"
sidebar_label: "Novo endereço da API"
description: "A API do Empora agora fica em api.emporacommerce.com. O endereço antigo continua respondendo. O que mudar nas suas lojas, scripts e assistentes, e quando."
sidebar_position: 8
keywords:
  - empora api address
  - empora-api.aoneahsan.com
  - api.emporacommerce.com
last_update:
  date: 2026-12-24
---

# Mudar para o novo endereço da API

**Em 24 de dezembro de 2026, a API do Empora mudou para `https://api.emporacommerce.com`.** O endereço anterior, `https://empora-api.aoneahsan.com`, continua respondendo a todas as solicitações. Uma loja configurada no mês passado mantém hoje a licença e as atualizações.

Pretendemos desligar o endereço antigo um dia. Isso só acontece depois de um mês inteiro em que ninguém o tenha usado. Até lá, o seu painel avisa se algo seu ainda o usa.

## O que muda {#what-changes}

| Onde é usado | Endereço antigo | Endereço novo |
|---|---|---|
| A API | `https://empora-api.aoneahsan.com/api/v1` | `https://api.emporacommerce.com/api/v1` |
| Assistentes (MCP) | `https://empora-api.aoneahsan.com/mcp` | `https://api.emporacommerce.com/mcp` |
| As verificações de licença e de atualização do plugin | `https://empora-api.aoneahsan.com/api` | `https://api.emporacommerce.com/api` |

Chaves de licença, chaves de acesso e segredos de webhook continuam os mesmos. Os webhooks também não mudam: é o Empora que chama você, e cada mensagem é assinada do mesmo jeito.

## Suas lojas {#stores}

Atualize o plugin do Empora. A versão seguinte à 1.0.0 usa o novo endereço sozinha, e não há nada para digitar. Se o seu `wp-config.php` define `AIOWC_LICENSE_API_URL`, mude o valor para `https://api.emporacommerce.com/api`.

Um firewall com lista de endereços permitidos precisa incluir `api.emporacommerce.com`. Mantenha o antigo na lista até que todas as lojas estejam atualizadas.

## Seus scripts {#scripts}

Mude o endereço e mantenha a chave:

```bash
curl https://api.emporacommerce.com/api/v1/licences \
  -H "Authorization: Bearer $EMPORA_KEY"
```

## Seus assistentes {#assistants}

Desconecte o Empora no Claude, ChatGPT, Claude Code ou Cursor e conecte de novo com `https://api.emporacommerce.com/mcp`. A página [Assistentes](./assistants.md#connecting) traz os passos de cada um.

## Como sei que funcionou? {#check}

Cada resposta do endereço antigo traz um cabeçalho `Deprecation` e um cabeçalho `Link` com o mesmo caminho no novo. O endereço novo não envia nenhum dos dois. O aviso no seu painel some 30 dias depois da última solicitação ao endereço antigo.

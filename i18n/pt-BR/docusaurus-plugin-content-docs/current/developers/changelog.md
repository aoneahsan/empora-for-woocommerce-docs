---
id: changelog
title: Registro de mudanças para desenvolvedores
description: Mudanças na API do Empora, no endereço para assistentes, nos webhooks e no login com verificação em duas etapas, das mais recentes para as mais antigas, com a data em que cada uma chegou à sua conta.
sidebar_position: 7
keywords:
  - empora api changelog
  - empora webhooks changes
last_update:
  date: 2026-12-24
---

# Registro de mudanças para desenvolvedores

**Mudanças na API, no endereço para assistentes, nos webhooks e no login com verificação em duas etapas, das mais
recentes para as mais antigas.** Cada entrada traz a data em que chegou à sua conta. As versões do plugin têm o próprio
[registro de mudanças](/changelog).

## 2026-12-24 {#2026-12-24}

A API mudou para `https://api.emporacommerce.com`, e os assistentes se conectam em `https://api.emporacommerce.com/mcp`. O endereço antigo continua respondendo a todas as solicitações. [O que mudar, e quando](./move-to-the-new-api-address.md).

## 2026-11-21 {#2026-11-21}

A sua conta do Empora passa a aceitar ferramentas que você mesmo conecta, em todos os planos.

- **[Chaves de acesso](./access-keys.md).** Chaves que começam com `em_pat_`, cada uma acessando só o que você marcar,
  com validade de 30, 90 ou 365 dias, ou sem validade para uma chave que só lê. As chaves criadas antes disso aparecem
  em **Chaves antigas** e continuam funcionando até você substituí-las ou removê-las.
- **[A API](./api.md)** em `https://api.emporacommerce.com/api/v1`: ler as suas licenças, sites, plano e conexões de
  loja, desativar um site, renomear uma conexão e pedir para desconectar uma loja, o que espera o seu sim.
  Descrita em OpenAPI 3.1 em `/api/v1/openapi.json`.
- **[Assistentes](./assistants.md).** O Claude, o ChatGPT, o Claude Code e o Cursor se conectam em
  `https://api.emporacommerce.com/mcp`, com onze ferramentas e as mesmas opções de uma chave.
- **[Webhooks](./webhooks.md).** Dezesseis eventos sobre licenças, sites, o seu plano e as conexões de loja, assinados
  no formato Standard Webhooks, com novas tentativas ao longo de cerca de um dia e um registro de entregas de 30 dias.
- **[Login com verificação em duas etapas](./two-factor.md).** Um código do seu celular depois do Google, dez códigos de
  recuperação e, se você quiser, 7 dias sem o código em um navegador de confiança.
- **Limites de cada plano** para chaves, requisições por dia, endereços de webhook e conexões de assistentes, listados
  na [visão geral](./index.md#limits-on-each-plan).

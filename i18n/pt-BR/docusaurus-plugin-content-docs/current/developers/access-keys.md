---
id: access-keys
title: "Chaves de acesso do Empora e suas permissões"
sidebar_label: "Chaves de acesso"
description: "Crie uma chave de acesso do Empora que lê só as partes da conta que você marcar, veja-a de novo, altere ou exclua, e deixe para trás as chaves antigas que alcançam tudo."
sidebar_position: 2
keywords:
  - empora access key
  - em_pat key
  - empora api key
  - replace older key
last_update:
  date: 2026-11-21
---

# Chaves de acesso

**Uma chave de acesso permite que um script seu chame a [API do Empora](./api.md) em seu nome, só para as partes que você marcar.**
Ela começa com `em_pat_`, só funciona com a API em `https://empora-api.aoneahsan.com/api/v1` e não é a sua chave de
licença: a chave de licença vai no plugin da sua loja, e uma chave de acesso nunca vai.

Você gerencia as chaves na sua conta, em **Configurações, [Outros aplicativos](https://empora.aoneahsan.com/dashboard/settings?tab=apps), Chaves de acesso**.

## Criar uma chave {#making-a-key}

1. Escolha **Criar uma chave**.
2. Dê a ela um nome que diga quem a usa, como *Planilha de vendas do mês*. Você vê esse nome na lista, no e-mail que o
   Empora envia e como o nome de quem fez um pedido de remoção.
3. Marque o que ela pode acessar. Marque só o que o aplicativo precisa: não dá para ampliar uma chave depois, então uma
   chave que precisa de mais é uma chave nova.
4. Escolha quando ela expira: **30 dias**, **90 dias**, **365 dias** ou **Nunca**.
5. Escolha **Criar a chave**. Se o seu último login com o Google tiver mais de 10 minutos, o Empora pede primeiro que
   você confirme que é você e, com a [verificação em duas etapas](./two-factor.md) ativada, pede também um código do
   seu celular.

A chave aparece por inteiro. Esta é a única vez que o Empora a mostra sem pedir confirmação; copie-a no aplicativo que
precisa dela. O Empora manda um e-mail avisando que uma chave foi criada, com o nome dela, o que ela acessa e quando expira.

Uma chave é `em_pat_`, depois 40 letras e dígitos, depois `_` e um código de verificação de seis caracteres. Esse código
permite que um scanner de segredos diferencie uma chave real do Empora de algo que só se parece com uma. O Empora guarda
uma impressão digital para encontrar a chave e uma cópia lacrada para **Mostrar de novo**; a chave em texto puro nunca é
gravada no servidor.

## O que cada opção acessa {#what-each-tick-reaches}

| Opção | Escopo | O que permite |
|---|---|---|
| Licenças, Leitura | `licences:read` | Ler suas licenças: plano, status, vencimento e quantos sites cada uma permite |
| Sites, Leitura | `sites:read` | Ler os sites em que cada licença está ativada |
| Sites, Desativar um site | `sites:write` | Desativar um site em uma das suas licenças |
| Plano e cobrança, Leitura | `plan:read` | Ler seu plano e a data de renovação |
| Conexões de loja, Leitura | `stores:read` | Ler suas conexões de loja: nome, endereço, última sincronização e totais |
| Conexões de loja, Renomear uma conexão | `stores:write` | Renomear uma conexão de loja |
| Conexões de loja, Desconectar uma loja | `stores:delete` | Pedir para desconectar uma loja. Nada acontece até você dizer sim no Empora |

Uma parte que uma chave pode alterar também é uma parte que ela lê, então marcar **Desativar um site** também dá à chave
o `sites:read`. **Desconectar uma loja** fica desmarcado a não ser que você marque e, mesmo assim, a chave só pede: o
Empora responde com um link para você, e a loja continua conectada até você dizer sim lá, em até 10 minutos.

## Quando uma chave expira {#when-a-key-expires}

**Nunca** só é permitido para uma chave que lê. Uma chave que pode alterar qualquer coisa sempre expira, e o Empora
recusa **Nunca** para ela com *“Uma chave que pode mudar coisas não pode ficar sem validade. Ajustada para 365 dias.”*

Sete dias antes de uma chave expirar, o Empora manda um e-mail uma vez, com o nome dela, o que ela acessa e a data em
que para de funcionar. Nos últimos 7 dias, a chave também mostra na lista quantos dias faltam. Depois que expira, toda
chamada feita com ela recebe uma resposta `401`, e ela fica na lista marcada como **Expirada** até você removê-la. Uma
chave expirada não pode ser recuperada, e **Substituir** mantém a mesma data de validade, então crie uma chave nova.

## Mostrar uma chave de novo {#showing-a-key-again}

**Mostrar de novo** coloca a chave inteira na tela outra vez. O Empora só permite isso nos 10 minutos depois de um login
com o Google e, com a verificação em duas etapas ativada, só depois de um código do seu celular nesse login. O Empora
registra cada vez que uma chave é mostrada.

## Substituir uma chave {#replacing-a-key}

**Substituir** cria uma chave nova com o mesmo nome, alcance e data de validade. A chave antiga para de funcionar no
momento em que a nova é criada, então deixe o aplicativo pronto para receber a chave nova antes de escolher
**Criar a chave nova**.

## Remover uma chave {#removing-a-key}

**Remover** apaga a chave na hora. O que ainda a usar recebe uma resposta `401` a partir da próxima chamada. Remover uma
chave não muda mais nada na sua conta.

## Conferir o que uma chave pode fazer {#checking-what-a-key-can-do}

`GET /account` responde com o seu nome, o seu plano, os escopos que a chave tem e o uso de hoje dos limites do seu
plano. Qualquer chave pode chamar essa rota, seja qual for o acesso que recebeu.

```bash
curl -s https://empora-api.aoneahsan.com/api/v1/account \
  -H "Authorization: Bearer $EMPORA_KEY"
```

```json
{
  "success": true,
  "data": {
    "name": "Amira Haddad",
    "plan": "professional",
    "scopes": ["licences:read", "sites:read", "sites:write"],
    "usage": {
      "maxAccessKeys": { "used": 2, "limit": 25 },
      "maxApiRequestsPerDay": { "used": 318, "limit": 50000 },
      "maxWebhookEndpoints": { "used": 1, "limit": 20 },
      "maxAssistantConnections": { "used": 1, "limit": 10 }
    }
  }
}
```

Um `limit` de `-1` significa que o seu plano não define limite nessa linha.

## Migrar das chaves antigas {#moving-from-older-keys}

As chaves criadas antes de cada chave ter um alcance próprio aparecem em **Chaves antigas**. Cada uma acessa tudo o
que a sua conta acessa, e nenhuma delas pode ser mostrada de novo, porque o Empora nunca guardou uma cópia que pudesse
mostrar.

Você pode fazer duas coisas com cada uma:

- **Substituir** pergunta o que a chave nova deve acessar e quando ela expira, e depois cria uma chave `em_pat_` com o
  nome da chave antiga. A chave antiga para de funcionar no momento em que a nova é criada. Substituir uma chave antiga
  não exige uma vaga livre no limite de chaves de acesso do seu plano, já que uma chave sai quando a outra entra.
- **Remover** apaga a chave. O que ainda a usar recebe uma resposta `401`.

Até você fazer uma das duas coisas, uma chave antiga continua funcionando com a API e continua acessando todas as
partes. Com a verificação em duas etapas ativada, uma chave antiga só funciona se o login que a criou também passou
pelo código, a mesma regra do painel. Uma chave criada por um login que nunca digitou um código recebe uma resposta `401`.

A chave antiga que pertence ao navegador que você está usando agora é o próprio login, então ela não pode ser
substituída nem removida desta lista. **Sair de todos os outros lugares**, em [Segurança](./two-factor.md#recent-sign-ins),
encerra todas as outras de uma vez.

## Quantas você pode ter {#how-many-you-can-have}

O Free permite 5 chaves de acesso, o Starter, o Professional e o Business permitem 25, e o Enterprise permite 50. As chaves antigas também contam; uma chave expirada não conta. Quando todas estão em uso, o Empora avisa e não cria nenhuma
chave nova até você remover uma.
A tabela completa está em [Limites de cada plano](./index.md#limits-on-each-plan).

---
id: activating-your-license
title: Ativar sua licença
description: "Digite e ative uma chave de licença do Empora no seu site WordPress para liberar os módulos premium do seu plano e, depois, gerencie os sites em que essa chave está ativa."
keywords:
  - empora license
  - activate woocommerce license
  - premium woocommerce modules
  - license key
sidebar_position: 3
---

import PlanTable from '@site/src/components/PlanTable';

# Ativar sua licença

A licença é necessária **apenas** para ativar módulos premium. O núcleo gratuito nunca precisa dela.

## De onde vêm as licenças {#where-licenses-come-from}

Compre um plano no site do produto: [empora.aoneahsan.com/pricing](https://empora.aoneahsan.com/pricing). A página de preços mostra os planos atuais e o que cada um inclui. Depois da compra, a sua chave de licença aparece na [sua conta](https://empora.aoneahsan.com/dashboard/license).

<PlanTable />

## Ativar dentro do WordPress {#activate-inside-wordpress}

1. Vá em **Empora → Plano**.
2. Cole a sua chave de licença no campo **Chave de API**.
3. Clique em **Ativar licença**.

O plugin chama o servidor de licenças para ativar a chave neste site. Quando dá certo, o cartão **Licença** da tela **Plano** mostra:

- O **nome do plano** ativo.
- O **número máximo de sites** permitido.
- A **lista de módulos liberados**, sempre atualizada: exatamente quais módulos premium esta licença libera.

Depois da ativação, os módulos premium ficam disponíveis para ligar em **Empora → Módulos**.

## Como a ativação funciona (por dentro) {#how-activation-works-under-the-hood}

O plugin se comunica com a API de licenças do backend:

| Ação | Endpoint (plugin → servidor) |
|---|---|
| Ativar este site | `POST /api/v1/licenses/activate` |
| Revalidar periodicamente | `POST /api/v1/licenses/validate` |
| Liberar este site | `POST /api/v1/licenses/deactivate` |

A ativação vincula a licença à URL do seu site e conta no limite de sites do plano. A validação roda de forma agendada, para que os módulos liberados continuem em dia se você mudar para um plano maior ou menor.

Veja a [referência da API de licenças](/reference/license-api) para o contrato completo.

## Gerenciar sites {#managing-sites}

Você pode conectar uma licença a vários sites, até o limite do plano. Para liberar uma vaga:

- **Pelo WordPress:** **Empora → Plano → Desconectar licença** no site que você quer liberar.
- **Pela sua conta:** [empora.aoneahsan.com/dashboard/license](https://empora.aoneahsan.com/dashboard/license) → desative um site na lista de sites conectados.

## Problemas na ativação {#troubleshooting-activation}

| Sintoma | Causa provável | Solução |
|---|---|---|
| “Limite da licença atingido” | Todas as vagas de site estão em uso | Desative um site que você não usa mais ou mude para um plano maior. |
| “Chave de licença inválida” | Erro de digitação, ou a chave é de outra conta | Copie a chave de novo no seu painel. |
| Os módulos premium continuam ocultos | Licença ativada, mas a página está em cache | Recarregue **Empora → Módulos**; a lista de módulos liberados é atualizada na validação. |
| A requisição de ativação falha | O site não consegue acessar o servidor de licenças | Confirme se o seu servidor permite HTTPS de saída. |

Mais: [Solução de problemas](/troubleshooting).

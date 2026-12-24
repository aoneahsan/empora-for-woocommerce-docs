---
id: troubleshooting
title: "Solução de problemas do Empora for WooCommerce"
sidebar_label: "Solução de problemas"
description: "Soluções para os problemas comuns do Empora: menu que não aparece, módulo premium apagado, licença que não ativa, recursos que não aparecem na loja, e cache."
keywords:
  - empora troubleshooting
  - woocommerce plugin not working
  - license not activating
sidebar_position: 90
---

import compatibility from '@site/src/data/compatibility.json';

# Solução de problemas

## O menu do Empora não aparece {#the-empora-menu-doesnt-appear}

- Confirme se o **WooCommerce está instalado e ativo**. Sem ele, o Empora fica inativo.
- Confirme se o PHP é **{compatibility.phpMinimum} ou mais recente** e o WordPress é **{compatibility.wordpressMinimum} ou mais recente** (veja [Requisitos](/reference/requirements)).
- Procure no log de erros do servidor um erro fatal causado por um plugin em conflito.

## Um módulo premium aparece acinzentado ou não aparece {#a-premium-module-is-greyed-out--missing}

- Ele não faz parte do seu plano. Abra **Empora → Plano** e leia a lista de módulos liberados: só os módulos listados estão liberados.
- Se você acabou de mudar para um plano maior, espere a próxima validação da licença ou recarregue **Empora → Plano** para atualizar os módulos liberados.

## A licença não ativa {#license-wont-activate}

| Mensagem | Causa | Solução |
|---|---|---|
| Chave de licença inválida | Erro de digitação ou conta errada | Copie de novo no [seu painel](https://empora.aoneahsan.com/dashboard/license). |
| Limite da licença atingido | Todas as vagas de site em uso | Desative um site que você não usa ou mude para um plano maior. |
| Falha na requisição / tempo esgotado | O servidor não consegue acessar a API de licenças | Libere o HTTPS de saída para `empora-api.aoneahsan.com`. |

Veja [Ativar sua licença](/getting-started/activating-your-license).

## Um `todo` continua aparecendo no Painel {#a-todo-keeps-showing-on-the-dashboard}

O verificador de configuração do Painel sinaliza a configuração obrigatória pendente. Abra o item sinalizado: ele leva à tela em que você conclui o passo (uma etapa da configuração inicial, uma constante de segurança, uma chave de integração). Quando o requisito é atendido, o item muda para `ok`.

## Um recurso não aparece na loja {#storefront-feature-doesnt-render}

- Confirme se o módulo está **ativado** (grade de Módulos) e **configurado** (aba Configurações).
- O seu tema pode sobrescrever os templates do WooCommerce: confira as sobrescritas de templates do WooCommerce no tema.
- Um **cache de página inteira** pode servir uma marcação antiga. Exclua do cache os endpoints AJAX (por exemplo, a requisição do filtro de produtos).

## As mudanças não fazem efeito {#changes-dont-take-effect}

- Limpe qualquer cache de objetos ou de páginas depois de mudar as configurações.
- Force a atualização da administração sem cache (a administração em React pode guardar uma tela em cache) e recarregue **Configurações**.

## Uma integração (Square, Klaviyo, SMS, …) não sincroniza {#integration-square-klaviyo-sms--not-syncing}

- Confira de novo as credenciais na aba Configurações desse módulo.
- Confirme se o HTTPS de saída para o endpoint desse provedor está liberado (os endpoints estão em [Privacidade e dados](/reference/privacy-and-data)).
- Veja a tela de diagnóstico ou de logs do módulo, se ele tiver uma.

## Ainda com problema? {#still-stuck}

- Suporte para todos os planos, inclusive o gratuito: [Suporte e contato](/support).
- Suporte premium e contato: [empora.aoneahsan.com/support](https://empora.aoneahsan.com/support).

---
id: configuring-modules
title: Configurar os módulos
description: Como funcionam a grade de Módulos e a página unificada de Configurações do Empora for WooCommerce. Ative, desative e configure cada módulo em abas que gravam tudo em um único lugar.
keywords:
  - configure woocommerce modules
  - empora settings
  - enable disable woocommerce features
sidebar_position: 4
---

# Configurar os módulos

O Empora guarda a configuração em dois lugares: a grade **Módulos** (onde você liga e desliga os recursos) e a página **Configurações** (onde você configura os que ligou).

## A grade de Módulos {#the-modules-grid}

**Empora → Módulos** mostra todos os módulos disponíveis, agrupados por categoria, cada um com uma chave que ativa ou desativa o módulo com um clique.

- Os **módulos do núcleo gratuito** sempre podem ser ligados e desligados.
- Os **módulos premium** aparecem quando a sua licença os libera. Se um módulo está em cinza, o seu plano não o inclui (veja [Ativar sua licença](/getting-started/activating-your-license)).

Ativar um módulo registra na hora os hooks, as rotas REST e qualquer comportamento dele no front-end. Desativar cancela esses registros sem excluir os seus dados.

## A página unificada de Configurações {#the-unified-settings-page}

**Empora → Configurações** reúne em abas as configurações de todos os módulos ativados. O plugin mantém as configurações dos módulos juntas, para que fique mais fácil encontrá-las e levá-las de uma loja para outra.

Para configurar um módulo:

1. Ative-o na grade **Módulos**.
2. Abra **Configurações** e selecione a aba dele.
3. Ajuste as opções e clique em **Salvar**.

## Cartões do painel e configuração pendente {#dashboard-cards-and-pending-configuration}

As verificações de configuração aparecem em **Empora → Cartões do painel** e no Painel do WordPress. Cada item tem a situação `ok` ou `todo`:

- Um item `todo` indica que um passo obrigatório de configuração (a configuração inicial, uma constante de segurança, uma chave de API etc.) ainda não foi cumprido.
- O cartão leva direto ao lugar onde você resolve isso.

Resolva os itens `todo` antes de usar os módulos afetados na sua loja.

## A ordem dos passos em uma loja nova {#order-of-operations-for-a-new-store}

1. Instale e ative (o WooCommerce primeiro).
2. Ative sua licença (se tiver uma).
3. Ative na grade **Módulos** os módulos de que precisa. Comece com poucos.
4. Configure cada um em **Configurações**.
5. Resolva os itens `todo` em **Cartões do painel**.
6. Confira o comportamento na loja.

## Dados e desinstalação {#data-and-uninstalling}

Desativar um módulo preserva os dados dele: você pode ativá-lo de novo depois e continuar de onde parou. Excluir o plugin também mantém esses dados, a menos que **Excluir todos os dados do Empora ao desinstalar** esteja ligado em **Empora → Cartões do painel**. Exporte o que quiser guardar antes de usar essa chave.

## A seguir {#next}

- [Guias](/guides/product-filters)
- [Solução de problemas](/troubleshooting)

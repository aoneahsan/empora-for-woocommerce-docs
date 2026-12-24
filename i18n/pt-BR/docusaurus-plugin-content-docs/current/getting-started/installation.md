---
id: installation
title: "Como instalar o plugin Empora no WordPress"
sidebar_label: "Instalação"
description: Instale o Empora for WooCommerce enviando o ZIP do plugin para o WordPress. Cobre os requisitos, a ativação, o que o plugin cria, a atualização e a desinstalação.
keywords:
  - install empora
  - woocommerce plugin install
  - upload wordpress plugin zip
  - empora requirements
  - activate woocommerce plugin
sidebar_position: 1
---

import compatibility from '@site/src/data/compatibility.json';

# Instalação

O Empora se instala como qualquer outro plugin do WordPress: envie um ZIP, ative o plugin, e um novo menu **Empora**
aparece no painel. Tudo leva cerca de dois minutos em um site que já roda o WooCommerce.

## Antes de começar {#before-you-start}

| Requisito | Mínimo |
|---|---|
| WordPress | {compatibility.wordpressMinimum} ou mais recente |
| WooCommerce | {compatibility.woocommerceMinimum} ou mais recente, instalado e ativo |
| PHP | {compatibility.phpMinimum} ou mais recente |

O WooCommerce precisa estar instalado e ativo **antes** de você ativar o Empora. Se ele estiver faltando, o Empora não
ativa os módulos: fica inativo e mostra um aviso no painel, então uma dependência ausente nunca deixa a sua loja meio
quebrada. Todos os detalhes, inclusive as observações sobre HPOS e multisite, estão em
[Requisitos e compatibilidade](/reference/requirements).

:::info Ainda não está no WordPress.org
O Empora ainda não está no diretório de plugins do WordPress.org, então **Plugins → Adicionar novo plugin → Buscar** não
vai encontrá-lo. Para instalar, envie o ZIP, como mostrado abaixo. Quando a página no diretório entrar no ar, esta página vai
dizer isso, e o [registro de mudanças](/changelog) vai trazer o anúncio.
:::

## Instalar o plugin {#install-the-plugin}

1. Baixe o ZIP do plugin. A versão gratuita está disponível em
   [empora.aoneahsan.com](https://empora.aoneahsan.com); a versão premium é a que você recebe depois de
   contratar um plano (veja [Planos e preços](/pricing)).
2. No painel do WordPress, vá em **Plugins → Adicionar novo plugin → Enviar plugin**.
3. Escolha o arquivo `empora-for-woocommerce-*.zip` e clique em **Instalar agora**.
4. Clique em **Ativar**.
5. Abra **Empora** no menu do painel. Os módulos do núcleo gratuito já podem ser usados.

Para ligar os módulos premium, [ative sua licença](/getting-started/activating-your-license) em seguida.

:::tip Versão gratuita ou versão premium
As duas versões se instalam do mesmo jeito; a diferença está nos módulos que cada uma traz. A versão gratuita traz os
oito módulos do núcleo gratuito. A versão premium traz, além deles, os módulos premium e o atualizador integrado ao
plugin, mas é a sua licença, e não o ZIP, que decide quais desses módulos você vai de fato poder ativar.
:::

## O que a ativação faz {#what-activation-does}

Quando o Empora é ativado, ele:

- Registra o menu principal **Empora** no painel, com **Início**, **Módulos**, **Configurações**, **Relatórios** e **Plano**.
- Declara **compatibilidade com o HPOS** do WooCommerce, então é seguro usá-lo em lojas com o armazenamento de pedidos de
  alto desempenho.
- Cria as tabelas no banco de dados de que os módulos ativados precisam, como as da lista de desejos e do comparador.
- Deixa **todos os módulos premium desligados.** Nada muda na sua loja até que você ligue um módulo por conta própria.
  Ativar o plugin não é o mesmo que ligar um recurso, e isso é proposital: você decide o que roda.

## Se algo der errado {#if-something-goes-wrong}

As duas falhas que vale conhecer de antemão:

- **O plugin não ativa.** Quase sempre é uma versão abaixo do mínimo: confira o PHP e o WordPress com a tabela acima. O WordPress
  recusa a ativação e diz o motivo.
- **O Empora ativa, mas o menu mostra um aviso sobre o WooCommerce.** O WooCommerce está ausente, inativo ou é anterior
  à 8.0. Instale ou atualize o WooCommerce, e o aviso some no próximo carregamento de uma página do painel.

Todo o resto está em [Solução de problemas](/troubleshooting).

## Atualização {#updating}

- **Versão premium** — o atualizador integrado consulta o servidor de licenças e oferece as atualizações no próprio site,
  do mesmo jeito que qualquer outra atualização de plugin aparece em **Painel → Atualizações**. Ele precisa de uma licença
  ativa para vê-las.
- **Versão gratuita** — enquanto a página no WordPress.org não existir, atualizar significa enviar o ZIP mais novo por
  cima da cópia instalada. As suas configurações e os seus dados são mantidos; o WordPress troca só os arquivos do plugin.

As novas versões são anunciadas no [registro de mudanças](/changelog), que publica um
[feed RSS](https://empora-docs.aoneahsan.com/changelog/rss.xml).

## Desinstalação {#uninstalling}

Desativar o plugin desliga os módulos dele e não mexe nos seus dados, então desativar para testar um conflito é seguro e
reversível.

**Excluir** o plugin mantém as configurações e os dados dos módulos por padrão. Se você ligar **Excluir todos os dados do Empora ao desinstalar** em **Empora → Cartões do painel** antes de excluir, a rotina de desinstalação remove esses
dados. Exporte tudo o que quiser guardar antes de usar essa opção.

## A seguir {#next}

- [Início rápido](/getting-started/quick-start) — o seu primeiro módulo, configurado, em cinco minutos.
- [Ative sua licença](/getting-started/activating-your-license) — libere os módulos premium.
- [Referência de módulos](/modules/reference) — os 82 módulos e o plano de que cada um precisa.

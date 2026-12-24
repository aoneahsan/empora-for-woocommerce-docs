---
id: faq
title: "Empora for WooCommerce: perguntas frequentes"
sidebar_label: "Perguntas frequentes"
description: Perguntas frequentes sobre o Empora for WooCommerce — licenças, compatibilidade com o WooCommerce e o HPOS, gratuito e premium, tratamento de dados e suporte.
keywords:
  - empora faq
  - woocommerce plugin faq
  - do i need a license
sidebar_position: 91
faq: true
last_update:
  date: 2026-12-12
---

import PlanTable from '@site/src/components/PlanTable';

# Perguntas frequentes

## Este plugin precisa do WooCommerce? {#does-this-plugin-require-woocommerce}

Sim. O WooCommerce 8.0 ou mais recente precisa estar instalado e ativo.

## Preciso de uma licença paga para usar o plugin? {#do-i-need-a-paid-license-to-use-the-plugin}

Não. Oito módulos do núcleo são gratuitos e funcionam por tempo indeterminado sem licença. A licença paga só é necessária para ativar módulos premium.

## Quais planos de licença existem? {#what-license-plans-are-available}

A [página de preços](https://empora.aoneahsan.com/pricing) mostra os planos atuais, os preços, os módulos e o limite de sites de cada um.

<PlanTable />

## É compatível com o HPOS (armazenamento de pedidos de alto desempenho)? {#is-it-compatible-with-hpos-high-performance-order-storage}

Sim. O Empora declara compatibilidade total com o HPOS do WooCommerce. Você pode confirmar isso em **WooCommerce → Status**.

## Que dados são enviados para serviços externos? {#what-data-is-sent-to-external-services}

Por padrão, quase nenhum. O núcleo gratuito não faz chamadas externas. O licenciamento premium só contata o servidor de licenças quando um administrador ativa uma licença em **Empora → Plano** e nas revalidações agendadas. As integrações de cada módulo (Square, Klaviyo, SMS etc.) ficam desligadas até você ativá-las. Os dados dos seus clientes e pedidos ficam no seu site, a menos que você ative de propósito uma integração que os envie. Tudo o que é enviado está descrito em [Privacidade e dados](/reference/privacy-and-data).

## Posso usar uma licença em vários sites? {#can-i-use-one-license-on-multiple-sites}

Sim, até o limite de sites do seu plano. A ativação vincula a licença à URL de um site; desative um site para liberar a vaga para outro.

## Ligar muitos módulos deixa a minha loja lenta? {#will-enabling-lots-of-modules-slow-my-store-down}

Só os módulos ativados registram os seus hooks e o comportamento na loja; os módulos desativados não acrescentam nenhum custo de execução. Ative o que você precisa e deixe o resto desligado.

## O que acontece com os meus dados se eu desativar um módulo ou o plugin? {#what-happens-to-my-data-if-i-disable-a-module-or-the-plugin}

Desativar um módulo mantém os dados dele, para que você possa ativá-lo de novo depois. Excluir o plugin também mantém os dados da sua loja, a menos que você tenha ligado **Excluir todos os dados do Empora ao desinstalar** em **Empora → Cartões do painel**. Exporte tudo o que quiser guardar antes de usar essa opção.

## Como funcionam as atualizações? {#how-do-updates-work}

A versão gratuita vai receber atualizações pelo WordPress.org quando estiver publicada lá; ela ainda não está. A versão premium usa um atualizador incluído no plugin, que consulta o servidor de licenças e atualizações e atualiza o plugin no próprio site assim que a sua licença estiver ativa.

## Onde consigo suporte? {#where-do-i-get-support}

Todos os planos, inclusive o gratuito, usam o mesmo canal. Veja em [Suporte e contato](/support) o que incluir para que o seu relato seja resolvido em uma só resposta.

## O núcleo gratuito é mesmo gratuito para sempre? {#is-the-free-core-really-free-forever}

Sim. O núcleo gratuito continua funcionando por completo, por tempo indeterminado, sem licença. A licença só libera os módulos premium.

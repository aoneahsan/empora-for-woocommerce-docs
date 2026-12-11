---
id: requirements
title: Requisitos e compatibilidade
description: Requisitos de sistema do Empora for WooCommerce — versões do WordPress, do WooCommerce e do PHP — além da compatibilidade com o HPOS e observações sobre hospedagem.
keywords:
  - empora requirements
  - woocommerce hpos compatible
  - php 8.1 woocommerce
sidebar_position: 1
---

import compatibility from '@site/src/data/compatibility.json';

# Requisitos e compatibilidade

## Versões mínimas {#minimum-versions}

| Componente | Mínimo | Observações |
|---|---|---|
| WordPress | {compatibility.wordpressMinimum} | Veja a versão mínima no cabeçalho do plugin. |
| WooCommerce | {compatibility.woocommerceMinimum} | Precisa estar instalado e ativo. Testado até a versão {compatibility.woocommerceTestedUpTo}. |
| PHP | {compatibility.phpMinimum} | Recomendamos 8.2 ou 8.3. |

Abaixo de qualquer um desses mínimos, o plugin não ativa os módulos. O próprio WordPress confere os requisitos de
WordPress e PHP antes de deixar o plugin ser ativado; o WooCommerce é conferido pelo Empora ao carregar, e um
WooCommerce ausente ou antigo demais deixa o Empora inativo, com um aviso no painel, em vez de quebrar o site.

## HPOS (armazenamento de pedidos de alto desempenho) {#hpos-high-performance-order-storage}

O Empora declara **compatibilidade total com o HPOS**. Você pode usar o armazenamento de pedidos de alto desempenho do WooCommerce junto com o Empora; o plugin usa as APIs CRUD e de dados do WooCommerce em vez de acessar diretamente os post meta quando há dados de pedidos envolvidos. Você pode confirmar isso em **WooCommerce → Status**: o Empora aparece como compatível com o HPOS.

## Observações sobre hospedagem {#hosting-notes}

- O **HTTPS de saída** precisa estar liberado para que o plugin alcance o servidor de licenças e atualizações na ativação e na validação.
- Uma hospedagem comum para WooCommerce (PHP {compatibility.phpMinimum} ou mais recente, MySQL ou MariaDB) é suficiente. O núcleo não precisa de extensões especiais do PHP; alguns módulos que geram imagens ou códigos de barras funcionam melhor onde as extensões de imagem mais comuns estão presentes.
- Em catálogos grandes, dê ao PHP memória suficiente para as operações em massa (Edição de produtos em massa, Importação e exportação de produtos).

## Multisite {#multisite}

O Empora roda em um site único comum. No WordPress Multisite, ative o plugin site por site, como faria com qualquer plugin do WooCommerce; a contagem de sites da licença usa a URL de cada site.

## Navegadores compatíveis (administração) {#browser-support-admin}

O painel de administração é um aplicativo React moderno e foi feito para os navegadores atuais, que se atualizam sozinhos (as versões mais recentes do Chrome, Firefox, Safari e Edge).

## Veja também {#related}

- [Instalação](/getting-started/installation)
- [Arquitetura](/reference/architecture)

---
id: product-filters
title: Guia de filtros de produto
description: Configure os filtros de produto por AJAX do Empora nas páginas da loja e de categoria do WooCommerce — tipos de filtro, taxonomias personalizadas e posição na loja.
keywords:
  - woocommerce ajax filters
  - woocommerce product filters
  - filter by attribute woocommerce
sidebar_position: 1
---

# Guia de filtros de produto

Filtros de produto é um módulo do **núcleo gratuito** que acrescenta filtragem por AJAX às páginas da loja e de categoria: os clientes refinam a lista de produtos e os resultados se atualizam sem recarregar a página inteira.

## Ativar o módulo {#enable-it}

1. **Empora → Módulos** → ligue **Filtros de produto**.
2. **Empora → Configurações → Filtros de produto**.

## Escolher os tipos de filtro {#choose-filter-types}

Tipos de filtro comuns que você pode ativar:

- **Preço** — controle deslizante ou campos de intervalo.
- **Atributos** — qualquer atributo de produto do WooCommerce (cor, tamanho, material, …).
- **Categorias** e **Tags**.
- **Avaliação** — filtrar pela nota das avaliações.
- **Taxonomias personalizadas** — registre as suas e filtre por elas.

Ative só os filtros que importam para o seu catálogo; filtros demais atrasam o comprador.

## Posição {#placement}

Os filtros aparecem nas páginas de arquivo da loja e das categorias. Dependendo do tema, você pode colocar o painel de filtros em uma área de widgets da barra lateral ou acima da grade de produtos. O módulo se conecta aos templates de arquivo padrão do WooCommerce, então a maioria dos temas bem construídos funciona sem mudanças.

## Observações sobre desempenho {#performance-notes}

- A filtragem é feita por **AJAX**, então só a grade de produtos é renderizada de novo.
- Em catálogos muito grandes, prefira menos filtros e mais informativos, e use atributos que estejam de fato preenchidos nos produtos.
- Combine com o módulo premium **Busca inteligente de produtos** se quiser uma busca de produtos tolerante a erros de digitação ao lado dos filtros estruturados.

## Armadilhas comuns {#common-pitfalls}

| Sintoma | Solução |
|---|---|
| Um filtro não mostra opções | O atributo ou a taxonomia por trás dele não tem termos atribuídos aos produtos. Atribua os termos primeiro. |
| Os filtros não aparecem | O tema sobrescreve os templates de arquivo do WooCommerce. Confira as sobrescritas de templates do WooCommerce no seu tema. |
| Os resultados parecem desatualizados | Um cache de página está servindo uma grade antiga. Exclua do cache de página inteira o endpoint AJAX das páginas de arquivo. |

## Veja também {#related}

- [Módulos do núcleo gratuito](/modules/free-core)
- [Configurar os módulos](/modules/configuring-modules)

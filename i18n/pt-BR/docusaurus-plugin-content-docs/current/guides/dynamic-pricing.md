---
id: dynamic-pricing
title: Guia de preços dinâmicos
description: Configure descontos por quantidade e regras de desconto percentual com o módulo gratuito Preços dinâmicos do Empora, e veja o que as regras avançadas de preço premium acrescentam.
keywords:
  - woocommerce dynamic pricing
  - woocommerce quantity discounts
  - bulk pricing woocommerce
sidebar_position: 3
---

# Guia de preços dinâmicos

Os preços dinâmicos permitem mudar o preço que o cliente paga com base em regras, em vez de um único valor fixo. O Empora traz um nível **básico gratuito** e um nível **avançado premium**.

## Nível básico gratuito {#free-basic-tier}

O módulo Preços dinâmicos, do núcleo gratuito, cobre os dois casos mais comuns:

- **Descontos por quantidade** — o preço por unidade cai conforme a quantidade no carrinho sobe (por exemplo, de 1 a 4 pelo preço cheio, de 5 a 9 com 10% de desconto, 10 ou mais com 20% de desconto).
- **Desconto percentual** — um desconto percentual direto nos produtos que se encaixam na regra.

Para configurar:

1. Ative **Preços dinâmicos** em **Empora → Módulos**.
2. Abra **Configurações → Preços dinâmicos**.
3. Adicione uma regra: escolha os produtos ou a categoria a que ela se aplica, defina as faixas de quantidade ou um percentual fixo, e salve.

## Nível avançado premium {#premium-advanced-tier}

Os módulos premium **Regras de preços dinâmicos** e **Regras de quantidade mínima e máxima** ampliam isso com:

- Regras **em faixas**, com vários limites e grupos de produtos.
- Preços **por função** (por exemplo, clientes de atacado pelo módulo [**Atacado**](/modules/reference/wholesale)).
- Janelas de preço **agendadas** (promoções que começam e terminam sozinhas).
- **Regras de quantidade** — quantidade mínima, máxima e de incremento por produto.

Eles exigem uma licença ativa. Ative esses módulos do mesmo jeito, quando a sua licença liberá-los.

## Como as regras se combinam {#how-rules-combine}

Quando várias regras podem valer ao mesmo tempo, o módulo decide de forma determinística (a mais específica ou a melhor para o cliente, conforme a sua configuração). Teste um carrinho representativo depois de criar as regras, para que o preço final seja o que você pretende.

## Exemplo prático {#worked-example}

> Uma torrefação vende pacotes de 250 g a $ 12. Ela quer: 6 pacotes ou mais → 10% de desconto, 12 pacotes ou mais → 18% de desconto, e clientes com o perfil de atacado sempre com 25% de desconto.
>
> - O nível gratuito cobre as faixas de quantidade de 6+ e 12+.
> - A regra de 25% para o perfil de atacado precisa dos módulos premium de preços por perfil e Atacado.

## Dicas {#tips}

- Mantenha as faixas simples e fáceis de ler na página do produto: o comprador deve entender a oferta de relance.
- Evite regras sobrepostas que brigam entre si; confira com um carrinho de teste.
- Combine com **Cupons inteligentes avançados** para promoções com código, além dos preços automáticos.

## Veja também {#related}

- [Módulos do núcleo gratuito](/modules/free-core)
- [Módulos premium](/modules/premium)

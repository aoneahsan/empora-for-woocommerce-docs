---
id: countdown-timer
title: "Contadores regressivos de promoção"
description: "Contadores regressivos agendados e avisos de estoque baixo nas páginas de produto, loja e carrinho do WooCommerce. Todo contador tem um fim de verdade, e uma oferta percentual é um preço real que só existe enquanto o contador corre."
keywords:
  - woocommerce countdown timer
  - sale countdown
  - scheduled sale price
  - low stock counter
format: md
---
## Visão geral {#overview}

O módulo Contadores regressivos de promoção mostra uma contagem regressiva e, se você quiser, uma linha de estoque
baixo na página do produto, na listagem da loja e acima do carrinho. Cada contador pode trazer uma oferta
percentual, que o módulo aplica como um preço real exatamente pelo tempo em que o contador está correndo.

Todo contador tem uma programação real. Um contador que ainda não começou ou que já terminou não mostra nada, e uma
contagem regressiva nunca recomeça para um cliente que já a viu terminar.

É um módulo premium. Ative-o em **Empora → Módulos** quando a sua licença incluir `countdown-timer`; ativá-lo cria a
tabela dele.

## Disponibilidade {#availability}

| Item | Valor |
| --- | --- |
| Chave do módulo | `countdown-timer` |
| Nível | Premium — plano mínimo **Starter** |
| Chave de liberação | `countdown-timer` |
| Opção de ativação | `aiowc_module_enabled_countdown-timer` (desligada até ser ativada) |
| Namespace REST | `aiowc/v1` |

## Programações {#schedules}

| Modo | Quando termina | Oferta |
| --- | --- | --- |
| `fixed` | Na data de término que você definir (com um início opcional). O mesmo momento para todos os clientes. | Um preço promocional do WooCommerce, aplicado no início e removido no fim. |
| `evergreen` | Depois de uma duração que você definir, de 1 minuto a 30 dias, contada a partir do momento em que cada cliente vê o contador pela primeira vez. | Aplicada só para esse cliente, enquanto a janela dele estiver aberta. |
| `product_sale` | Na data de término da promoção do WooCommerce de cada produto selecionado. Um produto sem essa data não mostra contador. | Nenhuma: vale o preço promocional do próprio produto. |

Datas digitadas sem fuso horário são lidas no fuso horário do seu site.

Um contador é recusado quando não tem uma programação real: um contador fixo sem fim, ou um que termina antes de
começar; uma duração evergreen fora do intervalo de 1 minuto a 30 dias; uma oferta acima de 90%. Uma oferta, assim
como o modo `product_sale`, precisa ter como alvo produtos ou categorias escolhidos, e não a loja inteira.

:::note Como as ofertas são aplicadas
Em um contador **fixo**, o módulo grava o preço promocional e as datas da promoção em cada produto selecionado (até
200) quando a janela abre e, quando ela fecha, devolve ao produto o preço promocional e as datas originais. Um
produto que já tem desconto de outro contador é pulado, nunca recebe desconto duas vezes, e as variações recebem
desconto uma por uma.

Em um contador **evergreen**, o preço muda só na loja, e só para o cliente cuja janela está aberta, então a página
do produto, o carrinho e o pedido cobram o mesmo valor. Um produto que já está em uma promoção mais barata mantém o
preço mais baixo.
:::

O momento em que um cliente viu um contador evergreen pela primeira vez fica guardado em um cookie do navegador e,
quando ele está logado, na conta dele, então abrir o site em outro navegador não reinicia a contagem.

## Campos do contador {#timer-fields}

| Campo | Valores |
| --- | --- |
| `name` | Obrigatório. |
| `status` | `active` ou `paused`. |
| `mode` | `fixed`, `evergreen` ou `product_sale`. |
| `starts_at`, `ends_at` | Datas ISO-8601 (contadores fixos). |
| `evergreen_minutes` | 1–43.200 (contadores evergreen). |
| `target_type`, `target_ids` | `all`, `products` ou `categories`, com até 200 IDs. |
| `placements` | Um ou mais entre `product`, `shop`, `cart`. |
| `style` | `bar`, `badge`, `inline` ou `sticky`. |
| `heading` | Até 40 caracteres. |
| `offer_percent` | 0–90. |
| `background_color`, `text_color` | Cores em hexadecimal. |
| `show_stock` | Acrescenta “Only N left in stock” quando o produto controla o estoque e está com pouca quantidade. |
| `priority` | Quando vários contadores valem para o mesmo lugar, vence o menor número. |

## Configurações {#settings}

Gravadas na linha de opção única `aiowc_cdt_settings`.

| Chave | Padrão | O que faz |
| --- | --- | --- |
| `show_on_product` | ligado | Contadores na página individual do produto. |
| `show_on_shop` | ligado | Contadores na listagem da loja e das categorias. |
| `show_on_cart` | desligado | Contadores acima do carrinho. |
| `evergreen_cookie_days` | `30` | Quanto tempo dura o cookie da primeira visualização (1–365 dias). |
| `stock_threshold` | `10` | A linha de estoque baixo aparece com esta quantidade ou menos (1–1.000). |

## Endpoints da API REST {#rest-api-endpoints}

Todas exigem um administrador.

| Método | Caminho | Finalidade |
| --- | --- | --- |
| GET | `/countdown-timers` | Uma página de contadores (até 50 por página). |
| POST | `/countdown-timers` | Cria um contador. |
| GET | `/countdown-timers/{id}` | Um contador. |
| PUT / PATCH / POST | `/countdown-timers/{id}` | Atualiza um contador. |
| DELETE | `/countdown-timers/{id}` | Exclui um contador. |
| GET | `/countdown-timers/{id}/coverage` | Cada produto selecionado: a data de término da promoção dele, se a oferta está aplicada e se ele recebe um contador. |
| GET | `/countdown-timers/settings` | Lê as configurações. |
| PUT / PATCH / POST | `/countdown-timers/settings` | Atualiza as configurações. |

## Esquema do banco de dados {#database-schema}

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_countdown_timers` | Uma linha por contador: os campos acima, com os horários gravados em UTC. |

Criada quando o módulo é ativado e mantida quando ele é desativado.

## Integração com o WooCommerce {#woocommerce-integration}

O contador é montado no servidor com o horário de término e o tempo restante, então aparece certo mesmo sem
JavaScript. Um script pequeno faz o contador andar uma vez por segundo, ou uma vez por minuto quando o visitante
prefere movimento reduzido, e só carrega nas páginas que mostram um contador.

| Hook | Acrescenta |
| --- | --- |
| `woocommerce_single_product_summary` | O contador na página de um produto |
| `woocommerce_after_shop_loop_item_title` | O contador na listagem da loja |
| `woocommerce_before_cart` | O contador acima do carrinho |

:::caution Cache de página
Contadores fixos funcionam sem problema atrás de um cache de página inteira. Contadores evergreen, não: uma página
em cache mostraria o horário de término de um cliente para o próximo. Tire do cache de página as páginas que mostram
contadores evergreen.
:::

## Limites da licença {#entitlement-limits}

A liberação é de tudo ou nada. Sem `countdown-timer`, o módulo fica bloqueado e nada do que está acima é
carregado.

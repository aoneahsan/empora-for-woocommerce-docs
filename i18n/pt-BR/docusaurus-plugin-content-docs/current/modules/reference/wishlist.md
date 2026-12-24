---
id: wishlist
title: "Lista de desejos: listas e avisos de preço"
sidebar_label: "Lista de desejos"
description: "Os clientes, inclusive sem conta, salvam produtos do WooCommerce em mais de uma lista, compartilham uma por link e recebem um e-mail quando o preço de um item salvo cai."
keywords:
  - woocommerce wishlist
  - saved products
  - price drop alert
  - share wishlist
format: md
---
## Visão geral {#overview}

O módulo Lista de desejos deixa os clientes guardarem produtos para depois, manterem mais de uma lista, compartilharem uma lista por link e receberem um e-mail quando algo que guardaram baixar de preço. Visitantes também têm lista de desejos, presa à sessão deles no WooCommerce e levada para a conta quando eles fazem login.

Ele serve para lojas em que as pessoas olham muito antes de comprar e em que uma lista de itens guardados vale um e-mail quando o preço muda.

É um módulo do nível gratuito: a liberação dele vem concedida por padrão, então ele funciona sem licença.

Para quem está em dúvida entre alguns produtos parecidos, o módulo gratuito [Comparador de produtos](/modules/reference/compare) coloca todos lado a lado.

## Disponibilidade {#availability}

| Item | Valor |
| --- | --- |
| Chave do módulo | `wishlist` |
| Nível | Free |
| Chave de liberação | `wishlist` |
| Aba de administração | `wishlist`, em **Fidelidade e clientes** |
| Opção de ativação | `aiowc_module_enabled_wishlist` (desligada até ser ligada) |
| Namespace REST | `aiowc/v1` |

Ativar o módulo cria as duas tabelas abaixo, grava os valores padrão e agenda as duas tarefas pelo Action Scheduler, no grupo `aiowc-wishlist`. Desativá-lo cancela as duas. Os handlers do front-end não são criados dentro de `wp-admin`.

## Configurações {#settings}

Gravadas na linha de opção única `aiowc_wl_settings`; as opções antigas separadas por chave, `aiowc_wl_<key>`, são migradas na primeira leitura. A camada REST expõe cada chave com um nome em camelCase, convertido de volta na gravação.

| Nome na API | Chave armazenada | Padrão | Significado |
| --- | --- | --- | --- |
| `enableForGuests` | `enable_for_guests` | `true` | Permite listas de desejos para clientes que não fizeram login. |
| `defaultPrivacy` | `default_privacy` | `private` | `private`, `shared` (por link) ou `public`. |
| `buttonPosition` | `button_position` | `after_add_to_cart` | Onde o botão de guardar aparece na página do produto. |
| `showCount` | `show_count` | `true` | Lida pela API de configurações, mas por nenhum handler do front-end. Veja [Limitações conhecidas](#known-gaps). |
| `priceDropThreshold` | `price_drop_threshold` | `10` | A queda percentual que conta como baixa de preço. |
| `priceDropEmail` | `price_drop_email` | `true` | Envia o e-mail de baixa de preço. Desligada, a tarefa retorna sem conferir nada. |
| `maxWishlistsPerUser` | `max_wishlists_per_user` | `5` | O limite de listas por cliente. |
| `cleanupDays` | `cleanup_days` | `90` | A idade a partir da qual a tarefa de limpeza remove uma lista de visitante abandonada. |

> O prefixo de configurações `aiowc_wl_` é compartilhado com o módulo [Lista de espera de produtos](/modules/reference/waitlist), então os dois gravam na mesma linha `aiowc_wl_settings`. Veja [Limitações conhecidas](#known-gaps).

## Identidade: cliente logado e visitante {#identity-signed-in-and-guest}

Uma linha de lista de desejos traz um `user_id` ou um `session_id`, nunca os dois. Para um visitante, o id da sessão é o id de cliente do WooCommerce, então a lista sobrevive de uma página para outra sem uma conta. Em `wp_login`, o módulo junta as listas de visitante daquela sessão às do usuário que acabou de fazer login.

`wishlist_session_permission` é a proteção de quase todas as rotas: limita a 120 requisições por minuto, exige um nonce REST e recusa um visitante de imediato com `aiowc_wishlist_login_required` quando `enableForGuests` está desligado.

## Privacidade e compartilhamento {#privacy-and-sharing}

Cada lista tem um de três valores de privacidade. `GET /wishlists/{id}/share` devolve uma URL de compartilhamento montada a partir do slug da lista, e `GET /wishlists/shared/{slug}` é a única leitura pública: não pede credenciais e tem limite de requisições.

## Baixas de preço {#price-drops}

`PriceDropService::checkAndNotify()` compara o `price_at_add` de cada item guardado com o preço atual, junta tudo o que caiu pelo menos `priceDropThreshold` por cento, agrupa por cliente e envia um e-mail por cliente. Depois de um envio bem-sucedido, ele regrava `price_at_add`, para que a mesma baixa não seja avisada de novo.

A tarefa inteira retorna na hora quando `priceDropEmail` está desligado.

## Tela de administração {#admin-screen}

A aba **Lista de desejos e favoritos** é uma tela só:

- Quatro quadros: listas de desejos, itens guardados, clientes logados, listas de visitantes.
- **Produtos mais guardados**, uma tabela do que aparece em mais listas.
- **Comportamento na loja**, um formulário com as configurações acima: listas de visitantes, contagem de salvamentos, e-mails de baixa de preço, privacidade padrão, posição do botão, limite de queda, máximo de listas e dias até a limpeza.

Ela chama `GET /wishlists/overview`, `GET /wishlists/settings` e `PUT /wishlists/settings`.

## Endpoints da API REST {#rest-api-endpoints}

Todas as rotas ficam em `aiowc/v1` e respondem com o envelope `{ success, data, message }`. Salvo indicação em contrário, a permissão é a proteção de sessão descrita acima.

| Método | Caminho | Finalidade | Permissão | Argumentos obrigatórios |
| --- | --- | --- | --- | --- |
| GET | `/wishlists` | As listas de quem chama. | Proteção de sessão | – |
| POST | `/wishlists` | Cria uma lista, com `privacy`. | Proteção de sessão | `title` |
| GET | `/wishlists/{id}` | Lê uma lista com os itens dela. | Proteção de sessão | `id` |
| PUT / PATCH / POST | `/wishlists/{id}` | Renomeia uma lista ou muda a privacidade dela. | Proteção de sessão | `id` |
| DELETE | `/wishlists/{id}` | Exclui uma lista. | Proteção de sessão | `id` |
| POST | `/wishlists/{id}/items` | Acrescenta um produto, com `variation_id` e `quantity`. | Proteção de sessão | `id`, `product_id` |
| DELETE | `/wishlists/items/{item_id}` | Remove um item. | Proteção de sessão | `item_id` |
| POST | `/wishlists/{id}/move-to-cart` | Move todos os itens da lista para o carrinho. | Proteção de sessão | `id` |
| GET | `/wishlists/{id}/share` | A URL de compartilhamento de uma lista. | Proteção de sessão | `id` |
| POST | `/wishlists/quick-add` | Acrescenta um produto à lista padrão de quem chama, criando-a se for preciso. | Proteção de sessão | `product_id` |
| GET | `/wishlists/shared/{slug}` | Lê uma lista compartilhada pelo slug. Sem credenciais. | Leitura aberta, 120 por minuto | `slug` |
| GET | `/wishlists/overview` | Os totais e os produtos mais guardados, para a tela de administração. | `manage_woocommerce` | – |
| GET | `/wishlists/settings` | Lê as configurações acima, em camelCase. | `manage_woocommerce` | – |
| PUT / PATCH / POST | `/wishlists/settings` | Atualiza as configurações acima. | `manage_woocommerce` | – |

## Integração com o WooCommerce {#woocommerce-integration}

| Hook | O que o módulo faz |
| --- | --- |
| `woocommerce_before_add_to_cart_button` / `woocommerce_after_add_to_cart_button` / `woocommerce_after_single_product_summary` | Mostra o botão de guardar na posição que `buttonPosition` indicar. |
| `woocommerce_after_shop_loop_item` (15) | Mostra o botão de guardar na listagem da loja. |
| `woocommerce_cart_item_remove_link` | Acrescenta um link de “mover para a lista de desejos” ao lado de cada linha do carrinho. |
| `wp_loaded` | Processa essa movimentação. |
| `wp_login` | Junta as listas de desejos da sessão de visitante à conta. |
| `woocommerce_account_menu_items` | Acrescenta **Wishlists** a Minha conta. |
| `woocommerce_account_wishlists_endpoint` | Mostra a página das listas de desejos. |
| `init` | Registra o endpoint de conta `wishlists`. |
| `the_title` | Define o título da página nesse endpoint. |
| `wp_enqueue_scripts` | Enfileira os arquivos do front-end. |

## Esquema do banco de dados {#database-schema}

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_wishlists` | Uma linha por lista: id do usuário **ou** id da sessão, título, slug, indicador de padrão, privacidade. |
| `{prefix}aiowc_wishlist_items` | Os itens guardados: produto, variação, quantidade, data em que foi acrescentado, nota, prioridade e o preço no momento em que foi guardado. Únicos por lista, produto e variação. |

## Tarefas em segundo plano {#background-jobs}

| Hook | Intervalo | Grupo | O que faz |
| --- | --- | --- | --- |
| `aiowc_wishlist_price_drop_check` | 12 horas | `aiowc-wishlist` | Encontra os itens que passaram do limite de queda e envia e-mail aos donos. |
| `aiowc_wishlist_cleanup` | diário | `aiowc-wishlist` | Remove as listas abandonadas há mais de `cleanupDays`. |

## Limites da licença {#entitlement-limits}

`wishlist` é liberado no plano gratuito, então a liberação não impõe nada. Os limites da própria loja são `maxWishlistsPerUser`, o prazo de `cleanupDays` e o limite de 120 requisições por minuto nas rotas com proteção de sessão.

## Verificação de saúde {#health-check}

O módulo informa um aviso quando as tabelas dele estão faltando ou o WooCommerce está inativo. Fora isso, informa que está funcionando normalmente.

## Limitações conhecidas {#known-gaps}

- **O prefixo de configurações colide com o da Lista de espera.** Os dois módulos declaram `SETTINGS_PREFIX = 'aiowc_wl_'` e os dois gravam em `aiowc_wl_settings`. A Lista de desejos lê por meio de `ModuleSettings`, que combina os próprios valores padrão com o que estiver na linha, então continua funcionando. Mas as chaves dos dois módulos dividem uma linha só, e a Lista de espera, que só grava os valores padrão quando a linha está vazia, nunca grava os dela.
- **A privacidade de uma lista de desejos padrão é lida de uma opção antiga.** `WishlistRepository::createDefault()` chama `get_option('aiowc_wl_default_privacy', 'private')`, em vez de usar a configuração da linha única. Depois que a linha única existe, a migração apaga essa chave antiga, então uma lista padrão recém-criada é sempre `private`, qualquer que seja `defaultPrivacy` (`includes/Modules/Wishlist/Repository/WishlistRepository.php:143`).
- **`showCount` não tem efeito na loja.** Ela é gravada, devolvida pela API de configurações e oferecida no formulário da administração, mas nenhum handler do front-end a lê.
- Não há tela de administração para navegar pelas listas de desejos ou editá-las uma a uma; a visão geral informa só os totais e os produtos mais guardados.

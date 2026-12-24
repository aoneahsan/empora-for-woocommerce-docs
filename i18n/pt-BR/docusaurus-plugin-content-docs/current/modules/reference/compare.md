---
id: compare
title: "Comparador de produtos: listas lado a lado"
sidebar_label: "Comparador de produtos"
description: "Os clientes juntam produtos do WooCommerce em uma lista e veem lado a lado preço, avaliação, estoque, atributos e medidas. Faz parte do núcleo gratuito, sem licença."
keywords:
  - woocommerce compare products
  - comparison table
  - free woocommerce module
  - product comparison
format: md
---
## Visão geral {#overview}

O módulo Comparador permite que o cliente junte vários produtos em uma lista de comparação e os veja lado a lado: preço, descrição, nota, SKU, estoque, peso, dimensões e atributos em comum. Uma barra flutuante mostra o que está na lista, e a tabela de comparação pode ser colocada em qualquer página com um shortcode.

É o módulo gratuito de experiência do produto: não precisa de licença nem de serviço externo.

## Disponibilidade {#availability}

| Item | Valor |
| --- | --- |
| Chave do módulo | `compare` |
| Nível | **Núcleo gratuito** |
| Chave de liberação | `compare` |
| Aba de administração | `compare`, em **Experiência do produto** |
| Opção de ativação | `aiowc_module_enabled_compare` (desligada até ser ligada) |
| Namespace REST | `aiowc/v1` |

Ser gratuito significa que a liberação `compare` vem concedida por padrão, então o módulo pode ser ativado sem chave de licença. Mesmo assim, ele fica desligado até ser ligado. Ativá-lo cria a tabela abaixo e agenda a tarefa de limpeza.

## Configurações {#settings}

Gravadas na linha de opção única `aiowc_cmp_settings`; as opções antigas separadas por chave, `aiowc_cmp_<key>`, são migradas na primeira leitura.

| Nome na API | Chave armazenada | Padrão | Significado |
| --- | --- | --- | --- |
| `maxProducts` | `max_products` | `4` | Quantos produtos uma lista pode ter. Uma nova adição além disso é recusada. |
| `compareFields` | `compare_fields` | `price`, `description`, `rating`, `sku`, `stock`, `weight`, `dimensions` | Campos oferecidos na tabela de comparação. |
| `showButtonPosition` | `show_button_position` | `after_add_to_cart` | Onde o botão fica na página do produto (veja abaixo). |
| `enableForGuests` | `enable_for_guests` | `true` | Se visitantes sem conta podem montar uma lista. |
| `comparePageId` | `compare_page_id` | `0` | Página para a qual a barra e os botões levam, para a comparação completa. |

`showButtonPosition` aceita `before_add_to_cart`, `after_add_to_cart` e `after_summary`. Qualquer outro valor não mostra nenhum botão na página individual do produto; o botão da listagem da loja é acrescentado de qualquer jeito.

`enableForGuests` só é consultado quando a requisição não tem nem um usuário logado nem um id de sessão do WooCommerce. Um visitante comum, com uma sessão do WooCommerce, passa por essa verificação, então desligar a configuração não bloqueia, na prática, a maioria dos visitantes.

## Tela de administração {#admin-screen}

A aba **Comparador** traz um pequeno formulário de configurações com três controles: permitir comparação para visitantes, número máximo de itens e mostrar o botão na loja.

O formulário envia `guest_compare`, `max_items` e `show_on_shop`. A rota de configurações só aceita `maxProducts`, `compareFields`, `showButtonPosition`, `enableForGuests` e `comparePageId` e ignora todo o resto, então, hoje, salvar nesta tela não muda as configurações gravadas. A rota de configurações em si funciona; os nomes dos campos da tela é que não batem com ela.

## Listas e identidade {#lists-and-identity}

Uma lista pertence ao id de um usuário logado ou ao id de sessão do WooCommerce de um visitante. `getOrCreate` associa o visitante atual a uma lista em toda leitura ou gravação. Existe no serviço e no repositório uma rotina de junção que levaria a lista de um visitante para uma conta, mas nada a chama, então a lista de um visitante não é levada junto quando ele faz login.

## Endpoints da API REST {#rest-api-endpoints}

Todas as rotas ficam em `aiowc/v1`.

| Método | Caminho | Finalidade | Argumentos obrigatórios | Permissão |
| --- | --- | --- | --- | --- |
| GET | `/compare` | A lista do visitante atual. | – | Leitura aberta, com limite de requisições |
| GET | `/compare/data` | A matriz de comparação da lista atual. | – | Leitura aberta, com limite de requisições |
| POST | `/compare/add` | Acrescenta um produto à lista. | `product_id` | Escrita pública (nonce, com limite de requisições) |
| POST | `/compare/remove` | Remove um produto da lista. | `product_id` | Escrita pública (nonce, com limite de requisições) |
| DELETE | `/compare/clear` | Esvazia a lista. | – | Escrita pública (nonce, com limite de requisições) |
| GET | `/compare/overview` | Contagens para a visão geral da administração. | – | Gerenciar (`manage_woocommerce`) |
| GET | `/compare/settings` | Lê as configurações acima. | – | Gerenciar |
| PUT / PATCH / POST | `/compare/settings` | Atualiza as configurações acima. | – | Gerenciar |

As leituras abertas são limitadas a 120 requisições por minuto para cada chamador; as escritas públicas, a 30 por minuto, e elas exigem um nonce REST.

## Integração com o WooCommerce {#woocommerce-integration}

Os handlers do front-end são ignorados dentro do `wp-admin`.

| Hook | Prioridade | O que o módulo faz |
| --- | --- | --- |
| `woocommerce_before_add_to_cart_button` | 10 | Botão de comparar, quando `showButtonPosition` é `before_add_to_cart`. |
| `woocommerce_after_add_to_cart_button` | 10 | Botão de comparar, quando `showButtonPosition` é `after_add_to_cart`. |
| `woocommerce_after_single_product_summary` | 6 | Botão de comparar, quando `showButtonPosition` é `after_summary`. |
| `woocommerce_after_shop_loop_item` | 16 | Botão de comparar na listagem da loja. |
| `wp_enqueue_scripts` | 10 | Carrega os arquivos do comparador. |
| `wp_footer` | 10 | Mostra a barra flutuante só nas páginas de produto, loja, categoria, tag e comparação. |
| `template_redirect` | 10 | Quando `aiowc-compare` está na query string, conecta a tabela ao conteúdo da página. |
| `the_content` | 10 | Insere a tabela de comparação, só na consulta principal. |

### Shortcode {#shortcode}

| Shortcode | Mostra |
| --- | --- |
| `[aiowc_compare]` | A tabela de comparação completa. |

## Esquema do banco de dados {#database-schema}

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_compare_lists` | Uma lista por usuário ou sessão de visitante, com os ids dos produtos que ela tem. |

## Tarefas em segundo plano {#background-jobs}

| Hook | Intervalo | Grupo | O que faz |
| --- | --- | --- | --- |
| `aiowc_compare_cleanup` | 24 horas | `aiowc-compare` | Exclui as listas de visitantes com mais de 30 dias. Os 30 dias são fixos na tarefa, não uma configuração. |

## Limites da licença {#entitlement-limits}

`compare` é liberado no plano gratuito, então, na prática, não há bloqueio por licença nem cota. O único limite que o cliente encontra é `maxProducts`, uma configuração da loja cujo padrão é 4.

## Verificação de saúde {#health-check}

O módulo informa um aviso quando a tabela dele está faltando ou o WooCommerce está inativo; fora isso, informa que está funcionando normalmente.

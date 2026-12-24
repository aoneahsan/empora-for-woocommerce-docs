---
id: catalog-mode
title: "Modo catálogo e pedido de orçamento"
description: "Esconda os preços e o botão de adicionar ao carrinho e receba consultas no lugar, para lojas de atacado, sob encomenda e que vendem para profissionais, que passam orçamento em vez de publicar preços."
keywords:
  - woocommerce catalog mode
  - hide prices
  - quote request
  - enquiry form
format: md
---
## Visão geral {#overview}

O módulo Modo catálogo transforma uma loja WooCommerce em um catálogo para navegar: ele pode esconder os preços, tirar o botão de adicionar ao carrinho e oferecer um formulário de consulta no lugar deles. As consultas ficam guardadas, são respondidas pela tela de administração e enviadas por e-mail para os dois lados.

Ele serve para lojas de atacado, sob encomenda e que vendem para profissionais, em que o preço é passado em orçamento em vez de publicado, e para lojas que querem o catálogo aberto enquanto a finalização da compra está fechada.

Aqui, uma consulta é uma mensagem. Se a loja precisa enviar propostas com preço que o cliente aceita e transforma em pedido, isso é o [Pedido de orçamento](/modules/reference/quotes).

## Disponibilidade {#availability}

| Item | Valor |
| --- | --- |
| Chave do módulo | `catalog_mode` |
| Nível | Premium |
| Chave de liberação | `catalog_mode` |
| Aba de administração | `catalog-mode`, em **Preços e promoções** |
| Opção de ativação | `aiowc_module_enabled_catalog_mode` (desligada até ser ligada) |
| Namespace REST | `aiowc/v1` |

Ativar o módulo cria as duas tabelas abaixo, grava os padrões e agenda a tarefa de limpeza. Todo comportamento na loja vem desligado por padrão: ativar o módulo não muda nada do que o cliente vê até que pelo menos uma entre `hide_prices`, `hide_add_to_cart` e `enable_inquiry_form` seja ligada.

## Configurações {#settings}

Gravadas na linha de opção única `aiowc_cm_settings`; as opções antigas separadas por chave, `aiowc_cm_<key>`, são migradas na primeira leitura.

| Nome na API | Chave armazenada | Padrão | Significado |
| --- | --- | --- | --- |
| `hidePrices` | `hide_prices` | `false` | Registra os filtros de preço. |
| `hideAddToCart` | `hide_add_to_cart` | `false` | Registra os filtros do botão do carrinho. |
| `enableInquiryForm` | `enable_inquiry_form` | `false` | Registra o botão de consulta, o modal e o tratamento do envio. |
| `inquiryEmail` | `inquiry_email` | e-mail do administrador do site | Endereço avisado de uma nova consulta e endereço do remetente na resposta. |
| `showCallForPrice` | `show_call_for_price` | `true` | Mostra um texto substituto onde o preço estaria. |
| `replacementText` | `replacement_text` | “Contact us for pricing” | O texto mostrado no lugar do preço. |
| `applyToRoles` | `apply_to_roles` | `[]` (todos os usuários) | Quando definido, só os usuários com esses perfis ficam sujeitos ao modo catálogo. |
| `applyToCategories` | `apply_to_categories` | `[]` (todos os produtos) | Quando definido, o modo catálogo vale só para os produtos dessas categorias. |
| `cleanupDays` | `cleanup_days` | `180` | Idade a partir da qual as consultas encerradas são excluídas. `0` ou menos desativa a limpeza. |

As três chaves são lidas uma vez só, quando os hooks são registrados, então uma mudança vale a partir da próxima requisição, e não no meio de uma.

## Regras {#rules}

Além das chaves gerais do módulo, o modo catálogo pode ser delimitado por regras. Cada regra tem um tipo, um conjunto de ids de destino, os próprios indicadores `hide_price`, `hide_cart` e `show_inquiry`, um texto substituto opcional, uma prioridade e um indicador de ativa.

As regras são resolvidas da mais específica para a mais geral (`product`, depois `role`, depois `category`, depois `global`) e, dentro de um mesmo tipo, vence o menor número de prioridade. Exatamente uma regra vence por produto e visitante; os resultados ficam em cache por produto e perfil durante a requisição.

## Tela de administração {#admin-screen}

A aba **Modo catálogo** tem três subabas, e a ativa fica guardada na URL:

| Subaba | O que oferece |
| --- | --- |
| **Regras** | Criar, editar e excluir regras do catálogo em uma caixa de diálogo de edição de regras. |
| **Consultas** | A fila de consultas, uma caixa de diálogo de detalhes, mudanças de situação, notas da administração e respostas. |
| **Configurações** | Um formulário com as configurações do módulo acima. |

## Endpoints da API REST {#rest-api-endpoints}

Todas as rotas ficam em `aiowc/v1`. A administração exige `manage_woocommerce` mais um nonce REST nas requisições autenticadas por cookie. A rota de envio aceita visitantes, mas exige um nonce REST e é limitada a 30 requisições por minuto.

| Método | Caminho | Finalidade | Argumentos obrigatórios | Permissão |
| --- | --- | --- | --- | --- |
| POST | `/catalog-mode/inquire` | Envia uma consulta; aceita `customer_phone` e `message`. | `product_id`, `customer_name`, `customer_email` | Escrita pública |
| GET | `/catalog-mode/inquiries` | Lista as consultas; aceita `status`, `page`, `per_page`. | – | Gerenciar |
| GET | `/catalog-mode/inquiries/{id}` | Lê uma consulta. | `id` | Gerenciar |
| PUT / PATCH / POST | `/catalog-mode/inquiries/{id}` | Atualiza a situação ou as notas da administração. | `id` | Gerenciar |
| DELETE | `/catalog-mode/inquiries/{id}` | Exclui uma consulta. | `id` | Gerenciar |
| POST | `/catalog-mode/inquiries/{id}/reply` | Envia uma resposta ao cliente por e-mail e a registra; aceita `admin_notes`. | `id`, `reply_text` | Gerenciar |
| GET | `/catalog-mode/rules` | Lista as regras; aceita `limit`, `offset`. | – | Gerenciar |
| POST | `/catalog-mode/rules` | Cria uma regra; aceita `target_ids`, `hide_price`, `hide_cart`, `show_inquiry`, `replacement_text`, `priority`, `is_active`. | `rule_type` | Gerenciar |
| PUT / PATCH / POST | `/catalog-mode/rules/{id}` | Atualiza uma regra. | `id` | Gerenciar |
| DELETE | `/catalog-mode/rules/{id}` | Exclui uma regra. | `id` | Gerenciar |
| GET | `/catalog-mode/settings` | Lê as configurações acima. | – | Gerenciar |
| PUT / PATCH / POST | `/catalog-mode/settings` | Atualiza as configurações acima. | – | Gerenciar |

## Integração com o WooCommerce {#woocommerce-integration}

Os handlers do front-end são ignorados dentro do `wp-admin`, e cada grupo só é registrado quando a chave dele está ligada.

### Esconder os preços (`hide_prices`) {#hiding-prices-hide_prices}

| Filtro | Prioridade |
| --- | --- |
| `woocommerce_get_price_html` | 100 |
| `woocommerce_cart_item_price` | 100 |
| `woocommerce_cart_item_subtotal` | 100 |
| `woocommerce_variable_price_html` | 100 |

### Esconder o botão do carrinho (`hide_add_to_cart`) {#hiding-the-cart-button-hide_add_to_cart}

| Hook | Prioridade | Efeito |
| --- | --- | --- |
| `woocommerce_loop_add_to_cart_link` | 100 | Substitui o botão da listagem. |
| `woocommerce_is_purchasable` | 100 | Marca o produto como não comprável. |
| `woocommerce_single_product_summary` | 1 | Remove a saída de adicionar ao carrinho da página do produto. |
| `woocommerce_add_to_cart_validation` | 100 | Recusa uma tentativa direta de adicionar ao carrinho. |

Como tanto a possibilidade de compra quanto a validação de adicionar ao carrinho são filtradas, um produto escondido não pode ser adicionado com um envio direto para a URL do carrinho.

### Formulário de consulta (`enable_inquiry_form`) {#enquiry-form-enable_inquiry_form}

| Hook | Efeito |
| --- | --- |
| `woocommerce_single_product_summary` (35) | Mostra o botão de consulta na página do produto. |
| `woocommerce_after_shop_loop_item` (15) | Mostra o botão de consulta na listagem. |
| `wp_footer` | Mostra o modal de consulta. |
| `wp_ajax_aiowc_submit_inquiry`, `wp_ajax_nopriv_aiowc_submit_inquiry` | Trata o envio do formulário para visitantes logados e sem conta. |
| `wp_enqueue_scripts` | Carrega os arquivos da consulta. |

Por isso, o formulário pode ser enviado tanto pelo admin-ajax quanto por `POST /catalog-mode/inquire`.

### E-mail {#email}

Uma nova consulta é enviada por e-mail para `inquiry_email` ou, quando ele está vazio, para o endereço do administrador do site. A resposta é enviada ao cliente a partir do mesmo endereço. Os dois e-mails passam pelo `wp_mail`, então usam o que o site já tiver configurado para enviar.

## Esquema do banco de dados {#database-schema}

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_catalog_mode_rules` | Regras: tipo, ids de destino, indicadores de esconder de cada regra, texto substituto, prioridade e estado de ativa. |
| `{prefix}aiowc_catalog_inquiries` | Consultas: produto, nome do cliente, e-mail, telefone, mensagem, situação, notas da administração e respostas. |

## Tarefas em segundo plano {#background-jobs}

| Hook | Intervalo | O que faz |
| --- | --- | --- |
| `aiowc_catalog_inquiry_cleanup` | 24 horas | Exclui as consultas encerradas mais antigas que `cleanupDays`. Retorna na hora quando essa configuração é `0` ou menos. |

## Limites da licença {#entitlement-limits}

`catalog_mode` é liberado por inteiro ou não é liberado, sem cota do lado da licença para regras ou consultas. O volume de consultas é limitado pelo limite de escrita pública, de 30 requisições por minuto para cada chamador, e a retenção das consultas, por `cleanupDays`.

## Verificação de saúde {#health-check}

O módulo informa um aviso quando as tabelas dele estão faltando ou o WooCommerce está inativo; fora isso, informa que está funcionando normalmente.

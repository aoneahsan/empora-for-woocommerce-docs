---
id: addons
title: "Complementos de produto: campos com preço"
sidebar_label: "Complementos de produto"
description: "Peça em um produto o texto da gravação, um recado de presente ou um arquivo, some o preço de cada resposta ao item e leve-a do carrinho até o pedido finalizado."
keywords:
  - woocommerce product addons
  - product custom fields
  - product personalisation
  - addon pricing
format: md
---
## Visão geral {#overview}

Complementos de produto acrescenta campos extras a um produto (o texto de uma gravação, uma mensagem de presente, uma lista de acabamentos, um arquivo enviado) e leva as respostas do cliente pelo carrinho até o pedido concluído. Cada complemento pode ajustar o preço, então o campo é ao mesmo tempo uma pergunta e uma fonte de receita.

Um complemento é global (oferecido em todos os produtos) ou direcionado a produtos e categorias específicos, com uma lista de exclusões. As respostas são capturadas no item do carrinho, somadas ao preço dele uma única vez, mostradas ao cliente no carrinho e gravadas no item do pedido quando a compra é finalizada.

Ele serve para lojas que vendem produtos configuráveis ou personalizados.

Cada complemento é configurado separadamente. Para reaproveitar um grupo de campos em muitos produtos, veja [Opções de produto](/modules/reference/product-options); para dados que a loja preenche, e não o cliente, [Campos personalizados de produto](/modules/reference/custom-fields).

## Disponibilidade {#availability}

| Item | Valor |
| --- | --- |
| Chave do módulo | `addons` |
| Nível | Premium |
| Chave de liberação | `addons` |
| Aba de administração | `product-addons` |
| Opção de ativação | `aiowc_module_enabled_addons` (desligada até ser ligada) |
| Namespace REST | `aiowc/v1` |

Ativar o módulo cria as três tabelas abaixo, grava os padrões e agenda a tarefa de limpeza.

`registerHooks()` retorna antes do fim quando a licença não libera `addons`. **As rotas REST são registradas antes da verificação de `enable_addons`**, então desligar essa configuração remove o comportamento na loja (o formulário do produto, o preço no carrinho, a captura no pedido) e deixa as rotas de administrador respondendo. É isso que mantém a tela de administração utilizável em uma loja que desligou o recurso voltado ao cliente.

## Configurações {#settings}

Gravadas na linha de opção única `aiowc_pa_settings`.

| Chave armazenada | Padrão | Significado |
| --- | --- | --- |
| `enable_addons` | `true` | Chave do recurso na loja. Desligada, mantém as rotas REST no ar, mas não registra nenhum hook do WooCommerce. |
| `allow_file_upload` | `true` | Se os complementos do tipo arquivo aceitam um envio. |
| `max_file_size` | `5242880` | Maior envio aceito, em bytes: 5 MB. O mínimo é 1024 bytes. |
| `show_price_adjustments` | `true` | Se a mudança de preço aparece ao lado de cada opção na página do produto. |

## Tipos de campo {#field-types}

`field_type` decide tanto o controle desenhado na página do produto quanto a forma de validar a resposta. São desenhados dez tipos (`text`, `textarea`, `number`, `checkbox`, `select`, `multi_select`, `radio`, `color`, `date` e `file`), e `text` é o padrão para qualquer outro valor, inclusive um valor gravado que não é reconhecido.

| Tipo | Validado como |
| --- | --- |
| `select`, `radio` | Precisa ser uma das opções gravadas do próprio complemento. |
| `multi_select` | Todo valor enviado precisa ser uma das opções gravadas. |
| `number` | Numérico. |
| `date` | Uma data que possa ser interpretada. |
| `color` | Uma cor hexadecimal de três ou seis dígitos, comparada com `#rgb`/`#rrggbb`. |
| `checkbox` | Um destes: `0`, `1`, `true`, `false`, `on`, `off` ou vazio. |
| todo o resto | Aceito como texto. `text`, `textarea` e `file` caem aqui. |

Um complemento obrigatório com a resposta vazia é recusado. Regras condicionais mostram ou escondem um complemento com base na resposta de outro campo, usando os operadores `equals`, `not_equals`, `contains`, `not_empty` e `empty`.

## Preço {#pricing}

`price_adjustment_type` decide quanto custa a resposta:

| Tipo | Efeito |
| --- | --- |
| `flat` | Soma o valor fixo. |
| `percent` | Soma uma porcentagem do preço do produto. |
| `per_char` | Multiplica o valor pelo número de caracteres digitados. |
| `none` | O complemento coleta uma resposta e não muda nenhum preço. |

Uma opção específica pode ter o próprio ajuste, que é comparado com o valor enviado e usado no lugar do valor do complemento.

## Envios de arquivo {#uploads}

O arquivo de um complemento vai junto com o formulário de adicionar ao carrinho e fica guardado na pasta de uploads deste mesmo site. Um arquivo maior que `max_file_size`, ou cujo conteúdo não seja JPEG, PNG, GIF, WebP ou PDF, é recusado com um aviso, e nada entra no carrinho.

`allow_file_upload` vale tanto na rota de envio quanto onde o formulário é desenhado: com a configuração desligada, o campo de um complemento `file` é **pulado por completo**, em vez de desabilitado, porque um campo desabilitado que também é obrigatório não tem como ser preenchido e bloquearia a finalização da compra.

Um arquivo que chega a um pedido é mantido, e o endereço dele fica no item do pedido. O que nunca chega a um pedido é excluído depois de 30 dias.

## Tela de administração {#admin-screen}

A aba **Complementos de produto** tem duas abas próprias, e a ativa fica guardada na URL, para que atualizar a página volte para ela.

- **Complementos** lista os complementos e os cria, edita e exclui pelas quatro rotas `/addons`.
- **Envios de arquivo** é um teste contra `/addons/upload`, para confirmar que os envios funcionam nesta loja.

## Endpoints da API REST {#rest-api-endpoints}

Todas as rotas ficam em `aiowc/v1` e respondem com o envelope `{ success, data, message }`.

| Método | Caminho | Finalidade | Permissão | Argumentos obrigatórios |
| --- | --- | --- | --- | --- |
| GET | `/addons` | Lista todos os complementos. | `manage_woocommerce` | – |
| POST | `/addons` | Cria um complemento, com as opções dele. | `manage_woocommerce` | `name`, `label`, `field_type` |
| PATCH | `/addons/{id}` | Atualiza um complemento. | `manage_woocommerce` | – |
| DELETE | `/addons/{id}` | Exclui um complemento. | `manage_woocommerce` | – |
| GET / PATCH / PUT / POST | `/addons/settings` | Lê e grava as configurações do módulo. | `manage_woocommerce` | – |
| GET | `/addons/for-product/{product_id}` | Os complementos que valem para um produto. | Pública, com limite de requisições | – |
| POST | `/addons/calculate-price` | Calcula o preço de um conjunto de seleções sem mexer no carrinho. | Pública, com limite de requisições | `product_id`, `selections` |
| POST | `/addons/upload` | Envia um arquivo para um complemento do tipo arquivo. | Verificação de envio | – |

As duas leituras públicas têm limite de requisições em vez de ficarem livres, porque a loja as chama para visitantes que não fizeram login.

## Integração com o WooCommerce {#woocommerce-integration}

| Hook | O que o módulo faz |
| --- | --- |
| `woocommerce_before_add_to_cart_button` | Desenha o formulário de complementos na página do produto. |
| `woocommerce_add_to_cart_validation` | Recusa o produto até que os complementos obrigatórios sejam respondidos. |
| `woocommerce_add_cart_item_data` | Captura as respostas e os arquivos enviados no item do carrinho. |
| `woocommerce_get_cart_item_from_session` | Restaura essas respostas quando o carrinho é remontado a partir da sessão. |
| `woocommerce_before_calculate_totals` | Soma os complementos ao preço da linha uma única vez, por meio de `CartPrice`. |
| `woocommerce_get_item_data` | Mostra as respostas abaixo do item no carrinho e na finalização da compra. |
| `woocommerce_checkout_create_order_line_item` | Grava cada resposta no item do pedido, com o rótulo do complemento. |
| `woocommerce_product_data_tabs` / `_panels` | Acrescenta o painel de complementos à tela de edição do produto. |

**Shortcode** `[aiowc_addons_for product_id="123"]` imprime uma lista somente leitura dos complementos que valem para um produto. Ele não retorna nada quando falta o id ou quando nenhum complemento se aplica.

## Esquema do banco de dados {#database-schema}

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_addons` | O próprio complemento: nome, rótulo, tipo de campo, indicadores de obrigatório e de global, direcionamento por produto e categoria com exclusões, preço, regras condicionais, ordem de exibição e indicador de ativo. |
| `{prefix}aiowc_addon_options` | As escolhas de um complemento de seleção, de opção única ou de seleção múltipla: valor, rótulo, o ajuste de preço próprio e a ordem de exibição. |
| `{prefix}aiowc_addon_uploads` | Arquivos que ainda não estão em um pedido: o endereço e quando foram salvos. |

O item do pedido guarda como texto o rótulo do complemento e a resposta, então renomear um complemento depois não reescreve o que os pedidos antigos dizem que foi comprado.

## Tarefas em segundo plano {#background-jobs}

| Hook | Intervalo | O que faz |
| --- | --- | --- |
| `aiowc_addons_cleanup_uploads` | diária | Exclui arquivos com mais de 30 dias que nunca chegaram a um pedido. |

## Hooks de ação para integradores {#action-hooks-for-integrators}

| Hook | Disparado quando |
| --- | --- |
| `aiowc_track_event` | O módulo é ativado ou desativado, e depois de cada execução da limpeza. |

## Limites da licença {#entitlement-limits}

`addons` é liberado por inteiro ou não é liberado, sem limite para o número de complementos ou opções. Os limites numéricos são configurações da loja (o tamanho do envio), além do limite de requisições nas duas leituras públicas.

## Verificação de saúde {#health-check}

O módulo informa um aviso quando as tabelas dele estão faltando ou o WooCommerce está inativo; fora isso, informa que está funcionando normalmente. Um módulo desativado informa que está desativado.

## Limitações conhecidas {#known-gaps}

- Não há ação em massa na lista de complementos; eles são criados, editados e excluídos um de cada vez.
- As rotas REST dos complementos são registradas com `enable_addons` ligado ou não, mas as duas rotas **públicas**
  de leitura (`for-product`, `calculate-price`) agora recusam com `addons_disabled` enquanto a chave está desligada.
  As rotas de **administrador** continuam acessíveis de propósito: é por elas que o módulo volta a ser ligado, e uma
  chave que desligasse o próprio controle nunca mais poderia ser religada.
- A retenção de 30 dias da tarefa de limpeza é uma constante dentro da tarefa, não uma configuração.

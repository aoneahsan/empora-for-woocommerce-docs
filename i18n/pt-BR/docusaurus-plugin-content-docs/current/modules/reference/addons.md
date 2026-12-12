---
id: addons
title: "Complementos de produto"
description: "Acrescente campos configuráveis a um produto, como o texto de uma gravação, uma mensagem de presente ou um arquivo enviado, cobre por eles no item e leve as respostas até o pedido."
keywords:
  - woocommerce product addons
  - product custom fields
  - product personalisation
  - addon pricing
format: md
---
## Visão geral {#overview}

Complementos de produto acrescenta campos extras a um produto (o texto de uma gravação, uma mensagem de presente, uma lista de acabamentos, um arquivo enviado) e leva as respostas do cliente pelo carrinho até o pedido concluído. Cada complemento pode ajustar o preço, então o campo é ao mesmo tempo uma pergunta e uma fonte de receita.

Um complemento é global (oferecido em todos os produtos) ou direcionado a produtos e categorias específicos, com uma lista de exclusões. As respostas são capturadas no item do carrinho, reaplicadas a cada cálculo de totais, mostradas ao cliente no carrinho e gravadas no item do pedido quando a compra é finalizada.

Ele serve para lojas que vendem produtos configuráveis ou personalizados.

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

Um complemento de arquivo envia para `/addons/upload`. O serviço recusa um arquivo maior que `max_file_size` e aceita `image/jpeg`, `image/png`, `image/gif`, `image/webp`, `application/pdf` e `text/plain`, além de qualquer outro tipo `image/*`. O tipo MIME é deduzido de novo a partir do nome do arquivo, em vez de ser aceito como veio no envio.

`allow_file_upload` é aplicado onde o formulário é desenhado: com a configuração desligada, o campo de um complemento `file` é **pulado por completo**, em vez de desabilitado, porque um campo desabilitado que também é obrigatório não tem como ser preenchido e bloquearia a finalização da compra. A configuração controla o formulário, não a rota; veja os limites abaixo.

Quando a loja tem um armazenamento de arquivos conectado, o envio é entregue a ele pelo filtro `aiowc_fileshub_store_file` e pela action `aiowc_fileshub_store`; caso contrário, o arquivo é guardado pelo próprio `wp_handle_upload()` do WordPress. Os envios que nunca chegam a um pedido são excluídos pela tarefa de limpeza.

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
| GET | `/addons/for-product/{product_id}` | Os complementos que valem para um produto. | Pública, com limite de requisições | – |
| POST | `/addons/calculate-price` | Calcula o preço de um conjunto de seleções sem mexer no carrinho. | Pública, com limite de requisições | `product_id`, `selections` |
| POST | `/addons/upload` | Envia um arquivo para um complemento do tipo arquivo. | Verificação de envio | – |

As duas leituras públicas têm limite de requisições em vez de ficarem livres, porque a loja as chama para visitantes que não fizeram login.

## Integração com o WooCommerce {#woocommerce-integration}

| Hook | O que o módulo faz |
| --- | --- |
| `woocommerce_before_add_to_cart_button` | Desenha o formulário de complementos na página do produto. |
| `woocommerce_add_cart_item_data` | Captura as respostas enviadas no item do carrinho. |
| `woocommerce_get_cart_item_from_session` | Restaura essas respostas quando o carrinho é remontado a partir da sessão. |
| `woocommerce_before_calculate_totals` | Aplica os ajustes de preço, com prioridade 20. |
| `woocommerce_get_item_data` | Mostra as respostas abaixo do item no carrinho e na finalização da compra. |
| `woocommerce_checkout_create_order_line_item` | Grava as respostas e o valor cobrado na linha do pedido. |
| `woocommerce_product_data_tabs` / `_panels` | Acrescenta o painel de complementos à tela de edição do produto. |

**Shortcode** `[aiowc_addons_for product_id="123"]` imprime uma lista somente leitura dos complementos que valem para um produto. Ele não retorna nada quando falta o id ou quando nenhum complemento se aplica.

## Esquema do banco de dados {#database-schema}

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_addons` | O próprio complemento: nome, rótulo, tipo de campo, indicadores de obrigatório e de global, direcionamento por produto e categoria com exclusões, preço, regras condicionais, ordem de exibição e indicador de ativo. |
| `{prefix}aiowc_addon_options` | As escolhas de um complemento de seleção, de opção única ou de seleção múltipla: valor, rótulo, o ajuste de preço próprio e a ordem de exibição. |
| `{prefix}aiowc_addon_values` | Uma linha por resposta capturada: o pedido e o item do pedido a que ela pertence, o complemento e o rótulo dele naquele momento, o valor e o preço aplicado. |

Uma resposta guarda `addon_label` junto com o id do complemento, então renomear um complemento depois não reescreve o que os pedidos antigos dizem que foi comprado.

## Tarefas em segundo plano {#background-jobs}

| Hook | Intervalo | O que faz |
| --- | --- | --- |
| `aiowc_addons_cleanup_uploads` | diário | Exclui os valores capturados com mais de 7 dias que nunca chegaram a um pedido e pede ao armazenamento que exclua o arquivo. |

## Hooks de ação para integradores {#action-hooks-for-integrators}

| Hook | Disparado quando |
| --- | --- |
| `aiowc_fileshub_store` | Um envio é entregue ao armazenamento de arquivos. |
| `aiowc_fileshub_store_file` | Filtro: permite que o armazenamento assuma o envio e retorne a URL onde ele ficou guardado. |
| `aiowc_fileshub_delete` | A tarefa de limpeza descarta um envio abandonado. |
| `aiowc_track_event` | O módulo é ativado ou desativado, e depois de cada execução da limpeza. |

## Limites da licença {#entitlement-limits}

`addons` é liberado por inteiro ou não é liberado, sem limite para o número de complementos, opções ou valores capturados. Os limites numéricos são configurações da loja (o tamanho do envio), além do limite de requisições nas duas leituras públicas.

## Verificação de saúde {#health-check}

O módulo informa um aviso quando as tabelas dele estão faltando ou o WooCommerce está inativo; fora isso, informa que está funcionando normalmente. Um módulo desativado informa que está desativado.

## Limitações conhecidas {#known-gaps}

- Não há ação em massa na lista de complementos; eles são criados, editados e excluídos um de cada vez.
- As rotas REST dos complementos são registradas com `enable_addons` ligado ou não, mas as duas rotas **públicas**
  de leitura (`for-product`, `calculate-price`) agora recusam com `addons_disabled` enquanto a chave está desligada.
  As rotas de **administrador** continuam acessíveis de propósito: é por elas que o módulo volta a ser ligado, e uma
  chave que desligasse o próprio controle nunca mais poderia ser religada.
- A retenção de 7 dias da tarefa de limpeza é uma constante dentro da tarefa, não uma configuração.

## O que mudou em 13 de setembro de 2026 {#changed-on-2026-09-13}

Esta página registrava antes que **`allow_file_upload` escondia o campo sem fechar a rota**, então uma requisição
enviada direto para `/addons/upload` era aceita com a configuração desligada. Agora a configuração é conferida no
callback de permissão da rota, que recusa com `addon_upload_disabled` antes de qualquer arquivo ser lido ou guardado.
Ou seja, a própria rota passa a recusar o envio, e esconder o campo deixou de ser a única coisa entre a
configuração e um envio.

Uma versão anterior desta página, publicada no mesmo dia, registrava então que as duas rotas públicas de leitura
continuavam respondendo com `enable_addons` desligado. Agora elas recusam com `addons_disabled`, pelo mesmo motivo: a
chave do próprio módulo deve controlar o que o servidor responde, não só o que a loja desenha. As rotas de
administrador ficam de fora de propósito.

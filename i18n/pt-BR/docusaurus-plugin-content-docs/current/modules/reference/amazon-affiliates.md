---
id: amazon-affiliates
title: "Afiliados da Amazon"
description: "Importe produtos da Amazon como itens de afiliado no WooCommerce, com seu ID de rastreamento, contagem de cliques e o aviso legal. É preciso ter suas próprias chaves da API da Amazon."
keywords:
  - woocommerce amazon affiliate
  - amazon associates woocommerce
  - product advertising api
  - affiliate disclosure
format: md
---
## Visão geral {#overview}

Afiliados da Amazon importa produtos da Amazon para o WooCommerce como produtos externos (de afiliado). Cada um
leva para a Amazon com o seu ID de rastreamento de Associado, conta os cliques que envia, mostra o preço com o
horário em que ele foi consultado e traz o aviso que a Amazon exige.

:::warning Exige as suas próprias chaves da API da Amazon
O módulo se comunica com a Amazon pela **Product Advertising API**, usando a **sua** chave de acesso, a sua chave
secreta e o seu ID de rastreamento de Associado. A Amazon só libera acesso à API para contas de Associado aprovadas
que cumprem os requisitos de vendas dela. O Empora não fornece essas chaves.

Até que as três estejam salvas, o módulo mostra **Não conectado**: importações, buscas e atualizações de preço são
recusadas com a resposta `not_connected`, e nenhuma requisição é enviada à Amazon.
:::

É um módulo premium. Ative-o em **Empora → Módulos** quando a sua licença incluir `amazon-affiliates`; a ativação
cria a tabela de cliques do módulo e agenda as duas tarefas dele.

Estes links levam os clientes para a Amazon. Para pagar quem traz clientes para a sua própria loja, veja [como ter o seu programa de afiliados](/modules/reference/affiliates-advanced).

## Disponibilidade {#availability}

| Item | Valor |
| --- | --- |
| Chave do módulo | `amazon-affiliates` |
| Nível | Premium — plano mínimo **Enterprise** |
| Chave de liberação | `amazon-affiliates` |
| Opção de ativação | `aiowc_module_enabled_amazon-affiliates` (desligada até ser ativada) |
| Namespace REST | `aiowc/v1` |

## Conexão {#connecting}

Salve a sua chave de acesso, a chave secreta e o ID de rastreamento, e escolha o seu marketplace da Amazon
(amazon.com por padrão). As duas chaves são gravadas criptografadas e só podem ser escritas: ler as configurações
diz se cada chave está definida, nunca o valor dela. Salvar uma chave em branco deixa a gravada como está;
desconectar apaga as duas.

Se a Amazon recusar as chaves, o módulo avisa (`keys_rejected`) em vez de informar uma conexão.

## O aviso de Associado {#the-disclosure}

A Amazon exige que você diga aos visitantes que ganha com compras qualificadas. O módulo mostra o aviso ao lado do
botão de compra de cada produto importado e também pode mostrá-lo no rodapé do site.

O texto padrão é: *“As an Amazon Associate we earn from qualifying purchases.”* (“Como Associado da Amazon, ganhamos
com compras qualificadas.”) Você pode reescrevê-lo, com até 300 caracteres, mas o texto novo ainda precisa citar a
Amazon, dizer que você ganha (“earn”) e falar em compras qualificadas (“qualifying purchases”) ou em comissão
(“commission”). Um texto que não faça isso é recusado na hora de salvar.

## Configurações {#settings}

Gravadas na linha de opção única `aiowc_amz_settings`.

| Chave | Padrão | O que faz |
| --- | --- | --- |
| `access_key` | — | A sua chave de acesso da API. Só pode ser escrita e é gravada criptografada. |
| `secret_key` | — | A sua chave secreta da API. Só pode ser escrita e é gravada criptografada. |
| `partner_tag` | — | O seu ID de rastreamento de Associado. |
| `marketplace` | `www.amazon.com` | O marketplace da Amazon a que a sua conta pertence. |
| `button_text` | “Buy on Amazon” | O texto do botão de compra. |
| `show_disclosure_footer` | desligado | Mostra o aviso também no rodapé do site. |
| `disclosure_text` | o texto padrão | O aviso, verificado como descrito acima. |
| `price_cache_hours` | `24` | Por quanto tempo um preço consultado é mostrado (de 1 a 24 horas). |
| `click_retention_days` | `90` | Por quanto tempo os registros de cliques são guardados (de 1 a 3.650 dias). |

## O que uma importação guarda {#what-an-import-keeps}

Importe por ASIN (um de cada vez ou até dez juntos, cada um com o próprio resultado) ou faça uma busca na Amazon e
importe a partir dos resultados. Um produto importado guarda o título (que você pode editar), o link da Amazon com o
seu ID de rastreamento, o endereço da imagem principal, o preço e o horário em que esse preço foi consultado. A imagem
é exibida a partir da Amazon, não é copiada para o seu site.

## Na loja {#on-the-storefront}

- **Botão de compra**: passa primeiro pelo seu site, que conta o clique, e depois leva o visitante à página do
  produto na Amazon. Só um endereço seguro de marketplace da Amazon é seguido.
- **Preço**: aparece com “Preço consultado” e o horário da consulta. Quando fica mais antigo que a configuração
  `price_cache_hours`, é trocado por “Veja o preço atual na Amazon”; um item que a Amazon lista como indisponível
  mostra “No momento, indisponível na Amazon”.
- **Imagem**: a imagem da Amazon é usada quando o produto não tem uma imagem própria.

## Endpoints da API REST {#rest-api-endpoints}

Todas exigem um administrador. As rotas marcadas com **chaves** respondem `409 not_connected` até o módulo estar
conectado.

| Método | Caminho | Chaves | Finalidade |
| --- | --- | --- | --- |
| GET | `/amazon-affiliates/status` | | Se está conectado ou não, quais chaves estão definidas e o marketplace. |
| DELETE | `/amazon-affiliates/credentials` | | Apaga as duas chaves gravadas. |
| POST | `/amazon-affiliates/credentials/verify` |  | Confere com a Amazon as chaves gravadas. |
| POST | `/amazon-affiliates/import` | chaves | Importa um ASIN (`asin`) ou até dez (`asins`). |
| DELETE | `/amazon-affiliates/products/{id}` |  | Remove o link da Amazon de um produto importado. |
| GET | `/amazon-affiliates/search` | chaves | Busca na Amazon por palavras-chave, departamento e página. |
| GET | `/amazon-affiliates/products` | | Os seus produtos importados. |
| POST | `/amazon-affiliates/products/{id}/refresh` | chaves | Atualiza agora o preço de um produto. |
| GET | `/amazon-affiliates/report` | | Cliques por produto em um período. |
| GET | `/amazon-affiliates/settings` | | Lê as configurações. |
| PUT / PATCH / POST | `/amazon-affiliates/settings` | | Atualiza as configurações. |

## Esquema do banco de dados {#database-schema}

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_amazon_clicks` | Uma linha por clique para a Amazon: produto, ASIN e horário. |

## Tarefas em segundo plano {#background-jobs}

| Tarefa | O que faz |
| --- | --- |
| `PriceRefreshJob` | A cada hora, atualiza até dez produtos cujo preço é mais antigo que a janela de cache. Não faz nada enquanto o módulo não estiver conectado. |
| `ClickCleanupJob` | Exclui os registros de cliques mais antigos que `click_retention_days`. |

As duas têm o agendamento cancelado quando o módulo é desativado; os produtos importados e os registros de cliques
continuam.

## Limites da licença {#entitlement-limits}

A liberação é de tudo ou nada. Sem `amazon-affiliates`, o módulo fica bloqueado e nada do que está acima é
carregado.

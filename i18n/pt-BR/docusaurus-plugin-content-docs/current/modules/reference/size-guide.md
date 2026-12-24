---
id: size-guide
title: "Guia de tamanhos e medidas"
description: "Mostre uma tabela de medidas na página de um produto do WooCommerce e sugira um tamanho pelas medidas que o cliente digita, para que menos pedidos voltem por tamanho errado."
keywords:
  - woocommerce size guide
  - size chart
  - fit recommendation
  - reduce returns
format: md
---
## Objetivo {#goal}

Mostrar uma tabela de medidas na página do produto e sugerir um tamanho a partir das medidas que o comprador informa, para reduzir as devoluções por tamanho errado. Os guias são atribuídos por categoria de produto, guardados em unidades métricas ou imperiais e convertidos na leitura.

## Nível e liberação {#tier-and-entitlement}

| Campo | Valor |
| --- | --- |
| Nível | Premium |
| Chave de liberação | `size-guide` |
| Aba de administração | `size-guide` |
| Chave do módulo | `size-guide` |
| Prefixo das configurações | `aiowc_sg_` |

Os hooks só são registrados quando `aiowc_module_enabled_size-guide` é verdadeiro e a licença permite a liberação `size-guide`.

## O que o código faz {#what-the-code-does}

- Guias de tamanhos, cada um com nome, slug, categoria, sistema de unidades e indicador de ativo.
- Tabelas de medidas que pertencem a um guia: as linhas de medidas que o comprador lê.
- Uma recomendação de tamanho: o comprador envia as medidas do corpo, e `Service/RecommendationService.php` as converte para o sistema de unidades do guia e dá uma pontuação a cada linha da tabela, devolvendo a mais próxima.
- Conversão de unidades entre `metric` e `imperial`, tanto na leitura quanto na recomendação, para que um guia escrito em um sistema possa ser mostrado no outro.
- As recomendações são registradas com um ID de usuário ou um ID de sessão, e é sobre isso que o endpoint de análise informa.
- O guia aparece no resumo do produto e, por um shortcode, em qualquer lugar.

## Tela de administração {#admin-screen}

A aba **Guia de tamanhos** tem duas subabas, **Guias** e **Configurações**. **Guias** lista os guias de tamanhos da loja. **Adicionar guia de tamanhos** cria um guia: você informa o nome, escolhe a categoria no campo **Aplica-se a** (com 0, o guia vale para todos os produtos) e define se ele fica **Ativo**; um guia inativo continua salvo, mas não aparece para os compradores. **Editar** altera esses dados, **Ver tabela** mostra as linhas de medidas do guia no sistema métrico ou no imperial, e ali **Editar linhas** adiciona, renomeia, reordena e remove tamanhos e medidas. **Excluir** apaga o guia. Dá para colar nas linhas um bloco de células de uma planilha. **Configurações** reúne as opções abaixo, inclusive as **Unidades padrão**.

## Configurações {#settings}

Guardadas juntas em uma única opção do tipo array, `aiowc_sg_settings`, gravada na ativação só quando a opção está vazia. As quatro são consultadas.

| Configuração | Padrão | Significado |
| --- | --- | --- |
| `enable_size_guide` | `true` | A chave geral do guia na página do produto |
| `show_popup` | `true` | Se o guia abre como pop-up na página do produto. Esta e `enable_size_guide` precisam estar ligadas para que ele apareça na página do produto |
| `enable_recommendations` | `true` | Se a recomendação baseada em medidas é oferecida |
| `unit_system` | `metric` | O sistema de unidades padrão na exibição |

## Esquema do banco de dados {#database-schema}

Criadas por `Schema/SizeGuideSchema.php` na versão de esquema `1.0.0`.

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_size_guides` | O guia: nome, slug, categoria, sistema de unidades, indicador de ativo |
| `{prefix}aiowc_size_charts` | As linhas de tabela que pertencem a um guia |
| `{prefix}aiowc_size_recommendations` | As recomendações feitas, identificadas por usuário ou sessão |

## Endpoints REST {#rest-endpoints}

Namespace `aiowc/v1`. Todas as respostas usam o envelope compartilhado.

| Método | Caminho | Finalidade | Argumentos obrigatórios | Permissão |
| --- | --- | --- | --- | --- |
| GET | `/size-guides` | Lista os guias, com filtro por `category_id` | — | Leitura pública, com limite de requisições |
| GET | `/size-guides/{id}` | Lê um guia e as tabelas dele, opcionalmente convertidos para `unit_system` | `id` | Leitura pública, com limite de requisições |
| POST | `/size-guides` | Cria um guia; também aceita `slug`, `category_id`, `unit_system`, `is_active` | `name` | Gerenciar |
| PUT / PATCH / POST | `/size-guides/{id}` | Atualiza um guia | `id` | Gerenciar |
| DELETE | `/size-guides/{id}` | Exclui um guia | `id` | Gerenciar |
| POST | `/size-guides/{id}/recommend` | Recomenda um tamanho a partir das medidas enviadas | `id`, `product_id` | Verificação de gravação pública |
| GET | `/size-guides/analytics` | Os números das recomendações | — | Gerenciar |
| GET / PATCH / PUT / POST | `/size-guides/settings` | Lê e grava as configurações do módulo | — | Gerenciar |

## Integração com o WooCommerce {#woocommerce-integration}

| Hook | Prioridade | Efeito |
| --- | --- | --- |
| `woocommerce_single_product_summary` | 25 | Mostra o guia de tamanhos da categoria do produto |

### Shortcode {#shortcode}

| Shortcode | Finalidade |
| --- | --- |
| `[aiowc_size_guide]` | Mostra um guia de tamanhos |

Nenhum bloco é registrado, e o módulo não se liga a nenhuma ação de pedido, carrinho ou e-mail.

## Tarefas em segundo plano {#background-jobs}

| Hook | Agenda | Finalidade |
| --- | --- | --- |
| `aiowc_size_guide_cleanup` | Diária, no agendador de cron do WordPress | Apaga as linhas de recomendação com mais de 90 dias |

O próprio comentário da tarefa diz que ela deveria rodar uma vez por mês; o WordPress não tem um agendamento `monthly` embutido, então ela roda todo dia e apaga pela idade. O prazo de 90 dias é uma constante, e não uma configuração.

## Limites da licença {#entitlement-limits}

A liberação `size-guide` controla o módulo como um todo. Não há nenhum teto implementado para guias, tabelas ou recomendações além da limpeza de 90 dias.

## Documentação relacionada {#related-documentation}

- [Arquitetura dos módulos](/reference/architecture)

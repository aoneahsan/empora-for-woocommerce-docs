---
id: table-rate-shipping
title: "Frete por tabela"
description: "Um método de entrega cujo custo vem de faixas de preço, peso ou quantidade, que podem ser restritas por destino, com importação em CSV da tabela de fretes de uma transportadora."
keywords:
  - woocommerce table rate shipping
  - shipping rate table
  - weight based shipping
  - csv shipping rates
format: md
---
## Visão geral {#overview}

O Frete por tabela acrescenta ao WooCommerce um método de entrega cujo custo é consultado em uma tabela de faixas. Uma tabela de frete diz o que está sendo medido (preço, peso ou quantidade) e traz linhas que dizem quanto cobrar entre um valor mínimo e um máximo, que podem ser restritas a um país, um estado ou um CEP.

Cada linha pode ter um custo fixo e um custo por item, então uma faixa pode cobrar um valor base mais um valor para cada item. Uma taxa de manuseio é somada ao valor que a tabela calcular.

As linhas são digitadas ou importadas de um CSV, que é como a tabela de fretes publicada por uma transportadora costuma chegar.

Ele serve para lojas cujo frete segue uma tabela publicada, e não uma regra.

Quando o custo depende de condições, e não de uma faixa, [Regras de frete avançadas](/modules/reference/advanced-shipping) é o método de frete que decide isso com regras.

## Disponibilidade {#availability}

| Item | Valor |
| --- | --- |
| Chave do módulo | `table-rate-shipping` |
| Nível | Premium |
| Chave de liberação | `table-rate-shipping` |
| Aba de administração | `table-rate-shipping` |
| Opção de ativação | `aiowc_module_enabled_table-rate-shipping` (desligada até ser ligada) |
| Namespace REST | `aiowc/v1` |
| Método de entrega | Registrado por `woocommerce_shipping_methods` |

Ativar o módulo cria as duas tabelas abaixo e grava os valores padrão. `registerHooks()` retorna antes do fim quando a licença não libera `table-rate-shipping`.

## Configurações {#settings}

Gravadas na linha de opção única `aiowc_tr_settings`.

| Chave armazenada | Padrão | Significado |
| --- | --- | --- |
| `enable_method` | `true` | Se o método de entrega é registrado no WooCommerce. |

Com `enable_method` desligado, o método nem é registrado, então desaparece de todas as áreas de entrega; as rotas REST continuam respondendo, o que mantém a tela de administração utilizável. Tudo o mais em uma tabela (as faixas, o alcance, as taxas) fica nos dados dela, e não nas configurações.

## Tabelas de frete {#table-rates}

Uma tabela de frete é a configuração do método para uma área de entrega:

| Campo | Significado |
| --- | --- |
| `name` | O que o cliente vê na finalização da compra. |
| `zone_id` | A área de entrega do WooCommerce a que ela pertence. Vazio significa todas as áreas. |
| `calculation_method` | O que as faixas medem: `price`, `weight` ou `quantity`. O padrão é `price`. |
| `priority` | Qual tabela vence quando mais de uma vale. |
| `handling_fee` | Somada ao valor que a faixa correspondente calcular. |
| `is_active` | Se a tabela é oferecida. |

## Faixas {#bands}

Cada linha de faixa pertence a uma tabela de frete:

| Campo | Significado |
| --- | --- |
| `min_value` / `max_value` | O intervalo de preço, peso ou quantidade que a linha cobre. |
| `cost` | O valor fixo cobrado quando a linha corresponde. |
| `per_item_cost` | Um valor adicional para cada item. |
| `country_code`, `state_code`, `postcode` | Restringem a linha a um destino. Vazios, valem para qualquer lugar. |
| `label` | Um rótulo opcional para a linha. |
| `sort_order` | A ordem em que as linhas são consideradas. |

## Importação de CSV {#csv-import}

`POST /shipping/import-rates` recebe um corpo em CSV e **acrescenta e atualiza** as faixas de uma tabela de frete. Ele não apaga nada, a menos que `replace_existing` seja enviado como true.

**Uma linha de cabeçalho é detectada pelo próprio conteúdo, e não presumida.** Uma linha conta como cabeçalho quando pelo menos uma célula traz o nome de uma coluna conhecida *e* nenhuma célula é numérica. A segunda condição é o que protege uma faixa de verdade, já que `min`, `max` e `cost` sempre trazem números. Quando há cabeçalho, as colunas são associadas **pelo nome**, então mudar a ordem delas é seguro, e uma coluna desconhecida é ignorada sem deslocar as outras. Os nomes alternativos mais comuns são aceitos (`min_value`, `per_item_cost`, `country_code`, `zip`), então os próprios nomes de coluna do módulo também funcionam no cabeçalho.

Sem cabeçalho, as colunas são lidas pela posição, nesta ordem:

```text
min, max, cost, per_item, country, state, postcode, label
```

Uma célula vazia vira um valor vazio, e não zero, exceto `cost` e `per_item`, que passam a `0`. Linhas em branco são ignoradas. Um cabeçalho sem a coluna de custo é recusado, em vez de importar zeros.

**As linhas válidas são importadas; as inválidas são informadas e puladas**, cada erro com o número da linha no arquivo, e contadas em `skipped_count`. A resposta também traz `updated_count`, `header_detected` e `replaced`.

🔴 **`replace_existing: true` apaga antes todas as faixas que já existem nessa tabela.** É assim que o editor da administração grava uma tabela inteira, e a importação também pode fazer isso, mas não é mais o que uma importação faz quando nada é informado. Uma regra de segurança vale para essa opção: **uma substituição com um arquivo que tenha qualquer linha inválida não grava nada**, porque aplicar só a metade legível apagaria as faixas que a metade com problema deveria trazer.

## Tela de administração {#admin-screen}

A aba **Frete por tabela** lista as tabelas de frete, cria e edita tabelas, duplica uma delas e importa um CSV de faixas para a tabela escolhida. Uma ferramenta de teste envia um carrinho de exemplo para `/shipping/test-rate` e mostra qual faixa correspondeu e quanto ela cobraria.

## Endpoints da API REST {#rest-api-endpoints}

Todas as rotas ficam em `aiowc/v1`, respondem com o envelope `{ success, data, message }` e exigem `manage_woocommerce`.

| Método | Caminho | Finalidade | Argumentos obrigatórios |
| --- | --- | --- | --- |
| GET | `/shipping/table-rates` | Todas as tabelas de frete. | – |
| POST | `/shipping/table-rates` | Cria uma tabela de frete. | `name` |
| PATCH / PUT / POST | `/shipping/table-rates/{id}` | Atualiza uma tabela de frete. Os três verbos estão registrados. | `id` |
| DELETE | `/shipping/table-rates/{id}` | Exclui uma tabela de frete e as faixas dela. | `id` |
| POST | `/shipping/table-rates/{id}/clone` | Copia uma tabela de frete, com as faixas. | `id` |
| GET / PATCH / PUT / POST | `/shipping/table-rates/settings` | Lê e grava as configurações do módulo. | – |
| POST | `/shipping/import-rates` | Importa um CSV de faixas para uma tabela de frete. | – |
| POST | `/shipping/test-rate` | Calcula o frete de um carrinho de exemplo com as tabelas. | – |

Essas rotas dividem o prefixo `/shipping/` com [Regras de frete condicionais](/modules/reference/shipping-rules), mas os dois módulos usam subcaminhos diferentes (`/shipping/table-rates` e `/shipping/rules`), então um não encobre o outro.

## Integração com o WooCommerce {#woocommerce-integration}

| Hook | O que o módulo faz |
| --- | --- |
| `woocommerce_shipping_init` | Carrega a classe do método de entrega. |
| `woocommerce_shipping_methods` | Registra o método para que ele possa ser acrescentado a uma área de entrega. |
| `woocommerce_update_options_shipping_*` | Grava as configurações da instância do método. |

## Esquema do banco de dados {#database-schema}

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_table_rates` | A tabela de frete em si: nome, área de entrega, o que as faixas medem, prioridade, taxa de manuseio, indicador de ativa. |
| `{prefix}aiowc_rate_conditions` | As faixas: valor mínimo e máximo, custo, custo por item, restrição de destino, rótulo, ordem. |

## Tarefas em segundo plano {#background-jobs}

Este módulo não agenda nenhuma tarefa em segundo plano. As tabelas são lidas na finalização da compra e gravadas por um administrador; nada precisa rodar com hora marcada.

## Hooks de ação para integradores {#action-hooks-for-integrators}

| Hook | Disparado quando |
| --- | --- |
| `aiowc_track_event` | O módulo é ativado ou desativado. |

## Limites da licença {#entitlement-limits}

`table-rate-shipping` é liberado por inteiro ou não é liberado, sem teto para o número de tabelas de frete ou de faixas.

## Verificação de saúde {#health-check}

O módulo informa um aviso quando as tabelas dele estão faltando ou o WooCommerce está inativo; fora isso, informa que está funcionando normalmente. Um módulo desativado informa que está desativado.

## Limitações conhecidas {#known-gaps}

- Não há exportação, então uma tabela de fretes importada não pode ser baixada de volta.
- Uma importação com `replace_existing` ainda não tem etapa de confirmação nem como desfazer. Ela precisa ser pedida, em vez de ser o padrão, e essa é a proteção; não existe uma segunda.

## O que mudou em 13 de setembro de 2026 {#changed-on-2026-09-13}

Quatro comportamentos da importação de CSV que esta página registrava foram corrigidos. Os três primeiros podiam
corromper ou destruir a tabela de fretes de um lojista sem avisar nada:

- **A primeira linha não é mais pulada sempre.** O cabeçalho é detectado pelo conteúdo, então um arquivo que já começa com dados de verdade mantém essa linha, em vez de perdê-la em silêncio.
- **As colunas são associadas pelo nome quando há cabeçalho**, então um arquivo com as colunas em outra ordem não importa mais cada valor no campo errado enquanto passa na validação.
- 🔴 **Uma importação não substitui mais todas as faixas por padrão.** Ela acrescenta e atualiza; apagar a tabela exige `replace_existing: true` de forma explícita. Antes, importar um CSV parcial descartava todas as faixas que não estavam nele.
- Uma linha ruim não recusa mais o arquivo inteiro: as linhas válidas são importadas e cada linha inválida é informada com o número dela.

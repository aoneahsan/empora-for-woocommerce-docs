---
id: popups
title: "Criador de pop-ups e intenção de saída"
description: "Mostre janelas na loja com o seu conteúdo, gatilhos como a intenção de saída e regras de segmentação, e conte as visualizações e conversões de cada uma."
keywords:
  - woocommerce popups
  - exit intent
  - popup targeting
  - conversion tracking
format: md
---
## Objetivo {#goal}

Mostrar um pop-up segmentado na loja e medir se ele funcionou. Os pop-ups ficam guardados como registros, com
conteúdo, design, conjunto de gatilhos e regras de segmentação próprios; a loja pergunta ao plugin quais
pop-ups valem para a página atual e os mostra. As exibições e as conversões são registradas, e duas variantes
do mesmo pop-up podem ser testadas uma contra a outra.

## Nível e liberação {#tier-and-entitlement}

| Campo | Valor |
| --- | --- |
| Nível | Premium |
| Chave de liberação | `popups` |
| Aba de administração | `popups` |
| Chave do módulo | `popups` |
| Prefixo das configurações | `aiowc_pop_` |

Os hooks só são registrados quando `aiowc_module_enabled_popups` é verdadeiro e a licença permite a liberação
`popups`.

## O que o código faz {#what-the-code-does}

- Registros de pop-up com nome, tipo, conteúdo, dados de design, lista de gatilhos, regras de segmentação e
  uma situação cujo padrão é `draft`.
- Seis tipos de gatilho, em uma lista de permitidos em `Service/TriggerService.php`: `exit_intent`, `time_delay`,
  `scroll_depth`, `click`, `page_load` e `inactivity`. Cada gatilho pode ter um valor inteiro: segundos,
  para um atraso ou um período de inatividade, e uma porcentagem, para a profundidade de rolagem.
- Segmentação avaliada no servidor, em `Service/TargetingService.php`, com cinco grupos de regras: trechos da
  URL da página, categorias de produto ou de post, dispositivo, função do usuário e caminhos excluídos. As
  exclusões são aplicadas antes das inclusões, então um caminho excluído sempre prevalece.
- Bloqueio no carrinho e na finalização da compra: quando `disable_on_cart_checkout` está ligado, qualquer URL
  que contenha `/cart` ou `/checkout` encerra a avaliação antes mesmo de as regras serem lidas.
- Registro de exibições e conversões vinculado a um ID de sessão informado por quem chama.
- Testes A/B: variantes ligadas a um pop-up, com uma tarefa diária que escolhe a vencedora por um teste z para
  proporções, com aproximação normal e limiar de confiança de 0,95, e encerra as variantes perdedoras.

## Configurações {#settings}

Lidas por `ModuleSettings`, com o prefixo `aiowc_pop_`; os padrões ficam em `PopupsModule::DEFAULTS`.

| Configuração | Padrão | Significado |
| --- | --- | --- |
| `enable_popups` | `true` | A chave geral da exibição na loja |
| `disable_on_cart_checkout` | `true` | Bloqueia todos os pop-ups nas URLs do carrinho e da finalização da compra |
| `enable_mobile_popups` | `true` | Se os pop-ups podem aparecer em dispositivos móveis |
| `frequency_days` | `7` | Quantos dias até o mesmo visitante ver um pop-up de novo |
| `max_popups_per_session` | `1` | O máximo de pop-ups mostrados em uma sessão de visitante |

## Tela de administração {#admin-screen}

Aba de administração `popups`. A tela gerencia a lista de pop-ups e o editor (conteúdo, design, gatilhos e
regras de segmentação) e lê o endpoint de análises de cada pop-up.

## Esquema do banco de dados {#database-schema}

Criadas por `Schema/PopupsSchema.php` na versão de esquema `1.0.0`.

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_popups` | O próprio pop-up: `name`, `popup_type`, `content`, `design`, `triggers`, `rules`, `status` |
| `{prefix}aiowc_popup_displays` | Uma linha por exibição, usada nas contagens de impressões |
| `{prefix}aiowc_popup_conversions` | Uma linha por conversão, com um tipo e dados opcionais |
| `{prefix}aiowc_popup_ab_tests` | As variantes de um pop-up, com o horário de encerramento delas |

`content`, `design`, `triggers` e `rules` são guardados como texto JSON.

## Endpoints REST {#rest-endpoints}

Namespace `aiowc/v1`. Todas as respostas usam o envelope compartilhado.

### Gerenciamento {#management}

Permissão: gerenciar.

| Método | Caminho | Finalidade | Argumentos obrigatórios |
| --- | --- | --- | --- |
| GET | `/popups` | Lista os pop-ups, com filtro por `status` e `popup_type`, paginados | — |
| POST | `/popups` | Cria um pop-up | — |
| GET | `/popups/{id}` | Lê um pop-up | `id` |
| PUT / PATCH / POST | `/popups/{id}` | Atualiza um pop-up | `id` |
| DELETE | `/popups/{id}` | Exclui um pop-up | `id` |
| POST | `/popups/{id}/ab-test` | Acrescenta uma variante A/B | `id`, `variant_name` |
| GET | `/popups/{id}/analytics` | Impressões, conversões e números das variantes | `id` |
| GET / PATCH / PUT / POST | `/popups/settings` | Lê e grava as configurações do módulo | — |

### Loja {#storefront}

| Método | Caminho | Finalidade | Argumentos obrigatórios | Permissão |
| --- | --- | --- | --- | --- |
| GET | `/popups/active` | Os pop-ups que valem para `url`, `post_id` e `device` atuais | — | Leitura pública, com limite de requisições |
| POST | `/popups/{id}/display` | Registra uma exibição | `id`, `session_id` | Verificação de gravação pública |
| POST | `/popups/{id}/convert` | Registra uma conversão | `id`, `session_id`, `conversion_type` | Verificação de gravação pública |

## Integração com o WordPress e o WooCommerce {#wordpress-and-woocommerce-integration}

| Hook | Efeito |
| --- | --- |
| `wp_enqueue_scripts` | Carrega os arquivos dos pop-ups |
| `wp_footer` | Imprime os dados de inicialização que o script do front-end lê |

O módulo não se liga a nenhuma ação de pedido, produto ou e-mail do WooCommerce e não registra nenhum shortcode
nem bloco. O único comportamento dele específico do WooCommerce é o bloqueio nas URLs do carrinho e da
finalização da compra, descrito acima.

### Ação emitida {#emitted-action}

| Ação | Disparada quando |
| --- | --- |
| `aiowc_popup_ab_winner_picked` | A tarefa diária escolhe uma variante vencedora; recebe o ID do pop-up e o ID da variante vencedora |

## Tarefas em segundo plano {#background-jobs}

As duas rodam no agendador de cron do WordPress, diariamente.

| Hook | Finalidade |
| --- | --- |
| `aiowc_popups_cleanup` | Apaga as linhas de exibição com mais de 30 dias. O prazo de retenção é uma constante, e não uma configuração |
| `aiowc_popups_ab_winner` | Percorre os testes A/B em andamento e encerra as perdedoras quando uma variante chega a 0,95 de confiança |

## Limites da licença {#entitlement-limits}

A liberação `popups` controla o módulo como um todo. Os limites por visitante, `frequency_days` e
`max_popups_per_session`, são configurações, e não limites da licença, e o módulo não impõe limite ao número
de pop-ups que podem existir.

## Documentação relacionada {#related-documentation}

- [Arquitetura dos módulos](/reference/architecture)

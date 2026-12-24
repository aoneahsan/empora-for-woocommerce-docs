---
id: recently-viewed
title: "Produtos vistos recentemente"
description: "Registre quais produtos do WooCommerce um visitante viu e mostre-os de novo, guardados na conta de quem fez login ou em uma sessão por cookie para quem navega sem conta."
keywords:
  - woocommerce recently viewed
  - browsing history
  - product recall
  - storefront widget
format: md
---
## Objetivo {#goal}

Registrar quais produtos um visitante viu e mostrá-los de novo. As visualizações ficam guardadas no servidor,
ligadas ao usuário logado ou, para visitantes sem conta, a um ID de sessão guardado em cookie; assim, a lista
acompanha uma conta entre dispositivos e um visitante sem conta entre páginas.

## Nível e liberação {#tier-and-entitlement}

| Campo | Valor |
| --- | --- |
| Nível | Premium |
| Chave de liberação | `recently-viewed` |
| Aba de administração | `recently-viewed` |
| Chave do módulo | `recently-viewed` |
| Prefixo das configurações | `aiowc_rv_` |

Os hooks só são registrados quando `aiowc_module_enabled_recently-viewed` é verdadeiro e a licença permite a
liberação `recently-viewed`.

## O que o código faz {#what-the-code-does}

- Uma visualização é registrada em `template_redirect` quando uma página de produto é exibida, e também pode
  ser registrada por uma chamada REST.
- Os usuários logados são acompanhados pelo ID de usuário. Os visitantes sem conta são acompanhados por um ID de
  sessão anônimo guardado no cookie `aiowc_rv_sid`, e só quando `anonymous_tracking` está ligado.
- A lista aparece depois do template da página do produto, no painel de Minha conta quando `show_on_account` está ligado e em qualquer lugar pelo bloco `empora/recently-viewed` ou pelo shortcode.
- O visitante pode limpar a própria lista.
- A loja pode ver os produtos mais vistos em um período.
- Uma tarefa diária apaga as linhas de visualização com mais de 90 dias. O prazo de retenção é uma constante em
  `Jobs/CleanupJob.php`, e não uma configuração.

## Configurações {#settings}

Ao contrário da maioria dos módulos, os quatro valores ficam juntos em **uma única opção de array**,
`aiowc_rv_settings`, lida por `RecentlyViewedModule::getAllSettings()` e mesclada por cima de `DEFAULTS`. Uma
atualização só aceita chaves que existem em `DEFAULTS` e converte cada valor para o tipo do padrão
correspondente.

| Configuração | Padrão | Significado | Usada |
| --- | --- | --- | --- |
| `enable_tracking` | `true` | A chave geral do registro e da exibição das visualizações | Sim: os serviços de registro e de exibição |
| `max_products` | `10` | Quantos produtos a lista mostra | Sim: o serviço de exibição, com mínimo de 1 |
| `anonymous_tracking` | `true` | Se os visitantes sem conta são acompanhados por cookie | Sim: o serviço de exibição só recorre à lista do cookie quando está ligado |
| `show_on_account` | `true` | Mostra a lista no painel de Minha conta | Sim: liga-se a `woocommerce_account_dashboard` |

A lista aparece depois do template da página do produto, no painel de Minha conta e onde quer que o bloco ou o
shortcode seja colocado.

## Tela de administração {#admin-screen}

Aba de administração `recently-viewed`. Ela mostra os produtos mais vistos em um número de dias escolhido e as
configurações acima.

## Esquema do banco de dados {#database-schema}

Criada por `Schema/RecentlyViewedSchema.php` na versão de esquema `1.0.0`.

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_product_views` | Uma linha por visualização de produto, identificada pelo ID de usuário ou pelo ID de sessão anônimo |

## Endpoints REST {#rest-endpoints}

Namespace `aiowc/v1`. Todas as respostas usam o envelope compartilhado.

| Método | Caminho | Finalidade | Argumentos obrigatórios | Permissão |
| --- | --- | --- | --- | --- |
| POST | `/viewed/track` | Registra a visualização de um produto | `product_id` | Verificação de gravação pública |
| GET | `/viewed/recent` | Os produtos vistos recentemente por quem chama, até `limit` | — | Leitura pública, com limite de requisições |
| POST | `/viewed/clear` | Limpa a lista de quem chama | — | Verificação de gravação pública |
| GET | `/viewed/admin/top` | Os produtos mais vistos em `days` dias, até `limit` | — | Gerenciar |
| GET | `/viewed/settings` | Lê as configurações | — | Gerenciar |
| POST | `/viewed/settings` | Atualiza as configurações | — | Gerenciar |

## Integração com o WooCommerce e o WordPress {#woocommerce-and-wordpress-integration}

| Hook | Prioridade | Efeito |
| --- | --- | --- |
| `template_redirect` | padrão | Registra uma visualização quando uma página de produto carrega |
| `woocommerce_after_single_product` | 20 | Mostra a lista de vistos recentemente |

### Shortcode {#shortcode}

| Shortcode | Finalidade |
| --- | --- |
| `[aiowc_recently_viewed]` | Mostra a lista de vistos recentemente |

### Bloco {#block}

`empora/recently-viewed` (**Produtos vistos recentemente**, na categoria de blocos do WooCommerce) é renderizado
no servidor pelo mesmo renderizador do shortcode, então a prévia no editor e a loja mostram a mesma lista. O
único atributo dele, `count`, tem 4 como padrão e é limitado entre 1 e 12. O shortcode continua existindo.

O módulo não se liga a nenhuma ação de pedido, carrinho ou e-mail.

## Tarefas em segundo plano {#background-jobs}

| Hook | Agenda | Finalidade |
| --- | --- | --- |
| `aiowc_views_cleanup` | Diária, no agendador de cron do WordPress | Apaga as linhas de visualização com mais de 90 dias |

## Nota de privacidade {#privacy-note}

O acompanhamento de visitantes sem conta grava um cookie (`aiowc_rv_sid`) e guarda uma linha por visualização de
produto. Desligar `anonymous_tracking` interrompe esse acompanhamento de visitantes sem conta.

## Limites da licença {#entitlement-limits}

A liberação `recently-viewed` controla o módulo como um todo. `max_products` é uma configuração de exibição, e
não um limite da licença, e não há nenhum limite às linhas de visualização guardadas além da limpeza de 90 dias.

## Documentação relacionada {#related-documentation}

- [Arquitetura dos módulos](/reference/architecture)

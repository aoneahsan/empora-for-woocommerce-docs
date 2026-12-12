---
id: digital-downloads
title: "Downloads digitais aprimorados"
description: "Troque as URLs de download do WooCommerce por links com token, cada um com limite e validade próprios, com registro de cada tentativa e revogáveis pela API de administração."
keywords:
  - woocommerce digital downloads
  - download limits
  - secure download links
  - download expiry
format: md
---
## Visão geral {#overview}

O módulo Downloads digitais aprimorados troca as URLs de download do próprio WooCommerce por links com token que ele mesmo controla. Cada linha baixável de um pedido pago ganha um link com limite de downloads e validade próprios; cada tentativa é conferida e registrada; e um link pode ser zerado ou revogado pela API de administração.

Ele serve para lojas que vendem arquivos e querem limites por link, validade, um registro de quem baixou o quê e, se for o caso, restrição por IP.

## Disponibilidade {#availability}

| Item | Valor |
| --- | --- |
| Chave do módulo | `digital_downloads` |
| Nível | Premium |
| Chave de liberação | `digital_downloads` |
| Aba de administração | `downloads`, em **Operações** |
| Opção de ativação | `aiowc_module_enabled_digital_downloads` (desligada até ser ligada) |
| Namespace REST | `aiowc/v1` |

Ativar o módulo cria as três tabelas abaixo, grava os valores padrão e agenda as duas tarefas.

## Configurações {#settings}

Gravadas na linha de opção única `aiowc_dd_settings`; as opções antigas separadas por chave, `aiowc_dd_<key>`, são migradas na primeira leitura.

| Nome na API | Chave armazenada | Padrão | Significado |
| --- | --- | --- | --- |
| `defaultDownloadLimit` | `default_download_limit` | `3` | Downloads permitidos por link emitido. |
| `defaultExpiryDays` | `default_expiry_days` | `7` | Por quantos dias um link recém-emitido continua válido. |
| `enableIpRestriction` | `enable_ip_restriction` | `false` | Aplica as regras de IP do link e o teto de IPs diferentes. |
| `maxIpsPerDownload` | `max_ips_per_download` | `2` | De quantos IPs diferentes um link pode ser usado. `0` significa ilimitado. |
| `enableDownloadLogging` | `enable_download_logging` | `true` | Grava uma linha de registro para cada tentativa, permitida ou recusada. |
| `cleanupDays` | `cleanup_days` | `90` | Idade a partir da qual as linhas de registro são excluídas. |
| `linkTokenLength` | `link_token_length` | `32` | Tamanho do token gerado. |
| `forceDownload` | `force_download` | `true` | Envia o arquivo pelo caminho de download forçado do WooCommerce quando o arquivo é local; caso contrário, redireciona para ele. |
| `enableSecureLinks` | `enable_secure_links` | `true` | Faz Minha conta e os e-mails do pedido apontarem para a URL com token. Desligada, devolve as URLs do próprio WooCommerce; os links já emitidos continuam funcionando. |
| `redirectAfterDownload` | `redirect_after_download` | `false` | Mostra uma página intermediária que inicia o download e depois leva o cliente para `redirect_url`. |
| `redirectUrl` | `redirect_url` | `''` | Para onde a página intermediária leva o cliente. Conferida com `wp_validate_redirect()` ao salvar e a cada uso. |
| `enablePdfWatermark` | `enable_pdf_watermark` | `false` | Carimba `watermark_text` em cada página de um download em PDF. **Só na edição premium** (veja abaixo). |
| `watermarkText` | `watermark_text` | `Licensed to {customer_email} - order {order_number} - {date}` | O texto carimbado; marcadores `{customer_email}`, `{order_number}`, `{date}`, cortado em 200 caracteres. |

A leitura das configurações também devolve dois dados somente leitura para a tela de administração: `watermarkAvailable` (se esta versão traz as ferramentas de PDF) e `watermarkFallbacks` (downloads entregues sem marca d’água, opção `aiowc_dd_watermark_fallbacks`).

### Redirecionamento depois do download {#redirect-after-download}

Uma resposta não consegue enviar um arquivo e mudar de página ao mesmo tempo, então, com `redirect_after_download` ligado, a URL com token mostra primeiro uma pequena página. Ela inicia o download de verdade em um frame oculto e, depois de uns quatro segundos, vai para `redirect_url`; os dois passos também existem como links comuns, então nada depende de scripts. A URL real do download leva um nonce ligado ao token do link e, enquanto o recurso está ligado, o caminho de entrega recusa o token sem esse nonce, então não dá para pular a página. A página não conta como download; o download que ela inicia conta, uma vez. Um endereço que não passa em `wp_validate_redirect()` (que não é deste site nem de um host em `allowed_redirect_hosts`) não é usado.

### Marca d’água em PDF (edição premium) {#pdf-watermarking-premium-edition}

A marca d’água usa FPDI + FPDF (`setasign/fpdi`), que só vêm na versão premium. A versão do núcleo gratuito não os inclui, e a tela de administração dela esconde a configuração e avisa que a marca d’água faz parte da edição premium. Com o recurso ligado, o download de um `.pdf` **local** é entregue como uma **cópia** carimbada, montada na memória; o arquivo original só é lido, e arquivos remotos são entregues sem carimbo.

🔴 **Limite:** o parser de código aberto do FPDI não consegue ler um PDF cuja tabela de referência cruzada é um stream compactado (comum desde o PDF 1.5), nem um arquivo criptografado ou danificado. Um arquivo assim é entregue **sem marca d’água** (o download nunca falha), a falha é registrada, e a tela de administração mostra quantos downloads foram entregues desse jeito, com a orientação de salvar o arquivo como PDF 1.4. Tirar esse limite exige o complemento comercial PDF-Parser, da setasign.

## Como um download funciona {#how-a-download-works}

1. Em `woocommerce_order_status_completed` ou `woocommerce_payment_complete`, uma linha de link é emitida para cada linha baixável do pedido, com o limite tirado de `default_download_limit` e a validade de `default_expiry_days`.
2. `woocommerce_customer_available_downloads` é filtrado para que Minha conta e os e-mails do pedido apontem para a URL com token, `?aiowc_download=<token>`, e não para a do WooCommerce.
3. Em `template_redirect` (prioridade 5), uma requisição com essa variável de consulta é atendida. O token precisa corresponder a `[a-f0-9]{16,128}`; um token desconhecido dá 404.
4. O link é avaliado nesta ordem: ativo, não expirado, abaixo do limite de downloads e, quando a restrição por IP está ligada, permitido pelas regras de IP do link e abaixo do teto de IPs diferentes.
5. Uma recusa é registrada (quando o registro está ligado) e respondida com 403 e uma mensagem específica: expirado, limite atingido ou não permitido a partir deste local.
6. Uma requisição permitida grava uma linha de registro `started`, aumenta a contagem de downloads, marca a linha como `completed`, dispara `aiowc_secure_download_served` e entrega o arquivo por meio de `WC_Download_Handler`.
7. Em `woocommerce_order_status_refunded` ou `woocommerce_order_status_cancelled`, os links do pedido são revogados.

A entrega usa `WC_Download_Handler::download_file_force()` para um arquivo local quando `force_download` está ligado, e `download_file_redirect()` nos outros casos. Com o WooCommerce inativo, a requisição é recusada com um 500 em vez de ser atendida.

## Tela de administração {#admin-screen}

A aba **Downloads** lista as permissões de download ativas (cliente, produto, downloads restantes e validade do acesso), com um controle para atualizar. Ela lê `GET /downloads/permissions` e orienta a usar a tela de edição do pedido para mudar uma permissão. Um cartão de configurações abaixo dela edita todas as configurações acima, inclusive o redirecionamento e, na edição premium, a marca d’água.

## Endpoints da API REST {#rest-api-endpoints}

Todas as rotas ficam em `aiowc/v1` e exigem `manage_woocommerce`, além de um nonce REST nas requisições autenticadas por cookie. O caminho usado pelo cliente é a URL com token acima, e não uma rota REST.

| Método | Caminho | Finalidade | Argumentos obrigatórios |
| --- | --- | --- | --- |
| GET | `/downloads/permissions` | Lista os links emitidos; aceita `page`, `per_page`, `order_id`, `user_id`. | – |
| GET | `/downloads/links/{id}/logs` | O registro de tentativas de um link; aceita `page`, `per_page`. | `id` |
| POST | `/downloads/links/{id}/reset` | Zera a contagem de downloads usados de um link. | `id` |
| POST | `/downloads/links/{id}/revoke` | Revoga um link. | `id` |
| GET | `/downloads/stats/{product_id}` | Estatísticas de download de um produto. | `product_id` |
| GET | `/downloads/settings` | Lê as configurações acima. | – |
| PUT / PATCH / POST | `/downloads/settings` | Atualiza as configurações acima. | – |

## Integração com o WooCommerce {#woocommerce-integration}

| Hook | Prioridade | O que o módulo faz |
| --- | --- | --- |
| `woocommerce_order_status_completed` | 10 | Emite um link com token para cada linha baixável. |
| `woocommerce_payment_complete` | 10 | O mesmo, para gateways que concluem o pagamento sem mudar a situação do pedido. |
| `woocommerce_order_status_refunded` | 10 | Revoga os links do pedido. |
| `woocommerce_order_status_cancelled` | 10 | Revoga os links do pedido. |
| `woocommerce_customer_available_downloads` | 20 | Troca as URLs de download de Minha conta e dos e-mails pela URL com token. |
| `template_redirect` | 5 | Atende `?aiowc_download=<token>`. |

Depois de uma entrega bem-sucedida, o módulo dispara `aiowc_secure_download_served` com a linha do link e o IP de quem fez o pedido, e outro código pode se ligar a esse hook.

## Esquema do banco de dados {#database-schema}

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_download_links` | Uma linha por link emitido: pedido, produto, id do download, token, limite, contagem usada, validade, indicador de ativo. |
| `{prefix}aiowc_download_logs` | Cada tentativa: link, usuário, pedido, produto, IP, user agent, situação, caminho do arquivo e motivo da falha. |
| `{prefix}aiowc_download_restrictions` | Regras de IP por link, consultadas só enquanto `enableIpRestriction` está ligado. |

Não há rota de administração para editar as linhas de restrição; a tabela é lida pela verificação de acesso, mas só recebe gravações fora da superfície REST deste módulo.

## Tarefas em segundo plano {#background-jobs}

| Hook | Frequência | O que faz |
| --- | --- | --- |
| `aiowc_digital_downloads_expire_links` | De hora em hora | Marca os links que passaram da validade. |
| `aiowc_digital_downloads_cleanup` | Diária | Exclui as linhas de registro mais antigas que `cleanupDays` (no mínimo 1 dia). |

## Limites da licença {#entitlement-limits}

`digital_downloads` é liberado por inteiro ou não é liberado, sem cota imposta pela licença. Os limites que o cliente encontra (downloads por link, dias de validade, IPs diferentes) são todos configurações da loja.

## Verificação de saúde {#health-check}

O módulo informa um aviso quando as tabelas dele estão faltando ou o WooCommerce está inativo; fora isso, informa que está funcionando normalmente.

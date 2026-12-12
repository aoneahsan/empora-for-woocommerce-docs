---
id: email-customizer
title: "Personalizador de templates de e-mail"
description: "Coloque a sua marca nos e-mails que o WooCommerce já envia: logotipo, cores, fonte, tamanho do texto, blocos de conteúdo e CSS personalizado, com prévia em um pedido de exemplo e um e-mail de teste para o seu próprio endereço."
keywords:
  - woocommerce email customizer
  - woocommerce email template
  - branded order emails
  - woocommerce email logo
format: md
---
## Visão geral {#overview}

O módulo Personalizador de templates de e-mail muda a aparência dos e-mails transacionais do próprio WooCommerce:
o logotipo, as cores, a fonte, o tamanho do texto, o alinhamento do cabeçalho, quais blocos de conteúdo aparecem
e em que ordem, e um CSS personalizado opcional. Ele funciona pelos hooks e pelas opções de e-mail do WooCommerce,
então vale tanto para os templates do WooCommerce quanto para as sobrescritas de template de um tema.

O módulo não envia nenhum e-mail próprio além do e-mail de teste que um administrador manda para o próprio
endereço. Ele não cria nenhuma tabela no banco de dados.

É um módulo premium. Ative-o em **Empora → Módulos** quando a sua licença incluir `email-customizer`.

## Disponibilidade {#availability}

| Item | Valor |
| --- | --- |
| Chave do módulo | `email-customizer` |
| Nível | Premium — plano mínimo **Professional** |
| Chave de liberação | `email-customizer` |
| Opção de ativação | `aiowc_module_enabled_email-customizer` (desligada até ser ativada) |
| Namespace REST | `aiowc/v1` |

## Configurações {#settings}

Gravadas na linha de opção única `aiowc_emc_settings`.

| Configuração | Valores |
| --- | --- |
| Predefinição | `classic` (padrão), `clean` ou `bold`. Escolher uma define as cores, a fonte e o alinhamento do cabeçalho dela; todos os campos continuam editáveis. |
| Cores | Fundo do cabeçalho, texto do cabeçalho, fundo da página, texto do corpo, destaque (botões e links), texto do botão. Valores em hexadecimal. |
| Fonte | `system`, `helvetica` (padrão), `georgia`, `verdana` ou `mono`. |
| Tamanho do texto | 12–20 px (padrão 15). |
| Alinhamento do cabeçalho | `left` (padrão), `center` ou `right`. |
| Blocos | Mensagem de introdução, resumo do pedido, endereços, botão e rodapé; cada um pode ser desligado e mudado de posição. As imagens dos produtos no resumo do pedido podem ser desligadas. |
| Texto do botão | Até 40 caracteres (padrão “View your order”). |
| Texto do rodapé | Até 200 caracteres. |
| Mensagens de introdução | Uma por e-mail: processando, concluído, fatura, reembolsado, nova conta e redefinição de senha. Até 2.000 caracteres; limitadas ao HTML que o WordPress permite em posts. |
| CSS personalizado | Até 10.000 bytes, limpo antes de ser salvo (veja abaixo). |

### Logotipo {#logo}

Envie um PNG ou JPG de até 1 MB e com pelo menos 400 px de largura. O arquivo é conferido pelo conteúdo, e não
pelo nome. SVG é recusado porque muitos aplicativos de e-mail não o exibem. O logotipo é acrescentado à sua
biblioteca de mídia e aparece com até 200 px de largura. Remover o logotipo o tira dos e-mails e deixa o arquivo
na biblioteca.

### CSS personalizado {#custom-css}

O CSS personalizado vai parar dentro de e-mails que os seus clientes abrem, então ele é limpo com a remoção de tudo
o que não é seguro: caracteres `<`, comentários, `@import`, `expression(`, `behavior:`, `-moz-binding`,
`javascript:` e `vbscript:`. Um `url(...)` só é mantido para um endereço `https://`. O que a tela de configurações
mostra depois de salvar é exatamente o que roda.

## O que muda em cada e-mail {#what-changes-in-each-email}

- **Logotipo, cores e texto do rodapé** valem para todos os e-mails do WooCommerce.
- **Fonte, tamanho do texto, alinhamento, cor de destaque e CSS personalizado** valem para os e-mails em HTML.
- **Blocos** (a ordem deles e se estão ligados ou desligados) valem para os e-mails em HTML enviados ao cliente.
  Os e-mails enviados à loja, e todos os e-mails em texto simples, mantêm o layout padrão do WooCommerce, para que
  nenhum detalhe do pedido se perca.
- Os e-mails sem pedido (nova conta, redefinição de senha) mostram a introdução depois do cabeçalho e o botão acima
  do rodapé.

## Prévia e e-mail de teste {#preview-and-test-email}

A prévia monta o e-mail escolhido exatamente como o WooCommerce o enviaria, para um pedido de exemplo montado na
memória e nunca salvo. Oito e-mails podem ser vistos na prévia, em HTML ou em texto simples: processando,
concluído, fatura, reembolsado, aguardando, nova conta, redefinição de senha e o e-mail de novo pedido enviado à
loja.

O e-mail de teste vai só para o endereço do próprio administrador logado, nunca para um endereço vindo da
requisição, e é limitado a 5 a cada 10 minutos. Ele é enviado com o `wp_mail()` do WordPress; se o site não
consegue enviar e-mail, a resposta avisa e sugere um plugin de SMTP.

## Endpoints da API REST {#rest-api-endpoints}

Todas exigem um administrador.

| Método | Caminho | Finalidade |
| --- | --- | --- |
| POST | `/email-customizer/preview` | Monta um e-mail (`email_type`, `format`) para um pedido de exemplo. |
| POST | `/email-customizer/send-test` | Envia esse e-mail para o seu próprio endereço. |
| POST | `/email-customizer/logo` | Envia o logotipo (`file` em multipart). |
| DELETE | `/email-customizer/logo` | Tira o logotipo dos e-mails. |
| GET | `/email-customizer/settings` | Lê as configurações. |
| PUT / PATCH / POST | `/email-customizer/settings` | Atualiza as configurações. O logotipo só é definido pela rota de envio dele. |

## Limites da licença {#entitlement-limits}

A liberação é de tudo ou nada. Sem `email-customizer`, o módulo fica bloqueado e os e-mails do WooCommerce ficam
com a aparência que tinham antes.

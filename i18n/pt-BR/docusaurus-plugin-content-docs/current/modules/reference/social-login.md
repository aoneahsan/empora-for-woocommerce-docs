---
id: social-login
title: "Login social: Google, Facebook, Apple e X"
sidebar_label: "Login social"
description: "Os clientes entram ou se cadastram com Google, Facebook, Apple ou X por um fluxo OAuth 2.0 completo, e a conta do provedor fica vinculada ao usuário deles no WordPress."
keywords:
  - woocommerce social login
  - oauth sign in
  - google login
  - one-click registration
format: md
---
## Visão geral {#overview}

O módulo Login social permite que o comprador entre ou se cadastre com Google, Facebook, Apple ou X (Twitter), em vez de usar uma senha. Ele executa um fluxo OAuth 2.0 completo com código de autorização, guarda o vínculo com o provedor junto a um usuário do WordPress e mantém os tokens de acesso renovados em segundo plano.

Ele serve para lojas que querem menos cadastros abandonados na finalização da compra. Cada provedor precisa ser configurado antes no console de desenvolvedor do próprio provedor: o módulo precisa de um id do cliente e de um segredo para cada provedor que deve oferecer.

Os botões aparecem nos formulários de login e de cadastro do WooCommerce, na tela de login do WordPress e acima do formulário de finalização da compra, e uma página **Social Accounts** é acrescentada a Minha conta, onde o cliente pode ver e desvincular o que conectou.

## Disponibilidade {#availability}

| Item | Valor |
| --- | --- |
| Chave do módulo | `social_login` |
| Nível | Premium |
| Chave de liberação | `social_login` |
| Aba de administração | `social-login`, em **Fidelidade e clientes** |
| Opção de ativação | `aiowc_module_enabled_social_login` (desligada até ser ligada) |
| Namespace REST | `aiowc/v1` |

Ativar o módulo cria a tabela de contas, grava os valores padrão e agenda as duas tarefas pela fila de tarefas do plugin. Desativá-lo cancela as duas.

## Configurações {#settings}

Gravadas na linha de opção única `aiowc_sl_settings`, com o autoload desligado. Todos os provedores vêm desligados por padrão e todas as credenciais vêm vazias, então um módulo recém-ativado não oferece nenhum botão.

| Chave armazenada | Padrão | Significado |
| --- | --- | --- |
| `enable_google` | `false` | Oferece o botão do Google. |
| `google_client_id` | `''` | O id do cliente web OAuth 2.0 do Google. |
| `google_client_secret` | `''` | O segredo do cliente do Google. Guardado criptografado. |
| `enable_facebook` | `false` | Oferece o botão do Facebook. |
| `facebook_app_id` | `''` | O id do app da Meta. |
| `facebook_app_secret` | `''` | O segredo do app da Meta. Guardado criptografado. |
| `enable_apple` | `false` | Oferece o botão da Apple. |
| `apple_client_id` | `''` | O Services ID da Apple. |
| `apple_team_id` | `''` | O Team ID da Apple. Guardado criptografado. |
| `enable_twitter` | `false` | Oferece o botão do X (Twitter). |
| `twitter_api_key` | `''` | A chave de API do X. |
| `twitter_api_secret` | `''` | O segredo da API do X. Guardado criptografado. |
| `button_style` | `icon_text` | `icon_text`, `icon_only` ou `text_only`. |
| `login_redirect_url` | `''` | Para onde mandar o comprador depois de um login bem-sucedido. |
| `register_redirect_url` | `''` | Para onde mandar o comprador depois que uma conta nova é criada. |

Os quatro campos secretos são criptografados antes de serem gravados, e `GET /social-login/settings` os oculta na saída.

## Provedores {#providers}

| Provedor | Endpoint de autorização | Escopo solicitado |
| --- | --- | --- |
| Google | `accounts.google.com/o/oauth2/v2/auth` | `openid email profile` |
| Facebook | `facebook.com/v18.0/dialog/oauth` | `email,public_profile` |
| Apple | `appleid.apple.com/auth/authorize` | `name email` |
| X | `twitter.com/i/oauth2/authorize` | `tweet.read users.read` |

A Apple não tem um endpoint de perfil; o perfil é extraído do `id_token` devolvido. O X usa PKCE, e o code verifier fica em um transient de dez minutos, identificado pelo valor de state.

Cada fluxo gera um `state` de 32 caracteres, guarda-o em um transient junto com o provedor e recusa o callback quando o state está faltando, venceu ou pertence a outro provedor.

## Como um login chega a um usuário {#how-a-login-resolves-to-a-user}

`AccountService::processLogin()` segue uma ordem fixa:

1. **Um vínculo existente** para aquele provedor e aquele id de usuário no provedor: os tokens guardados são atualizados e o login é feito com aquele usuário do WordPress.
2. **Um usuário do WordPress com o mesmo endereço de e-mail**: o provedor é vinculado a essa conta e o login é feito com ela. É um vínculo automático pela correspondência do e-mail.
3. **Se não houver nenhum dos dois, um novo usuário do WordPress é criado** e o provedor é vinculado a ele. Se o vínculo falhar, o usuário recém-criado é excluído.

A desvinculação se recusa a remover a última conta social de um cliente se ele não tiver definido uma senha, para que ninguém fique trancado fora da própria conta.

## Tela de administração {#admin-screen}

A aba **Login social** é uma tela só:

- **Callback OAuth**: a URL de callback para colar no console de cada provedor, com um botão de copiar, e a contagem de contas vinculadas.
- **Botões e redirecionamentos**: o estilo dos botões e os redirecionamentos depois do login e depois do cadastro.
- **Um cartão por provedor**: Google, Facebook, Apple e X, cada um com a chave de ativação e os campos de credenciais.

Ela chama `GET /social-login/settings` e `PUT /social-login/settings`.

## Endpoints da API REST {#rest-api-endpoints}

Todas as rotas ficam em `aiowc/v1` e respondem com o envelope `{ success, data, message }`.

| Método | Caminho | Finalidade | Permissão | Argumentos obrigatórios |
| --- | --- | --- | --- | --- |
| GET | `/social-login/providers` | Os provedores ativados e o estilo dos botões, para montar a tela. | Leitura aberta, com limite de requisições | – |
| GET | `/social-login/authorize/{provider}` | Monta a URL de autorização do provedor e emite o state. | Leitura aberta, com limite de requisições | `provider` |
| GET | `/social-login/callback` | O destino do redirecionamento do provedor. | Leitura aberta, com limite de requisições | – |
| POST | `/social-login/callback` | Conclui o fluxo: troca o código, encontra o usuário e faz o login. | Leitura aberta, com limite de requisições | `code`, `state`, `provider` |
| POST | `/social-login/link` | Vincula um provedor à conta logada. | Usuário logado | `provider`, `code`, `state` |
| DELETE | `/social-login/unlink/{provider}` | Desvincula um provedor da conta logada. | Usuário logado | `provider` |
| GET | `/social-login/accounts` | As contas vinculadas do usuário logado. | Usuário logado | – |
| GET | `/social-login/settings` | As configurações com os segredos ocultos, as contagens por provedor e a URL de callback. | `manage_woocommerce` | – |
| PUT / PATCH / POST | `/social-login/settings` | Atualiza as configurações; os segredos são criptografados antes de serem guardados. | `manage_woocommerce` | – |

## Integração com o WooCommerce {#woocommerce-integration}

| Hook | O que o módulo faz |
| --- | --- |
| `woocommerce_login_form_end` | Mostra os botões dos provedores no formulário de login da conta. |
| `woocommerce_register_form_end` | Mostra os botões dos provedores no formulário de cadastro. |
| `login_form` / `register_form` | Mostra os mesmos botões nas telas de login e de cadastro do WordPress. |
| `woocommerce_before_checkout_form` (5) | Mostra os botões acima do formulário de finalização da compra. |
| `woocommerce_account_menu_items` (20) | Acrescenta **Social Accounts** ao menu de Minha conta. |
| `woocommerce_account_social-accounts_endpoint` | Mostra a página de contas vinculadas. |
| `woocommerce_account_dashboard` | Mostra um widget de contas vinculadas no painel da conta. |
| `init` | Registra o endpoint de conta `social-accounts`. |

`AvatarService` filtra `get_avatar_url` e `pre_get_avatar_data`, para que a foto de um provedor vinculado possa ser usada como avatar do usuário.

## Esquema do banco de dados {#database-schema}

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_social_accounts` | Uma linha por vínculo com provedor: id do usuário, provedor, id do usuário no provedor, e-mail, nome exibido, URL do avatar, tokens de acesso e de renovação criptografados e a validade do token. Única por provedor mais id do usuário no provedor. |

## Tarefas em segundo plano {#background-jobs}

As duas rodam pela fila de tarefas do plugin, e não por um `wp_schedule_event` simples.

| Hook | Intervalo | O que faz |
| --- | --- | --- |
| `aiowc_sl_token_refresh` | 6 horas | Renova os tokens de acesso que vencem nas próximas duas horas. |
| `aiowc_sl_cleanup` | diário | Apaga as contas vencidas que não têm token de renovação, as linhas órfãs e os transients antigos. |

## Limites da licença {#entitlement-limits}

`social_login` é liberado por inteiro ou não é liberado, sem nenhum teto numérico. Para o plugin, o número de contas vinculadas é ilimitado; as restrições reais são a revisão de app e os limites de requisições de cada provedor.

## Verificação de saúde {#health-check}

O módulo informa um aviso quando a tabela dele está faltando ou quando nenhum dos quatro provedores está ativado. Fora isso, informa que está funcionando normalmente.

## Limitações conhecidas {#known-gaps}

- **A troca de token da Apple envia a credencial errada.** `OAuthService::getClientSecret()` associa a Apple a `apple_team_id` e envia esse valor como `client_secret`. A Apple espera um JWT assinado, montado a partir de uma chave privada `.p8`, do id dessa chave e do Team ID, um valor para o qual o módulo não tem campo e que ele não gera. Por isso, do jeito que está escrita, a troca com a Apple não tem como dar certo (`includes/Modules/SocialLogin/Service/OAuthService.php`, `getClientSecret()`).
- Não há uma visão de administração de quem vinculou o quê. `GET /social-login/accounts` se limita a quem chama, e a resposta das configurações traz só as contagens por provedor.
- Os quatro segredos dos provedores ficam criptografados no armazenamento. `GET /social-login/settings` deixa cada um em branco e acrescenta ao lado um booleano `<field>_set`, para que uma tela possa mostrar se um segredo existe sem nunca recebê-lo. As leituras de contas vinculadas retiram da mesma forma os tokens de acesso e de renovação guardados.

---
id: webhooks
title: "Webhooks do Empora: eventos e assinaturas"
sidebar_label: "Webhooks"
description: "O Empora envia uma mensagem assinada ao seu servidor quando uma licença, site, plano ou conexão de loja muda. Todos os eventos, exemplos de entrega e verificações em Node e PHP."
sidebar_position: 5
keywords:
  - empora webhooks
  - woocommerce licence webhook
  - standard webhooks php
  - verify webhook signature node
  - whsec signing secret
last_update:
  date: 2026-11-21
---

# Webhooks

**Um webhook é um endereço em um servidor seu para o qual o Empora envia uma mensagem assinada quando algo muda na sua
conta.** Uma licença é renovada, um site é desativado, um pagamento não é concluído, uma loja para de sincronizar: os
seus próprios sistemas ficam sabendo sem precisar perguntar. Cada entrega traz a licença, o site, o plano ou a conexão
como a [API](./api.md) os devolve, e nunca uma chave de licença, uma credencial de loja ou qualquer coisa sobre os seus
compradores.

Você configura os endereços na sua conta, em **Configurações, [Outros aplicativos](https://empora.aoneahsan.com/dashboard/settings?tab=apps), Webhooks**.

## Adicionar um endereço {#adding-an-address}

1. Escolha **Adicionar um endereço**.
2. Digite um endereço `https` em um servidor seu, como `https://hooks.yourstore.com/empora`.
3. Acrescente uma nota se ajudar, como *Alerta no Slack para mudanças de licença*.
4. Escolha os eventos que ele deve receber. Pelo menos um.
5. Escolha **Adicionar o endereço**. Adicionar um endereço cria um segredo de assinatura, então o Empora pede que você
   confirme que é você se o seu último login tiver mais de 10 minutos e, com a [verificação em duas etapas](./two-factor.md)
   ativada, pede também um código.

O Empora mostra o segredo de assinatura, que começa com `whsec_`, e envia um teste na hora. Copie o segredo para o seu
servidor: é com ele que o seu lado comprova que uma entrega veio do Empora. Nos 10 minutos depois do login, você pode
vê-lo de novo em **Segredo de assinatura**; depois disso, o Empora pede que você confirme primeiro.

## Endereços que o Empora recusa {#addresses-empora-refuses}

O Empora confere o endereço quando você o adiciona e de novo antes de cada envio. Ele recusa oito tipos:

| Recusado | Por quê |
|---|---|
| Qualquer coisa que não seja `https` | Cada entrega é assinada, e uma assinatura só vale alguma coisa em https |
| Um nome de usuário ou uma senha no endereço | A assinatura já prova quem enviou, então o endereço não precisa de nenhum dos dois |
| Uma porta que não seja 443 ou 8443 | O Empora não envia para outras portas |
| A própria máquina (`localhost`, `127.0.0.1`, `::1`) | Esse endereço aponta para a própria máquina, não para um servidor na internet |
| Um endereço privado, de link local, compartilhado ou de multicast | Como `10.0.0.5`, `192.168.1.20`, `169.254.169.254` ou `100.64.0.1`. Ninguém on-line consegue acessá-los |
| Um nome que só funciona dentro de uma rede | Nomes terminados em `.local`, `.internal`, `.lan`, `.home` ou `.corp` |
| Um dos endereços do próprio Empora | Qualquer coisa em `aoneahsan.com`. Aponte para um servidor seu |
| Um nome que aponta para qualquer um dos itens acima | O Empora consulta o nome e o recusa quando qualquer resposta for um desses endereços |

A última verificação também roda na hora do envio, e o Empora se conecta exatamente ao endereço que conferiu, então um
nome não tem como passar a apontar para um lugar privado entre a verificação e o envio. Formas numéricas como
`2130706433` ou `0x7f.1` são lidas como o endereço que de fato são.

Cada recusa diz qual regra foi quebrada. Um endereço no próprio domínio da sua loja WooCommerce não tem problema, desde
que seja público e use https.

## Eventos {#events}

| Evento | Enviado quando | `data` traz |
|---|---|---|
| `licence.created` | Uma licença foi adicionada à sua conta | [A licença](#licence-events) |
| `licence.renewed` | A data de vencimento de uma licença foi adiada | [A licença](#licence-events) |
| `licence.expired` | Uma licença chegou à data de vencimento | [A licença](#licence-events) |
| `licence.suspended` | Uma licença foi suspensa | [A licença](#licence-events) |
| `licence.revoked` | Uma licença foi revogada | [A licença](#licence-events) |
| `activation.activated` | Um site foi ativado em uma licença | [O site](#site-events) |
| `activation.deactivated` | Um site foi desativado | [O site](#site-events) |
| `subscription.started` | Um plano pago começou | [O plano](#plan-events) |
| `subscription.plan_changed` | Seu plano mudou | [O plano](#plan-events) |
| `subscription.renewed` | Seu plano foi renovado | [O plano](#plan-events) |
| `subscription.past_due` | Um pagamento não foi concluído | [O plano](#plan-events) |
| `subscription.canceled` | Seu plano foi cancelado | [O plano](#plan-events) |
| `connection.connected` | Uma loja foi conectada | [A conexão](#connection-events) |
| `connection.renamed` | Uma conexão foi renomeada | [A conexão](#connection-events) |
| `connection.sync_failed` | Uma loja falhou ao sincronizar três vezes seguidas | [A conexão](#connection-events) |
| `connection.disconnected` | Uma loja foi desconectada | [A conexão](#connection-events) |
| `webhook.test` | Enviado só quando você clica em **Enviar um teste**, adiciona um endereço ou ativa um de novo | [Um teste](#test-event) |

Um evento é disparado pela própria mudança, seja qual for a origem dela: o seu painel, o plugin, um
pagamento, uma chave, um assistente ou a equipe do Empora. Assim, uma mudança envia um evento, uma vez, para cada endereço que o recebe. `subscription.canceled` e o valor `status` dele são escritos
`canceled`, com um l só, exatamente como chegam; use essa grafia no seu código.

## Como é uma entrega {#what-a-delivery-looks-like}

Cada entrega é um `POST` com corpo JSON e estes cabeçalhos:

```text
POST /empora HTTP/1.1
Host: hooks.yourstore.com
Content-Type: application/json
User-Agent: Empora-Webhooks/1.0
webhook-id: msg_2Kp7vQ9xLm4TzR8wNc3bYh
webhook-timestamp: 1795252443
webhook-signature: v1,Kd3/gYx/g1NffbIUFddudPFyF9nek+pZwDttre1DASo=

{"type":"licence.renewed","timestamp":"2026-11-21T09:14:03Z","data":{"id":4182,"plan":"professional","status":"active","expires_at":"2027-11-21T09:14:03+00:00","max_sites":1,"active_sites":1,"created_at":"2025-11-21T09:12:40+00:00"}}
```

| Parte | O que traz |
|---|---|
| `webhook-id` | Um id por evento. Ele continua o mesmo em cada nova tentativa e em **Enviar de novo**, para o seu lado poder ignorar uma repetição |
| `webhook-timestamp` | Quando esta tentativa foi assinada, em segundos desde 1970 (UTC) |
| `webhook-signature` | `v1,` e um HMAC-SHA256 em base64. Nas 24 horas depois que você substitui o segredo, duas entradas separadas por um espaço |
| `type` | O nome do evento |
| `timestamp` | Quando o evento aconteceu, em UTC |
| `data` | A licença, o site, o plano ou a conexão, com os mesmos campos que a API devolve |

Isto segue o [Standard Webhooks](https://www.standardwebhooks.com), então qualquer biblioteca feita para ele verifica uma
entrega do Empora do jeito que ela chega.

## Exemplos de entregas {#sample-deliveries}

Cada exemplo é só o corpo. Os valores são ilustrativos.

### Eventos de licença {#licence-events}

`licence.created`, `licence.renewed`, `licence.expired`, `licence.suspended` e `licence.revoked` trazem a licença.

```json title="licence.created"
{"type":"licence.created","timestamp":"2026-11-21T09:12:40Z","data":{"id":4183,"plan":"business","status":"active","expires_at":"2027-11-21T09:12:40+00:00","max_sites":3,"active_sites":0,"created_at":"2026-11-21T09:12:40+00:00"}}
```

```json title="licence.renewed"
{"type":"licence.renewed","timestamp":"2026-11-21T09:14:03Z","data":{"id":4182,"plan":"professional","status":"active","expires_at":"2027-11-21T09:14:03+00:00","max_sites":1,"active_sites":1,"created_at":"2025-11-21T09:12:40+00:00"}}
```

```json title="licence.expired"
{"type":"licence.expired","timestamp":"2026-11-21T00:00:05Z","data":{"id":3977,"plan":"starter","status":"expired","expires_at":"2026-11-21T00:00:00+00:00","max_sites":1,"active_sites":1,"created_at":"2025-11-20T14:02:51+00:00"}}
```

```json title="licence.suspended"
{"type":"licence.suspended","timestamp":"2026-11-21T10:30:00Z","data":{"id":4182,"plan":"professional","status":"suspended","expires_at":"2027-11-21T09:14:03+00:00","max_sites":1,"active_sites":1,"created_at":"2025-11-21T09:12:40+00:00"}}
```

```json title="licence.revoked"
{"type":"licence.revoked","timestamp":"2026-11-21T10:31:12Z","data":{"id":4182,"plan":"professional","status":"revoked","expires_at":"2027-11-21T09:14:03+00:00","max_sites":1,"active_sites":0,"created_at":"2025-11-21T09:12:40+00:00"}}
```

### Eventos de site {#site-events}

`activation.activated` e `activation.deactivated` trazem o site. `licence_id` diz em qual licença ele está.

```json title="activation.activated"
{"type":"activation.activated","timestamp":"2026-11-21T11:20:15Z","data":{"id":9032,"licence_id":4183,"site_url":"https://wholesale.example.com","site_name":"Harbour Tea Wholesale","wp_version":"6.8.3","wc_version":"10.3.0","plugin_version":"1.0.0","is_active":true,"activated_at":"2026-11-21T11:20:15+00:00","last_validated_at":"2026-11-21T11:20:15+00:00"}}
```

```json title="activation.deactivated"
{"type":"activation.deactivated","timestamp":"2026-11-21T11:45:02Z","data":{"id":9031,"licence_id":4182,"site_url":"https://shop.example.com","site_name":"Harbour Tea Co.","wp_version":"6.8.3","wc_version":"10.3.0","plugin_version":"1.0.0","is_active":false,"activated_at":"2026-02-03T11:20:15+00:00","last_validated_at":"2026-11-21T06:00:02+00:00"}}
```

### Eventos de plano {#plan-events}

`subscription.started`, `subscription.plan_changed`, `subscription.renewed`, `subscription.past_due` e
`subscription.canceled` trazem o plano. Nunca os dados do cartão.

```json title="subscription.started"
{"type":"subscription.started","timestamp":"2026-11-21T09:10:00Z","data":{"plan":"starter","status":"active","current_period_end":"2026-12-21T09:10:00+00:00","cancel_at_period_end":false,"pending_plan":null}}
```

```json title="subscription.plan_changed"
{"type":"subscription.plan_changed","timestamp":"2026-11-21T12:00:41Z","data":{"plan":"professional","status":"active","current_period_end":"2026-12-21T09:10:00+00:00","cancel_at_period_end":false,"pending_plan":null}}
```

```json title="subscription.renewed"
{"type":"subscription.renewed","timestamp":"2026-12-21T09:10:07Z","data":{"plan":"professional","status":"active","current_period_end":"2027-01-21T09:10:00+00:00","cancel_at_period_end":false,"pending_plan":null}}
```

```json title="subscription.past_due"
{"type":"subscription.past_due","timestamp":"2027-01-21T09:11:30Z","data":{"plan":"professional","status":"past_due","current_period_end":"2027-01-21T09:10:00+00:00","cancel_at_period_end":false,"pending_plan":null}}
```

```json title="subscription.canceled"
{"type":"subscription.canceled","timestamp":"2027-01-24T09:11:30Z","data":{"plan":"professional","status":"canceled","current_period_end":"2027-01-21T09:10:00+00:00","cancel_at_period_end":false,"pending_plan":null}}
```

### Eventos de conexão {#connection-events}

`connection.connected`, `connection.renamed`, `connection.sync_failed` e `connection.disconnected` trazem a conexão de
loja. `totals` traz só números. `connection.disconnected` traz a conexão como ela estava logo antes de ser removida.

```json title="connection.connected"
{"type":"connection.connected","timestamp":"2026-11-21T13:02:19Z","data":{"id":312,"name":"Harbour Tea Wholesale","url":"https://wholesale.example.com","status":"connected","last_sync_at":null,"last_sync_status":null,"totals":null,"created_at":"2026-11-21T13:02:19+00:00"}}
```

```json title="connection.renamed"
{"type":"connection.renamed","timestamp":"2026-11-21T13:10:44Z","data":{"id":311,"name":"Harbour Tea, retail","url":"https://shop.example.com","status":"connected","last_sync_at":"2026-11-21T08:00:11+00:00","last_sync_status":"ok","totals":{"orders":12,"revenue":340.5},"created_at":"2026-03-14T16:41:09+00:00"}}
```

```json title="connection.sync_failed"
{"type":"connection.sync_failed","timestamp":"2026-11-21T14:00:09Z","data":{"id":311,"name":"Harbour Tea, retail","url":"https://shop.example.com","status":"error","last_sync_at":"2026-11-21T14:00:09+00:00","last_sync_status":"error","totals":{"orders":12,"revenue":340.5},"created_at":"2026-03-14T16:41:09+00:00"}}
```

```json title="connection.disconnected"
{"type":"connection.disconnected","timestamp":"2026-11-21T14:20:55Z","data":{"id":311,"name":"Harbour Tea, retail","url":"https://shop.example.com","status":"error","last_sync_at":"2026-11-21T14:00:09+00:00","last_sync_status":"error","totals":{"orders":12,"revenue":340.5},"created_at":"2026-03-14T16:41:09+00:00"}}
```

`connection.sync_failed` é enviado na terceira falha seguida, não em cada uma, e não volta a ser enviado até uma
sincronização dar certo e mais três falharem.

### O evento de teste {#test-event}

`webhook.test` nunca é enviado por uma mudança na sua conta. `address` é a referência do endereço para o qual ele foi
enviado.

```json title="webhook.test"
{"type":"webhook.test","timestamp":"2026-11-21T09:20:00Z","data":{"address":"wh_3fk8q2mzv7tx9pd4hc6n","message":"A test from Empora. If your server checked the signature and answered 2xx, this address works."}}
```

## Verificar a assinatura {#checking-the-signature}

Verifique cada entrega antes de agir com base nela. A assinatura é um HMAC-SHA256 de três coisas unidas por pontos: o
`webhook-id`, o `webhook-timestamp` e o corpo **exatamente como chegou**. A chave é a parte do seu segredo depois de
`whsec_`, decodificada de base64.

Três regras tornam a verificação correta:

- **Use o corpo bruto.** Interpretar o JSON e codificá-lo de novo muda os bytes, e a assinatura deixa de bater.
- **Compare em tempo constante,** e aceite a correspondência com qualquer entrada `v1`: depois que você substitui o
  segredo, chegam duas.
- **Recuse um timestamp antigo.** Cinco minutos para mais ou para menos em relação ao seu relógio é a janela usual. O
  Empora assina cada tentativa no momento em que a envia, então uma nova tentativa traz um timestamp novo.

### Node {#node}

Nenhum pacote necessário. O próprio `crypto` do Node faz o trabalho.

```js title="verify-empora.mjs"
import { createHmac, timingSafeEqual } from 'node:crypto';

/**
 * Checks one Empora delivery. `rawBody` is the request body exactly as it arrived,
 * before any JSON parsing. Returns true only for a genuine, recent delivery.
 */
export function verifyEmporaDelivery({ rawBody, headers, secret, toleranceSeconds = 300 }) {
  const id = headers['webhook-id'];
  const timestamp = headers['webhook-timestamp'];
  const signatures = headers['webhook-signature'];
  if (!id || !timestamp || !signatures) return false;

  const age = Math.abs(Math.floor(Date.now() / 1000) - Number(timestamp));
  if (!Number.isFinite(age) || age > toleranceSeconds) return false;

  const key = Buffer.from(secret.replace(/^whsec_/, ''), 'base64');
  const expected = createHmac('sha256', key)
    .update(`${id}.${timestamp}.${rawBody}`)
    .digest();

  // Two signatures arrive for 24 hours after you replace the secret: accept either.
  return signatures.split(' ').some((entry) => {
    const [version, value] = entry.split(',');
    if (version !== 'v1' || !value) return false;
    const given = Buffer.from(value, 'base64');
    return given.length === expected.length && timingSafeEqual(given, expected);
  });
}
```

Um servidor pequeno que usa essa função, com o próprio `http` do Node, para que o corpo nunca seja interpretado antes da
verificação:

```js title="server.mjs"
import { createServer } from 'node:http';
import { verifyEmporaDelivery } from './verify-empora.mjs';

createServer((req, res) => {
  const chunks = [];
  req.on('data', (chunk) => chunks.push(chunk));
  req.on('end', () => {
    const rawBody = Buffer.concat(chunks).toString('utf8');
    const ok = verifyEmporaDelivery({ rawBody, headers: req.headers, secret: process.env.EMPORA_WEBHOOK_SECRET });
    if (!ok) {
      res.writeHead(401).end();
      return;
    }
    const event = JSON.parse(rawBody);
    // Hand the event to a queue here, and answer straight away.
    res.writeHead(204).end();
  });
}).listen(8080);
```

Com o Express, leia o corpo com `express.raw({ type: 'application/json' })` nesta rota, para que `req.body` ainda seja
os bytes brutos quando você fizer a verificação.

### PHP {#php}

PHP 8.1 puro, sem nada para instalar:

```php title="verify-empora.php"
<?php
/**
 * Checks one Empora delivery. $raw_body is the request body exactly as it arrived,
 * before json_decode(). Returns true only for a genuine, recent delivery.
 */
function empora_verify_delivery(string $raw_body, string $id, string $timestamp, string $signatures, string $secret, int $tolerance = 300): bool
{
    if ($id === '' || $signatures === '' || ! ctype_digit($timestamp)) {
        return false;
    }
    if (abs(time() - (int) $timestamp) > $tolerance) {
        return false;
    }

    $key = base64_decode(preg_replace('/^whsec_/', '', $secret), true);
    if ($key === false) {
        return false;
    }
    $expected = base64_encode(hash_hmac('sha256', $id . '.' . $timestamp . '.' . $raw_body, $key, true));

    // Two signatures arrive for 24 hours after you replace the secret: accept either.
    foreach (explode(' ', $signatures) as $entry) {
        [$version, $value] = array_pad(explode(',', $entry, 2), 2, '');
        if ($version === 'v1' && hash_equals($expected, $value)) {
            return true;
        }
    }

    return false;
}
```

Em um endpoint PHP independente, leia o corpo com `file_get_contents('php://input')` e os cabeçalhos em
`$_SERVER['HTTP_WEBHOOK_ID']`, `$_SERVER['HTTP_WEBHOOK_TIMESTAMP']` e `$_SERVER['HTTP_WEBHOOK_SIGNATURE']`.

### No seu site WordPress {#on-wordpress}

Se quem recebe é o seu site WooCommerce, um plugin pequeno ou o `functions.php` do seu tema pode registrar uma rota REST
para isso. `WP_REST_Request::get_body()` devolve o corpo bruto, que é o que a verificação precisa. Guarde o segredo no
`wp-config.php`, não no banco de dados.

```php title="empora-webhook-receiver.php"
<?php
/**
 * Plugin Name: Empora webhook receiver
 * Description: Receives signed deliveries from Empora at /wp-json/empora-hooks/v1/receive.
 */

// In wp-config.php: define( 'EMPORA_WEBHOOK_SECRET', 'whsec_…' );

require_once __DIR__ . '/verify-empora.php';

add_action( 'rest_api_init', function () {
    register_rest_route( 'empora-hooks/v1', '/receive', array(
        'methods'             => 'POST',
        'permission_callback' => function ( WP_REST_Request $request ) {
            return empora_verify_delivery(
                $request->get_body(),
                (string) $request->get_header( 'webhook-id' ),
                (string) $request->get_header( 'webhook-timestamp' ),
                (string) $request->get_header( 'webhook-signature' ),
                (string) EMPORA_WEBHOOK_SECRET
            );
        },
        'callback'            => function ( WP_REST_Request $request ) {
            $event = json_decode( $request->get_body(), true );
            // Remember $request->get_header( 'webhook-id' ) and skip one you have seen.
            // Schedule the slow work, for example with as_enqueue_async_action(), and answer at once.
            return new WP_REST_Response( null, 204 );
        },
    ) );
} );
```

O endereço a adicionar no Empora fica então `https://yourstore.com/wp-json/empora-hooks/v1/receive`. Uma assinatura
recusada recebe `401` do WordPress, o que o Empora conta como falha e tenta de novo.

### Teste a sua verificação com esta entrega {#test-vector}

Antes de apontar um endereço real para o seu código, rode-o com esta entrega. O segredo abaixo é um exemplo feito para
esta página e não assina mais nada.

| Entrada | Valor |
|---|---|
| Segredo | `whsec_ZW1wb3JhLWRvY3MtZXhhbXBsZS1ub3QtYS1zZWNyZXQ=` |
| `webhook-id` | `msg_2Kp7vQ9xLm4TzR8wNc3bYh` |
| `webhook-timestamp` | `1795252443` |
| Corpo | o corpo de `licence.renewed` em [Como é uma entrega](#what-a-delivery-looks-like), exatamente, sem quebra de linha no final |
| `webhook-signature` esperado | `v1,Kd3/gYx/g1NffbIUFddudPFyF9nek+pZwDttre1DASo=` |

A sua verificação deve aceitá-la depois que você ampliar a janela de tempo para deixar passar um timestamp de 2026, e
recusá-la quando um caractere do corpo mudar. O valor foi gerado pelo próprio código de assinatura do Empora, e as duas
verificações desta página o aceitam.

## Responder a uma entrega {#answering-a-delivery}

Responda com qualquer `2xx` em até 10 segundos. Faça o trabalho demorado depois, a partir de uma fila, porque o Empora
não espera mais do que isso.

- Um `3xx` conta como falha. Redirecionamentos nunca são seguidos, então dê ao Empora o endereço final.
- O Empora guarda só o status e os primeiros 4 KB da sua resposta para o registro de entregas, nunca os cabeçalhos.
- `410 Gone` desativa o endereço na hora. Use quando o endereço for aposentado de vez.

## Novas tentativas e desativação {#retries}

Uma entrega que falha é tentada de novo depois de 5 segundos, 5 minutos, 30 minutos, 2 horas, 5 horas e duas vezes
depois de 10 horas: oito tentativas ao todo. Cada nova tentativa traz o mesmo `webhook-id`.

Quando um endereço falha por 5 dias seguidos, o Empora o desativa e manda um e-mail para você com a última resposta
dele. Nada mais é enviado para ele depois disso. Escolha **Ativar** quando ele voltar a responder: o Empora envia um
teste antes, e o endereço continua desativado a não ser que o teste receba um `2xx`.

## Pausar, testar, enviar de novo {#pause-test-send-again}

- **Pausar** interrompe as entregas para um endereço sem removê-lo. Os eventos disparados enquanto ele está pausado
  esperam nas entregas dele e saem, dos mais antigos para os mais recentes, quando você o ativa de novo (o Empora envia
  um teste antes). Eventos mais antigos que o registro de 30 dias não são guardados. Um endereço que o Empora
  **desativou** depois de falhas não acumula eventos: eles aparecem na lista como não enviados, e **Enviar de novo**
  envia qualquer um deles.
- **Enviar um teste** envia um evento `webhook.test` para o endereço, seja qual for o estado dele. A resposta aparece em
  **Entregas**.
- **Entregas** lista o que foi para um endereço nos últimos 30 dias: o evento, quando, a resposta, quantas tentativas e
  a próxima tentativa. **Enviar de novo** envia um evento outra vez, com o mesmo `webhook-id` e uma nova série de
  tentativas.
- **Remover** apaga o endereço. Nada mais vai para ele.

Mudar a URL ou os eventos de um endereço mantém o segredo de assinatura dele.

## Substituir o segredo de assinatura {#replacing-the-secret}

**Substituir o segredo** cria um novo. Nas 24 horas seguintes, cada entrega leva duas assinaturas, uma de cada segredo,
para você trocar o segredo no seu servidor sem perder nenhuma entrega. Depois de 24 horas, só o novo assina. Substituir
exige a mesma confirmação que mostrar o segredo.

## Quantos endereços você pode ter {#how-many-addresses}

O Free permite 3 endereços de webhook, o Starter, o Professional e o Business permitem 20, e o Enterprise permite 40.
Endereços pausados e desativados contam; remover um libera a vaga dele.

---
id: webhooks
title: "Webhooks"
description: "Faites envoyer par Empora un message signé à l’un de vos serveurs quand une licence, un site, une formule ou une connexion de boutique change, avec chaque événement, des exemples de livraisons et la vérification des signatures en Node et en PHP."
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

**Un webhook est une adresse sur l’un de vos serveurs, à laquelle Empora envoie un message signé quand quelque chose
change sur votre compte.** Une licence se renouvelle, un site est désactivé, un paiement ne passe pas, une boutique
cesse de se synchroniser : vos propres systèmes en sont informés sans rien demander. Chaque livraison contient la
licence, le site, la formule ou la connexion tels que l’[API](./api.md) les renvoie, et jamais une clé de licence, un
identifiant de boutique ou quoi que ce soit sur vos clients.

Vous configurez les adresses dans votre compte, sous **Paramètres, [Autres applications](https://empora.aoneahsan.com/dashboard/settings?tab=apps), Webhooks**.

## Ajouter une adresse {#adding-an-address}

1. Choisissez **Ajouter une adresse**.
2. Saisissez une adresse `https` sur l’un de vos serveurs, comme `https://hooks.yourstore.com/empora`.
3. Ajoutez une note si c’est utile, comme *Alerte Slack pour les changements de licence*.
4. Choisissez les événements qu’elle doit recevoir. Au moins un.
5. Choisissez **Ajouter l’adresse**. Ajouter une adresse crée un secret de signature : Empora vous demande donc de
   confirmer que c’est bien vous si votre dernière connexion date de plus de 10 minutes et, avec la
   [double authentification](./two-factor.md) activée, un code en plus.

Empora affiche le secret de signature, qui commence par `whsec_`, et envoie aussitôt un test. Copiez le secret sur
votre serveur : c’est ainsi que votre côté prouve qu’une livraison vient d’Empora. Dans les 10 minutes qui suivent
votre connexion, vous pouvez le revoir avec **Secret de signature** ; ensuite, Empora vous demande d’abord de
confirmer.

## Les adresses qu’Empora refuse {#addresses-empora-refuses}

Empora vérifie l’adresse quand vous l’ajoutez, puis de nouveau avant chaque envoi. Il en refuse huit sortes :

| Refusé | Pourquoi |
|---|---|
| Tout ce qui n’est pas en `https` | Chaque livraison est signée, et une signature n’a de valeur qu’en https |
| Un nom d’utilisateur ou un mot de passe dans l’adresse | La signature prouve déjà l’expéditeur : l’adresse n’en a donc pas besoin |
| Un port autre que 443 ou 8443 | Empora n’envoie vers aucun autre port |
| La machine elle-même (`localhost`, `127.0.0.1`, `::1`) | Cette adresse désigne la machine elle-même, pas un serveur sur internet |
| Une adresse privée, de liaison locale, partagée ou de multidiffusion | Comme `10.0.0.5`, `192.168.1.20`, `169.254.169.254` ou `100.64.0.1`. Personne ne peut les joindre en ligne |
| Un nom qui ne fonctionne qu’à l’intérieur d’un réseau | Les noms qui se terminent par `.local`, `.internal`, `.lan`, `.home` ou `.corp` |
| L’une des adresses d’Empora | Tout ce qui se trouve sur `aoneahsan.com`. Pointez-la vers l’un de vos serveurs |
| Un nom qui pointe vers l’un des cas ci-dessus | Empora résout le nom et le refuse si l’une des réponses figure parmi ces adresses |

Cette dernière vérification a aussi lieu au moment de l’envoi, et Empora se connecte exactement à l’adresse qu’il a
vérifiée : un nom ne peut donc pas être redirigé vers une adresse privée entre la vérification et l’envoi. Les formes
numériques comme `2130706433` ou `0x7f.1` sont lues comme l’adresse qu’elles représentent.

Chaque refus indique la règle qui n’est pas respectée. Une adresse sur le propre domaine de votre boutique WooCommerce
convient, du moment qu’elle est publique et en https.

## Événements {#events}

| Événement | Envoyé quand | `data` contient |
|---|---|---|
| `licence.created` | Une licence a été ajoutée à votre compte | [La licence](#licence-events) |
| `licence.renewed` | La date d’expiration d’une licence a été repoussée | [La licence](#licence-events) |
| `licence.expired` | Une licence a atteint sa date d’expiration | [La licence](#licence-events) |
| `licence.suspended` | Une licence a été suspendue | [La licence](#licence-events) |
| `licence.revoked` | Une licence a été révoquée | [La licence](#licence-events) |
| `activation.activated` | Un site a été activé sur une licence | [Le site](#site-events) |
| `activation.deactivated` | Un site a été désactivé | [Le site](#site-events) |
| `subscription.started` | Une formule payante a commencé | [La formule](#plan-events) |
| `subscription.plan_changed` | Votre formule a changé | [La formule](#plan-events) |
| `subscription.renewed` | Votre formule a été renouvelée | [La formule](#plan-events) |
| `subscription.past_due` | Un paiement n’est pas passé | [La formule](#plan-events) |
| `subscription.canceled` | Votre formule a été annulée | [La formule](#plan-events) |
| `connection.connected` | Une boutique a été connectée | [La connexion](#connection-events) |
| `connection.renamed` | Une connexion a été renommée | [La connexion](#connection-events) |
| `connection.sync_failed` | Une boutique n’a pas pu se synchroniser trois fois de suite | [La connexion](#connection-events) |
| `connection.disconnected` | Une boutique a été déconnectée | [La connexion](#connection-events) |
| `webhook.test` | Envoyé uniquement quand vous appuyez sur **Envoyer un test**, ajoutez une adresse ou en réactivez une | [Un test](#test-event) |

Un événement naît du changement lui-même, quelle que soit la façon dont il s’est produit : votre tableau de bord,
l’extension, un paiement, une clé, un assistant ou l’équipe Empora. Un changement envoie donc un seul événement, une
seule fois, à chaque adresse qui l’écoute. `subscription.canceled` et sa valeur `status` s’écrivent `canceled`, avec
un seul l, exactement comme ils arrivent ; reprenez cette orthographe dans votre code.

## À quoi ressemble une livraison {#what-a-delivery-looks-like}

Chaque livraison est un `POST` avec un corps JSON et ces en-têtes :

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

| Élément | Contient |
|---|---|
| `webhook-id` | Un identifiant par événement. Il reste le même à chaque nouvelle tentative et avec **Renvoyer** : votre côté peut donc ignorer un doublon |
| `webhook-timestamp` | Le moment où cette tentative a été signée, en secondes depuis 1970 (UTC) |
| `webhook-signature` | `v1,` suivi d’un HMAC-SHA256 en base64. Pendant les 24 heures qui suivent le remplacement du secret, deux entrées séparées par un espace |
| `type` | Le nom de l’événement |
| `timestamp` | Le moment où l’événement s’est produit, en UTC |
| `data` | La licence, le site, la formule ou la connexion, avec les mêmes champs que ceux que renvoie l’API |

Ce format suit [Standard Webhooks](https://www.standardwebhooks.com) : toute bibliothèque écrite pour ce standard
vérifie donc une livraison Empora telle quelle.

## Exemples de livraisons {#sample-deliveries}

Chaque exemple ne montre que le corps. Les valeurs sont données à titre d’exemple.

### Événements de licence {#licence-events}

`licence.created`, `licence.renewed`, `licence.expired`, `licence.suspended` et `licence.revoked` contiennent la
licence.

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

### Événements de site {#site-events}

`activation.activated` et `activation.deactivated` contiennent le site. `licence_id` indique sur quelle licence il se
trouve.

```json title="activation.activated"
{"type":"activation.activated","timestamp":"2026-11-21T11:20:15Z","data":{"id":9032,"licence_id":4183,"site_url":"https://wholesale.example.com","site_name":"Harbour Tea Wholesale","wp_version":"6.8.3","wc_version":"10.3.0","plugin_version":"1.0.0","is_active":true,"activated_at":"2026-11-21T11:20:15+00:00","last_validated_at":"2026-11-21T11:20:15+00:00"}}
```

```json title="activation.deactivated"
{"type":"activation.deactivated","timestamp":"2026-11-21T11:45:02Z","data":{"id":9031,"licence_id":4182,"site_url":"https://shop.example.com","site_name":"Harbour Tea Co.","wp_version":"6.8.3","wc_version":"10.3.0","plugin_version":"1.0.0","is_active":false,"activated_at":"2026-02-03T11:20:15+00:00","last_validated_at":"2026-11-21T06:00:02+00:00"}}
```

### Événements de formule {#plan-events}

`subscription.started`, `subscription.plan_changed`, `subscription.renewed`, `subscription.past_due` et
`subscription.canceled` contiennent la formule. Jamais de données de carte.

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

### Événements de connexion {#connection-events}

`connection.connected`, `connection.renamed`, `connection.sync_failed` et `connection.disconnected` contiennent la
connexion de boutique. `totals` ne contient que des nombres. `connection.disconnected` contient la connexion telle
qu’elle était juste avant de disparaître.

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

`connection.sync_failed` est envoyé au troisième échec d’affilée, pas à chaque échec, et pas de nouveau tant qu’une
synchronisation n’a pas réussi et que trois autres n’ont pas échoué.

### L’événement de test {#test-event}

`webhook.test` n’est jamais envoyé à la suite d’un changement sur votre compte. `address` est la référence de
l’adresse à laquelle il a été envoyé.

```json title="webhook.test"
{"type":"webhook.test","timestamp":"2026-11-21T09:20:00Z","data":{"address":"wh_3fk8q2mzv7tx9pd4hc6n","message":"A test from Empora. If your server checked the signature and answered 2xx, this address works."}}
```

## Vérifier la signature {#checking-the-signature}

Vérifiez chaque livraison avant d’agir. La signature est un HMAC-SHA256 de trois éléments joints par des points : le
`webhook-id`, le `webhook-timestamp`, et le corps **exactement tel qu’il est arrivé**. La clé est la partie de votre
secret qui suit `whsec_`, décodée depuis le base64.

Trois règles rendent une vérification correcte :

- **Utilisez le corps brut.** Analyser le JSON puis l’encoder de nouveau change les octets, et la signature ne
  correspond plus.
- **Comparez en temps constant,** et acceptez une correspondance avec n’importe quelle entrée `v1` : après le
  remplacement du secret, il en arrive deux.
- **Refusez un horodatage trop ancien.** Cinq minutes de part et d’autre de votre horloge, c’est la fenêtre habituelle.
  Empora signe chaque tentative au moment de l’envoyer : une nouvelle tentative porte donc un horodatage récent.

### Node {#node}

Aucun paquet nécessaire. Le module `crypto` de Node fait le travail.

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

Un petit serveur qui l’utilise, avec le module `http` de Node, pour que le corps ne soit jamais analysé avant la
vérification :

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

Avec Express, lisez le corps avec `express.raw({ type: 'application/json' })` sur cette route, pour que `req.body`
contienne encore les octets bruts au moment de la vérification.

### PHP {#php}

Du PHP 8.1 simple, rien à installer :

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

Sur un point de terminaison PHP autonome, lisez le corps avec `file_get_contents('php://input')` et les en-têtes
depuis `$_SERVER['HTTP_WEBHOOK_ID']`, `$_SERVER['HTTP_WEBHOOK_TIMESTAMP']` et `$_SERVER['HTTP_WEBHOOK_SIGNATURE']`.

### Sur votre site WordPress {#on-wordpress}

Si le destinataire est votre site WooCommerce, une petite extension ou le `functions.php` de votre thème peut lui
enregistrer une route REST. `WP_REST_Request::get_body()` renvoie le corps brut, ce dont la vérification a besoin.
Gardez le secret dans `wp-config.php`, pas dans la base de données.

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

L’adresse à ajouter dans Empora est alors `https://yourstore.com/wp-json/empora-hooks/v1/receive`. Une signature
refusée obtient une réponse `401` de WordPress, qu’Empora compte comme un échec, avant de réessayer.

### Testez votre vérification sur cette livraison {#test-vector}

Avant de diriger une vraie adresse vers votre code, testez-le sur cette livraison. Le secret ci-dessous est un exemple
créé pour cette page, et il ne signe rien d’autre.

| Entrée | Valeur |
|---|---|
| Secret | `whsec_ZW1wb3JhLWRvY3MtZXhhbXBsZS1ub3QtYS1zZWNyZXQ=` |
| `webhook-id` | `msg_2Kp7vQ9xLm4TzR8wNc3bYh` |
| `webhook-timestamp` | `1795252443` |
| Corps | le corps `licence.renewed` de [À quoi ressemble une livraison](#what-a-delivery-looks-like), à l’identique, sans retour à la ligne final |
| `webhook-signature` attendu | `v1,Kd3/gYx/g1NffbIUFddudPFyF9nek+pZwDttre1DASo=` |

Votre vérification doit l’accepter une fois la fenêtre de temps élargie pour laisser passer un horodatage de 2026, et
la refuser dès qu’un caractère du corps change. La valeur a été produite par le code de signature d’Empora lui-même,
et les deux vérifications de cette page l’acceptent.

## Répondre à une livraison {#answering-a-delivery}

Répondez avec n’importe quel `2xx` dans les 10 secondes. Faites le travail long ensuite, depuis une file d’attente, car
Empora n’attend pas davantage.

- Un `3xx` compte comme un échec. Les redirections ne sont jamais suivies : donnez donc à Empora l’adresse finale.
- Empora ne conserve que le statut et les 4 premiers Ko de votre réponse pour le journal des livraisons, jamais ses
  en-têtes.
- `410 Gone` désactive l’adresse immédiatement. Utilisez-le quand l’adresse est retirée pour de bon.

## Nouvelles tentatives et désactivation {#retries}

Une livraison qui échoue est retentée après 5 secondes, 5 minutes, 30 minutes, 2 heures, 5 heures et deux fois après
10 heures : huit tentatives en tout. Chaque nouvelle tentative porte le même `webhook-id`.

Quand une adresse a échoué pendant 5 jours d’affilée, Empora la désactive et vous écrit en indiquant sa dernière
réponse. Plus rien ne lui est envoyé ensuite. Choisissez **Activer** quand elle répond de nouveau : Empora envoie
d’abord un test, et l’adresse reste désactivée si le test n’obtient pas de `2xx`.

## Mettre en pause, tester, renvoyer {#pause-test-send-again}

- **Mettre en pause** arrête les livraisons vers une adresse sans la supprimer. Les événements survenus pendant la
  pause attendent dans ses livraisons, et partent du plus ancien au plus récent quand vous la réactivez (Empora envoie
  d’abord un test). Les événements plus anciens que le journal de 30 jours ne sont pas conservés. Une adresse
  qu’Empora a **désactivée** après des échecs ne collecte pas d’événements : ils sont listés comme ignorés, et
  **Renvoyer** envoie n’importe lequel d’entre eux.
- **Envoyer un test** envoie un événement `webhook.test` à l’adresse, quel que soit son état. Sa réponse s’affiche sous
  **Livraisons**.
- **Livraisons** liste ce qui est parti vers une adresse au cours des 30 derniers jours : l’événement, le moment, la
  réponse, le nombre de tentatives et la prochaine tentative. **Renvoyer** envoie de nouveau un événement avec le même
  `webhook-id` et une nouvelle série de tentatives.
- **Supprimer** efface l’adresse. Plus rien ne lui est envoyé.

Modifier l’URL ou les événements d’une adresse conserve son secret de signature.

## Remplacer le secret de signature {#replacing-the-secret}

**Remplacer le secret** en crée un nouveau. Pendant les 24 heures suivantes, chaque livraison porte deux signatures,
une par secret : vous pouvez donc changer le secret sur votre serveur sans manquer une livraison. Après 24 heures,
seul le nouveau signe. Le remplacement demande la même confirmation que l’affichage.

## Combien d’adresses vous pouvez avoir {#how-many-addresses}

La formule Free permet 3 adresses de webhook, les formules Starter, Professional et Business en permettent 20, et
Enterprise 40. Les adresses en pause et désactivées comptent ; en supprimer une libère sa place.

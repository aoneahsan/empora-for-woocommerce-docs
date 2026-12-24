---
id: access-keys
title: "Clés d’accès Empora et leurs autorisations"
sidebar_label: "Clés d’accès"
description: "Créez une clé d’accès Empora qui ne lit que les parties de votre compte que vous cochez, réaffichez-la, modifiez-la ou supprimez-la, et quittez les anciennes clés qui ouvrent tout."
sidebar_position: 2
keywords:
  - empora access key
  - em_pat key
  - empora api key
  - replace older key
last_update:
  date: 2026-11-21
---

# Clés d’accès

**Une clé d’accès permet à l’un de vos scripts d’appeler l’[API Empora](./api.md) en votre nom, uniquement pour les parties que vous cochez.**
Elle commence par `em_pat_`, ne fonctionne qu’avec l’API à l’adresse `https://empora-api.aoneahsan.com/api/v1`, et ce
n’est pas votre clé de licence : la clé de licence va dans l’extension de votre boutique, une clé d’accès jamais.

Vous gérez les clés dans votre compte, sous **Paramètres, [Autres applications](https://empora.aoneahsan.com/dashboard/settings?tab=apps), Clés d’accès**.

## Créer une clé {#making-a-key}

1. Choisissez **Créer une clé**.
2. Donnez-lui un nom qui dit qui l’utilise, comme *Tableau des ventes mensuelles*. Ce nom apparaît dans la liste, dans
   l’e-mail qu’envoie Empora, et comme auteur d’une demande de suppression faite avec cette clé.
3. Cochez ce à quoi elle peut accéder. Ne cochez que ce dont l’application a besoin : vous ne pourrez pas élargir une
   clé plus tard, et une clé qui a besoin de plus est donc une nouvelle clé.
4. Choisissez quand elle expire : **30 jours**, **90 jours**, **365 jours** ou **Jamais**.
5. Choisissez **Créer la clé**. Si votre dernière connexion Google date de plus de 10 minutes, Empora vous demande
   d’abord de confirmer que c’est bien vous et, avec la [double authentification](./two-factor.md) activée, vous
   demande aussi un code de votre téléphone.

La clé s’affiche en entier. C’est la seule fois où Empora l’affiche sans rien demander ; copiez-la dans l’application
qui en a besoin. Empora vous envoie un e-mail pour signaler qu’une clé a été créée, avec son nom, ce à quoi elle
accède et sa date d’expiration.

Une clé se compose de `em_pat_`, puis de 40 lettres et chiffres, puis de `_` et d’un code de contrôle de six
caractères. Ce code permet à un scanner de secrets de distinguer une vraie clé Empora de quelque chose qui y ressemble
seulement. Empora conserve une empreinte pour retrouver la clé, et une copie scellée pour **Réafficher** ; la clé en
clair n’est jamais écrite sur le serveur.

## Ce à quoi donne accès chaque case {#what-each-tick-reaches}

| Case | Portée | Ce qu’elle permet |
|---|---|---|
| Licences, Lecture | `licences:read` | Lire vos licences : formule, statut, expiration et nombre de sites permis par chacune |
| Sites, Lecture | `sites:read` | Lire les sites sur lesquels chaque licence est activée |
| Sites, Désactiver un site | `sites:write` | Désactiver un site sur l’une de vos licences |
| Formule et facturation, Lecture | `plan:read` | Lire votre formule et sa date de renouvellement |
| Connexions de boutique, Lecture | `stores:read` | Lire vos connexions de boutique : nom, adresse, dernière synchronisation et totaux |
| Connexions de boutique, Renommer une connexion | `stores:write` | Renommer une connexion de boutique |
| Connexions de boutique, Déconnecter une boutique | `stores:delete` | Demander à déconnecter une boutique. Rien ne se passe tant que vous ne dites pas oui sur Empora |

Une partie qu’une clé peut modifier est aussi une partie qu’elle lit : cocher **Désactiver un site** donne donc aussi
`sites:read` à la clé. **Déconnecter une boutique** reste décoché tant que vous ne le cochez pas, et même alors la clé
ne fait que demander : Empora répond par un lien qui vous est destiné, et la boutique reste connectée tant que vous
n’avez pas dit oui sur ce lien, dans les 10 minutes.

## Quand une clé expire {#when-a-key-expires}

**Jamais** n’est permis que pour une clé qui lit. Une clé qui peut modifier quoi que ce soit expire toujours, et
Empora lui refuse **Jamais** en affichant *« Une clé qui peut modifier des choses ne peut pas être réglée pour ne jamais expirer. Réglée sur 365 jours. »*

Sept jours avant l’expiration d’une clé, Empora vous écrit une fois, avec son nom, ce à quoi elle accède et la date à
laquelle elle cesse de fonctionner. Pendant ses 7 derniers jours, la liste indique aussi combien de jours il lui reste.
Une fois la clé expirée, chaque appel fait avec elle reçoit une réponse `401`, et elle reste dans la liste avec la
mention **Expirée** jusqu’à ce que vous la supprimiez. Une clé expirée ne peut pas être réactivée, et **Remplacer**
garde la même date d’expiration : créez plutôt une nouvelle clé.

## Réafficher une clé {#showing-a-key-again}

**Réafficher** remet la clé complète à l’écran. Empora ne le permet que dans les 10 minutes qui suivent une connexion
Google et, avec la double authentification activée, seulement après un code de votre téléphone lors de cette
connexion. Empora enregistre chaque affichage d’une clé.

## Remplacer une clé {#replacing-a-key}

**Remplacer** crée une nouvelle clé avec le même nom, la même portée et la même date d’expiration. L’ancienne clé
cesse de fonctionner dès que la nouvelle est créée : tenez l’application prête à recevoir la nouvelle clé avant de
choisir **Créer la nouvelle clé**.

## Supprimer une clé {#removing-a-key}

**Supprimer** efface la clé immédiatement. Tout ce qui l’utilise encore reçoit une réponse `401` dès son appel
suivant. Supprimer une clé ne change rien d’autre sur votre compte.

## Vérifier ce qu’une clé peut faire {#checking-what-a-key-can-do}

`GET /account` répond avec votre nom, votre formule, les portées que détient la clé et l’utilisation du jour par
rapport aux limites de votre formule. N’importe quelle clé peut l’appeler, quoi qu’on lui ait donné.

```bash
curl -s https://empora-api.aoneahsan.com/api/v1/account \
  -H "Authorization: Bearer $EMPORA_KEY"
```

```json
{
  "success": true,
  "data": {
    "name": "Amira Haddad",
    "plan": "professional",
    "scopes": ["licences:read", "sites:read", "sites:write"],
    "usage": {
      "maxAccessKeys": { "used": 2, "limit": 25 },
      "maxApiRequestsPerDay": { "used": 318, "limit": 50000 },
      "maxWebhookEndpoints": { "used": 1, "limit": 20 },
      "maxAssistantConnections": { "used": 1, "limit": 10 }
    }
  }
}
```

Un champ `limit` à `-1` signifie que votre formule ne fixe aucune limite pour cette ligne.

## Passer des anciennes clés aux nouvelles {#moving-from-older-keys}

Les clés créées avant que les clés aient une portée propre sont listées sous **Anciennes clés**. Chacune accède à tout
ce à quoi votre compte accède, et aucune ne peut être réaffichée, car Empora n’en a jamais gardé de copie qu’il
pourrait afficher.

Vous pouvez faire deux choses avec chacune :

- **Remplacer** demande à quoi la nouvelle clé doit accéder et quand elle expire, puis crée une clé `em_pat_` qui
  porte le nom de l’ancienne. L’ancienne clé cesse de fonctionner dès que la nouvelle est créée. Remplacer une
  ancienne clé ne demande aucune place libre dans la limite de clés d’accès de votre formule, puisqu’une clé part
  quand l’autre arrive.
- **Supprimer** l’efface. Tout ce qui l’utilise encore reçoit une réponse `401`.

Tant que vous n’avez fait ni l’un ni l’autre, une ancienne clé fonctionne toujours avec l’API et accède toujours à
chaque partie. Avec la double authentification activée, une ancienne clé ne fonctionne que si la connexion qui l’a
créée a aussi passé le code, comme pour le tableau de bord. Une clé créée par une connexion où aucun code n’a été
saisi reçoit une réponse `401`.

L’ancienne clé qui appartient au navigateur que vous utilisez en ce moment est la connexion elle-même : elle ne peut
donc être ni remplacée ni supprimée depuis cette liste. **Se déconnecter partout ailleurs**, dans
[Sécurité](./two-factor.md#recent-sign-ins), met fin d’un coup à toutes les autres.

## Combien de clés vous pouvez avoir {#how-many-you-can-have}

La formule Free permet 5 clés d’accès, les formules Starter, Professional et Business en permettent 25, et
Enterprise 50. Les anciennes clés comptent aussi ; une clé expirée, non. Quand toutes sont utilisées, Empora le
signale et ne crée aucune nouvelle clé tant que vous n’en supprimez pas une.
Le tableau complet se trouve dans [Les limites de chaque formule](./index.md#limits-on-each-plan).

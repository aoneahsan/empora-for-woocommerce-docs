---
id: move-to-the-new-api-address
title: "Passer à la nouvelle adresse de l’API"
sidebar_label: "Nouvelle adresse de l’API"
description: "L’API Empora est désormais à l’adresse api.emporacommerce.com. L’ancienne répond toujours. Ce qu’il faut changer sur vos boutiques, scripts et assistants, et quand."
sidebar_position: 8
keywords:
  - empora api address
  - empora-api.aoneahsan.com
  - api.emporacommerce.com
last_update:
  date: 2026-12-24
---

# Passer à la nouvelle adresse de l’API

**Le 24 décembre 2026, l’API Empora est passée à `https://api.emporacommerce.com`.** L’adresse précédente, `https://empora-api.aoneahsan.com`, répond toujours à chaque requête : une boutique configurée le mois dernier conserve aujourd’hui sa licence et ses mises à jour.

Nous comptons couper l’ancienne adresse un jour. Cela n’arrivera qu’après un mois entier sans aucune utilisation. D’ici là, votre tableau de bord vous signale si l’un de vos outils l’utilise encore.

## Ce qui change {#what-changes}

| Où elle sert | Ancienne adresse | Nouvelle adresse |
|---|---|---|
| L’API | `https://empora-api.aoneahsan.com/api/v1` | `https://api.emporacommerce.com/api/v1` |
| Assistants (MCP) | `https://empora-api.aoneahsan.com/mcp` | `https://api.emporacommerce.com/mcp` |
| Les vérifications de licence et de mise à jour de l’extension | `https://empora-api.aoneahsan.com/api` | `https://api.emporacommerce.com/api` |

Les clés de licence, les clés d’accès et les secrets de webhook restent les mêmes. Les webhooks ne changent pas non plus : c’est Empora qui vous appelle, et chaque message est signé de la même façon.

## Vos boutiques {#stores}

Mettez à jour l’extension Empora. La version qui suit la 1.0.0 utilise d’elle-même la nouvelle adresse, et il n’y a rien à saisir. Si votre `wp-config.php` définit `AIOWC_LICENSE_API_URL`, remplacez sa valeur par `https://api.emporacommerce.com/api`.

Un pare-feu qui fonctionne par liste d’adresses autorisées doit inclure `api.emporacommerce.com`. Gardez l’ancienne dans la liste jusqu’à ce que toutes les boutiques soient à jour.

## Vos scripts {#scripts}

Changez l’adresse et gardez la clé :

```bash
curl https://api.emporacommerce.com/api/v1/licences \
  -H "Authorization: Bearer $EMPORA_KEY"
```

## Vos assistants {#assistants}

Déconnectez Empora dans Claude, ChatGPT, Claude Code ou Cursor, puis reconnectez-le avec `https://api.emporacommerce.com/mcp`. La page [Assistants](./assistants.md#connecting) donne les étapes pour chacun.

## Comment savoir si cela a fonctionné ? {#check}

Chaque réponse de l’ancienne adresse porte un en-tête `Deprecation`, et un en-tête `Link` avec le même chemin à la nouvelle. La nouvelle adresse n’envoie ni l’un ni l’autre. L’avis de votre tableau de bord disparaît 30 jours après la dernière requête à l’ancienne adresse.

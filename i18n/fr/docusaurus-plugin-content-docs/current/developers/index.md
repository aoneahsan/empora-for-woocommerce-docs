---
id: index
title: "Empora pour les développeurs"
sidebar_label: "Vue d’ensemble"
description: "Accédez à vos licences Empora, à vos activations de sites, à votre formule et à vos connexions de boutique depuis un script, Claude ou ChatGPT, ou l’un de vos serveurs, avec la connexion à double authentification pour protéger le compte."
slug: /developers
sidebar_position: 1
keywords:
  - empora api
  - empora mcp server
  - empora webhooks
  - woocommerce licence api
  - empora access key
last_update:
  date: 2026-11-21
---

# Empora pour les développeurs

**Votre compte Empora est accessible aux outils que vous connectez vous-même :** un script ou un tableur muni d’une clé
d’accès, un assistant comme Claude ou ChatGPT, ou l’un de vos serveurs, prévenu de chaque changement par un webhook.
Vous configurez les trois dans votre compte, sous **Paramètres, [Autres applications](https://empora.aoneahsan.com/dashboard/settings?tab=apps)**,
avec toutes les formules, Free compris.

Chacun n’accède qu’aux parties que vous cochez, et seulement à votre propre compte. Aucun n’atteint votre boutique
elle-même : vos clients, vos commandes et vos produits restent dans votre propre base de données WordPress, et rien de
tout ceci n’y change quoi que ce soit.

## Trois portes d’entrée {#three-ways-in}

| Vous voulez | Utilisez | Page |
|---|---|---|
| Lire vos licences et vos connexions de boutique depuis un script, un tableur ou un rapport | Une clé d’accès et l’API | [Clés d’accès](./access-keys.md), [L’API](./api.md) |
| Confier vos licences et vos connexions à Claude, ChatGPT, Claude Code ou Cursor | L’adresse d’Empora pour les assistants | [Assistants](./assistants.md) |
| Prévenir vos propres systèmes quand une licence, un site, une formule ou une connexion change | Une adresse de webhook | [Webhooks](./webhooks.md) |

Tous trois agissent en votre nom. Une clé ou un assistant ne peut jamais faire plus que ce que vous pourriez faire
vous-même dans le compte, et fait généralement moins, car il n’obtient que ce que vous cochez.

## Ce à quoi une application externe peut accéder {#what-an-outside-app-can-reach}

Quatre parties de votre compte, chacune lisible en entier. Deux petites modifications sont permises, ainsi qu’une
suppression qui attend toujours votre accord.

| Partie | Lecture | Modification |
|---|---|---|
| **Licences** | Formule, statut, date d’expiration et nombre de sites permis par chaque licence | Rien |
| **Sites** | Où chaque licence est activée, avec les versions de WordPress, de WooCommerce et d’Empora | Désactiver un site, ce qui libère sa place sur la licence |
| **Formule et facturation** | Votre formule, son statut et la prochaine date de renouvellement | Rien |
| **Connexions de boutique** | Les boutiques connectées à votre tableau de bord : nom, adresse, dernière synchronisation et totaux affichés | Renommer une connexion. Demander à en déconnecter une |

La déconnexion d’une boutique attend toujours votre accord sur Empora, dans les 10 minutes, quelle que soit
l’application qui la demande. L’application reçoit seulement un lien à vous envoyer. [Comment une suppression attend votre accord](./api.md#removals-wait-for-you).

### Ce à quoi elle n’accède jamais {#what-it-never-reaches}

Quoi que vous cochiez, ces éléments ne quittent jamais le serveur d’Empora par une clé, un assistant ou un webhook :

- vos clés de licence, celles que vous collez dans l’extension ;
- les clés WooCommerce qu’Empora conserve pour une connexion de boutique ;
- vos clients, vos commandes et leurs adresses, qui restent sur votre propre boutique ;
- les données de carte, que conserve Polar, et votre connexion Google ;
- le compte de quelqu’un d’autre.

Le serveur n’envoie un champ que s’il figure sur une liste fixe pour cette partie. Une nouvelle colonne ajoutée plus
tard à une table n’atteint personne tant qu’elle n’a pas été ajoutée exprès à cette liste.

## Les adresses {#the-addresses}

| Quoi | Adresse |
|---|---|
| L’API | `https://empora-api.aoneahsan.com/api/v1` |
| Sa description OpenAPI | [`/api/v1/openapi.json`](https://empora-api.aoneahsan.com/api/v1/openapi.json), aussi en [Markdown](https://empora-api.aoneahsan.com/api/v1/openapi.md) |
| L’adresse pour les assistants (MCP) | `https://empora-api.aoneahsan.com/mcp` |
| Où tout se configure | [Paramètres, Autres applications](https://empora.aoneahsan.com/dashboard/settings?tab=apps) et [Paramètres, Sécurité](https://empora.aoneahsan.com/dashboard/settings?tab=security) |

Le fichier OpenAPI est construit à partir de la liste même dont le serveur tire ses routes : les deux ne peuvent donc
pas se contredire. Il ne demande aucune clé.

## Les limites de chaque formule {#limits-on-each-plan}

| Formule | Clés d’accès | Requêtes par jour | Adresses de webhook | Connexions d’assistants |
|---|---|---|---|---|
| Free | 5 | 5 000 | 3 | 3 |
| Starter | 25 | 50 000 | 20 | 10 |
| Professional | 25 | 50 000 | 20 | 10 |
| Business | 25 | 50 000 | 20 | 10 |
| Enterprise | 50 | 100 000 | 40 | 25 |

Les requêtes comptent chaque appel d’une clé ou d’un assistant, et repartent à zéro à minuit UTC. Un appel au-delà de
la limite reçoit une réponse `429` indiquant quand l’accès rouvre ; rien n’est facturé. **Utilisation par rapport à
votre formule**, en haut d’Autres applications, affiche les chiffres de votre propre compte, et ce sont ceux
qu’Empora applique.

## Les clés et les secrets restent masqués tant que vous n’avez pas confirmé votre identité {#keys-and-secrets-stay-hidden}

Empora ne crée ou n’affiche une clé d’accès ou un secret de signature de webhook que si votre connexion Google date de
10 minutes au plus. Avec la [connexion à double authentification](./two-factor.md) activée, il faut aussi un code de
votre téléphone, saisi lors de cette connexion ; un navigateur mémorisé ne compte pas comme un code. S’il manque l’un
ou l’autre, Empora vous demande de confirmer avant de continuer.

## Ce n’est pas l’API REST de l’extension {#not-the-plugin-api}

Tout ce qui se trouve dans cette section s’adresse à votre **compte Empora**, sur `empora-api.aoneahsan.com`.
L’extension WordPress installée sur votre boutique a ses propres routes internes sous `/wp-json/aiowc/v1`, qui servent
ses écrans d’administration et ne sont pas prévues pour un usage extérieur. Elles sont décrites dans
[API REST](../reference/rest-api.md).

## Dans cette section {#in-this-section}

- [Clés d’accès](./access-keys.md) : créer, réafficher, remplacer et supprimer une clé, et passer des anciennes clés aux nouvelles.
- [L’API](./api.md) : chaque route, avec des exemples `curl` et les réponses qu’ils donnent.
- [Assistants](./assistants.md) : connecter Claude, ChatGPT, Claude Code ou Cursor, et ce que chacun peut faire.
- [Webhooks](./webhooks.md) : chaque événement, des exemples de livraisons, et la vérification d’une signature en Node ou en PHP.
- [Connexion à double authentification](./two-factor.md) : la mise en place, les codes de récupération, un navigateur mémorisé et un téléphone perdu.
- [Journal des modifications pour les développeurs](./changelog.md) : ce qui a changé ici, et quand.

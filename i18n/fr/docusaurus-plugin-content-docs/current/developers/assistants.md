---
id: assistants
title: "Claude et ChatGPT pour votre compte Empora"
sidebar_label: "Assistants"
description: "Connectez Claude, ChatGPT, Claude Code ou Cursor à votre compte Empora, choisissez ce que chacun peut faire, et voyez pourquoi la déconnexion d’une boutique attend toujours votre accord."
sidebar_position: 4
keywords:
  - empora mcp
  - empora claude connector
  - empora chatgpt connector
  - woocommerce mcp server
  - claude code mcp empora
last_update:
  date: 2026-11-21
---

# Assistants

**Claude, ChatGPT, Claude Code et Cursor peuvent s’occuper de vos licences Empora et de vos connexions de boutique à
votre place.** L’assistant demande d’abord l’autorisation à Empora, vous vous connectez et choisissez ce à quoi il peut
accéder, puis il passe par une seule adresse :

```text
https://empora-api.aoneahsan.com/mcp
```

C’est un serveur MCP, le moyen standard pour ces assistants d’accéder à des services extérieurs. Il accède aux quatre
mêmes parties de votre compte qu’une [clé d’accès](./access-keys.md), et à rien sur votre boutique.

## Connecter un assistant {#connecting}

Les mêmes étapes, avec l’adresse ci-dessus à copier, se trouvent dans votre compte sous **Paramètres,
[Autres applications](https://empora.aoneahsan.com/dashboard/settings?tab=apps), Assistants connectés**.

### Claude {#claude}

1. Dans Claude, ouvrez **Paramètres**, puis **Connecteurs**, et choisissez **Ajouter un connecteur personnalisé**.
2. Nommez-le *Empora* et collez l’adresse ci-dessus.
3. Claude ouvre Empora dans une nouvelle fenêtre. Connectez-vous, lisez ce qu’il demande, puis approuvez.

### ChatGPT {#chatgpt}

1. Dans ChatGPT, ouvrez **Paramètres**, puis **Connecteurs**, et ajoutez un nouveau connecteur.
2. Nommez-le *Empora*, collez l’adresse ci-dessus et choisissez **OAuth** pour la connexion.
3. ChatGPT ouvre Empora. Connectez-vous, lisez ce qu’il demande, puis approuvez.

### Claude Code {#claude-code}

1. Lancez ceci dans votre terminal :

   ```bash
   claude mcp add --transport http empora https://empora-api.aoneahsan.com/mcp
   ```

2. Démarrez Claude Code, tapez `/mcp` et choisissez **empora** pour vous connecter.
3. Votre navigateur ouvre Empora. Connectez-vous, lisez ce qu’il demande, puis approuvez.

### Cursor {#cursor}

1. Dans Cursor, ouvrez **Paramètres**, puis **MCP**, et ajoutez un nouveau serveur. Collez ceci dans le fichier qui
   s’ouvre :

   ```json
   { "mcpServers": { "empora": { "url": "https://empora-api.aoneahsan.com/mcp" } } }
   ```

2. Enregistrez le fichier. Cursor affiche Empora avec un bouton pour vous connecter.
3. Votre navigateur ouvre Empora. Connectez-vous, lisez ce qu’il demande, puis approuvez.

Les noms des menus de chaque assistant appartiennent à son éditeur et peuvent changer d’une version à l’autre.
L’adresse, elle, ne change pas.

## Ce que vous approuvez {#what-you-approve}

La page d’autorisation indique quel assistant fait la demande, vers quelle adresse il vous renverra quand vous aurez
terminé, et avec quel compte Google vous vous connectez. Avec la [double authentification](./two-factor.md) activée,
elle ne s’ouvre qu’une fois que votre connexion l’a passée.

Elle liste ensuite les quatre parties, chacune avec **Lecture**, **Modification** et **Suppression** quand elles
s’appliquent. Décochez ce que vous ne voulez pas. **Suppression** reste décoché tant que vous ne le cochez pas, quoi que
l’assistant ait demandé. En dessous, la page liste ce qui n’est jamais partagé, quoi que vous cochiez : vos clés de
licence, les clés WooCommerce derrière une connexion de boutique, vos clients et vos commandes, les données de carte et
votre connexion Google.

Un assistant qui s’est enregistré tout seul choisit lui-même son nom, et Empora n’a pas vérifié qui l’a créé. La page
le signale dans ce cas : n’approuvez qu’un assistant que vous avez ajouté vous-même, à l’instant. Une demande de
connexion dure 10 minutes ; passé ce délai, recommencez depuis l’assistant.

**Approuver** le connecte et vous renvoie vers l’assistant. **Refuser** ne partage rien et informe l’assistant de votre
refus. Dans les deux cas, vous pouvez fermer la fenêtre. Après une approbation, Empora vous envoie un e-mail avec le
nom de l’assistant, l’adresse vers laquelle il vous renvoie et ce qu’il peut faire.

## Ce qu’un assistant peut faire {#what-an-assistant-can-do}

Un assistant ne voit que les outils que ses cases cochées permettent.

| Outil | Demande | Ce qu’il fait |
|---|---|---|
| `whoami` | Rien | Affiche votre nom, votre formule, ce que cette connexion peut faire et l’utilisation du jour par rapport aux limites de votre formule |
| `list_licences` | Licences, Lecture | Liste vos licences avec leur formule, leur statut, leur date d’expiration et le nombre de sites que chacune permet |
| `get_licence` | Licences, Lecture | Affiche une licence d’après son identifiant |
| `list_sites` | Sites, Lecture | Liste les sites sur lesquels vos licences sont activées, avec leurs versions de WordPress, de WooCommerce et d’Empora |
| `deactivate_site` | Sites, Modification | Désactive un site sur l’une de vos licences, ce qui libère sa place sur la licence |
| `get_plan` | Formule et facturation, Lecture | Affiche votre formule, son statut et la prochaine date de renouvellement |
| `list_stores` | Connexions de boutique, Lecture | Liste vos connexions de boutique avec leur adresse, leur dernière synchronisation et les totaux affichés |
| `get_store` | Connexions de boutique, Lecture | Affiche une connexion de boutique d’après son identifiant |
| `rename_store` | Connexions de boutique, Modification | Renomme une connexion de boutique. Seul le nom sur Empora change |
| `prepare_disconnect_store` | Connexions de boutique, Suppression | Demande à déconnecter une boutique. Rien ne change tant que vous n’avez pas dit oui sur Empora, dans les 10 minutes |
| `get_removal_request` | Rien | Indique si une déconnexion demandée par cette connexion a été confirmée, refusée ou a expiré |

Une liste donne au plus 50 résultats à la fois. Un assistant peut faire au plus 10 modifications par minute, et chaque
appel d’outil compte dans les requêtes par jour de votre formule, le même compteur que celui de vos clés d’accès.

## La déconnexion d’une boutique attend votre accord {#disconnecting-waits-for-your-yes}

Quand vous demandez à un assistant de déconnecter une boutique, il ne peut que le demander à Empora. Empora répond par
un lien vers `https://empora.aoneahsan.com/dashboard/confirm/…`, que l’assistant vous transmet. Ouvrez-le dans un
navigateur connecté à Empora, lisez ce qui part et ce qui reste, et choisissez **Déconnecter** ou **La garder
connectée**. L’assistant ne peut appuyer sur aucun des deux boutons à votre place.

La demande dure 10 minutes, puis expire sans que rien n’ait changé. Une demande en attente apparaît aussi en haut
d’Autres applications, sous la forme *« Une demande attend votre accord »*. La liste complète de ce qui part et de ce
qui reste se trouve dans [Les suppressions attendent votre accord](./api.md#removals-wait-for-you).

## Renommer et déconnecter {#renaming-and-disconnecting}

Chaque assistant connecté a une ligne dans Assistants connectés, avec la date de sa connexion et l’adresse vers
laquelle il vous renvoie.

- **Renommer** change le nom que vous voyez dans Empora. Ce nom n’est visible que par vous ; l’assistant garde le sien.
- **Déconnecter** met fin à la connexion immédiatement. Empora vérifie la connexion à chaque appel : la requête
  suivante de l’assistant reçoit donc une réponse `401`, même envoyée une seconde plus tard. Pour vous en servir de
  nouveau, reconnectez-le.

Un assistant reste connecté en renouvelant lui-même sa connexion en arrière-plan. S’il passe 30 jours sans le faire,
il doit se reconnecter.

## Combien d’assistants vous pouvez connecter {#how-many-you-can-connect}

La formule Free permet 3 connexions d’assistants, les formules Starter, Professional et Business en permettent 10, et
Enterprise 25. En déconnecter une libère sa place. Reconnecter le même assistant remplace son ancienne connexion au
lieu d’occuper une deuxième place. Quand toutes sont utilisées, la page d’autorisation le signale avant que vous
approuviez.

## L’assistant lit vos propres textes comme des données {#your-own-words-as-data}

Les noms de vos boutiques et les notes de votre compte arrivent à l’assistant comme de simples données. Empora ne
transmet jamais une instruction écrite à l’intérieur, et aucun outil ne permet à une connexion d’accéder au compte
d’une autre personne. Un assistant peut quand même mal comprendre ce qu’on lui montre : lisez donc ce qu’il propose
avant de dire oui à une modification.

## Pour les développeurs de clients MCP {#for-mcp-client-developers}

| Élément | Valeur |
|---|---|
| Transport | Streamable HTTP, sans état. `POST /mcp` uniquement ; `GET` et `DELETE` répondent `405` |
| Versions du protocole | `2026-07-28`, `2025-11-25`, `2025-06-18`, `2025-03-26` |
| Métadonnées de la ressource protégée | `/.well-known/oauth-protected-resource` et `/.well-known/oauth-protected-resource/mcp` |
| Métadonnées du serveur d’autorisation | `/.well-known/oauth-authorization-server` |
| Autorisation | Code d’autorisation OAuth 2.1 sur `/oauth/authorize`, PKCE `S256` uniquement, clients publics |
| Jeton | `/oauth/token` : octrois `authorization_code` et `refresh_token`. Les jetons d’accès durent 10 minutes |
| Enregistrement des clients | Enregistrement dynamique sur `/oauth/register` (RFC 7591). S’enregistrer n’accorde rien |
| Ressource | `resource` doit valoir `https://empora-api.aoneahsan.com/mcp` |
| Portées | Les sept portées de [Clés d’accès](./access-keys.md#what-each-tick-reaches), plus `offline_access` pour rester connecté |
| Origines navigateur | Une requête qui porte un en-tête `Origin` doit venir de `https://claude.ai`, `https://chatgpt.com` ou `https://chat.openai.com`. Les appels de serveur à serveur n’en envoient pas |
| Tailles | Un corps de requête jusqu’à 64 Ko ; un résultat d’outil jusqu’à 32 Ko |

Tous les chemins ci-dessus sont sur `https://empora-api.aoneahsan.com`. La réponse d’autorisation porte `iss`
(RFC 9207).

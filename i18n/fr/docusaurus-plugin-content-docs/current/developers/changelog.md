---
id: changelog
title: "Journal des modifications pour les développeurs"
description: "Les changements de l’API Empora, de l’adresse pour les assistants, des webhooks et de la connexion à double authentification, du plus récent au plus ancien, avec la date à laquelle chacun a atteint votre compte."
sidebar_position: 7
keywords:
  - empora api changelog
  - empora webhooks changes
last_update:
  date: 2026-12-24
---

# Journal des modifications pour les développeurs

**Les changements de l’API, de l’adresse pour les assistants, des webhooks et de la connexion à double authentification,
du plus récent au plus ancien.** Chaque entrée porte la date à laquelle elle a atteint votre compte. Les versions de
l’extension ont leur propre [journal des modifications](/changelog).

## 2026-12-24 {#2026-12-24}

L’API est passée à `https://api.emporacommerce.com`, et les assistants se connectent à `https://api.emporacommerce.com/mcp`. L’ancienne adresse répond toujours à chaque requête. [Ce qu’il faut changer, et quand](./move-to-the-new-api-address.md).

## 2026-11-21 {#2026-11-21}

Votre compte Empora s’ouvre aux outils que vous connectez vous-même, avec toutes les formules.

- **[Clés d’accès](./access-keys.md).** Des clés qui commencent par `em_pat_`, chacune limitée à ce que vous cochez,
  avec une expiration à 30, 90 ou 365 jours, ou jamais pour une clé qui ne fait que lire. Les anciennes clés, créées
  avant cela, sont listées sous **Anciennes clés** et continuent de fonctionner jusqu’à ce que vous les remplaciez ou
  les supprimiez.
- **[L’API](./api.md)**, à l’adresse `https://api.emporacommerce.com/api/v1` : lire vos licences, vos sites, votre
  formule et vos connexions de boutique, désactiver un site, renommer une connexion, et demander à déconnecter une
  boutique, ce qui attend votre accord. Décrite en OpenAPI 3.1 à `/api/v1/openapi.json`.
- **[Assistants](./assistants.md).** Claude, ChatGPT, Claude Code et Cursor se connectent à
  `https://api.emporacommerce.com/mcp`, avec onze outils et les mêmes cases qu’une clé.
- **[Webhooks](./webhooks.md).** Seize événements sur les licences, les sites, votre formule et les connexions de
  boutique, signés au format Standard Webhooks, avec de nouvelles tentatives pendant environ une journée et un journal
  des livraisons sur 30 jours.
- **[Connexion à double authentification](./two-factor.md).** Un code de votre téléphone après Google, dix codes de
  récupération et, si vous le choisissez, 7 jours sans code sur un navigateur de confiance.
- **Des limites pour chaque formule** sur les clés, les requêtes par jour, les adresses de webhook et les connexions
  d’assistants, listées dans [la vue d’ensemble](./index.md#limits-on-each-plan).

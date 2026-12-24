---
title: "Autres applications et connexion à double authentification"
title_meta: "Autres applications et double authentification"
description: "Votre compte Empora est désormais accessible par des clés d’accès, par Claude et ChatGPT, et par des webhooks, chacun limité à ce que vous cochez, et il peut vous demander un code depuis votre téléphone à la connexion."
slug: other-apps-and-two-factor-2026-11-21
authors:
  - name: The Empora team
    url: https://empora.aoneahsan.com
categories: [release]
date: 2026-11-21
---

La page Paramètres de votre compte Empora a un nouvel onglet, **Autres applications**, et **Sécurité** propose désormais la connexion à double authentification.

<!-- truncate -->

**Autres applications** permet à l’un de vos scripts, à un assistant ou à l’un de vos serveurs de travailler avec vos licences, vos activations de sites, votre formule et vos connexions de boutique. Chacun n’obtient que ce que vous cochez, et uniquement depuis votre propre compte. Aucun n’atteint vos clients, vos commandes ou vos produits, qui restent sur votre boutique.

- **Clés d’accès** pour vos propres scripts et tableurs, qui appellent l’API Empora.
- **Assistants connectés** : Claude, ChatGPT, Claude Code et Cursor. La déconnexion d’une boutique attend toujours votre accord dans Empora, quelle que soit l’application qui la demande.
- **Webhooks** : un message signé envoyé à l’une de vos adresses quand une licence, un site, une formule ou une connexion change.

**Sécurité** active la connexion à double authentification : un code depuis votre téléphone après Google, avec dix codes de récupération au cas où vous perdriez le téléphone. Elle reste désactivée tant que vous ne l’activez pas.

Toutes les formules incluent tout cela, y compris Free, avec des limites propres à chaque formule. Détails : [Empora pour les développeurs](/developers).

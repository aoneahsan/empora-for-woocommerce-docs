---
id: requirements
title: "Configuration requise et compatibilité"
description: "Les versions requises par Empora : WordPress 6.6, WooCommerce 8.0 et PHP 8.1 ou plus récents, ainsi que la compatibilité HPOS, multisite et navigateurs, et l’hébergement."
keywords:
  - empora requirements
  - woocommerce hpos compatible
  - php 8.1 woocommerce
sidebar_position: 1
---

import compatibility from '@site/src/data/compatibility.json';

# Configuration requise et compatibilité

## Versions minimales {#minimum-versions}

| Composant | Minimum | Remarques |
|---|---|---|
| WordPress | {compatibility.wordpressMinimum} | Consultez l’en-tête de l’extension pour la version minimale. |
| WooCommerce | {compatibility.woocommerceMinimum} | Doit être installé et actif. Testé jusqu’à la version {compatibility.woocommerceTestedUpTo}. |
| PHP | {compatibility.phpMinimum} | 8.2 ou 8.3 recommandé. |

En dessous de l’un de ces minimums, l’extension n’active pas ses modules. WordPress vérifie lui-même les exigences de WordPress et de PHP avant d’autoriser l’activation de l’extension ; WooCommerce est vérifié par Empora au chargement, et un WooCommerce absent ou trop ancien laisse Empora en veille, avec un avis dans l’administration, au lieu de casser le site.

## HPOS (stockage des commandes haute performance) {#hpos-high-performance-order-storage}

Empora déclare une **compatibilité HPOS complète**. Vous pouvez utiliser ensemble le stockage des commandes haute performance de WooCommerce et Empora ; dès que des données de commande sont en jeu, l’extension passe par les API CRUD et de données de WooCommerce plutôt que par un accès direct aux métadonnées des publications. Vous pouvez le vérifier dans **WooCommerce → État** : Empora s’y déclare compatible HPOS.

## Remarques sur l’hébergement {#hosting-notes}

- Le **HTTPS sortant** doit être autorisé pour que l’extension puisse joindre le serveur de licences et de mises à jour lors de l’activation et de la validation.
- Un hébergement WooCommerce standard (PHP {compatibility.phpMinimum} ou plus récent, MySQL ou MariaDB) suffit. Le noyau n’a besoin d’aucune extension PHP particulière ; certains modules qui génèrent des images ou des codes-barres fonctionnent mieux quand les extensions d’image courantes sont présentes.
- Pour les grands catalogues, donnez à PHP assez de mémoire pour les opérations groupées (Modification groupée, Import et export).

## Multisite {#multisite}

Empora fonctionne sur un site unique standard. Sur un réseau WordPress multisite, activez-le site par site, comme n’importe quelle extension WooCommerce ; le décompte des sites de la licence se fait par URL de site.

## Navigateurs pris en charge (administration) {#browser-support-admin}

Le panneau d’administration est une application React moderne qui cible les navigateurs actuels à mise à jour automatique (dernières versions de Chrome, Firefox, Safari et Edge).

## Voir aussi {#related}

- [Installation](/getting-started/installation)
- [Architecture](/reference/architecture)

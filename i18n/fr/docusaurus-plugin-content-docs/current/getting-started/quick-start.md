---
id: quick-start
title: "Démarrage rapide : Empora en cinq minutes"
sidebar_label: "Démarrage rapide"
description: "Mettez Empora for WooCommerce en service en cinq minutes environ : installez l’extension, activez vos premiers modules et réglez-les depuis l’unique écran d’administration d’Empora."
keywords:
  - empora quick start
  - woocommerce toolkit setup
  - enable woocommerce modules
sidebar_position: 2
---

import compatibility from '@site/src/data/compatibility.json';

# Démarrage rapide

Ce guide vous mène d’une installation toute neuve à une fonction de boutique configurée, en cinq minutes environ.

## 1. Vérifier les prérequis {#1-confirm-prerequisites}

WooCommerce {compatibility.woocommerceMinimum} ou une version plus récente est installé et actif, et vous êtes sur WordPress {compatibility.wordpressMinimum} ou plus récent, avec PHP {compatibility.phpMinimum} ou plus récent. Sinon, consultez [Installation](/getting-started/installation).

## 2. Ouvrir le tableau de bord d’Empora {#2-open-the-empora-dashboard}

Dans la barre latérale de l’administration de WordPress, cliquez sur **Empora**. **Accueil** affiche :

- l’état de votre licence (Free, ou le nom de la formule active et ses droits) ;
- les modules activés ;
- les vérifications de configuration de **Cartes du tableau de bord**, qui signalent ce qui reste à configurer (elles affichent un marqueur `todo` tant qu’une étape obligatoire n’est pas faite).

## 3. Activer un module gratuit {#3-enable-a-free-module}

1. Allez dans **Empora → Modules**.
2. Repérez **Filtres de produits** dans la grille (il fait partie du noyau gratuit).
3. Mettez son interrupteur sur **activé**. Le module enregistre aussitôt son comportement côté boutique.

## 4. Le configurer {#4-configure-it}

1. Ouvrez **Empora → Réglages**.
2. Sélectionnez l’onglet **Filtres de produits**.
3. Choisissez les types de filtres voulus (prix, attribut, catégorie, note, etc.) et enregistrez.

Tous les réglages des modules se trouvent dans des onglets de cette unique page Réglages. L’extension garde ces réglages ensemble au lieu de les disperser entre les écrans des modules.

## 5. Vérifier sur la boutique {#5-verify-on-the-storefront}

Ouvrez une page de boutique ou de catégorie de votre site. Les filtres activés s’affichent désormais et filtrent les produits en AJAX, sans recharger toute la page.

## 6. (Facultatif) Débloquer les modules premium {#6-optional-unlock-premium-modules}

Si vous avez une licence, [activez-la](/getting-started/activating-your-license), puis revenez dans **Empora → Modules** pour activer des modules premium comme Règles de livraison avancées, Cartes cadeaux ou Abonnements.

## À lire ensuite {#what-to-read-next}

- [Tous les modules](/modules/overview) : le catalogue complet.
- [Configurer les modules](/modules/configuring-modules) : comment fonctionnent l’activation, la désactivation et les réglages propres à chaque module.
- [Guide des filtres de produits](/guides/product-filters) : une présentation plus approfondie.
- [Demandez de l’aide à l’équipe](/support) : où écrire et que mettre dans le message.

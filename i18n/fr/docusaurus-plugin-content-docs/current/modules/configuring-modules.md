---
id: configuring-modules
title: "Configurer les modules"
description: "Comment fonctionnent la grille Modules et la page Réglages unifiée d’Empora for WooCommerce : activer, désactiver et configurer chaque module dans des onglets, avec un seul stockage de réglages."
keywords:
  - configure woocommerce modules
  - empora settings
  - enable disable woocommerce features
sidebar_position: 4
---

# Configurer les modules

Empora range sa configuration en deux endroits : la grille **Modules** (activer ou désactiver les fonctions) et la page **Réglages** (configurer celles que vous avez activées).

## La grille Modules {#the-modules-grid}

**Empora → Modules** affiche tous les modules disponibles, regroupés par catégorie, avec un interrupteur d’activation en un clic pour chacun.

- Les **modules du noyau gratuit** peuvent toujours être activés ou désactivés.
- Les **modules premium** apparaissent dès que votre licence les débloque ; si un module est grisé, votre formule ne l’inclut pas (voir [Activer votre licence](/getting-started/activating-your-license)).

Activer un module enregistre aussitôt ses hooks, ses routes REST et son comportement côté boutique. Le désactiver les retire sans supprimer vos données.

## La page Réglages unifiée {#the-unified-settings-page}

**Empora → Réglages** rassemble dans des onglets les réglages de tous les modules activés. L’extension garde ces réglages ensemble pour qu’ils soient plus faciles à retrouver et à transférer d’une boutique à l’autre.

Pour configurer un module :

1. Activez-le dans la grille **Modules**.
2. Ouvrez **Réglages** et sélectionnez son onglet.
3. Ajustez les options, puis cliquez sur **Enregistrer**.

## Cartes du tableau de bord et configuration en attente {#dashboard-cards-and-pending-configuration}

Les vérifications de configuration apparaissent dans **Empora → Cartes du tableau de bord** et sur le Tableau de bord de WordPress. Chaque élément a l’état `ok` ou `todo` :

- Un élément `todo` signale une étape de configuration obligatoire qui n’est pas encore faite (prise en main, constante de sécurité, clé d’API, etc.).
- La carte mène directement à l’endroit où la corriger.

Réglez les éléments `todo` avant d’utiliser les modules concernés sur votre boutique.

## Ordre des étapes pour une nouvelle boutique {#order-of-operations-for-a-new-store}

1. Installez et activez l’extension (WooCommerce d’abord).
2. Activez votre licence (si vous en avez une).
3. Activez les modules dont vous avez besoin dans la grille **Modules**, en commençant petit.
4. Configurez chacun d’eux dans **Réglages**.
5. Réglez les éventuels éléments `todo` dans **Cartes du tableau de bord**.
6. Vérifiez le comportement sur la boutique.

## Données et désinstallation {#data-and-uninstalling}

Désactiver un module conserve ses données : vous pouvez le réactiver plus tard et reprendre là où vous vous étiez arrêté. Supprimer l’extension conserve aussi ces données, sauf si **Supprimer toutes les données d’Empora à la désinstallation** est activé dans **Empora → Cartes du tableau de bord**. Exportez tout ce que vous voulez garder avant d’activer cette option.

## Ensuite {#next}

- [Guides](/guides/product-filters)
- [Dépannage](/troubleshooting)

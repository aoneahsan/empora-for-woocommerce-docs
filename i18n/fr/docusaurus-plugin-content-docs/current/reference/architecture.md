---
id: architecture
title: "Comment Empora est construit : extension et serveur"
sidebar_label: "Architecture"
description: "Comment les parties d’Empora s’assemblent : l’extension WordPress avec son registre de modules et son administration React, l’application web et le serveur Laravel des licences."
keywords:
  - empora architecture
  - woocommerce plugin architecture
  - module registry
  - laravel license backend
sidebar_position: 2
---

# Architecture

Empora est un petit écosystème. Cette page explique comment les éléments s’articulent, pour que les développeurs et les propriétaires de boutique à l’aise avec la technique sachent ce qui tourne où.

## Les trois éléments {#the-three-surfaces}

```mermaid
flowchart LR
  subgraph Store["Votre site WooCommerce"]
    Plugin["Extension Empora\n(noyau gratuit + modules premium)\nAdministration React"]
  end
  subgraph Cloud["Hébergé par Empora"]
    Web["Site et tableau de bord\nempora.aoneahsan.com"]
    API["API backend\nLaravel + Nova\nlicences + facturation"]
  end
  Plugin -- "activation / validation de licence (HTTPS)" --> API
  Plugin -- "vérification des mises à jour premium (HTTPS)" --> API
  Web -- "connexion, paiement, gestion des licences" --> API
  User["Propriétaire de la boutique"] --> Plugin
  User --> Web
```

Vous n’installez que l’**extension**. L’**application web** et l’**API** sont des services hébergés.

## 1. L’extension WordPress {#1-the-wordpress-plugin}

L’extension (`empora-for-woocommerce`) est organisée autour d’un **registre de modules** :

- Chaque fonction vit dans son propre répertoire de module, sous `includes/Modules/` (82 modules).
- Un module implémente une interface commune (`ModuleInterface` / `AbstractModule`) et s’enregistre auprès du `ModuleRegistry`.
- Activer un module (depuis la grille Modules) enregistre ses hooks, ses routes REST et son comportement côté boutique ; le désactiver les retire proprement, sans supprimer de données.
- Les réglages de tous les modules sont stockés dans une seule option (`aiowc_module_settings`).
- Une **couche REST** (espace de noms `aiowc/v1`) expose des points de terminaison propres à chaque module, que l’administration React appelle.
- Un **tableau de bord** doté d’un vérificateur de configuration fait remonter les éléments de configuration en attente (`ok` / `todo`).
- Un client **Licence** active et valide la licence auprès du backend, et n’ouvre les modules premium que selon les droits.
- Un **système de mise à jour** premium interroge le backend pour trouver les mises à jour de la version premium.

L’interface d’administration est une application **React** (construite avec Vite) intégrée à l’administration de WordPress, qui dialogue avec les points de terminaison REST de l’extension.

## 2. L’application web vitrine et tableau de bord {#2-the-marketing--dashboard-web-app}

Une application **React 19 + Vite + TanStack Router** (`empora.aoneahsan.com`) qui sert :

- les pages vitrine (accueil, fonctionnalités, tarifs, journal des modifications) ;
- la documentation et les pages légales ;
- un **tableau de bord**, accessible une fois connecté, pour gérer votre licence et vos boutiques connectées ;
- une page d’outils qui renvoie vers les utilitaires gratuits de ZTools.

Une couche **Capacitor** empaquette ce même build web dans une application Android (le projet Android est versionné dans le dépôt ; l’application n’est qu’une fine enveloppe autour de l’expérience web).

Deux de nos propres paquets y travaillent : [Strata Storage](/ecosystem/strata-storage) garde ce que l’application enregistre dans le navigateur et sur le téléphone, et [Capacitor Auth Manager](/ecosystem/capacitor-auth-manager) met le bouton de connexion Google derrière un seul appel, sur le web et dans l’application Android.

## 3. L’API backend {#3-the-backend-api}

Une application **Laravel 12 + Nova 5** qui fournit :

- l’**authentification** (connexion avec Google uniquement, conservée en session ou en jeton Sanctum) ;
- l’émission, l’activation, la validation et la désactivation des **licences** ;
- l’état des **abonnements et des droits** : la formule d’une licence, et donc les modules qu’elle débloque ;
- la vérification des **mises à jour** de la version premium de l’extension ;
- des points de terminaison de **santé** pour la supervision.

Consultez les références [API REST](/reference/rest-api) et [API de licence](/reference/license-api) pour les points de terminaison concrets.

## Paquets partagés {#shared-packages}

Le monorepo contient aussi des paquets TypeScript partagés (primitives d’interface, aides à l’authentification, observabilité, envoi de fichiers et types partagés), réutilisés à la fois par l’application web et par l’administration de l’extension, pour que les deux éléments se comportent de la même façon sans dupliquer de code.

## Pourquoi un registre de modules {#why-a-module-registry}

Le registre est ce qui permet à Empora d’être « tout-en-un » sans être un monolithe : les boutiques n’activent que ce dont elles ont besoin, chaque module se teste indépendamment, et la séparation entre gratuit et premium est appliquée en un seul endroit (les droits) au lieu d’être dispersée dans tout le code.

## Voir aussi {#related}

- [API REST](/reference/rest-api)
- [API de licence](/reference/license-api)

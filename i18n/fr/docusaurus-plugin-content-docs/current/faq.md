---
id: faq
title: "Empora for WooCommerce : questions fréquentes"
sidebar_label: "FAQ"
description: "Les questions fréquentes sur Empora for WooCommerce : licences, compatibilité avec WooCommerce et HPOS, gratuit ou premium, traitement des données et assistance."
keywords:
  - empora faq
  - woocommerce plugin faq
  - do i need a license
sidebar_position: 91
faq: true
last_update:
  date: 2026-12-12
---

import PlanTable from '@site/src/components/PlanTable';

# Questions fréquentes

## Cette extension nécessite-t-elle WooCommerce ? {#does-this-plugin-require-woocommerce}

Oui. WooCommerce 8.0 ou une version plus récente doit être installé et actif.

## Faut-il une licence payante pour utiliser l’extension ? {#do-i-need-a-paid-license-to-use-the-plugin}

Non. Huit modules du noyau sont gratuits et fonctionnent sans licence, sans limite de durée. Une licence payante n’est nécessaire que pour activer les modules premium.

## Quelles formules de licence existe-t-il ? {#what-license-plans-are-available}

La [page des tarifs](https://empora.aoneahsan.com/pricing) présente les formules actuelles, leurs prix, leurs modules et leurs limites de sites.

<PlanTable />

## L’extension est-elle compatible avec HPOS (stockage des commandes haute performance) ? {#is-it-compatible-with-hpos-high-performance-order-storage}

Oui. Empora déclare une compatibilité complète avec HPOS de WooCommerce. Vous pouvez le vérifier dans **WooCommerce → État**.

## Quelles données sont envoyées à des services externes ? {#what-data-is-sent-to-external-services}

Par défaut, presque aucune. Le noyau gratuit ne fait aucun appel externe. La gestion des licences premium ne contacte le serveur de licences que lorsqu’un administrateur active une licence dans **Empora → Formule**, et lors des revalidations programmées. Les intégrations propres à chaque module (Square, Klaviyo, SMS, etc.) restent désactivées tant que vous ne les activez pas. Les données de vos clients et de vos commandes restent sur votre site, sauf si vous activez vous-même une intégration qui les envoie. Tout le détail : [Confidentialité et données](/reference/privacy-and-data).

## Peut-on utiliser une même licence sur plusieurs sites ? {#can-i-use-one-license-on-multiple-sites}

Oui, dans la limite de sites de votre formule. L’activation lie une licence à l’URL d’un site ; désactivez un site pour libérer une place pour un autre.

## Activer beaucoup de modules ralentit-il ma boutique ? {#will-enabling-lots-of-modules-slow-my-store-down}

Seuls les modules activés enregistrent leurs hooks et leur comportement côté boutique : un module désactivé n’ajoute aucun coût à l’exécution. Activez ce dont vous avez besoin et laissez le reste désactivé.

## Que deviennent mes données si je désactive un module ou l’extension ? {#what-happens-to-my-data-if-i-disable-a-module-or-the-plugin}

Désactiver un module conserve ses données, pour que vous puissiez le réactiver plus tard. Supprimer l’extension conserve aussi les données de votre boutique, sauf si vous avez activé **Supprimer toutes les données d’Empora à la désinstallation** dans **Empora → Cartes du tableau de bord**. Exportez tout ce que vous voulez garder avant d’activer cette option.

## Comment fonctionnent les mises à jour ? {#how-do-updates-work}

La version gratuite se mettra à jour par WordPress.org une fois qu’elle y sera répertoriée ; ce n’est pas encore le cas. La version premium utilise un système de mise à jour intégré, qui interroge le serveur de licences et de mises à jour et se met à jour sur place une fois votre licence active.

## Où obtenir de l’aide ? {#where-do-i-get-support}

Toutes les formules, y compris la gratuite, passent par le même canal : consultez [Assistance et contact](/support) pour savoir quoi indiquer afin qu’une seule réponse suffise.

## Le noyau gratuit est-il vraiment gratuit pour toujours ? {#is-the-free-core-really-free-forever}

Oui. Le noyau gratuit reste pleinement fonctionnel sans licence, sans limite de durée. Une licence ne fait que débloquer les modules premium.

---
id: installation
title: "Installer l’extension Empora sur WordPress"
sidebar_label: "Installation"
description: "Installez Empora for WooCommerce en téléversant le ZIP de l’extension dans WordPress. Configuration requise, activation, ce que crée l’extension, mises à jour et désinstallation."
keywords:
  - install empora
  - woocommerce plugin install
  - upload wordpress plugin zip
  - empora requirements
  - activate woocommerce plugin
sidebar_position: 1
---

import compatibility from '@site/src/data/compatibility.json';

# Installation

Empora s’installe comme n’importe quelle extension WordPress : vous téléversez un ZIP, vous l’activez, et un nouveau menu **Empora** apparaît dans votre administration. Sur un site qui fait déjà tourner WooCommerce, l’ensemble prend environ deux minutes.

## Avant de commencer {#before-you-start}

| Prérequis | Minimum |
|---|---|
| WordPress | {compatibility.wordpressMinimum} ou plus récent |
| WooCommerce | {compatibility.woocommerceMinimum} ou plus récent, installé et actif |
| PHP | {compatibility.phpMinimum} ou plus récent |

WooCommerce doit être installé et actif **avant** que vous activiez Empora. S’il manque, Empora n’active pas ses modules : il reste en veille et affiche à la place un avis dans l’administration, si bien qu’une dépendance manquante ne peut jamais laisser votre boutique à moitié cassée. Le détail complet, y compris les remarques sur HPOS et le multisite, se trouve dans [Configuration requise et compatibilité](/reference/requirements).

:::info Pas encore sur WordPress.org
Empora n’est pas encore répertorié dans le répertoire des extensions de WordPress.org : **Extensions → Ajouter une extension → Rechercher** ne le trouvera donc pas. Pour l’installer, il faut téléverser le ZIP, comme ci-dessous. Quand la fiche du répertoire sera en ligne, cette page le dira et le [journal des modifications](/changelog) publiera l’annonce.
:::

## Installer l’extension {#install-the-plugin}

1. Téléchargez le ZIP de l’extension. La version gratuite est disponible sur [empora.aoneahsan.com](https://empora.aoneahsan.com) ; la version premium est celle que vous recevez après avoir souscrit une formule (voir [Formules et tarifs](/pricing)).
2. Dans l’administration de WordPress, allez dans **Extensions → Ajouter une extension → Téléverser une extension**.
3. Choisissez le fichier `empora-for-woocommerce-*.zip` et cliquez sur **Installer maintenant**.
4. Cliquez sur **Activer**.
5. Ouvrez **Empora** dans le menu d’administration. Les modules du noyau gratuit sont utilisables tout de suite.

Pour activer les modules premium, [activez ensuite votre licence](/getting-started/activating-your-license).

:::tip Version gratuite ou version premium
Les deux versions s’installent de la même façon ; la différence tient aux modules qu’elles contiennent. La version gratuite contient les huit modules du noyau gratuit. La version premium contient en plus les modules premium et le système de mise à jour intégré, mais c’est votre licence, et non le ZIP, qui décide lesquels vous pourrez réellement activer.
:::

## Ce que fait l’activation {#what-activation-does}

Quand Empora s’active, voici ce qu’il fait :

- Il enregistre le menu d’administration de premier niveau **Empora**, avec **Accueil**, **Modules**, **Réglages**, **Rapports** et **Formule**.
- Il déclare la **compatibilité HPOS** auprès de WooCommerce : il peut donc tourner sans risque sur les boutiques qui utilisent le stockage des commandes haute performance.
- Il crée les tables de base de données dont ses modules activés ont besoin, comme celles de la liste de souhaits et du comparateur.
- Il laisse **tous les modules premium désactivés.** Rien ne change sur votre boutique tant que vous n’activez pas vous-même un module. Activer l’extension n’est pas activer une fonction, et c’est voulu : c’est vous qui décidez de ce qui tourne.

## En cas de problème {#if-something-goes-wrong}

Les deux échecs à connaître à l’avance :

- **L’extension refuse de s’activer.** Il s’agit presque toujours d’une version minimale : comparez vos versions de PHP et de WordPress au tableau ci-dessus. WordPress refuse l’activation et en donne la raison.
- **Empora s’active, mais le menu affiche un avis à propos de WooCommerce.** WooCommerce est absent, inactif ou antérieur à la version 8.0. Installez-le ou mettez-le à jour, et l’avis disparaît au chargement suivant d’une page d’administration.

Tout le reste se trouve dans [Dépannage](/troubleshooting).

## Mettre à jour {#updating}

- **Version premium** : le système de mise à jour intégré interroge le serveur de licences et propose les mises à jour sur place, comme n’importe quelle autre mise à jour d’extension dans **Tableau de bord → Mises à jour**. Il lui faut une licence active pour les voir.
- **Version gratuite** : tant que la fiche WordPress.org n’existe pas, mettre à jour signifie téléverser le ZIP plus récent par-dessus la copie installée. Vos réglages et vos données sont conservés ; WordPress ne remplace que les fichiers de l’extension.

Les nouvelles versions sont annoncées dans le [journal des modifications](/changelog), qui publie un [flux RSS](https://empora-docs.aoneahsan.com/changelog/rss.xml).

## Désinstaller {#uninstalling}

Désactiver l’extension coupe ses modules et laisse vos données intactes : désactiver pour tester un conflit est donc sans risque et réversible.

**Supprimer** l’extension conserve par défaut ses réglages et les données de ses modules. Si vous activez **Supprimer toutes les données d’Empora à la désinstallation** dans **Empora → Cartes du tableau de bord** avant de la supprimer, la routine de désinstallation efface ces données. Exportez tout ce que vous voulez garder avant d’activer cette option.

## Ensuite {#next}

- [Démarrage rapide](/getting-started/quick-start) : votre premier module, configuré en cinq minutes.
- [Activer votre licence](/getting-started/activating-your-license) : débloquez les modules premium.
- [Référence des modules](/modules/reference) : les 82 modules et la formule que chacun demande.

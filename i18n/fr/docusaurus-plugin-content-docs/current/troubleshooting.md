---
id: troubleshooting
title: "Résoudre les problèmes d’Empora for WooCommerce"
sidebar_label: "Dépannage"
description: "Des solutions aux problèmes courants d’Empora : menu absent, module premium grisé, licence qui ne s’active pas, rien ne s’affiche sur la boutique, et cache."
keywords:
  - empora troubleshooting
  - woocommerce plugin not working
  - license not activating
sidebar_position: 90
---

import compatibility from '@site/src/data/compatibility.json';

# Dépannage

## Le menu Empora n’apparaît pas {#the-empora-menu-doesnt-appear}

- Vérifiez que **WooCommerce est installé et actif**. Sans lui, Empora reste en veille.
- Vérifiez que PHP est en version **{compatibility.phpMinimum} ou plus récente** et WordPress en version **{compatibility.wordpressMinimum} ou plus récente** (voir [Configuration requise](/reference/requirements)).
- Cherchez dans le journal d’erreurs de votre serveur une erreur fatale provenant d’une extension en conflit.

## Un module premium est grisé ou absent {#a-premium-module-is-greyed-out--missing}

- Il ne fait pas partie de votre formule. Ouvrez **Empora → Formule** et lisez la liste des droits : seuls les modules listés sont débloqués.
- Si vous venez de passer à une formule supérieure, attendez la prochaine validation de la licence ou rechargez **Empora → Formule** pour actualiser les droits.

## La licence ne s’active pas {#license-wont-activate}

| Message | Cause | Solution |
|---|---|---|
| Clé de licence non valide | Faute de frappe ou mauvais compte | Recopiez la clé depuis [votre tableau de bord](https://empora.aoneahsan.com/dashboard/license). |
| Limite de la licence atteinte | Toutes les places de sites sont utilisées | Désactivez un site inutilisé ou passez à une formule supérieure. |
| Échec de la requête / délai dépassé | Le serveur n’arrive pas à joindre l’API de licence | Autorisez le HTTPS sortant vers `empora-api.aoneahsan.com`. |

Voir [Activer votre licence](/getting-started/activating-your-license).

## Un `todo` reste affiché sur le tableau de bord {#a-todo-keeps-showing-on-the-dashboard}

Le vérificateur de configuration du tableau de bord signale les étapes de configuration obligatoires. Ouvrez l’élément signalé : il renvoie à l’écran où vous le terminez (étape de prise en main, constante de sécurité, clé d’intégration). Une fois la condition remplie, l’élément passe à `ok`.

## Une fonction côté boutique ne s’affiche pas {#storefront-feature-doesnt-render}

- Vérifiez que le module est **activé** (grille Modules) et **configuré** (onglet Réglages).
- Votre thème remplace peut-être des modèles WooCommerce : vérifiez les surcharges de modèles WooCommerce de votre thème.
- Un **cache de page complète** peut servir un balisage périmé. Excluez du cache les points de terminaison AJAX (par exemple la requête du filtre de produits).

## Les changements ne prennent pas effet {#changes-dont-take-effect}

- Videz le cache d’objets ou le cache de page après avoir modifié des réglages.
- Forcez le rechargement de l’administration (l’administration React peut garder une vue en cache) et rechargez **Réglages**.

## Une intégration (Square, Klaviyo, SMS…) ne se synchronise pas {#integration-square-klaviyo-sms--not-syncing}

- Revérifiez les identifiants dans l’onglet Réglages de ce module.
- Vérifiez que le HTTPS sortant vers le point de terminaison de ce fournisseur est autorisé (voir [Confidentialité et données](/reference/privacy-and-data) pour les points de terminaison).
- Consultez la vue diagnostics ou journaux du module, s’il en a une.

## Le problème persiste ? {#still-stuck}

- Assistance pour toutes les formules, gratuite comprise : [Assistance et contact](/support).
- Assistance premium et contact : [empora.aoneahsan.com/support](https://empora.aoneahsan.com/support).

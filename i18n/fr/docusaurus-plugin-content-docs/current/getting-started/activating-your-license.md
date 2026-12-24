---
id: activating-your-license
title: "Activer votre licence"
description: "Saisissez et activez une clé de licence Empora sur votre site WordPress pour débloquer les modules premium de votre formule, puis gérez les sites où cette clé est active."
keywords:
  - empora license
  - activate woocommerce license
  - premium woocommerce modules
  - license key
sidebar_position: 3
---

import PlanTable from '@site/src/components/PlanTable';

# Activer votre licence

Une licence n’est nécessaire **que** pour activer les modules premium. Le noyau gratuit n’en a jamais besoin.

## D’où viennent les licences {#where-licenses-come-from}

Achetez une formule sur le site du produit : [empora.aoneahsan.com/pricing](https://empora.aoneahsan.com/pricing). La page des tarifs présente les formules actuelles et ce que chacune comprend. Après l’achat, votre clé de licence apparaît dans [votre compte](https://empora.aoneahsan.com/dashboard/license).

<PlanTable />

## Activer dans WordPress {#activate-inside-wordpress}

1. Allez dans **Empora → Formule**.
2. Collez votre clé de licence dans le champ **Clé API**.
3. Cliquez sur **Activer la licence**.

L’extension appelle le serveur de licences pour activer la clé sur ce site. En cas de succès, la carte **Licence** de l’écran **Formule** affiche :

- le **nom de la formule** active ;
- le **nombre maximal de sites** autorisés ;
- la **liste des droits** en vigueur, c’est-à-dire exactement les modules premium que cette licence débloque.

Une fois la licence activée, les modules premium deviennent disponibles et peuvent être activés dans **Empora → Modules**.

## Comment fonctionne l’activation (sous le capot) {#how-activation-works-under-the-hood}

L’extension communique avec l’API de licence du backend :

| Action | Point de terminaison (extension → serveur) |
|---|---|
| Activer ce site | `POST /api/v1/licenses/activate` |
| Revalider périodiquement | `POST /api/v1/licenses/validate` |
| Libérer ce site | `POST /api/v1/licenses/deactivate` |

L’activation lie la licence à l’URL de votre site et compte dans la limite de sites de la formule. La validation s’exécute selon un calendrier, pour que les droits restent à jour quand vous passez à une formule supérieure ou inférieure.

Consultez la [référence de l’API de licence](/reference/license-api) pour le contrat complet.

## Gérer les sites {#managing-sites}

Vous pouvez associer une licence à plusieurs sites, dans la limite de votre formule. Pour libérer une place :

- **Depuis WordPress :** **Empora → Formule → Déconnecter la licence** sur le site à libérer.
- **Depuis votre compte :** [empora.aoneahsan.com/dashboard/license](https://empora.aoneahsan.com/dashboard/license) → désactivez un site dans la liste des sites connectés.

## Résoudre les problèmes d’activation {#troubleshooting-activation}

| Symptôme | Cause probable | Solution |
|---|---|---|
| « Limite de la licence atteinte » | Toutes les places de sites sont utilisées | Désactivez un site dont vous ne vous servez plus, ou passez à une formule supérieure. |
| « Clé de licence non valide » | Faute de frappe, ou clé d’un autre compte | Recopiez la clé depuis votre tableau de bord. |
| Modules premium toujours masqués | Licence activée, mais page en cache | Rechargez **Empora → Modules** ; la liste des droits s’actualise à chaque validation. |
| La requête d’activation échoue | Le site n’arrive pas à joindre le serveur de licences | Vérifiez que le HTTPS sortant est autorisé depuis votre serveur. |

En savoir plus : [Dépannage](/troubleshooting).

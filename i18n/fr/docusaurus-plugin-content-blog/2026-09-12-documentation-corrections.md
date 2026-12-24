---
title: "Corrections de la documentation : les 78 modules, et les nouvelles limites des formules"
title_meta: "Documentation corrigée et limites des formules"
description: "Trois modules étaient présentés comme indisponibles dans la version 1.0 alors qu’ils étaient déjà activables. C’est corrigé sur tout le site, avec les limites d’enregistrements des formules Free, Starter et Professional."
slug: documentation-corrections-2026-09-12
authors:
  - name: The Empora team
    url: https://empora.aoneahsan.com
categories: [documentation]
date: 2026-09-12
---

Ce site affirmait que trois modules ne pouvaient pas être activés dans la version 1.0. Ce n’était plus vrai depuis leur enregistrement, et les pages n’avaient pas suivi. C’est corrigé aujourd’hui, en même temps que les limites des formules.

<!-- truncate -->

## Les 78 modules s’enregistrent tous {#all-78-modules-register}

`inventory` (Gestion avancée des stocks), `livechat` (Chat en direct et service client) et `store_credit` (Avoir boutique) étaient présentés sur tout ce site comme faisant partie du catalogue, mais impossibles à activer. Ils ont été enregistrés le 2 septembre, et la documentation a continué d’affirmer le contraire.

Chacun des 78 modules du manifeste de l’extension s’enregistre et peut être activé. La seule chose qui décide si vous pouvez activer un module, c’est que votre formule l’inclue ou non.

Les pages de référence de ces trois modules ont été réécrites à partir du code qu’ils exécutent réellement, au lieu de les décrire comme un travail non publié :

- [Gestion avancée des stocks](/modules/reference/inventory) : le stock par emplacement, les transferts avec leur propre cycle de vie, un journal d’audit et l’alerte quotidienne de stock bas.
- [Chat en direct et service client](/modules/reference/livechat) : le widget côté boutique, la liste des agents, l’attribution et le transfert des sessions, et l’interrogation périodique des messages.
- [Avoir boutique](/modules/reference/store-credit) : le registre des avoirs émis, et sa place à côté du Porte-monnaie.

## Porte-monnaie et Avoir boutique sont deux registres, pas deux versions d’une même fonction {#wallet-and-store-credit-are-two-ledgers-not-two-versions-of-one-feature}

La documentation qui présentait Avoir boutique comme un doublon abandonné de Porte-monnaie se trompait sur le rôle des deux modules. **Porte-monnaie** contient l’argent que le client a versé ; **Avoir boutique** contient la valeur émise par la boutique : geste commercial, dédommagement, valeur d’un retour. Ils tiennent des registres séparés parce qu’il ne s’agit pas du même argent. Au paiement, le client voit un seul solde combiné, et l’avoir émis est dépensé en premier, parce qu’il constitue une dette propre à la boutique et qu’il peut expirer.

## Free, Starter et Professional ne plafonnent plus les enregistrements {#free-starter-and-professional-no-longer-cap-records}

Les limites sur le nombre de produits, de commandes et de clients que traitent les modules d’Empora ont été supprimées des formules Free, Starter et Professional. Les cinq formules sont désormais illimitées sur ces trois compteurs.

Les prix, le nombre de sites et le nombre de modules ne changent pas : Free 0 $US (1 site, 7 modules), Starter 19 $US (27 modules), Professional 49 $US (48 modules), Business 99 $US (3 sites, 68 modules), Enterprise 299 $US (sites illimités, les 78). Les quotas d’import et d’export ne changent pas non plus : ils restent la différence concrète entre les formules. Voir [Formules et tarifs](/pricing).

## Autres corrections {#also-corrected}

- La [vue d’ensemble des modules](/modules/overview) listait des noms de modules qui n’existent plus à côté de leurs remplaçants, et affirmait que l’extension comptait « plus de 90 répertoires de modules ». Elle liste désormais les 78 vrais modules par domaine, avec la clé de chacun.
- La page du [programme de parrainage](/modules/reference/referral-program) indiquait qu’aucun des deux types de récompense n’avait d’écouteur, si bien qu’aucune récompense n’était jamais versée. Les deux types ont désormais un écouteur, et un parrainage n’est marqué comme payé qu’une fois le versement confirmé. Une récompense en avoir boutique est créditée sur le porte-monnaie du client : elle nécessite donc que le module Porte-monnaie soit activé.
- `llms.txt`, que lisent les assistants IA, reprenait la même fausse affirmation sur les modules et les anciennes limites des formules.

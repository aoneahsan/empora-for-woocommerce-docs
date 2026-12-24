---
title: "Contenu des lots, paiement avec un solde dans le bloc de paiement, et commandes payées en trop"
title_meta: "Contenu des lots et paiement avec un solde"
description: "L’éditeur de lots compose désormais le contenu d’un lot et choisit où il s’affiche, les clients peuvent payer avec leur avoir boutique et leur porte-monnaie dans le bloc de paiement, et une commande modifiée pour facturer moins peut rendre la différence."
slug: bundle-contents-and-checkout-balance-2026-10-26
authors:
  - name: The Empora team
    url: https://empora.aoneahsan.com
categories: [modules, release]
date: 2026-10-26
---

Trois choses ont changé dans l’extension depuis la dernière mise à jour publiée ici, et les pages de référence les décrivent désormais.

<!-- truncate -->

## Le contenu des lots dans l’éditeur de lots {#bundle-contents-in-the-bundles-editor}

La boîte de dialogue du lot compose le lot entier : jusqu’à 50 articles, chacun avec son produit, sa variation quand le produit est variable, ses quantités par défaut, minimale et maximale, une remise facultative sur l’article et un interrupteur **facultatif**. Vous choisissez aussi les pages produit qui affichent l’offre. L’enregistrement vérifie tout d’un coup et signale chaque problème. Voir [Lots de produits](/modules/reference/bundles#bundle-contents).

## Payer avec un solde dans le bloc de paiement {#paying-from-a-balance-on-the-checkout-block}

L’avoir boutique et l’argent du porte-monnaie peuvent désormais régler tout ou partie d’une commande dans le bloc de paiement, comme dans le paiement classique. L’avoir boutique est utilisé en premier, puis le porte-monnaie, et quand le solde couvre la commande, aucun moyen de paiement n’est nécessaire. Voir [Porte-monnaie → Dépenser au paiement](/modules/reference/wallet#spending-at-checkout).

## Commandes payées en trop {#overpaid-orders}

Quand une commande payée en partie avec un solde est modifiée pour facturer moins, l’écran de la commande affiche le montant payé en trop et le rend au solde du client en une seule étape. Voir [Porte-monnaie → Commandes payées en trop](/modules/reference/wallet#overpaid-orders).

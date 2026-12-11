---
id: product-filters
title: "Guide des filtres de produits"
description: "Configurez les filtres de produits AJAX d’Empora sur les pages boutique et catégorie de WooCommerce : types de filtres, taxonomies personnalisées et emplacement dans la boutique."
keywords:
  - woocommerce ajax filters
  - woocommerce product filters
  - filter by attribute woocommerce
sidebar_position: 1
---

# Guide des filtres de produits

Filtres de produits est un module du **noyau gratuit** qui ajoute le filtrage AJAX à vos pages boutique et catégorie : les clients affinent la liste des produits et les résultats se mettent à jour sans recharger toute la page.

## L’activer {#enable-it}

1. **Empora → Modules** → activez **Filtres de produits**.
2. **Empora → Réglages → Filtres de produits**.

## Choisir les types de filtres {#choose-filter-types}

Les types de filtres courants que vous pouvez activer :

- **Prix** : curseur ou champs de plage.
- **Attributs** : n’importe quel attribut de produit WooCommerce (couleur, taille, matière…).
- **Catégories** et **Étiquettes**.
- **Note** : filtrer selon la note des avis.
- **Taxonomies personnalisées** : enregistrez les vôtres et filtrez selon elles.

N’activez que les filtres utiles à votre catalogue ; trop de filtres ralentissent les acheteurs.

## Emplacement {#placement}

Les filtres s’affichent sur les pages d’archives de la boutique et des catégories. Selon votre thème, vous pouvez placer le panneau de filtres dans une zone de widgets de la barre latérale ou au-dessus de la grille de produits. Le module s’appuie sur les modèles d’archives standard de WooCommerce : la plupart des thèmes bien construits fonctionnent sans modification.

## Remarques sur les performances {#performance-notes}

- Le filtrage passe par **AJAX** : seule la grille de produits est réaffichée.
- Pour les très grands catalogues, préférez des filtres moins nombreux et plus discriminants, et appuyez-vous sur les attributs réellement renseignés sur les produits.
- Combinez avec le module premium **Recherche de produits intelligente** si vous voulez une recherche approximative de produits à côté des filtres structurés.

## Pièges courants {#common-pitfalls}

| Symptôme | Solution |
|---|---|
| Un filtre n’affiche aucune option | L’attribut ou la taxonomie sous-jacents n’ont aucun terme attribué aux produits. Attribuez d’abord des termes. |
| Les filtres n’apparaissent pas | Le thème remplace les modèles d’archives de WooCommerce. Vérifiez les surcharges de modèles WooCommerce de votre thème. |
| Les résultats semblent périmés | Un cache de page sert une ancienne grille. Excluez du cache de page complète le point de terminaison AJAX des archives. |

## Voir aussi {#related}

- [Modules du noyau gratuit](/modules/free-core)
- [Configurer les modules](/modules/configuring-modules)

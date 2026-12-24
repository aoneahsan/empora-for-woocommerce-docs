---
id: dynamic-pricing
title: "Guide des prix dynamiques"
description: "Configurez des remises sur quantité et des remises en pourcentage avec le module gratuit Prix dynamiques d’Empora, et découvrez ce qu’ajoutent les règles de prix avancées premium."
keywords:
  - woocommerce dynamic pricing
  - woocommerce quantity discounts
  - bulk pricing woocommerce
sidebar_position: 3
---

# Guide des prix dynamiques

Les prix dynamiques permettent de faire varier le prix payé par un client selon des règles, plutôt que selon un seul montant fixe. Empora propose un **niveau de base gratuit** et un **niveau avancé premium**.

## Niveau de base gratuit {#free-basic-tier}

Le module Prix dynamiques du noyau gratuit couvre les deux cas les plus courants :

- **Remises sur quantité** : le prix unitaire baisse à mesure que la quantité dans le panier augmente (par exemple de 1 à 4 au prix plein, de 5 à 9 avec 10 % de remise, à partir de 10 avec 20 % de remise).
- **Remise en pourcentage** : une remise en pourcentage simple sur les produits concernés.

Pour le configurer :

1. Activez **Prix dynamiques** dans **Empora → Modules**.
2. Ouvrez **Réglages → Prix dynamiques**.
3. Ajoutez une règle : choisissez les produits ou la catégorie auxquels elle s’applique, choisissez des paliers de quantité ou un pourcentage fixe, puis enregistrez.

## Niveau avancé premium {#premium-advanced-tier}

Les modules premium **Règles de prix dynamiques** et **Règles de quantités** complètent ce niveau avec :

- des règles **par paliers**, sur plusieurs seuils et plusieurs groupes de produits ;
- des prix **selon le rôle** (par exemple pour les clients grossistes, avec le module [**Vente en gros**](/modules/reference/wholesale)) ;
- des périodes de prix **programmées** (des soldes qui commencent et s’arrêtent automatiquement) ;
- des **règles de quantité** : quantités minimale, maximale et par multiple pour chaque produit.

Ces modules demandent une licence active. Activez-les de la même façon dès que votre licence les débloque.

## Comment les règles se combinent {#how-rules-combine}

Quand plusieurs règles peuvent s’appliquer, le module les départage de façon déterministe (la plus spécifique ou la plus avantageuse pour le client, selon votre configuration). Après avoir créé vos règles, testez un panier représentatif pour vérifier que le prix final correspond à votre intention.

## Exemple concret {#worked-example}

> Un torréfacteur vend des sachets de 250 g à 12 \$. Il veut : 6 sachets et plus → 10 % de remise, 12 sachets et plus → 18 % de remise, et les clients ayant le rôle grossiste toujours à 25 % de remise.
>
> - Le niveau gratuit gère les paliers de quantité à 6 et 12 sachets.
> - La règle de 25 % pour le rôle grossiste demande les modules premium de prix selon le rôle et Vente en gros.

## Conseils {#tips}

- Gardez des paliers simples et lisibles sur la page produit : les acheteurs doivent comprendre l’offre d’un coup d’œil.
- Évitez les règles qui se chevauchent et se contredisent ; vérifiez avec un panier de test.
- Combinez avec **Coupons intelligents** pour des promotions par code en plus des prix automatiques.

## Voir aussi {#related}

- [Modules du noyau gratuit](/modules/free-core)
- [Modules premium](/modules/premium)

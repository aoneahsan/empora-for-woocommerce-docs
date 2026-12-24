---
id: store-locator
title: "Localisateur de magasins : horaires et retrait"
sidebar_label: "Localisateur de magasins"
description: "Montrez vos magasins avec leur adresse géolocalisée, leurs horaires, les modalités de retrait et le stock de chacun, et laissez les clients trouver le plus proche."
keywords:
  - woocommerce store locator
  - find a store
  - store finder map
  - per store inventory
format: md
---
## Présentation {#overview}

Le module Localisateur de magasins enregistre les points de vente physiques de la boutique et permet à un client de trouver le plus proche. Chaque magasin porte son adresse, sa position géographique, ses coordonnées de contact, ses horaires d’ouverture, pause de midi comprise, et indique s’il sert de point de retrait, avec ses propres instructions.

Il gère aussi un **stock par magasin** : la quantité d’un produit dont dispose chaque point de vente, avec un seuil de stock faible, actualisée par une tâche en arrière-plan. C’est ce qui permet à la page produit de répondre à la question « quel magasin a ce produit en stock ? »

Une tâche de géocodage convertit les adresses en coordonnées : un magasin est saisi sous forme d’adresse et placé sur la carte sans que personne ait à taper de latitude.

Il s’adresse aux commerçants qui ont des magasins physiques, des points de retrait ou des revendeurs.

## Disponibilité {#availability}

| Élément | Valeur |
| --- | --- |
| Clé du module | `store_locator` |
| Niveau | Premium |
| Clé de droit | `store_locator` |
| Onglet d’administration | `store-locator` |
| Option d’activation | `aiowc_module_enabled_store_locator` (désactivée tant que vous ne l’activez pas) |
| Espace de noms REST | `aiowc/v1` |

Activer le module crée les trois tables ci-dessous et planifie les tâches de géocodage et de stock.

`registerHooks()` ne fait aucune vérification de licence par lui-même ; le registre des modules applique le contrôle du droit de façon centralisée avant de l’appeler.

## Réglages {#settings}

Stockés dans la ligne d’option groupée **`aiowc_storelocator_settings`**, et volontairement pas dans `aiowc_sl_settings` : ce préfixe appartient au module Connexion par réseau social, et les deux modules peuvent être enregistrés en même temps.

| Clé stockée | Valeur par défaut | Signification |
| --- | --- | --- |
| `google_maps_api_key` | `''` | La clé Google Maps. **Vide par défaut** : voir *Géocodage* ci-dessous. |
| `default_zoom` | `12` | Le zoom initial de la carte. |
| `default_radius` | `25` | Le rayon couvert par une recherche de proximité. |
| `radius_unit` | `km` | L’unité dans laquelle ce rayon est exprimé. |
| `max_results` | `20` | Le nombre de magasins renvoyés par une recherche. |
| `enable_inventory_check` | `true` | Indique si le stock par magasin est affiché. |
| `show_store_hours` | `true` | Indique si les horaires d’ouverture sont affichés. |
| `show_directions` | `true` | Indique si un lien d’itinéraire est proposé. |
| `sync_interval_hours` | `6` | La fréquence d’actualisation du stock par magasin. |

## Géocodage {#geocoding}

Une adresse est convertie en coordonnées par la tâche de géocodage, ou à la demande pour un magasin donné.

🔴 **Aucune clé d’API Google Maps n’est fournie, et le module fonctionne sans.** Avec une clé, il géocode via l’API Geocoding de Google. Sans clé, il se rabat sur **Nominatim**, le géocodeur gratuit d’OpenStreetMap.

C’est ce repli qui rend le module utilisable dès l’installation, et il a deux conséquences pratiques à connaître. Nominatim est un service bénévole, avec une politique d’utilisation stricte et une limite de débit basse : géocoder en masse les magasins d’une grande enseigne par son intermédiaire n’est ni rapide, ni courtois envers ce service. Et la carte elle-même est une question distincte du géocodage : une boutique qui veut les fonds de carte de Google a besoin de la clé dans tous les cas.

Dans les deux cas, chaque adresse est envoyée à un service de géocodage tiers. C’est inhérent à la conversion d’une adresse en coordonnées, mais cela doit être un choix assumé plutôt qu’une surprise.

## Magasins {#stores}

| Champ | Signification |
| --- | --- |
| `name`, `slug`, `description` | Le nom du magasin et sa description. |
| `address_line_1`, `_2`, `city`, `state`, `postal_code`, `country` | L’adresse postale. |
| `latitude`, `longitude` | Renseignées par le géocodage, à huit décimales chacune. |
| `phone`, `email`, `website` | Les coordonnées de contact. |
| `is_active` | Indique si le magasin est listé. |
| `is_pickup_location` | Indique si les clients peuvent y retirer leurs achats. **Activé par défaut.** |
| `pickup_instructions` | Ce qu’il faut indiquer à un client qui vient retirer sa commande. |
| `meta_data` | Des données supplémentaires libres, en JSON. |

## Horaires d’ouverture {#opening-hours}

Les horaires sont définis par magasin et par jour de la semaine, avec une heure d’ouverture et une heure de fermeture, un indicateur de fermeture pour les jours où le magasin n’ouvre pas, et une plage de **pause** : un magasin qui ferme à midi est ainsi représenté correctement, et non par deux lignes distinctes.

## Stock par magasin {#per-store-inventory}

Une ligne de stock enregistre la quantité d’un produit ou d’une variation dans un magasin, un seuil de stock faible, un indicateur de disponibilité et la date de la dernière synchronisation. La quantité passe par le filtre `aiowc_store_locator_inventory_quantity` : une boutique qui gère son stock dans un système externe peut ainsi fournir le chiffre réel à la place de celui qui est stocké.

## Écran d’administration {#admin-screen}

L’onglet **Localisateur de magasins** gère les points de vente, leurs horaires et leur stock, lance le géocodage d’un magasin et modifie les neuf réglages du module.

## Points de terminaison de l’API REST {#rest-api-endpoints}

Toutes les routes sont dans `aiowc/v1` et répondent avec l’enveloppe `{ success, data, message }`.

| Méthode | Chemin | Rôle | Permission | Arguments requis |
| --- | --- | --- | --- | --- |
| GET | `/store-locator/stores` | Tous les magasins. | `manage_woocommerce` | – |
| GET / POST | `/store-locator/locations` | Liste et crée des points de vente. | `manage_woocommerce` | `name` à la création |
| PATCH / PUT / POST / DELETE | `/store-locator/locations/{id}` | Gère un point de vente. | `manage_woocommerce` | `id` |
| POST | `/store-locator/stores/{id}/geocode` | Géocode un magasin immédiatement. | `manage_woocommerce` | `id` |
| GET / PATCH / PUT / POST | `/store-locator/stores/{id}/hours` | Lit et écrit les horaires d’ouverture. | `manage_woocommerce` | `id` |
| GET / PATCH / PUT / POST | `/store-locator/stores/{id}/inventory` | Lit et écrit le stock du magasin. | `manage_woocommerce` | `id` |
| GET / PATCH / PUT / POST | `/store-locator/settings` | Lit et écrit les réglages. | `manage_woocommerce` | – |
| GET | `/store-locator/nearby` | Les magasins proches d’un point (`lat`, `lng`). | Publique, avec limite de débit | `lat`, `lng` |
| GET | `/store-locator/geocode` | Convertit un lieu saisi en coordonnées (`q`). | Publique, avec limite de débit | `q` |

Les deux routes publiques sont celles qu’utilise la carte côté boutique : le visiteur saisit un lieu, `/geocode` le résout et `/nearby` renvoie les magasins alentour. Les deux sont soumises à une limite de débit, ce qui compte, car chacune peut déclencher une requête sortante vers un service de géocodage.

## Intégration à WooCommerce {#woocommerce-integration}

| Hook | Ce que fait le module |
| --- | --- |
| `woocommerce_single_product_summary` | Affiche la disponibilité par magasin du produit consulté. |
| `wp_enqueue_scripts` | Charge les ressources de la carte. |

Le **code court** `[empora_store_locator]` affiche le localisateur (la carte, la recherche et les résultats) sur n’importe quelle page.

Notez que le préfixe de ce code court est `empora_`, comme pour les deux codes courts du module Gestion des vendeurs ; ceux des autres modules commencent par `aiowc_`.

## Schéma de base de données {#database-schema}

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_stores` | Les points de vente : nom, slug, description, adresse complète, position géographique, coordonnées de contact, indicateurs d’activité et de point de retrait, instructions de retrait, métadonnées JSON libres. |
| `{prefix}aiowc_store_hours` | Les horaires d’ouverture par magasin et par jour de la semaine, avec heures d’ouverture et de fermeture, indicateur de fermeture et plage de pause. |
| `{prefix}aiowc_store_inventory` | Le stock par magasin : produit ou variation, quantité, seuil de stock faible, disponibilité, heure de la dernière synchronisation. |

## Tâches en arrière-plan {#background-jobs}

| Hook | Intervalle cron | Travail |
| --- | --- | --- |
| `aiowc_store_locator_geocode` | toutes les heures | Géocode les magasins qui ont une adresse mais pas de coordonnées. |
| `aiowc_store_locator_sync_inventory` | toutes les heures | Actualise le stock par magasin, mais seulement une fois `sync_interval_hours` écoulé. |

Les deux tournent sur WP-Cron et sont volontairement décalées l’une par rapport à l’autre (la première démarre cinq minutes après l’activation du module, l’autre quinze), pour ne pas s’exécuter lors du même passage.

La planification de la tâche de stock et sa fréquence **réelle** sont deux choses différentes. L’événement cron se déclenche toutes les heures ; la tâche vérifie alors le temps écoulé depuis la dernière synchronisation et **s’arrête sans rien faire** tant que `sync_interval_hours` n’est pas atteint. Modifier ce réglage prend donc effet immédiatement, sans avoir à replanifier l’événement cron : c’est pourquoi le réglage et la planification se contredisent sur le papier mais s’accordent en pratique.

## Hooks d’action pour les intégrateurs {#action-hooks-for-integrators}

| Hook | Rôle |
| --- | --- |
| `aiowc_store_locator_inventory_quantity` | Filtre : fournit la quantité réelle depuis un système de stock externe. |
| `aiowc_track_event` | Le module est activé ou désactivé. |

## Limites des droits {#entitlement-limits}

`store_locator` est une autorisation accordée ou non, sans plafond sur le nombre de magasins, d’horaires ou de lignes de stock. Le rayon de recherche et le nombre de résultats sont des réglages de la boutique.

## Contrôle de santé {#health-check}

Le module signale un avertissement quand ses tables manquent ou que WooCommerce est inactif ; sinon, il indique qu’il fonctionne normalement. Un module désactivé indique qu’il est désactivé.

## Limites connues {#known-gaps}

- **Le géocodage envoie chaque adresse à un service tiers** : Google avec une clé, Nominatim sans clé. La politique d’utilisation de Nominatim le rend inadapté au géocodage en masse des magasins d’une grande enseigne.
- La tâche de géocodage tourne toutes les heures, sans réglage d’intervalle propre : sur une boutique qui a beaucoup d’adresses non géocodées, elle les traite au rythme d’un passage par heure.
- Le code court est `[empora_store_locator]`, alors que ceux de la plupart des modules commencent par `aiowc_` (les deux du module Gestion des vendeurs utilisent aussi `empora_`) : il est facile de se tromper de mémoire.
- Il n’existe pas d’import groupé des magasins : une enseigne saisit ses points de vente un par un, ou passe par les routes REST.
- Les horaires d’ouverture ne gèrent ni les jours fériés ni les fermetures temporaires : seulement la semaine type.

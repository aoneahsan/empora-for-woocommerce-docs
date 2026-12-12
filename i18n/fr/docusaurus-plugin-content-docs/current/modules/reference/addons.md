---
id: addons
title: "Options supplémentaires de produit"
description: "Ajoutez à un produit des champs configurables (texte à graver, message cadeau, fichier téléversé), facturez-les avec l’article et transmettez les réponses jusqu’à la commande."
keywords:
  - woocommerce product addons
  - product custom fields
  - product personalisation
  - addon pricing
format: md
---
## Présentation {#overview}

Le module Options supplémentaires de produit ajoute des champs à un produit (texte à graver, message cadeau, liste déroulante de finitions, fichier téléversé) et transmet les réponses du client du panier jusqu’à la commande finalisée. Chaque option supplémentaire peut modifier le prix : le champ est à la fois une question et une source de revenus.

Une option supplémentaire est soit globale (proposée sur tous les produits), soit ciblée sur des produits et des catégories précis, avec une liste d’exclusions. Les réponses sont enregistrées dans l’article du panier, réappliquées à chaque calcul des totaux, montrées au client dans le panier, puis écrites sur la ligne de commande une fois le paiement terminé.

Il s’adresse aux boutiques qui vendent des produits configurables ou personnalisés.

## Disponibilité {#availability}

| Élément | Valeur |
| --- | --- |
| Clé du module | `addons` |
| Niveau | Premium |
| Clé de droit | `addons` |
| Onglet d’administration | `product-addons` |
| Option d’activation | `aiowc_module_enabled_addons` (désactivée tant que vous ne l’activez pas) |
| Espace de noms REST | `aiowc/v1` |

Activer le module crée les trois tables ci-dessous, enregistre les valeurs par défaut et planifie la tâche de nettoyage.

`registerHooks()` s’arrête aussitôt quand la licence n’accorde pas `addons`. **Les routes REST sont enregistrées avant la vérification de `enable_addons`** : désactiver ce réglage retire donc le comportement côté boutique (le formulaire du produit, le calcul du prix dans le panier, l’enregistrement dans la commande) tout en laissant les routes d’administration répondre. C’est ce qui garde l’écran d’administration utilisable sur une boutique qui a désactivé la fonction côté clients.

## Réglages {#settings}

Stockés dans la ligne d’option groupée `aiowc_pa_settings`.

| Clé stockée | Valeur par défaut | Signification |
| --- | --- | --- |
| `enable_addons` | `true` | Interrupteur côté boutique. Désactivé, il laisse les routes REST actives mais n’enregistre aucun hook WooCommerce. |
| `allow_file_upload` | `true` | Indique si les options supplémentaires de type fichier acceptent un téléversement. |
| `max_file_size` | `5242880` | Taille maximale acceptée pour un fichier, en octets : 5 Mo. Jamais moins de 1 024 octets. |
| `show_price_adjustments` | `true` | Indique si la variation de prix s’affiche à côté de chaque choix sur la page produit. |

## Types de champs {#field-types}

`field_type` décide à la fois du champ affiché sur la page produit et de la façon dont la réponse est validée. Dix types sont affichés (`text`, `textarea`, `number`, `checkbox`, `select`, `multi_select`, `radio`, `color`, `date` et `file`), et `text` sert de repli pour tout le reste, y compris une valeur stockée non reconnue.

| Type | Validé comme |
| --- | --- |
| `select`, `radio` | Doit être l’un des choix enregistrés de l’option supplémentaire. |
| `multi_select` | Chaque valeur envoyée doit être l’un des choix enregistrés. |
| `number` | Numérique. |
| `date` | Une date analysable. |
| `color` | Une couleur hexadécimale à trois ou six chiffres, comparée à `#rgb`/`#rrggbb`. |
| `checkbox` | L’une des valeurs `0`, `1`, `true`, `false`, `on`, `off`, ou vide. |
| tout le reste | Accepté comme texte. `text`, `textarea` et `file` en font partie. |

Une option supplémentaire obligatoire laissée vide est refusée. Les règles conditionnelles affichent ou masquent une option supplémentaire selon la réponse à un autre champ, avec les opérateurs `equals`, `not_equals`, `contains`, `not_empty` et `empty`.

## Tarification {#pricing}

`price_adjustment_type` décide de ce que coûte la réponse :

| Type | Effet |
| --- | --- |
| `flat` | Ajoute le montant fixe. |
| `percent` | Ajoute un pourcentage du prix du produit. |
| `per_char` | Multiplie le montant par le nombre de caractères saisis. |
| `none` | L’option supplémentaire recueille une réponse sans changer le prix. |

Un choix peut porter son propre ajustement, comparé à la valeur envoyée et utilisé à la place du montant de l’option supplémentaire.

## Téléversements {#uploads}

Une option supplémentaire de type fichier envoie le fichier à `/addons/upload`. Le service refuse un fichier plus gros que `max_file_size` et accepte `image/jpeg`, `image/png`, `image/gif`, `image/webp`, `application/pdf` et `text/plain`, ainsi que tout autre type `image/*`. Le type MIME est déduit à nouveau du nom du fichier, au lieu de faire confiance à celui du téléversement.

`allow_file_upload` s’applique là où le formulaire est affiché : quand le réglage est désactivé, le champ d’une option supplémentaire `file` est **entièrement omis** au lieu d’être désactivé, car un champ désactivé et obligatoire ne peut jamais être rempli et bloquerait le paiement. Le réglage régit le formulaire, pas la route : voir les limites plus bas.

Si la boutique a branché un stockage de fichiers, le téléversement lui est confié par le filtre `aiowc_fileshub_store_file` et l’action `aiowc_fileshub_store` ; sinon, le fichier est stocké par la fonction `wp_handle_upload()` de WordPress. Les téléversements qui n’aboutissent jamais à une commande sont supprimés par la tâche de nettoyage.

## Écran d’administration {#admin-screen}

L’onglet **Options supplémentaires de produit** contient lui-même deux onglets, et celui qui est actif est conservé dans l’URL : un rechargement de la page y revient.

- **Options supplémentaires** liste les options supplémentaires, et les crée, modifie et supprime par les quatre routes `/addons`.
- **Téléversement de fichiers** est une vérification de `/addons/upload`, pour confirmer que les téléversements fonctionnent sur cette boutique.

## Points de terminaison de l’API REST {#rest-api-endpoints}

Toutes les routes sont dans `aiowc/v1` et répondent avec l’enveloppe `{ success, data, message }`.

| Méthode | Chemin | Description | Permission | Arguments requis |
| --- | --- | --- | --- | --- |
| GET | `/addons` | Liste toutes les options supplémentaires. | `manage_woocommerce` | – |
| POST | `/addons` | Crée une option supplémentaire, avec ses choix. | `manage_woocommerce` | `name`, `label`, `field_type` |
| PATCH | `/addons/{id}` | Met à jour une option supplémentaire. | `manage_woocommerce` | – |
| DELETE | `/addons/{id}` | Supprime une option supplémentaire. | `manage_woocommerce` | – |
| GET | `/addons/for-product/{product_id}` | Les options supplémentaires qui s’appliquent à un produit. | Publique, avec limite de débit | – |
| POST | `/addons/calculate-price` | Calcule le prix d’une sélection sans toucher au panier. | Publique, avec limite de débit | `product_id`, `selections` |
| POST | `/addons/upload` | Téléverse un fichier pour une option supplémentaire de type fichier. | Contrôle du téléversement | – |

Les deux lectures publiques sont soumises à une limite de débit au lieu d’être totalement ouvertes, car la boutique les appelle pour des visiteurs non connectés.

## Intégration à WooCommerce {#woocommerce-integration}

| Hook | Ce que fait le module |
| --- | --- |
| `woocommerce_before_add_to_cart_button` | Affiche le formulaire des options supplémentaires sur la page produit. |
| `woocommerce_add_cart_item_data` | Enregistre les réponses envoyées dans l’article du panier. |
| `woocommerce_get_cart_item_from_session` | Restaure ces réponses quand le panier est reconstruit à partir de la session. |
| `woocommerce_before_calculate_totals` | Applique les ajustements de prix, avec la priorité 20. |
| `woocommerce_get_item_data` | Affiche les réponses sous l’article, dans le panier et au paiement. |
| `woocommerce_checkout_create_order_line_item` | Écrit les réponses et le montant facturé sur la ligne de commande. |
| `woocommerce_product_data_tabs` / `_panels` | Ajoute le panneau des options supplémentaires à l’écran de modification du produit. |

Le **code court** `[aiowc_addons_for product_id="123"]` affiche une liste en lecture seule des options supplémentaires qui s’appliquent à un produit. Il ne renvoie rien quand l’identifiant manque ou qu’aucune option supplémentaire ne s’applique.

## Schéma de base de données {#database-schema}

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_addons` | L’option supplémentaire elle-même : nom, libellé, type de champ, indicateurs « obligatoire » et « globale », ciblage par produits et catégories avec exclusions, tarification, règles conditionnelles, ordre de tri, indicateur d’activité. |
| `{prefix}aiowc_addon_options` | Les choix d’une option supplémentaire de type liste, boutons radio ou sélection multiple : valeur, libellé, ajustement de prix propre, ordre de tri. |
| `{prefix}aiowc_addon_values` | Une ligne par réponse enregistrée : la commande et l’article de commande auxquels elle appartient, l’option supplémentaire et son libellé à ce moment-là, la valeur et le prix appliqué. |

Une réponse stocke `addon_label` à côté de l’identifiant de l’option supplémentaire : renommer l’option plus tard ne réécrit pas ce que les commandes passées indiquent comme acheté.

## Tâches en arrière-plan {#background-jobs}

| Hook | Intervalle | Travail |
| --- | --- | --- |
| `aiowc_addons_cleanup_uploads` | quotidien | Supprime les valeurs enregistrées depuis plus de 7 jours qui n’ont jamais abouti à une commande, et demande au stockage de supprimer le fichier. |

## Hooks d’action pour les intégrateurs {#action-hooks-for-integrators}

| Hook | Déclenché quand |
| --- | --- |
| `aiowc_fileshub_store` | Un téléversement est confié au stockage de fichiers. |
| `aiowc_fileshub_store_file` | Filtre : permet au stockage de prendre en charge le téléversement et de renvoyer l’URL du fichier stocké. |
| `aiowc_fileshub_delete` | La tâche de nettoyage écarte un téléversement abandonné. |
| `aiowc_track_event` | Le module est activé ou désactivé, et après chaque passage de nettoyage. |

## Limites des droits {#entitlement-limits}

`addons` est une autorisation accordée ou non, sans plafond sur le nombre d’options supplémentaires, de choix ou de valeurs enregistrées. Les limites chiffrées sont des réglages de la boutique (la taille des fichiers téléversés), plus la limite de débit des deux lectures publiques.

## Contrôle de santé {#health-check}

Le module signale un avertissement quand ses tables manquent ou que WooCommerce est inactif ; sinon, il indique qu’il fonctionne normalement. Un module désactivé indique qu’il est désactivé.

## Limites connues {#known-gaps}

- Il n’existe pas d’action groupée sur la liste des options supplémentaires ; elles se créent, se modifient et se suppriment une par une.
- Les routes REST des options supplémentaires sont enregistrées que `enable_addons` soit activé ou non, mais les deux routes de lecture **publiques** (`for-product`, `calculate-price`) refusent désormais avec `addons_disabled` tant que l’interrupteur est désactivé. Les routes d’**administration** restent accessibles à dessein : c’est par elles que le module se réactive, et un interrupteur qui se couperait lui-même l’accès ne pourrait plus jamais être réactivé.
- La rétention de 7 jours de la tâche de nettoyage est une constante dans la tâche, pas un réglage.

## Changements du 13 septembre 2026 {#changed-on-2026-09-13}

Cette page indiquait auparavant que **`allow_file_upload` masquait le champ sans fermer la route** : une requête envoyée directement à `/addons/upload` était donc acceptée avec le réglage désactivé. Le réglage est désormais vérifié dans la fonction de rappel de permission de la route, qui refuse avec `addon_upload_disabled` avant de lire ou de stocker le moindre fichier. La route échoue donc en restant fermée, et masquer le champ n’est plus la seule barrière entre le réglage et un téléversement.

Une version antérieure de cette page, publiée le même jour, indiquait ensuite que les deux routes de lecture publiques continuaient de répondre quand `enable_addons` était désactivé. Elles refusent désormais avec `addons_disabled`, pour la même raison : l’interrupteur d’un module doit régir ce que répond le serveur, pas seulement ce qu’affiche la boutique. Les routes d’administration en sont exemptées à dessein.

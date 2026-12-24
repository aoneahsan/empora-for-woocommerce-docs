---
id: multi-step-checkout
title: "Paiement en plusieurs étapes"
description: "Découpez la page de paiement classique de WooCommerce en étapes enregistrées au fur et à mesure, vérifiez chaque étape, reprenez la progression et proposez un produit de plus."
keywords:
  - woocommerce multi step checkout
  - checkout steps
  - save checkout progress
  - order bump
format: md
---
## Présentation {#overview}

Le module Paiement en plusieurs étapes découpe la page de paiement unique de WooCommerce en une suite d’étapes (par défaut « Cart », « Shipping », « Payment » et « Review »), en enregistrant la progression à mesure que le client avance. Un client qui part puis revient retrouve l’étape qu’il avait atteinte, avec ce qu’il avait déjà saisi.

Comme chaque étape est validée séparément, le client apprend l’existence d’un problème à l’étape qui l’a causé, au lieu de découvrir toutes les erreurs d’un coup à l’envoi.

Le module apporte aussi deux fonctions de conversion : des badges de confiance affichés à côté de l’étape de paiement, et une **offre complémentaire** (order bump), c’est-à-dire un seul produit proposé pendant le paiement.

Il s’adresse aux paiements longs, où un formulaire unique fait perdre des clients.

## Disponibilité {#availability}

| Élément | Valeur |
| --- | --- |
| Clé du module | `multi-step-checkout` |
| Niveau | Premium |
| Clé de droit | `multi-step-checkout` |
| Onglet d’administration | `multi-step-checkout` |
| Option d’activation | `aiowc_module_enabled_multi-step-checkout` (désactivée tant que vous ne l’activez pas) |
| Espace de noms REST | `aiowc/v1` |

Activer le module crée les deux tables ci-dessous, enregistre les valeurs par défaut et planifie la tâche de nettoyage des sessions.

`registerHooks()` s’arrête tôt quand la licence n’accorde pas `multi-step-checkout`.

## Réglages {#settings}

Stockés dans la ligne d’option groupée `aiowc_msc_settings`.

| Clé stockée | Valeur par défaut | Signification |
| --- | --- | --- |
| `enable_multi_step` | `true` | Indique si le paiement est découpé en étapes. |
| `step_labels` | `['Cart','Shipping','Payment','Review']` | Les noms des quatre étapes affichés dans l’indicateur de progression. |
| `show_trust_badges` | `true` | Indique si les badges de confiance sont affichés. |
| `trust_badges` | « Secure Checkout » (lock) | Les badges eux-mêmes : chacun a un libellé et un nom d’icône. |
| `order_bump_product_id` | `0` | Le produit proposé en offre complémentaire. `0` signifie aucun. |
| `session_ttl_days` | `30` | Durée de conservation d’une session de paiement enregistrée. |

## Étapes et progression enregistrée {#steps-and-saved-progress}

Chaque étape est enregistrée dans la table de sessions du module à mesure que le client la termine, avec pour clé un identifiant de session et, pour un client connecté, son identifiant d’utilisateur. Les données d’étape stockées et la dernière étape atteinte sont ce que renvoie `GET /checkout/restore` : l’indicateur de progression et le formulaire reviennent ainsi là où le client s’était arrêté.

Les sessions portent une date d’expiration calculée à partir de `session_ttl_days`, et la tâche de nettoyage les supprime une fois cette date passée.

## Champs des étapes {#step-fields}

Le module tient sa propre table de champs, pour qu’un champ puisse être attribué à une étape précise, avec son libellé, son type, son indicateur d’obligation, ses options, ses règles de validation et son ordre de tri. C’est ainsi qu’un champ apparaît à l’étape 2 plutôt qu’à l’endroit où le formulaire de paiement l’aurait placé.

## Offre complémentaire {#order-bump}

Quand `order_bump_product_id` désigne un produit, celui-ci est proposé sur `woocommerce_review_order_before_payment`, à côté de la section de paiement, au moment où le client s’engage. Un seul produit, pas une liste.

## Écran d’administration {#admin-screen}

L’onglet **Paiement en plusieurs étapes** permet de modifier les noms des étapes, les badges de confiance, le produit de l’offre complémentaire et la durée de vie des sessions, et gère les champs propres à chaque étape.

## Points de terminaison de l’API REST {#rest-api-endpoints}

Toutes les routes sont dans `aiowc/v1` et répondent avec l’enveloppe `{ success, data, message }`.

| Méthode | Chemin | Rôle | Permission | Arguments requis |
| --- | --- | --- | --- | --- |
| GET | `/checkout/steps/fields` | Toutes les définitions de champs d’étape. | `manage_woocommerce` | – |
| POST | `/checkout/steps/fields` | Crée un champ d’étape. | `manage_woocommerce` | – |
| PATCH | `/checkout/steps/fields/{id}` | Met à jour un champ d’étape. | `manage_woocommerce` | `id` |
| DELETE | `/checkout/steps/fields/{id}` | Supprime un champ d’étape. | `manage_woocommerce` | `id` |
| GET / PATCH / PUT / POST | `/checkout/steps/settings` | Lit et enregistre les réglages du module. | `manage_woocommerce` | – |
| POST | `/checkout/save-step` | Enregistre la progression du client à une étape. | Nonce, avec limite de débit | – |
| POST | `/checkout/validate-step` | Valide une étape sans envoyer la commande. | Nonce, avec limite de débit | – |
| GET | `/checkout/restore` | Restaure l’étape et les données d’une session enregistrée. | Publique, avec limite de débit | – |

Ces routes se trouvent sous `/checkout/steps/` et sur les trois verbes d’étape, tandis que le module distinct [Champs personnalisés du paiement](/modules/reference/checkout) possède `/checkout/fields` et `/checkout/settings` : aucun des deux ne masque les routes de l’autre.

## Intégration à WooCommerce {#woocommerce-integration}

| Hook | Ce que fait le module |
| --- | --- |
| `woocommerce_before_checkout_form` | Affiche l’indicateur de progression des étapes au-dessus du formulaire. |
| `woocommerce_checkout_fields` | Attribue les champs configurés à leurs étapes. |
| `woocommerce_checkout_process` | Valide l’envoi sur l’ensemble des étapes. |
| `woocommerce_review_order_before_payment` | Affiche les badges de confiance et l’offre complémentaire. |
| `wp_enqueue_scripts` | Charge les scripts et les styles de la navigation entre étapes et de l’enregistrement de la progression. |

## Schéma de base de données {#database-schema}

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_checkout_sessions` | La progression enregistrée : l’identifiant de session, le client s’il est connecté, les données d’étape, la dernière étape atteinte et une date d’expiration. |
| `{prefix}aiowc_msc_checkout_fields` | Les définitions des champs d’étape : clé, libellé, type, étape de rattachement, indicateur d’obligation, options, règles de validation, ordre de tri, indicateur d’activation. |

La table des champs porte un préfixe `msc_`, car le nom plus simple appartient au module distinct [Champs personnalisés du paiement](/modules/reference/checkout).

## Tâches en arrière-plan {#background-jobs}

| Hook | Intervalle | Travail |
| --- | --- | --- |
| `aiowc_checkout_cleanup_sessions` | tous les jours | Supprime les sessions enregistrées dont la date d’expiration est passée. |

La tâche tourne sur WP-Cron ; elle est planifiée pour la première fois une heure après l’activation du module.

## Hooks d’action pour les intégrateurs {#action-hooks-for-integrators}

| Hook | Déclenché quand |
| --- | --- |
| `aiowc_track_event` | Le module est activé ou désactivé. |

## Limites des droits {#entitlement-limits}

`multi-step-checkout` est une autorisation accordée ou non, sans plafond sur le nombre de champs d’étape ou de sessions enregistrées. L’offre complémentaire se limite à **un** produit par conception, et non à cause d’une limite imposée par la licence.

## Contrôle de santé {#health-check}

Le module signale un avertissement quand ses tables manquent ou que WooCommerce est inactif ; sinon, il indique qu’il fonctionne normalement. Un module désactivé indique qu’il est désactivé.

## Limites connues {#known-gaps}

- **Deux modules filtrent `woocommerce_checkout_fields`** : celui-ci et [Champs personnalisés du paiement](/modules/reference/checkout). Quand les deux sont activés, ils modifient le même tableau de champs, et rien ne coordonne le résultat ni ne signale que les deux sont actifs.
- Le nombre d’étapes est fixé à quatre par les libellés par défaut ; le réglage renomme les étapes, il n’en ajoute ni n’en retire.
- L’offre complémentaire est un simple identifiant de produit, sans ciblage : elle est proposée à tous les clients, quel que soit le contenu du panier.
- Une session enregistrée conserve ce que le client a saisi jusqu’à son expiration, soit 30 jours par défaut. Ce sont des données du formulaire de paiement stockées au repos, à prendre en compte dans la politique de conservation et de confidentialité de la boutique.

## Changements du 12 décembre 2026 {#changed-on-2026-12-12}

Le badge de confiance `Money-Back Guarantee` n’est plus livré par défaut ; le seul badge par défaut est désormais **Secure Checkout**.

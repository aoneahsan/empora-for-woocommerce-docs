---
id: upsells
title: "Tunnels de vente et ventes additionnelles"
description: "Proposez des produits supplémentaires à quatre moments : une offre complémentaire (order bump) au paiement, une offre après l’achat, les produits souvent achetés ensemble et une vente croisée dans le panier, avec des tests A/B."
keywords:
  - woocommerce upsells
  - order bump
  - post purchase offer
  - cross-sell
format: md
---
## Présentation {#overview}

Le module Tunnels de vente et ventes additionnelles propose des produits supplémentaires à quatre moments du parcours : une offre complémentaire (order bump) dans le récapitulatif de la commande au paiement, une offre après l’achat sur la page de remerciement, un bloc « Souvent achetés ensemble » sur la page produit, et un bloc de vente croisée sous le tableau du panier.

Chaque offre enregistre ses propres affichages, conversions et revenus, et deux offres peuvent être mises en concurrence dans un test A/B, qu’une tâche quotidienne tranche dès que le trafic observé est suffisant.

Il s’adresse aux boutiques qui veulent augmenter leur panier moyen sans extension de tunnel de vente séparée. Les offres sont stockées dans la table propre à l’extension, et non comme des produits WooCommerce.

## Disponibilité {#availability}

| Élément | Valeur |
| --- | --- |
| Clé du module | `upsells` |
| Niveau | Premium |
| Clé de droit | `upsells` |
| Onglet d’administration | `upsells`, dans **Prix et promotions** |
| Option d’activation | `aiowc_module_enabled_upsells` (désactivée tant que vous ne l’activez pas) |
| Espace de noms REST | `aiowc/v1` |

Activer le module crée les trois tables ci-dessous, enregistre les valeurs par défaut et planifie les deux tâches via Action Scheduler. Le désactiver annule leur planification.

## Réglages {#settings}

Stockés dans la ligne d’option groupée `aiowc_up_settings` ; les anciennes options par clé `aiowc_up_<key>` sont migrées à la première lecture, que `registerHooks()` déclenche avant toute lecture d’un réglage.

| Clé stockée | Valeur par défaut | Signification |
| --- | --- | --- |
| `enable_order_bumps` | `true` | Enregistre le gestionnaire des offres complémentaires au paiement. |
| `enable_post_purchase` | `true` | Enregistre le gestionnaire de la page de remerciement. |
| `enable_fbt` | `true` | Enregistre le gestionnaire « Souvent achetés ensemble ». |
| `fbt_algorithm` | `manual` | Enregistré et renvoyé par la route des réglages ; les suggestions viennent des offres correspondantes. |
| `default_discount_type` | `percentage` | Le type de remise avec lequel démarre une nouvelle offre. |
| `ab_test_min_sample` | `100` | Le nombre d’affichages dont une variante a besoin avant qu’un test A/B puisse être tranché. |

Les trois réglages `enable_*` sont lus une seule fois, à l’enregistrement des hooks : en désactiver un signifie que le gestionnaire correspondant n’est jamais construit pendant la requête. Le gestionnaire de vente croisée du panier n’a pas d’interrupteur et est toujours enregistré.

## Types d’offres {#offer-types}

| Type | Où elle apparaît |
| --- | --- |
| `order_bump` | Au paiement, avant le bouton de validation. |
| `post_purchase` | Sur la page de remerciement, une fois la commande passée. |
| `fbt` | Sur la page produit, sous le résumé. |
| `cross_sell` | Sous le tableau du panier. |

Chaque offre porte les identifiants des produits déclencheurs, ceux des produits proposés, un type de remise (`percentage`, `fixed` ou `free`) et sa valeur, une priorité, une position d’affichage, un bloc JSON de conditions et un état. Les affichages, les conversions et les revenus s’accumulent sur la ligne de l’offre.

## Tests A/B {#ab-tests}

Un test associe deux identifiants d’offre, en variante A et variante B, avec une répartition du trafic fixée à 50 par défaut. `AbTestEvaluationJob` tourne chaque jour et tranche un test dès que chaque variante a au moins `ab_test_min_sample` affichages ; il écrit alors l’identifiant de la gagnante et l’heure de fin sur la ligne du test.

## Écran d’administration {#admin-screen}

L’onglet **Ventes additionnelles** affiche trois tuiles de synthèse et un tableau des offres, et appelle `GET /upsells/offers`. **Créer une offre** ouvre un éditeur : les offres sont créées ici et stockées par le module.

## Points de terminaison de l’API REST {#rest-api-endpoints}

Toutes les routes sont dans `aiowc/v1`, exigent `manage_woocommerce` (plus un nonce REST pour les requêtes authentifiées par cookie) et répondent avec l’enveloppe `{ success, data, message }`.

| Méthode | Chemin | Rôle | Arguments requis |
| --- | --- | --- | --- |
| GET | `/upsells/offers` | Les offres, paginées ; filtres `type` et `status`, plus `page` et `per_page`. | – |
| POST | `/upsells/offers` | Crée une offre. | – |
| GET | `/upsells/offers/{id}` | Lit une offre. | – |
| PUT / PATCH / POST | `/upsells/offers/{id}` | Met à jour une offre. | – |
| DELETE | `/upsells/offers/{id}` | Supprime une offre. | – |
| GET | `/upsells/ab-tests` | Liste les tests A/B. | – |
| POST | `/upsells/ab-tests` | Crée un test A/B entre deux variantes d’offre. | – |
| GET | `/upsells/ab-tests/{id}` | Les résultats d’un test. | – |
| GET | `/upsells/analytics` | Les affichages, conversions et revenus de l’ensemble des offres. | – |
| GET | `/upsells/settings` | Lit les réglages ci-dessus. | – |
| PUT / PATCH / POST | `/upsells/settings` | Met à jour les réglages ci-dessus. | – |

## Intégration à WooCommerce {#woocommerce-integration}

| Hook | Priorité | Ce que fait le module |
| --- | --- | --- |
| `woocommerce_review_order_before_submit` | 20 | Affiche les offres complémentaires au paiement. |
| `woocommerce_checkout_order_processed` | 10 | Applique à la commande les offres complémentaires acceptées. |
| `woocommerce_thankyou` | 5 | Affiche les offres après l’achat. |
| `woocommerce_after_single_product_summary` | 15 | Affiche le bloc « Souvent achetés ensemble ». |
| `woocommerce_after_cart_table` | 10 | Affiche le bloc de vente croisée du panier. |
| `wp_enqueue_scripts` | 10 | Charge les ressources de chaque gestionnaire. |

Accepter ou refuser une offre passe par `admin-ajax.php`, enregistré pour les acheteurs connectés comme pour les visiteurs :

| Action AJAX | Effet |
| --- | --- |
| `aiowc_accept_order_bump` | Accepte une offre complémentaire au paiement. |
| `aiowc_accept_post_purchase` | Accepte une offre après l’achat. |
| `aiowc_decline_post_purchase` | Refuse une offre après l’achat. |
| `aiowc_add_fbt_bundle` | Ajoute au panier un lot « Souvent achetés ensemble ». |

## Schéma de base de données {#database-schema}

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_upsell_offers` | Les offres : titre, type, identifiants des produits déclencheurs et proposés, remise, priorité, position, conditions, état, et compteurs cumulés d’affichages, de conversions et de revenus. |
| `{prefix}aiowc_upsell_ab_tests` | Les tests : identifiant de l’offre, identifiants des deux variantes, répartition du trafic, état, gagnante et horodatages. |
| `{prefix}aiowc_upsell_logs` | Une ligne par affichage, acceptation et refus, avec la variante et le revenu. |

Les lectures d’offres sont mises en cache pendant une heure, dans des transients nommés `aiowc_up_offer_*`.

## Tâches en arrière-plan {#background-jobs}

| Hook | Intervalle | Travail |
| --- | --- | --- |
| `aiowc_upsell_ab_evaluate` | tous les jours | Tranche les tests A/B dont les variantes ont dépassé `ab_test_min_sample` affichages. |
| `aiowc_upsell_log_cleanup` | toutes les semaines | Supprime les lignes de journal de plus de 180 jours, une durée modifiable par le filtre `aiowc_upsell_log_retention_days`. |

## Limites des droits {#entitlement-limits}

`upsells` est une autorisation accordée ou non, sans plafond chiffré. Les limites chiffrées du module sont des réglages de la boutique et des constantes : l’échantillon minimal des tests A/B, la conservation des journaux pendant 180 jours et le cache d’une heure des offres.

## Contrôle de santé {#health-check}

Le module signale un avertissement quand ses tables manquent ou que WooCommerce est inactif. Sinon, il indique qu’il fonctionne normalement.

## Limites connues {#known-gaps}

- Le tableau des offres de l’administration lit une structure de réponse que la route ne renvoie pas : il est donc toujours vide.
- Le bouton « Créer une offre » renvoie vers un type de produit qui n’existe pas ; il n’existe aucune interface pour créer, modifier ou supprimer des offres, ni d’écran pour les tests A/B ou les statistiques.
- `fbt_algorithm` est stocké et renvoyé, mais ne sélectionne aucun algorithme : les suggestions « Souvent achetés ensemble » viennent des offres dont les produits déclencheurs correspondent, quelle que soit la valeur.

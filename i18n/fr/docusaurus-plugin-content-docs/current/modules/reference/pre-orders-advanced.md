---
id: pre-orders-advanced
title: "Précommandes (avancé)"
description: "Vendez un produit WooCommerce avant l’arrivée du stock : prenez un acompte au paiement, suivez chaque précommande dans ses propres états et encaissez le reste à la sortie."
keywords:
  - woocommerce pre-orders
  - deposit payment
  - balance capture
  - release date
format: md
---
## Objectif {#goal}

Vendre un produit avant qu’il soit en stock, encaisser un acompte au paiement et prélever le solde à la sortie du produit. Une fiche de précommande est créée à partir de la commande du client, suivie selon son propre état, puis soldée par une tâche planifiée qui utilise la passerelle de paiement WooCommerce déjà en place dans la boutique.

## Niveau et droit {#tier-and-entitlement}

| Champ | Valeur |
| --- | --- |
| Niveau | Premium |
| Clé de droit | `pre-orders-advanced` |
| Onglet d’administration | `pre-orders` |
| Clé du module | `pre-orders-advanced` |
| Préfixe des réglages | `aiowc_po_` |

Les hooks ne s’enregistrent que si `aiowc_module_enabled_pre-orders-advanced` est vrai et que la licence accorde le droit `pre-orders-advanced`.

## Ce que fait le code {#what-the-code-does}

- Deux champs méta de produit indiquent qu’un produit est en précommande et lui donnent une date de disponibilité prévue.
- Un produit marqué en précommande est déclaré en stock via `woocommerce_product_is_in_stock` : il reste ainsi achetable en rupture de stock, et un badge s’affiche dans le résumé du produit.
- Quand une commande est traitée, chacune de ses lignes en précommande devient une fiche de précommande qui conserve le produit, la variation, le client, la commande, le type et le montant de l’acompte, le prix du produit et la date de disponibilité.
- Le solde est prélevé avec le jeton de paiement WooCommerce enregistré par défaut par le client pour la passerelle utilisée par la commande, en appelant la méthode `process_payment` de cette passerelle. L’extension ne fournit aucun prestataire de paiement à elle ; elle pilote la passerelle dont la boutique dispose déjà.
- Un prélèvement qui ne peut pas aboutir marque la précommande `failed` avec une raison : `wc_unavailable`, `order_missing`, `no_customer_or_gateway`, `no_token`, `gateway_unavailable`, `gateway_failed` ou `exception`.
- Des notifications client consignées pour chaque précommande et envoyées par `wp_mail`. Les types sont `confirmation`, `reminder`, `charge_due`, `charged`, `shipping_soon`, `shipped` et `failed`.
- Un code court qui permet au client de voir l’état de ses précommandes.

## Réglages {#settings}

Lus par `ModuleSettings` avec le préfixe `aiowc_po_` ; les valeurs par défaut sont `PreOrdersAdvancedModule::DEFAULTS`. Le point de terminaison des réglages accepte exactement ces six clés.

| Réglage | Valeur par défaut | Signification |
| --- | --- | --- |
| `enable_pre_orders` | `true` | Interrupteur général des précommandes |
| `require_deposit` | `false` | Indique si un acompte est encaissé au lieu du prix total |
| `deposit_type` | `percentage` | Façon dont `deposit_amount` est interprété |
| `deposit_amount` | `50.0` | Montant de l’acompte, en pourcentage ou en montant fixe selon le type |
| `auto_charge_on_release` | `true` | Indique si la tâche quotidienne de prélèvement solde automatiquement les montants restants |
| `notify_before_days` | `7` | Nombre de jours avant la date de disponibilité auquel le rappel est envoyé |

## Champs du produit {#product-fields}

Affichés dans l’éditeur de produit de WooCommerce sur `woocommerce_product_options_advanced` et enregistrés sur `woocommerce_process_product_meta`. Le gestionnaire d’enregistrement vérifie `edit_product` et contrôle lui-même le nonce des métadonnées du produit, sans compter sur WooCommerce pour l’avoir fait.

| Clé méta | Champ | Signification |
| --- | --- | --- |
| `_aiowc_po_enabled` | Activer la précommande (case à cocher) | Stocké sous la forme `yes` ou `no` |
| `_aiowc_po_availability` | Date de disponibilité (`YYYY-MM-DD`) | Date de sortie prévue |

## Écran d’administration {#admin-screen}

Onglet d’administration `pre-orders`. Il liste les précommandes par état et propose les actions par fiche qu’expose la couche REST (prélever, annuler, honorer et envoyer une notification), ainsi que le formulaire de réglages.

## Schéma de base de données {#database-schema}

Créées par `Schema/PreOrdersSchema.php` en version de schéma `1.0.0`.

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_pre_orders` | Une ligne par article précommandé, avec l’acompte, le solde dû, l’état et la date de disponibilité |
| `{prefix}aiowc_pre_order_notifications` | Un journal des notifications envoyées pour une précommande |

## Points de terminaison REST {#rest-endpoints}

Espace de noms `aiowc/v1`. Toutes les réponses utilisent l’enveloppe partagée.

| Méthode | Chemin | Rôle | Arguments requis | Permission |
| --- | --- | --- | --- | --- |
| GET | `/pre-orders` | Liste les précommandes, avec filtre par `status` et pagination | — | Gestion |
| POST | `/pre-orders` | Crée une fiche de précommande | `product_id`, `order_id` | Gestion |
| GET | `/pre-orders/{id}` | Lit une précommande | `id` | Sa propre fiche, ou gestion |
| POST | `/pre-orders/{id}/charge` | Prélève tout de suite le solde restant dû | `id` | Gestion |
| POST | `/pre-orders/{id}/cancel` | Annule la précommande | `id` | Gestion |
| POST | `/pre-orders/{id}/fulfill` | Marque la précommande comme honorée | `id` | Gestion |
| POST | `/pre-orders/{id}/notify` | Envoie une notification du `type` indiqué | `id`, `type` | Gestion |
| GET | `/pre-orders/my` | Les précommandes du client connecté | — | Utilisateur connecté |
| GET | `/pre-orders/settings` | Lit les réglages | — | Gestion |
| PUT / PATCH / POST | `/pre-orders/settings` | Met à jour les réglages | — | Gestion |

`POST /pre-orders` accepte aussi `variation_id`, `user_id`, `deposit_type`, `deposit_amount`, `product_price` et `availability_date`.

## Intégration à WooCommerce {#woocommerce-integration}

| Hook | Priorité | Effet |
| --- | --- | --- |
| `woocommerce_product_options_advanced` | par défaut | Affiche les deux champs du produit |
| `woocommerce_process_product_meta` | 10 | Enregistre les deux champs du produit |
| `woocommerce_product_is_in_stock` | 10 | Déclare un produit en précommande comme étant en stock |
| `woocommerce_single_product_summary` | 24 | Affiche le badge de précommande |
| `woocommerce_checkout_order_processed` | 30 | Crée les fiches de précommande à partir des lignes de la commande |

### Code court {#shortcode}

| Code court | Rôle |
| --- | --- |
| `[aiowc_pre_order_status]` | Affiche l’état des précommandes du client actuel |

Aucun bloc n’est enregistré.

### Actions émises {#emitted-actions}

| Action | Déclenchée quand |
| --- | --- |
| `aiowc_pre_order_charged` | Un prélèvement du solde réussit, ou il ne restait rien à prélever |
| `aiowc_track_event` avec `pre_order_charged` | Un prélèvement par la passerelle réussit |

## Tâches en arrière-plan {#background-jobs}

Les deux tournent sur le planificateur cron de WordPress, une fois par jour.

| Hook | Rôle |
| --- | --- |
| `aiowc_pre_orders_charge` | Prélève les soldes des précommandes dont le produit est sorti, quand `auto_charge_on_release` est activé |
| `aiowc_pre_orders_notify` | Envoie les rappels de disponibilité `notify_before_days` jours avant la date de sortie |

## Limites des droits {#entitlement-limits}

Le droit `pre-orders-advanced` conditionne le module dans son ensemble. Le code du module n’implémente aucun plafond sur le nombre de produits ou de fiches en précommande.

## Documentation associée {#related-documentation}

- [Architecture des modules](/reference/architecture)

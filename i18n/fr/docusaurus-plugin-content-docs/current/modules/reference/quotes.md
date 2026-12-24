---
id: quotes
title: "Demander un devis : panier de devis et offres"
sidebar_label: "Demande de devis"
description: "Les clients remplissent un panier de devis avec des produits à prix négocié, écrivent à la boutique, reçoivent des prix, et le devis accepté devient une commande WooCommerce."
keywords:
  - woocommerce request a quote
  - quote basket
  - b2b quoting
  - negotiated pricing
format: md
---
## Objectif {#goal}

Remplacer « Ajouter au panier » par « Demander un devis » pour les produits dont le prix se négocie. Un visiteur rassemble des produits dans un panier de devis, envoie une demande, échange des messages avec la boutique et reçoit des prix proposés. Un devis accepté est converti en véritable commande WooCommerce. Il s’adresse au commerce entre professionnels, à la vente en gros et aux boutiques qui fabriquent sur commande.

Si la boutique doit seulement masquer les prix et recevoir des demandes, sans offres chiffrées, [Mode catalogue](/modules/reference/catalog-mode) est le module plus léger.

Si les acheteurs professionnels paient toujours le même prix réduit, il n’y a rien à négocier : [Vente en gros](/modules/reference/wholesale) le leur affiche dès qu’ils se connectent.

## Niveau et droit {#tier-and-entitlement}

| Champ | Valeur |
| --- | --- |
| Niveau | Premium |
| Clé de droit | `quotes` |
| Onglet d’administration | `quotes` |
| Clé du module | `quotes` |
| Préfixe des réglages | `aiowc_qt_` |

Les hooks ne s’enregistrent que si `aiowc_module_enabled_quotes` est vrai et que la licence accorde le droit `quotes`.

## Ce que fait le code {#what-the-code-does}

- Un panier de devis propre à chaque visiteur, piloté par trois actions admin-ajax enregistrées pour les visiteurs connectés comme non connectés.
- Un bouton **Ajouter au devis** affiché après le bouton d’ajout au panier, sur la fiche produit et dans les listes de produits de la boutique.
- Des demandes de devis qui portent l’e-mail, le nom, le téléphone, l’entreprise et les notes du client, ainsi que les articles demandés.
- Un fil de messages sur chaque devis, alimenté à la fois par le client et par la boutique.
- Des prix proposés article par article par la boutique, et une action d’acceptation côté client.
- La conversion d’un devis accepté en commande WooCommerce par `wc_create_order()`.
- Un point de terminaison **Devis** ajouté à l’espace Mon compte de WooCommerce, avec son propre élément de menu et son titre de page.
- Six e-mails transactionnels envoyés par `wp_mail`, déclenchés par les actions propres au module plutôt que par le système d’e-mails de WooCommerce.

### États d’un devis {#quote-statuses}

`updateStatus()` accepte exactement six valeurs : `pending`, `replied`, `accepted`, `declined`, `expired` et `converted`. Toute autre valeur est rejetée.

## Réglages {#settings}

Lus par `ModuleSettings` avec le préfixe `aiowc_qt_` ; les valeurs par défaut sont `QuotesModule::DEFAULTS`.

| Réglage | Valeur par défaut | Signification |
| --- | --- | --- |
| `enable_for_guests` | `true` | Indique si un visiteur non connecté peut demander un devis |
| `require_login` | `false` | Indique si une demande exige un compte |
| `quote_validity_days` | `14` | Jours de validité d’un devis avant que la tâche d’expiration ne le ferme |
| `notification_email` | vide | Adresse à laquelle sont envoyées les copies destinées à la boutique |
| `enable_negotiations` | `true` | Indique si le fil de messages est proposé |
| `min_quote_amount` | `0` | Valeur minimale du panier qu’une demande doit atteindre |
| `show_on_all_products` | `false` | Indique si le bouton de devis apparaît sur tous les produits plutôt que sur une sélection |
| `basket_page_id` | `0` | Page qui contient le code court du panier de devis |
| `reminder_days_before` | `3` | Nombre de jours avant l’expiration auquel le rappel est envoyé |

## Écran d’administration {#admin-screen}

Onglet d’administration `quotes`. Il liste les devis avec des filtres par état et par recherche, ouvre un devis pour lire son fil de messages et y répondre, fixe les prix proposés, change l’état, convertit un devis accepté en commande et affiche les chiffres de la vue d’ensemble.

## Schéma de base de données {#database-schema}

Créées par `Schema/DatabaseSchema.php` en version de schéma `1.0.0`.

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_quotes` | La demande elle-même : coordonnées du client, état, notes et validité |
| `{prefix}aiowc_quote_items` | Les produits demandés, les quantités et les prix proposés |
| `{prefix}aiowc_quote_messages` | Le fil de messages entre le client et la boutique |

## Points de terminaison REST {#rest-endpoints}

Espace de noms `aiowc/v1`. Toutes les réponses utilisent l’enveloppe partagée.

### Client {#customer}

| Méthode | Chemin | Rôle | Arguments requis | Permission |
| --- | --- | --- | --- | --- |
| POST | `/quotes` | Envoie une demande de devis ; accepte aussi `name`, `phone`, `company`, `customer_notes` | `email`, `items` | Contrôle d’écriture publique |
| GET | `/quotes/my-quotes` | Les devis du client, paginés | — | Client |
| GET | `/quotes/{id}` | Lit un devis | `id` | Client |
| POST | `/quotes/{id}/accept` | Accepte les prix proposés | `id` | Client |
| GET | `/quotes/{id}/messages` | Lit le fil de messages | `id` | Client |
| POST | `/quotes/{id}/messages` | Publie un message du client | `id`, `message` | Client |

### Marchand {#shop}

Permission : gestion.

| Méthode | Chemin | Rôle | Arguments requis |
| --- | --- | --- | --- |
| GET | `/quotes/admin` | Liste les devis, avec filtre par `status` et `search`, et pagination | — |
| GET | `/quotes/overview` | Les chiffres agrégés de la vue d’ensemble de l’administration | — |
| POST | `/quotes/{id}/offer` | Fixe les prix proposés pour les articles du devis | `id`, `prices` |
| POST | `/quotes/{id}/reply` | Publie un message de la boutique | `id`, `message` |
| PUT / PATCH / POST | `/quotes/{id}/status` | Change l’état ; peut aussi enregistrer des `notes` | `id`, `status` |
| POST | `/quotes/{id}/convert` | Crée une commande WooCommerce à partir du devis | `id` |
| GET | `/quotes/settings` | Lit les réglages | — |
| PUT / PATCH / POST | `/quotes/settings` | Met à jour les réglages | — |

## Intégration à WooCommerce et à WordPress {#woocommerce-and-wordpress-integration}

### Boutique {#storefront}

| Hook | Priorité | Effet |
| --- | --- | --- |
| `woocommerce_after_add_to_cart_button` | par défaut | Affiche le bouton de devis sur la page produit |
| `woocommerce_after_shop_loop_item` | 15 | Affiche le bouton de devis dans les listes de produits |
| `wp_enqueue_scripts` | par défaut | Charge les scripts et les styles du module |

### Mon compte {#my-account}

| Hook | Priorité | Effet |
| --- | --- | --- |
| `init` | par défaut | Enregistre le point de terminaison de compte `quotes` |
| `woocommerce_account_menu_items` | par défaut | Ajoute l’élément de menu Devis |
| `woocommerce_account_quotes_endpoint` | par défaut | Affiche la page des devis |
| `the_title` | 10 | Fournit le titre de page du point de terminaison |

### Panier de devis {#basket}

| Hook | Effet |
| --- | --- |
| `wp_ajax_aiowc_add_to_quote_basket` / `wp_ajax_nopriv_…` | Ajoute un article au panier de devis |
| `wp_ajax_aiowc_remove_from_quote_basket` / `wp_ajax_nopriv_…` | Retire un article |
| `wp_ajax_aiowc_update_quote_basket` / `wp_ajax_nopriv_…` | Met à jour les quantités |

### Code court {#shortcode}

| Code court | Rôle |
| --- | --- |
| `[aiowc_quote_basket]` | Affiche le panier de devis |

Aucun bloc n’est enregistré.

### E-mails et actions qui les déclenchent {#emails-and-the-actions-behind-them}

Le service de notification écoute quatre des actions propres au module et envoie les e-mails par `wp_mail`.

| Action | E-mails envoyés |
| --- | --- |
| `aiowc_quote_created` | Notification à la boutique, confirmation au client |
| `aiowc_quote_status_changed` | Avis au client : devis accepté, refusé, expiré ou converti |
| `aiowc_quote_admin_reply` | Avis de réponse au client |
| `aiowc_quote_customer_message` | Avis de message à la boutique |

## Tâches en arrière-plan {#background-jobs}

Les trois tournent sur le planificateur cron de WordPress.

| Hook | Fréquence | Rôle |
| --- | --- | --- |
| `aiowc_raq_check_expiration` | Toutes les heures | Fait expirer les devis au-delà de `quote_validity_days` |
| `aiowc_quote_reminder` | Deux fois par jour | Envoie le rappel `reminder_days_before` jours avant l’expiration |
| `aiowc_raq_cleanup` | Tous les jours | Supprime les données de devis périmées |

## Limites des droits {#entitlement-limits}

Le droit `quotes` conditionne le module dans son ensemble. `min_quote_amount` est un plancher qu’une boutique fixe pour ses demandes, pas une limite de licence, et le module ne plafonne ni le nombre de devis ni le nombre d’articles par devis.

## Documentation associée {#related-documentation}

- [Architecture des modules](/reference/architecture)

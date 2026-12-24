---
id: catalog-mode
title: "Mode catalogue et demande de devis"
description: "Masquez les prix et le bouton d’ajout au panier et recevez des demandes à la place : pour les boutiques de gros, de fabrication sur commande et professionnelles, qui établissent un devis plutôt que d’afficher un prix."
keywords:
  - woocommerce catalog mode
  - hide prices
  - quote request
  - enquiry form
format: md
---
## Présentation {#overview}

Le module Mode catalogue et demande de devis transforme une boutique WooCommerce en catalogue consultable : il peut masquer les prix, retirer le bouton d’ajout au panier et proposer un formulaire de demande à la place. Les demandes sont enregistrées, reçoivent une réponse depuis l’écran d’administration et sont envoyées par e-mail aux deux parties.

Il s’adresse aux boutiques de gros, de fabrication sur commande et aux boutiques professionnelles, où un prix se donne sur devis au lieu d’être publié, ainsi qu’aux boutiques qui veulent garder leur catalogue ouvert pendant que le paiement est fermé.

Ici, une demande est un message. Si la boutique doit envoyer des offres chiffrées que le client accepte et transforme en commande, c’est [Demander un devis](/modules/reference/quotes).

## Disponibilité {#availability}

| Élément | Valeur |
| --- | --- |
| Clé du module | `catalog_mode` |
| Niveau | Premium |
| Clé de droit | `catalog_mode` |
| Onglet d’administration | `catalog-mode`, dans **Prix et promotions** |
| Option d’activation | `aiowc_module_enabled_catalog_mode` (désactivée tant que vous ne l’activez pas) |
| Espace de noms REST | `aiowc/v1` |

Activer le module crée les deux tables ci-dessous, enregistre les valeurs par défaut et planifie la tâche de nettoyage. Tous les comportements côté boutique sont désactivés par défaut : activer le module ne change rien de ce que voit un acheteur tant qu’au moins un des réglages `hide_prices`, `hide_add_to_cart` ou `enable_inquiry_form` n’est pas activé.

## Réglages {#settings}

Stockés dans la ligne d’option groupée `aiowc_cm_settings` ; les anciennes options par clé `aiowc_cm_<key>` sont migrées à la première lecture.

| Nom dans l’API | Clé stockée | Valeur par défaut | Signification |
| --- | --- | --- | --- |
| `hidePrices` | `hide_prices` | `false` | Enregistre les filtres de prix. |
| `hideAddToCart` | `hide_add_to_cart` | `false` | Enregistre les filtres du bouton d’ajout au panier. |
| `enableInquiryForm` | `enable_inquiry_form` | `false` | Enregistre le bouton de demande, la fenêtre modale et le gestionnaire d’envoi. |
| `inquiryEmail` | `inquiry_email` | adresse e-mail d’administration du site | Adresse prévenue d’une nouvelle demande, et adresse d’expéditeur de la réponse. |
| `showCallForPrice` | `show_call_for_price` | `true` | Affiche un texte de remplacement là où un prix aurait figuré. |
| `replacementText` | `replacement_text` | "Contact us for pricing" | Le texte affiché à la place d’un prix. |
| `applyToRoles` | `apply_to_roles` | `[]` (tous les utilisateurs) | Si défini, seuls les utilisateurs ayant ces rôles sont soumis au mode catalogue. |
| `applyToCategories` | `apply_to_categories` | `[]` (tous les produits) | Si défini, le mode catalogue ne s’applique qu’aux produits de ces catégories. |
| `cleanupDays` | `cleanup_days` | `180` | Âge à partir duquel les demandes closes sont supprimées. `0` ou moins désactive le nettoyage. |

Les trois interrupteurs sont lus une seule fois, à l’enregistrement des hooks : un changement prend effet à la requête suivante, et non en cours de requête.

## Règles {#rules}

Au-delà des interrupteurs généraux du module, le mode catalogue peut être ciblé par des règles. Chaque règle a un type, un ensemble d’identifiants cibles, ses propres indicateurs `hide_price`, `hide_cart` et `show_inquiry`, un texte de remplacement facultatif, une priorité et un indicateur d’activité.

Les règles se résolvent de la plus spécifique à la plus générale (`product`, puis `role`, puis `category`, puis `global`) et, à type égal, le plus petit numéro de priorité l’emporte. Une seule règle l’emporte par produit et par visiteur ; les résultats sont mis en cache par produit et par rôle pour la durée de la requête.

## Écran d’administration {#admin-screen}

L’onglet **Mode catalogue** contient trois sous-onglets, et celui qui est actif est conservé dans l’URL :

| Sous-onglet | Ce qu’il propose |
| --- | --- |
| **Règles** | Créer, modifier et supprimer des règles de catalogue dans une boîte de dialogue d’édition. |
| **Demandes** | La file des demandes, une boîte de dialogue de détail, les changements d’état, les notes d’administration et les réponses. |
| **Réglages** | Un formulaire pour les réglages du module ci-dessus. |

## Points de terminaison de l’API REST {#rest-api-endpoints}

Toutes les routes sont dans `aiowc/v1`. L’administration exige `manage_woocommerce`, plus un nonce REST pour les requêtes authentifiées par cookie. La route d’envoi accepte les visiteurs non connectés, mais exige un nonce REST et reste limitée à 30 requêtes par minute.

| Méthode | Chemin | Description | Arguments requis | Permission |
| --- | --- | --- | --- | --- |
| POST | `/catalog-mode/inquire` | Envoie une demande ; accepte `customer_phone` et `message`. | `product_id`, `customer_name`, `customer_email` | Écriture publique |
| GET | `/catalog-mode/inquiries` | Liste les demandes ; accepte `status`, `page`, `per_page`. | – | Gestion |
| GET | `/catalog-mode/inquiries/{id}` | Lit une demande. | `id` | Gestion |
| PUT / PATCH / POST | `/catalog-mode/inquiries/{id}` | Met à jour l’état ou les notes d’administration. | `id` | Gestion |
| DELETE | `/catalog-mode/inquiries/{id}` | Supprime une demande. | `id` | Gestion |
| POST | `/catalog-mode/inquiries/{id}/reply` | Envoie une réponse par e-mail au client et l’enregistre ; accepte `admin_notes`. | `id`, `reply_text` | Gestion |
| GET | `/catalog-mode/rules` | Liste les règles ; accepte `limit`, `offset`. | – | Gestion |
| POST | `/catalog-mode/rules` | Crée une règle ; accepte `target_ids`, `hide_price`, `hide_cart`, `show_inquiry`, `replacement_text`, `priority`, `is_active`. | `rule_type` | Gestion |
| PUT / PATCH / POST | `/catalog-mode/rules/{id}` | Met à jour une règle. | `id` | Gestion |
| DELETE | `/catalog-mode/rules/{id}` | Supprime une règle. | `id` | Gestion |
| GET | `/catalog-mode/settings` | Lit les réglages ci-dessus. | – | Gestion |
| PUT / PATCH / POST | `/catalog-mode/settings` | Met à jour les réglages ci-dessus. | – | Gestion |

## Intégration à WooCommerce {#woocommerce-integration}

Les gestionnaires côté boutique sont ignorés dans `wp-admin`, et chaque groupe n’est enregistré que si son interrupteur est activé.

### Masquer les prix (`hide_prices`) {#hiding-prices-hide_prices}

| Filtre | Priorité |
| --- | --- |
| `woocommerce_get_price_html` | 100 |
| `woocommerce_cart_item_price` | 100 |
| `woocommerce_cart_item_subtotal` | 100 |
| `woocommerce_variable_price_html` | 100 |

### Masquer le bouton d’ajout au panier (`hide_add_to_cart`) {#hiding-the-cart-button-hide_add_to_cart}

| Hook | Priorité | Effet |
| --- | --- | --- |
| `woocommerce_loop_add_to_cart_link` | 100 | Remplace le bouton dans les listes. |
| `woocommerce_is_purchasable` | 100 | Marque le produit comme non achetable. |
| `woocommerce_single_product_summary` | 1 | Retire le bouton d’ajout au panier de la page produit. |
| `woocommerce_add_to_cart_validation` | 100 | Refuse une tentative directe d’ajout au panier. |

Comme la possibilité d’achat et la validation de l’ajout au panier sont toutes deux filtrées, un produit masqué ne peut pas être ajouté en envoyant directement une requête à l’URL du panier.

### Formulaire de demande (`enable_inquiry_form`) {#enquiry-form-enable_inquiry_form}

| Hook | Effet |
| --- | --- |
| `woocommerce_single_product_summary` (35) | Affiche le bouton de demande sur la page produit. |
| `woocommerce_after_shop_loop_item` (15) | Affiche le bouton de demande dans les listes. |
| `wp_footer` | Affiche la fenêtre modale de demande. |
| `wp_ajax_aiowc_submit_inquiry`, `wp_ajax_nopriv_aiowc_submit_inquiry` | Traite l’envoi du formulaire pour les visiteurs connectés et non connectés. |
| `wp_enqueue_scripts` | Charge les ressources du formulaire de demande. |

Le formulaire peut donc être envoyé soit par admin-ajax, soit par `POST /catalog-mode/inquire`.

### E-mail {#email}

Une nouvelle demande est envoyée par e-mail à `inquiry_email`, ou à l’adresse d’administration du site quand ce réglage est vide. Une réponse est envoyée au client depuis la même adresse. Les deux passent par `wp_mail` : elles utilisent donc le moyen d’envoi déjà configuré sur le site.

## Schéma de base de données {#database-schema}

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_catalog_mode_rules` | Règles : type, identifiants cibles, indicateurs de masquage propres à la règle, texte de remplacement, priorité et état d’activité. |
| `{prefix}aiowc_catalog_inquiries` | Demandes : produit, nom du client, e-mail, téléphone, message, état, notes d’administration et réponses. |

## Tâches en arrière-plan {#background-jobs}

| Hook | Intervalle | Travail |
| --- | --- | --- |
| `aiowc_catalog_inquiry_cleanup` | 24 heures | Supprime les demandes closes plus anciennes que `cleanupDays`. S’arrête aussitôt quand ce réglage vaut `0` ou moins. |

## Limites des droits {#entitlement-limits}

`catalog_mode` est une autorisation accordée ou non, sans quota côté licence sur les règles ou les demandes. Le volume des demandes est borné par la limite de débit de l’écriture publique, 30 requêtes par minute et par appelant, et leur conservation par `cleanupDays`.

## Contrôle de santé {#health-check}

Le module signale un avertissement quand ses tables manquent ou que WooCommerce est inactif ; sinon, il indique qu’il fonctionne normalement.

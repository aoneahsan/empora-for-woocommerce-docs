---
id: waitlist
title: "Liste d’attente de produits"
description: "Permettez aux acheteurs de s’inscrire sur liste d’attente pour un produit ou une variation en rupture de stock, et prévenez-les par e-mail à son retour, automatiquement ou à la demande."
keywords:
  - woocommerce waitlist
  - out of stock
  - back in stock email
  - product interest
format: md
---
## Présentation {#overview}

Le module Liste d’attente de produits permet à un acheteur d’indiquer qu’un produit en rupture de stock l’intéresse et d’être prévenu par e-mail à son retour. Un formulaire d’inscription s’affiche sur la page produit, les inscriptions sont tenues par produit ou par variation, et les e-mails partent soit automatiquement au retour du stock, soit à la demande depuis l’écran d’administration.

Il s’adresse aux boutiques qui veulent une file d’attente sur leurs articles en rupture et choisir le moment où part l’e-mail « il est de retour » : le réglage de délai existe pour qu’un réapprovisionnement puisse être vérifié avant de prévenir des centaines de clients.

Il recoupe [Alertes de retour en stock](/modules/reference/stock-alerts), qui fait le même travail avec un double opt-in, une analyse de la demande et un journal des notifications. Ce module est le plus simple des deux : le consentement tient en une seule case à cocher obligatoire, et il n’y a pas d’étape de confirmation de l’inscription.

## Disponibilité {#availability}

| Élément | Valeur |
| --- | --- |
| Clé du module | `waitlist` |
| Niveau | Premium |
| Clé de droit | `waitlist` |
| Onglet d’administration | `waitlist`, dans **Expérience produit** |
| Option d’activation | `aiowc_module_enabled_waitlist` (désactivée tant que vous ne l’activez pas) |
| Espace de noms REST | `aiowc/v1` |

Activer le module crée les deux tables ci-dessous, enregistre les valeurs par défaut et planifie les deux tâches. Le désactiver annule leur planification.

## Réglages {#settings}

Stockés dans la ligne d’option `aiowc_wl_settings`, enregistrée avec l’autoload désactivé. Ils ne sont initialisés que si cette ligne est vide.

| Clé stockée | Valeur par défaut | Signification |
| --- | --- | --- |
| `enable_waitlist` | `true` | Accepte de nouvelles inscriptions. Désactivé, toute tentative d’inscription échoue avec `waitlist_disabled`. |
| `require_login` | `false` | Refuse l’inscription d’un visiteur non connecté avec `login_required`. |
| `auto_notify` | `true` | Envoie automatiquement au retour du stock. Désactivé, seul le bouton de l’écran d’administration déclenche l’envoi. |
| `notification_delay` | `0` | Les minutes d’attente après un réapprovisionnement avant l’envoi. Au-dessus de zéro, un événement unique est planifié au lieu d’un envoi immédiat. |
| `max_waitlist_size` | `0` | Le plafond par produit ; `0` signifie aucun plafond. Une liste pleine refuse avec `waitlist_full`. |
| `priority_window_hours` | `24` | Initialisé mais lu nulle part (voir [Limites connues](#known-gaps)). |

> Le préfixe de réglages `aiowc_wl_` est partagé avec le module [Liste de souhaits](/modules/reference/wishlist) : les deux écrivent donc dans la même ligne `aiowc_wl_settings`. Voir [Limites connues](#known-gaps).

## Inscription {#joining}

`WaitlistService::joinWaitlist()` refuse, dans cet ordre et chaque fois avec son propre code d’erreur : une adresse e-mail invalide, un consentement manquant, un module désactivé, un visiteur non connecté quand `require_login` est activé, un produit inconnu, un produit **déjà en stock**, une adresse déjà présente sur la liste de ce produit, et une liste qui a atteint `max_waitlist_size`. Ce n’est qu’ensuite que l’inscription est écrite, avec l’état `active` et le consentement enregistré.

## Écran d’administration {#admin-screen}

L’onglet **Liste d’attente de produits** envoie les e-mails de retour en stock. Vous saisissez un identifiant de produit et, si besoin, un identifiant de variation, puis vous choisissez **Voir qui attend**, qui lit `GET /waitlist/entries` pour ce produit, ou **Prévenir toutes les personnes en attente**, dont l’envoi part après une confirmation. L’écran indique clairement que de vrais e-mails partent vers de vrais clients, sans annulation possible, et affiche combien ont été envoyés et combien ont échoué.

## Points de terminaison de l’API REST {#rest-api-endpoints}

Toutes les routes sont dans `aiowc/v1` et répondent avec l’enveloppe `{ success, data, message }`.

| Méthode | Chemin | Rôle | Permission | Arguments requis |
| --- | --- | --- | --- | --- |
| POST | `/waitlist/join` | Inscrit sur la liste d’attente d’un produit ou d’une variation. | Ouverte aux visiteurs non connectés, nonce REST, 30 requêtes par minute | `product_id`, `email`, `consent` |
| DELETE | `/waitlist/{id}/leave` | Retire une inscription. La propriété est vérifiée par rapport à l’utilisateur connecté. | Utilisateur connecté | `id` |
| GET | `/waitlist/my-items` | Les inscriptions de l’utilisateur connecté. | Utilisateur connecté | – |
| GET | `/waitlist/entries` | Une page d’inscriptions, éventuellement restreinte par `product_id`. `per_page` est plafonné à 50, 20 par défaut. | `manage_woocommerce` | – |
| POST | `/waitlist/notify-all` | Écrit à toutes les personnes qui attendent un produit. Envoie immédiatement ; renvoie `sent` et `failed`. | `manage_woocommerce` | `product_id` |
| GET | `/waitlist/settings` | Lit les réglages. | `manage_woocommerce` | – |
| PUT / PATCH / POST | `/waitlist/settings` | Met à jour les réglages. | `manage_woocommerce` | – |

`notify-all` ne fait rien et renvoie zéro si le produit n’est pas en stock au moment où la route s’exécute.

## Intégration à WooCommerce {#woocommerce-integration}

| Hook | Priorité | Ce que fait le module |
| --- | --- | --- |
| `woocommerce_single_product_summary` | 32 | Affiche le formulaire d’inscription. |
| `woocommerce_product_set_stock_status` | 10 | Sur `instock`, déclenche les notifications pour ce produit. |
| `woocommerce_variation_set_stock_status` | 10 | Sur `instock`, déclenche les notifications pour le produit parent de cette variation et pour la variation. |

Les deux hooks de stock respectent `auto_notify`. Quand `notification_delay` est supérieur à zéro, ils planifient un événement unique `aiowc_waitlist_check_stock` au lieu d’envoyer immédiatement.

Le **code court** `[aiowc_waitlist_form]` affiche le formulaire d’inscription en dehors de la page produit.

Les e-mails partent avec `wp_mail()`.

## Schéma de base de données {#database-schema}

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_waitlists` | Une ligne par acheteur en attente : produit, variation, identifiant utilisateur, e-mail, état, consentement, date de notification. |
| `{prefix}aiowc_waitlist_notifications` | Une ligne par notification envoyée, avec une colonne `opened_at`. |

## Tâches en arrière-plan {#background-jobs}

| Hook | Intervalle | Travail |
| --- | --- | --- |
| `aiowc_waitlist_check_stock` | toutes les heures | Parcourt les produits qui ont des inscriptions actives et prévient pour ceux qui sont de retour en stock. S’arrête aussitôt quand `auto_notify` est désactivé. |
| `aiowc_waitlist_cleanup` | tous les jours | Supprime les inscriptions périmées. |

## Limites des droits {#entitlement-limits}

`waitlist` est une autorisation accordée ou non, sans plafond chiffré. Les seules limites chiffrées sont `max_waitlist_size`, un réglage de la boutique, et le plafond de 50 lignes par page sur la route des inscriptions.

## Contrôle de santé {#health-check}

Le module signale un avertissement quand ses tables manquent ou que WooCommerce est inactif. Sinon, il indique qu’il fonctionne normalement.

## Limites connues {#known-gaps}

- **Le préfixe des réglages entre en collision avec celui de Liste de souhaits.** Les deux modules déclarent `SETTINGS_PREFIX = 'aiowc_wl_'` et enregistrent tous deux dans `aiowc_wl_settings`. Ce module n’initialise ses valeurs par défaut que si cette ligne est vide : si Liste de souhaits est activé en premier, la ligne existe déjà et les clés de la liste d’attente ne sont jamais écrites. Son service se rabat alors sur ses propres valeurs par défaut codées en dur, et l’administrateur ne peut pas les modifier.
- ~~Pas de route ni d’écran de réglages.~~ **Corrigé le 14 septembre 2026 :** les réglages se modifient depuis l’onglet **Réglages**, via `GET`/`PATCH /waitlist/settings`. 🔴 La collision de préfixe décrite ci-dessus s’applique toujours : un formulaire n’y peut rien si Liste de souhaits possède la ligne dans laquelle les valeurs sont écrites.
- `priority_window_hours` est initialisé mais jamais lu.
- La table des notifications a une colonne `opened_at`, mais rien ne l’écrit : il n’y a aucun suivi des ouvertures.
- Le chemin différé planifie le hook de la tâche horaire comme un événement ponctuel : il prévient donc pour tous les produits de retour en stock, et pas seulement pour celui qui l’a déclenché.

---
id: returns-advanced
title: "Retours et remboursements (avancé)"
description: "Proposez aux clients un formulaire de demande de retour dans Mon compte et à la boutique une file de traitement : approuver ou refuser, enregistrer l’expédition, écrire au client, rembourser."
keywords:
  - woocommerce returns
  - rma
  - refund workflow
  - return requests
format: md
---
## Objectif {#goal}

Proposer aux clients un formulaire de demande de retour dans Mon compte, et à la boutique une file de demandes à traiter : approuver ou refuser une demande, enregistrer l’expédition du retour, échanger des messages avec le client et émettre le remboursement par WooCommerce. Les demandes sont numérotées et suivies selon leur propre état.

## Niveau et droit {#tier-and-entitlement}

| Champ | Valeur |
| --- | --- |
| Niveau | Premium |
| Clé de droit | `returns-advanced` |
| Onglet d’administration | `rma` |
| Clé du module | `returns-advanced` |
| Préfixe des réglages | `aiowc_rma_` |

Les hooks ne s’enregistrent que si `aiowc_module_enabled_returns-advanced` est vrai et que la licence accorde le droit `returns-advanced`.

## Le cycle de vie d’une demande {#the-request-lifecycle}

Un client dépose une demande sur l’une de ses commandes, en choisissant un motif et les articles concernés. Les états utilisés par `Service/RMAService.php` sont `pending`, `approved`, `rejected`, `shipped` et `received`, plus l’état final de remboursement.

- Une demande est refusée si la commande date de plus de `return_window_days` jours.
- Avec `require_approval` activé, la demande démarre à l’état `pending` ; la boutique l’approuve ou la refuse. L’approbation ouvre un délai de `ship_back_window_days` jours pour que le client renvoie la marchandise.
- Les informations de suivi enregistrées sur la demande la font passer à `shipped`, puis à `received`.
- Le remboursement est créé avec la fonction `wc_create_refund()` de WooCommerce elle-même. Avec `auto_refund` activé, il est émis automatiquement ; sinon, c’est la boutique qui le déclenche.
- `restocking_fee_default` est appliqué à la création de la demande.

Chaque demande reçoit un numéro de la forme `RMA-<date>-<random>`.

## Ce qui n’est pas branché {#what-is-not-wired}

Deux services existent dans le module sans que rien ne les y appelle ; leur comportement n’est donc pas accessible dans cette version :

| Service | Comportement prévu | État |
| --- | --- | --- |
| `Service/LabelService.php` | Écrit une étiquette de retour HTML imprimable dans le dossier des téléversements | Aucun appelant, et aucune route REST ne l’expose |
| `Service/ExchangeService.php` | Règle un retour par un échange plutôt que par un remboursement | Aucun appelant |

Quatre réglages sont déclarés mais jamais lus : `allow_exchange` et `allow_store_credit` (les solutions qu’ils décrivent ne sont pas implémentées), `notify_admin_email`, et `rma_number_prefix`, car le générateur de numéros RMA inscrit le préfixe `RMA` en dur au lieu de lire le réglage.

## Réglages {#settings}

Lus par `ModuleSettings` avec le préfixe `aiowc_rma_` ; les valeurs par défaut sont `ReturnsAdvancedModule::DEFAULTS`.

| Réglage | Valeur par défaut | Signification | Pris en compte |
| --- | --- | --- | --- |
| `return_window_days` | `30` | Le nombre de jours après une commande pendant lesquels un retour peut être demandé | Oui |
| `ship_back_window_days` | `14` | Le nombre de jours accordés après l’approbation pour renvoyer la marchandise | Oui |
| `require_approval` | `true` | Indique si une demande attend la boutique avant d’avancer | Oui |
| `auto_refund` | `false` | Indique si le remboursement est émis sans étape manuelle | Oui |
| `restocking_fee_default` | `0.0` | Les frais appliqués à la création d’une demande | Oui |
| `allow_exchange` | `true` | Prévu pour proposer l’échange comme solution | **Non** |
| `allow_store_credit` | `true` | Prévu pour proposer un avoir comme solution | **Non** |
| `notify_admin_email` | vide | Destinataire prévu des avis destinés à la boutique | **Non** |
| `rma_number_prefix` | `RMA` | Préfixe prévu pour le numéro RMA | **Non** : le préfixe est codé en dur |

## Écrans d’administration {#admin-screens}

Il y en a deux.

- **L’onglet d’administration `rma` de l’extension**. Il liste les demandes par état, en ouvre une pour lire son fil de messages et y répondre, approuve, refuse, enregistre le suivi et émet le remboursement, gère les motifs de retour et contient le formulaire des réglages.
- **Une page de menu d’administration WordPress distincte**, enregistrée par `Frontend/AdminHandler.php` sur `admin_menu`, avec son propre formulaire qui envoie vers `admin_post_aiowc_rma_action`.

## Schéma de base de données {#database-schema}

Créées par `Schema/ReturnsSchema.php` en version de schéma `1.0.0`.

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_returns_adv_requests` | La demande : commande, client, numéro RMA, motif, solution, état |
| `{prefix}aiowc_returns_adv_items` | Les lignes de commande renvoyées |
| `{prefix}aiowc_returns_adv_messages` | Le fil de messages entre le client et la boutique |
| `{prefix}aiowc_returns_adv_reasons` | Les motifs de retour configurables |

## Points de terminaison REST {#rest-endpoints}

Espace de noms `aiowc/v1`. Toutes les réponses utilisent l’enveloppe partagée.

### Client {#customer}

| Méthode | Chemin | Rôle | Arguments requis | Permission |
| --- | --- | --- | --- | --- |
| POST | `/rma/create` | Dépose une demande ; accepte aussi `reason_id`, `resolution`, `customer_note` | `order_id`, `items` | Connecté |
| GET | `/rma/my` | Les demandes du client | — | Connecté |
| GET | `/rma/{id}` | Lit une demande | `id` | Propriétaire ou gestionnaire |
| POST | `/rma/{id}/message` | Publie un message dans le fil | `id`, `message` | Propriétaire ou gestionnaire |
| GET | `/rma/reasons` | Liste les motifs de retour actifs | — | Lecture publique avec limite de débit |

### Marchand {#shop}

Permission : gestion.

| Méthode | Chemin | Rôle | Arguments requis |
| --- | --- | --- | --- |
| GET | `/rma/admin/requests` | Liste les demandes, filtrables par `status`, avec pagination | — |
| POST | `/rma/{id}/approve` | Approuve une demande, avec une `note` facultative | `id` |
| POST | `/rma/{id}/reject` | Refuse une demande, avec une `note` facultative | `id` |
| POST | `/rma/{id}/tracking` | Enregistre l’expédition du retour | `id`, `carrier`, `number` |
| POST | `/rma/{id}/refund` | Émet le remboursement WooCommerce | `id` |
| POST | `/rma/reasons` | Crée un motif ; accepte aussi `slug`, `requires_evidence`, `sort_order`, `is_active` | `label` |
| PATCH | `/rma/reasons/{id}` | Met à jour un motif | `id` |
| DELETE | `/rma/reasons/{id}` | Supprime un motif | `id` |
| GET | `/rma/settings` | Lit les réglages | — |
| PUT / PATCH / POST | `/rma/settings` | Met à jour les réglages | — |

## Intégration à WooCommerce et à WordPress {#woocommerce-and-wordpress-integration}

### Mon compte {#my-account}

| Hook | Effet |
| --- | --- |
| `init` | Enregistre le point de terminaison de compte `aiowc-returns` |
| `query_vars` | Enregistre la variable de requête du point de terminaison |
| `woocommerce_account_menu_items` | Ajoute l’élément de menu Retours |
| `woocommerce_account_aiowc-returns_endpoint` | Affiche l’onglet des retours, qui respecte `return_window_days` en listant les commandes éligibles |

### Administration {#admin}

| Hook | Effet |
| --- | --- |
| `admin_menu` | Enregistre la page d’administration WordPress autonome |
| `admin_post_aiowc_rma_action` | Traite l’envoi du formulaire de cette page |

### Code court {#shortcode}

| Code court | Rôle |
| --- | --- |
| `[aiowc_returns]` | Affiche l’interface des retours en dehors de Mon compte |

Aucun bloc n’est enregistré. Les remboursements passent par la fonction `wc_create_refund()` de WooCommerce elle-même : ils sont donc traités par la passerelle qu’a utilisée la commande, quelle qu’elle soit ; l’extension ne fournit aucun prestataire de paiement propre.

## Tâches en arrière-plan {#background-jobs}

Les deux tournent chaque jour sur le planificateur cron de WordPress.

| Hook | Rôle |
| --- | --- |
| `aiowc_rma_expire` | Clôt les demandes dont le délai de renvoi est écoulé |
| `aiowc_rma_reminders` | Relance au sujet des demandes restées en attente et des demandes approuvées pas encore expédiées, selon ses propres seuils en jours |

## Limites des droits {#entitlement-limits}

Le droit `returns-advanced` conditionne le module dans son ensemble. Les délais de retour et de renvoi sont des réglages de la boutique, pas des limites de licence, et aucun plafond n’est implémenté sur les demandes.

## Documentation associée {#related-documentation}

- [Architecture des modules](/reference/architecture)

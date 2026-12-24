---
id: table-rate-shipping
title: "Livraison par grille tarifaire"
description: "Un mode de livraison dont le coût est lu dans des tranches de prix, de poids ou de quantité, affinées par destination, avec import CSV du barème d’un transporteur."
keywords:
  - woocommerce table rate shipping
  - shipping rate table
  - weight based shipping
  - csv shipping rates
format: md
---
## Présentation {#overview}

Le module Livraison par grille tarifaire ajoute un mode de livraison WooCommerce dont le coût est lu dans un tableau de tranches. Une grille tarifaire indique la grandeur mesurée (prix, poids ou quantité) et contient des lignes qui disent combien facturer entre une valeur minimale et une valeur maximale, éventuellement restreintes à un pays, une région ou un code postal.

Chaque ligne peut porter à la fois un coût fixe et un coût par article : une tranche peut ainsi facturer un montant de base, plus un montant pour chaque article qu’elle contient. Des frais de manutention s’ajoutent ensuite à ce que la grille a produit.

Les lignes sont saisies à la main ou importées depuis un fichier CSV, la forme sous laquelle arrive généralement le barème publié par un transporteur.

Il s’adresse aux boutiques dont les frais de port suivent un barème publié plutôt qu’une règle.

Quand le coût dépend de conditions et non d’un palier, [Règles de livraison avancées](/modules/reference/advanced-shipping) est la méthode de livraison qui le décide par des règles.

## Disponibilité {#availability}

| Élément | Valeur |
| --- | --- |
| Clé du module | `table-rate-shipping` |
| Niveau | Premium |
| Clé de droit | `table-rate-shipping` |
| Onglet d’administration | `table-rate-shipping` |
| Option d’activation | `aiowc_module_enabled_table-rate-shipping` (désactivée tant que vous ne l’activez pas) |
| Espace de noms REST | `aiowc/v1` |
| Mode de livraison | Enregistré via `woocommerce_shipping_methods` |

Activer le module crée les deux tables ci-dessous et enregistre les valeurs par défaut. `registerHooks()` s’arrête tôt quand la licence n’accorde pas `table-rate-shipping`.

## Réglages {#settings}

Stockés dans la ligne d’option groupée `aiowc_tr_settings`.

| Clé stockée | Valeur par défaut | Signification |
| --- | --- | --- |
| `enable_method` | `true` | Indique si le mode de livraison est enregistré auprès de WooCommerce. |

Quand `enable_method` est désactivé, le mode n’est pas enregistré du tout et disparaît donc de toutes les zones ; les routes REST continuent de répondre, ce qui garde l’écran d’administration utilisable. Tout le reste d’une grille (ses tranches, sa portée, ses frais) relève des données des tables, et non d’un réglage.

## Grilles tarifaires {#table-rates}

Une grille tarifaire est la configuration du mode pour une zone :

| Champ | Signification |
| --- | --- |
| `name` | Ce que le client voit au paiement. |
| `zone_id` | La zone de livraison WooCommerce à laquelle elle appartient. Vide, elle vaut pour toutes les zones. |
| `calculation_method` | Ce que mesurent les tranches : `price`, `weight` ou `quantity`. `price` par défaut. |
| `priority` | La grille retenue quand plusieurs s’appliquent. |
| `handling_fee` | S’ajoute au montant produit par la tranche correspondante. |
| `is_active` | Indique si la grille est proposée. |

## Tranches {#bands}

Chaque ligne de tranche appartient à une grille tarifaire :

| Champ | Signification |
| --- | --- |
| `min_value` / `max_value` | La plage de prix, de poids ou de quantité couverte par cette ligne. |
| `cost` | Le montant fixe facturé quand la ligne correspond. |
| `per_item_cost` | Un montant supplémentaire pour chaque article. |
| `country_code`, `state_code`, `postcode` | Restreignent la ligne à une destination. Vides, ils correspondent à toutes les destinations. |
| `label` | Un libellé facultatif pour la ligne. |
| `sort_order` | L’ordre dans lequel les lignes sont examinées. |

## Import CSV {#csv-import}

`POST /shipping/import-rates` reçoit un corps CSV et **ajoute et met à jour** les tranches d’une grille tarifaire. Il ne supprime rien, sauf si `replace_existing` est envoyé à true.

**Une ligne d’en-tête est détectée d’après son contenu, et non supposée.** Une ligne compte comme en-tête quand au moins une cellule nomme une colonne connue *et* qu’aucune cellule n’est numérique : c’est cette seconde condition qui protège une vraie tranche, puisque `min`, `max` et `cost` contiennent toujours des nombres. Quand un en-tête est présent, les colonnes sont associées **par leur nom** : les réordonner ne pose aucun problème, et une colonne inconnue est ignorée sans décaler les autres. Les alias courants sont acceptés (`min_value`, `per_item_cost`, `country_code`, `zip`), si bien que les propres noms de colonnes du module sont reconnus eux aussi.

Sans en-tête, les colonnes sont lues par position, dans cet ordre :

```text
min, max, cost, per_item, country, state, postcode, label
```

Une cellule vide devient une valeur vide et non un zéro, sauf `cost` et `per_item`, qui prennent `0` par défaut. Les lignes vides sont ignorées. Un en-tête sans colonne de coût est refusé, plutôt que d’importer des zéros.

**Les lignes valides sont importées ; les lignes invalides sont signalées et ignorées**, chaque erreur indiquant sa ligne dans le fichier, et comptées dans `skipped_count`. La réponse contient aussi `updated_count`, `header_detected` et `replaced`.

🔴 **`replace_existing: true` supprime d’abord toutes les tranches existantes de cette grille.** C’est ainsi que l’éditeur d’administration enregistre un barème complet, et l’import peut aussi l’utiliser, mais ce n’est plus ce que fait un import par défaut. Une règle de sécurité s’y applique : **un remplacement à partir d’un fichier qui contient la moindre ligne invalide n’écrit rien du tout**, car appliquer la moitié lisible supprimerait les tranches que la moitié endommagée devait porter.

## Écran d’administration {#admin-screen}

L’onglet **Livraison par grille tarifaire** liste les grilles tarifaires, les crée et les modifie, en duplique une, et importe un fichier CSV de tranches dans la grille choisie. Un outil de test envoie un panier d’exemple à `/shipping/test-rate` et montre quelle tranche a correspondu et ce qu’elle facturerait.

## Points de terminaison de l’API REST {#rest-api-endpoints}

Toutes les routes sont dans `aiowc/v1`, répondent avec l’enveloppe `{ success, data, message }` et exigent `manage_woocommerce`.

| Méthode | Chemin | Rôle | Arguments requis |
| --- | --- | --- | --- |
| GET | `/shipping/table-rates` | Toutes les grilles tarifaires. | – |
| POST | `/shipping/table-rates` | Crée une grille tarifaire. | `name` |
| PATCH / PUT / POST | `/shipping/table-rates/{id}` | Met à jour une grille tarifaire. Les trois verbes sont enregistrés. | `id` |
| DELETE | `/shipping/table-rates/{id}` | Supprime une grille tarifaire et ses tranches. | `id` |
| POST | `/shipping/table-rates/{id}/clone` | Copie une grille tarifaire, avec ses tranches. | `id` |
| GET / PATCH / PUT / POST | `/shipping/table-rates/settings` | Lit et enregistre les réglages du module. | – |
| POST | `/shipping/import-rates` | Importe un fichier CSV de tranches dans une grille tarifaire. | – |
| POST | `/shipping/test-rate` | Calcule le prix d’un panier d’exemple d’après les grilles. | – |

Ces routes partagent le préfixe `/shipping/` avec [Règles de livraison conditionnelles](/modules/reference/shipping-rules), mais les deux modules utilisent des sous-chemins différents (`/shipping/table-rates` et `/shipping/rules`) : aucun ne masque l’autre.

## Intégration à WooCommerce {#woocommerce-integration}

| Hook | Ce que fait le module |
| --- | --- |
| `woocommerce_shipping_init` | Charge la classe du mode de livraison. |
| `woocommerce_shipping_methods` | Enregistre le mode pour qu’il puisse être ajouté à une zone. |
| `woocommerce_update_options_shipping_*` | Enregistre les réglages de l’instance du mode. |

## Schéma de base de données {#database-schema}

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_table_rates` | La grille elle-même : nom, zone, ce que mesurent les tranches, priorité, frais de manutention, indicateur d’activité. |
| `{prefix}aiowc_rate_conditions` | Les tranches : valeurs minimale et maximale, coût, coût par article, restriction de destination, libellé, ordre de tri. |

## Tâches en arrière-plan {#background-jobs}

Ce module ne planifie aucune tâche en arrière-plan. Les grilles sont lues au paiement et écrites par un administrateur ; rien n’a besoin de tourner à intervalles réguliers.

## Hooks d’action pour les intégrateurs {#action-hooks-for-integrators}

| Hook | Déclenché quand |
| --- | --- |
| `aiowc_track_event` | Le module est activé ou désactivé. |

## Limites des droits {#entitlement-limits}

`table-rate-shipping` est une autorisation accordée ou non, sans plafond sur le nombre de grilles tarifaires ou de tranches.

## Contrôle de santé {#health-check}

Le module signale un avertissement quand ses tables manquent ou que WooCommerce est inactif ; sinon, il indique qu’il fonctionne normalement. Un module désactivé indique qu’il est désactivé.

## Limites connues {#known-gaps}

- Il n’y a pas d’export : un barème importé ne peut pas être retéléchargé.
- Un import avec `replace_existing` n’a toujours ni étape de confirmation ni annulation. Il faut le demander explicitement, ce n’est pas le comportement par défaut : c’est la seule protection, il n’y en a pas d’autre.

## Changements du 13 septembre 2026 {#changed-on-2026-09-13}

Quatre comportements de l’import CSV que cette page signalait auparavant sont corrigés. Les trois premiers pouvaient corrompre ou détruire le barème d’un marchand sans rien signaler :

- **La première ligne n’est plus ignorée systématiquement.** Un en-tête est détecté d’après son contenu : un fichier qui commence par de vraies données conserve cette ligne au lieu de la perdre en silence.
- **Les colonnes sont associées par leur nom quand un en-tête est présent** : un fichier aux colonnes réordonnées n’importe plus chaque valeur dans le mauvais champ tout en passant la validation.
- 🔴 **Un import ne remplace plus toutes les tranches par défaut.** Il ajoute et met à jour ; supprimer le barème exige explicitement `replace_existing: true`. Importer un CSV partiel supprimait auparavant toutes les tranches qu’il ne contenait pas.
- Une ligne erronée ne fait plus rejeter tout le fichier : les lignes valides sont importées et chaque ligne invalide est signalée avec son numéro de ligne.

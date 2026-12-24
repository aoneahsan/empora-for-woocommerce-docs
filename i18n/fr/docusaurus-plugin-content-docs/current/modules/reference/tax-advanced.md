---
id: tax-advanced
title: "Calculateur de taxes avancé"
description: "Exonérations de taxe par client, autoliquidation de la TVA dans l’UE sur la base d’un numéro de TVA au format UE valide, et rapport fiscal mensuel agrégé à partir des commandes réelles."
keywords:
  - woocommerce tax
  - eu vat reverse charge
  - vat validation
  - tax report
format: md
---
## Présentation {#overview}

Le module Calculateur de taxes avancé ajoute trois choses que WooCommerce ne fait pas seul : des exonérations de taxe par client, l’autoliquidation de la TVA dans l’UE sur la base d’un numéro de TVA au format UE valide, et un rapport fiscal mensuel agrégé à partir des commandes réelles.

Il tient aussi sa propre table de règles de taxe selon la localisation, et expose un point de terminaison de calcul qui les applique. Ce moteur de règles est accessible en REST et sert au point de terminaison de calcul ; il ne remplace pas les tables de taux de WooCommerce dans le panier (voir [Limites connues](#known-gaps)).

Il s’adresse aux boutiques qui vendent à des professionnels, ou d’un pays de l’UE à l’autre, quand certains clients ne doivent pas payer de taxe et que la boutique doit pouvoir en justifier la raison.

Le rapport mensuel ne couvre que les taxes. Les chiffres de vente, de clients et de stock se trouvent dans [Rapports et statistiques avancés](/modules/reference/reporting).

## Disponibilité {#availability}

| Élément | Valeur |
| --- | --- |
| Clé du module | `tax-advanced` |
| Niveau | Premium |
| Clé de droit | `tax-advanced` |
| Onglet d’administration | `tax`, dans **Opérations** |
| Option d’activation | `aiowc_module_enabled_tax-advanced` (désactivée tant que vous ne l’activez pas) |
| Espace de noms REST | `aiowc/v1` |

Activer le module crée les trois tables ci-dessous, enregistre les valeurs par défaut et planifie la tâche de rapport. Le désactiver annule la planification de cette tâche. La désinstallation supprime les tables et la ligne de réglages.

`registerHooks()` s’arrête aussitôt quand la licence n’accorde pas `tax-advanced` : sur une boutique qui ne l’a pas, ni les filtres ni les routes n’existent.

## Réglages {#settings}

Stockés dans la ligne d’option groupée `aiowc_tx_settings`.

| Clé stockée | Valeur par défaut | Signification |
| --- | --- | --- |
| `enable_engine` | `true` | Enregistre les gestionnaires du panier, du paiement et de Mon compte. Désactivé, aucun d’eux n’est construit. |
| `eu_reverse_charge` | `false` | Autorise l’autoliquidation pour les clients d’un autre pays de l’UE qui ont un certificat de TVA approuvé. |
| `store_country` | `''` | Le code pays ISO de la boutique elle-même, qui sert à déterminer ce qui est « transfrontalier ». Laissé vide, c’est le pays de base de WooCommerce qui est utilisé. |
| `auto_exempt_roles` | `[]` | Les rôles WordPress exonérés sans avoir à soumettre de certificat. |
| `enable_reports` | `true` | Indique si la tâche de rapport mensuel produit quelque chose. |

## Écran d’administration {#admin-screen}

L’onglet **Automatisation des taxes** comporte deux sous-onglets.

**Réglages** réunit l’interrupteur du moteur de taxes, celui de l’autoliquidation dans l’UE, celui des rapports mensuels, le champ du pays de la boutique et un sélecteur de rôles pour les exonérations automatiques. Il appelle `GET /tax/settings` et `PUT /tax/settings`.

**Certificats d’exonération** liste ce que les clients ont soumis, filtré par _En attente d’examen_, _Approuvé_, _Refusé_ ou _Tous_, et approuve ou refuse chaque certificat. Comme `GET /tax/certificates` s’élargit à tous les certificats pour un utilisateur qui a `manage_woocommerce`, la même route sert à la fois cet écran et la liste du client lui-même.

## Exonérations {#exemptions}

Un client est exonéré quand l’une de ces conditions est remplie :

1. L’un de ses rôles WordPress figure dans `auto_exempt_roles`.
2. Une ligne d’exonération est active pour lui, pour la classe de taxe et le pays concernés.

Une ligne d’exonération porte un type (`permanent` par défaut), une portée et sa valeur, un identifiant de certificat facultatif et une expiration facultative. Les exonérations sont créées et révoquées par un administrateur, en REST.

## Certificats et autoliquidation dans l’UE {#certificates-and-eu-reverse-charge}

Un client soumet un certificat (numéro de certificat, pays, numéro de TVA, raison sociale et URL de justificatif facultative) depuis la page **Certificats fiscaux** de Mon compte, ou en REST. Le certificat arrive avec l’état `pending`, et un administrateur l’approuve ou le refuse.

L’autoliquidation ne s’applique que si toutes les conditions suivantes sont réunies, et elle est vérifiée à chaque calcul :

- `eu_reverse_charge` est activé ;
- le pays de la boutique (`store_country` ou, s’il est vide, le pays de base de WooCommerce) est un État membre de l’UE ;
- le pays du client est un État membre de l’UE et n’est pas celui de la boutique ;
- le client détient pour ce pays un certificat **approuvé**, avec un numéro de TVA au format UE valide.

Au paiement, un champ **Numéro de TVA** est ajouté à la section de facturation. La valeur saisie est enregistrée sur la commande sous `_aiowc_tx_vat_number`, et la commande reçoit en plus le marqueur `_aiowc_tx_reverse_charge` quand les conditions ci-dessus sont remplies.

## Règles de taxe {#tax-rules}

Une ligne de règle porte un nom, un pays, une région et un code postal, une classe de taxe, un taux, un libellé, des indicateurs de taxe composée et de livraison, une priorité et un indicateur d’activité. `TaxCalculationService::calculateTaxForLine()` sélectionne les règles actives pour une localisation et une classe de taxe, puis les additionne : les règles non composées s’appliquent au prix hors taxe, les règles composées au prix hors taxe augmenté des taxes déjà cumulées. Une règle qui ne s’applique pas à la livraison est ignorée pour une ligne de livraison. Le résultat indique la taxe, les règles appliquées, et si la ligne était exonérée et pourquoi.

## Points de terminaison de l’API REST {#rest-api-endpoints}

Toutes les routes sont dans `aiowc/v1` et répondent avec l’enveloppe `{ success, data, message }`.

| Méthode | Chemin | Rôle | Permission | Arguments requis |
| --- | --- | --- | --- | --- |
| POST | `/tax/calculate` | Fait tourner le moteur de règles sur un prix hors taxe, une classe de taxe et une adresse. | Lecture ouverte, avec limite de débit | – |
| GET | `/tax/rules` | Liste les règles de taxe. | `manage_woocommerce` | – |
| POST | `/tax/rules` | Crée une règle. | `manage_woocommerce` | `name` |
| PUT / PATCH / POST | `/tax/rules/{id}` | Met à jour une règle. | `manage_woocommerce` | `id` |
| DELETE | `/tax/rules/{id}` | Supprime une règle. | `manage_woocommerce` | `id` |
| GET | `/tax/exemptions` | Liste les exonérations. | `manage_woocommerce` | – |
| POST | `/tax/exemptions` | Crée une exonération. | `manage_woocommerce` | `user_id` |
| DELETE | `/tax/exemptions/{id}` | Révoque une exonération. | `manage_woocommerce` | `id` |
| GET | `/tax/certificates` | Double portée : un administrateur obtient tous les certificats, avec le nom et l’e-mail de la personne qui les a soumis, filtrés par `status` ; tout autre utilisateur connecté n’obtient que les siens. | Utilisateur connecté | – |
| POST | `/tax/certificates` | Soumet un certificat. | Utilisateur connecté | `certificate_number`, `country`, `business_name` |
| POST | `/tax/certificates/{id}/approve` | Approuve un certificat. | `manage_woocommerce` | `id` |
| POST | `/tax/certificates/{id}/reject` | Refuse un certificat, avec un `reason` facultatif. | `manage_woocommerce` | `id` |
| GET | `/tax/report` | Un rapport mensuel pour `year` et `month`. | `manage_woocommerce` | – |
| GET | `/tax/settings` | Lit les réglages ci-dessus. | `manage_woocommerce` | – |
| PUT / PATCH / POST | `/tax/settings` | Met à jour les réglages ci-dessus. | `manage_woocommerce` | – |

## Intégration à WooCommerce {#woocommerce-integration}

Enregistrés seulement quand `enable_engine` est activé.

| Hook | Ce que fait le module |
| --- | --- |
| `woocommerce_product_get_tax_class` | Renvoie une classe de taxe vide pour un client connecté exonéré. |
| `woocommerce_calc_taxes` | Renvoie `false` pour un client connecté exonéré : WooCommerce ne calcule alors aucune taxe. |
| `woocommerce_checkout_fields` | Ajoute le champ de facturation **Numéro de TVA**, en priorité 125. |
| `woocommerce_checkout_create_order` | Enregistre le numéro de TVA, et le marqueur d’autoliquidation quand il s’applique. |
| `woocommerce_account_menu_items` | Ajoute **Certificats fiscaux** à Mon compte, après **Commandes**. |
| `woocommerce_account_aiowc-tax-certificates_endpoint` | Affiche la page des certificats ; son POST est vérifié par nonce. |

Le rapport mensuel lit les commandes via `wc_get_orders()` et l’API `WC_Order` : il est donc correct avec les deux modes de stockage des commandes, HPOS compris. Il lit un nombre limité de commandes par rapport, et le résultat indique quand cette limite a été atteinte.

## Schéma de base de données {#database-schema}

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_tax_rules` | Les règles selon la localisation : pays, région, code postal, classe de taxe, taux, libellé, indicateurs de taxe composée et de livraison, priorité. |
| `{prefix}aiowc_tax_exemptions` | Les exonérations par utilisateur : type, portée, valeur de la portée, identifiant du certificat, expiration. |
| `{prefix}aiowc_tax_certificates` | Les certificats soumis : numéro (unique), pays, numéro de TVA, raison sociale, URL du justificatif, état, expiration. |

## Tâches en arrière-plan {#background-jobs}

| Hook | Intervalle | Travail |
| --- | --- | --- |
| `aiowc_tax_reports_generate` | `monthly` (un intervalle de 30 jours que le module enregistre) | Agrège les commandes du mois précédent dans `aiowc_tx_report_YYYY_MM` et déclenche `aiowc_tax_report_ready`. Ne fait rien quand `enable_reports` est désactivé. |

## Hooks d’action pour les intégrateurs {#action-hooks-for-integrators}

| Hook | Déclenché quand |
| --- | --- |
| `aiowc_tax_certificate_submitted` | Un client soumet un certificat. |
| `aiowc_tax_certificate_approved` | Un certificat est approuvé. |
| `aiowc_tax_certificate_rejected` | Un certificat est refusé, avec la raison. |
| `aiowc_tax_report_ready` | Un rapport mensuel a été enregistré. |

## Limites des droits {#entitlement-limits}

`tax-advanced` est une autorisation accordée ou non, sans plafond chiffré. La seule limite du module est le nombre de commandes qu’un rapport mensuel lira, et le résultat du rapport l’indique au lieu de le cacher.

## Limites connues {#known-gaps}

- **La table des règles ne pilote pas les totaux du panier de WooCommerce.** `CalcHandler` se contente de supprimer la taxe pour les clients exonérés ; il n’injecte pas les taux du module dans le calcul de WooCommerce, et une boutique garde donc ses taux dans les tables de taxes standard de WooCommerce. Le moteur de règles répond à `POST /tax/calculate`, et à rien d’autre.
- Il n’y a pas d’écran d’administration pour la table des règles. Les règles ne peuvent être créées, modifiées et supprimées qu’en REST.
- Les numéros de TVA ne sont vérifiés que sur leur **format**. Aucun numéro n’est contrôlé auprès de VIES ni d’aucun autre registre.
- Les rapports mensuels sont stockés dans une ligne d’option par mois (`aiowc_tx_report_YYYY_MM`), sans index de ce qui existe ; `GET /tax/report` doit être interrogé pour une année et un mois précis.

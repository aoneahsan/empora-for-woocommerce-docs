---
id: amazon-affiliates
title: "Affiliation Amazon"
description: "Importez des produits Amazon comme fiches d’affiliation dans WooCommerce, avec votre identifiant de suivi, le décompte des clics et la mention légale. Vos propres clés API sont requises."
keywords:
  - woocommerce amazon affiliate
  - amazon associates woocommerce
  - product advertising api
  - affiliate disclosure
format: md
---
## Présentation {#overview}

Le module Affiliation Amazon importe des produits Amazon dans WooCommerce sous forme de produits externes (affiliés). Chacun renvoie vers Amazon avec votre identifiant de suivi Associates, compte les clics qu’il envoie, affiche son prix avec l’heure à laquelle il a été récupéré, et porte la mention qu’exige Amazon.

:::warning Vos propres clés d’API Amazon sont nécessaires
Le module dialogue avec Amazon par la **Product Advertising API**, avec **votre** clé d’accès, votre clé secrète et votre identifiant de suivi Associates. Amazon n’accorde l’accès à l’API qu’aux comptes Associates approuvés qui remplissent ses conditions de ventes. Empora ne fournit pas ces clés.

Tant que ces trois éléments ne sont pas enregistrés, le module affiche **Non connecté** : l’import, la recherche et l’actualisation des prix sont refusés avec une réponse `not_connected`, et aucune requête n’est jamais envoyée à Amazon.
:::

C’est un module premium. Activez-le depuis **Empora → Modules** dès que votre licence inclut `amazon-affiliates` ; l’activer crée sa table des clics et planifie ses deux tâches.

Ces liens envoient les clients chez Amazon. Pour payer ceux qui amènent des clients dans votre propre boutique, voir [gérer votre propre programme d’affiliation](/modules/reference/affiliates-advanced).

## Disponibilité {#availability}

| Élément | Valeur |
| --- | --- |
| Clé du module | `amazon-affiliates` |
| Niveau | Premium, à partir de la formule **Enterprise** |
| Clé de droit | `amazon-affiliates` |
| Option d’activation | `aiowc_module_enabled_amazon-affiliates` (désactivée tant que vous ne l’activez pas) |
| Espace de noms REST | `aiowc/v1` |

## Connexion {#connecting}

Enregistrez votre clé d’accès, votre clé secrète et votre identifiant de suivi, puis choisissez votre place de marché Amazon (amazon.com par défaut). Les deux clés sont stockées chiffrées et en écriture seule : lire les réglages vous dit si chaque clé est définie, jamais sa valeur. Enregistrer une clé vide laisse intacte celle qui est stockée ; la déconnexion efface les deux.

Si Amazon refuse les clés, le module le dit (`keys_rejected`) au lieu de signaler une connexion.

## La mention d’affiliation {#the-disclosure}

Amazon vous demande d’indiquer aux visiteurs que vous êtes rémunéré sur les achats éligibles. Le module affiche la mention à côté du bouton d’achat de chaque produit importé, et peut aussi l’afficher dans le pied de page du site.

Le texte par défaut est : *« As an Amazon Associate we earn from qualifying purchases. »* Vous pouvez le reformuler, jusqu’à 300 caractères, mais le nouveau texte doit toujours mentionner Amazon, le fait que vous êtes rémunéré, et les achats éligibles ou une commission. Un texte qui ne le fait pas est refusé à l’enregistrement.

## Réglages {#settings}

Stockés dans la ligne d’option groupée `aiowc_amz_settings`.

| Clé | Valeur par défaut | Effet |
| --- | --- | --- |
| `access_key` | — | Votre clé d’accès à l’API. En écriture seule, stockée chiffrée. |
| `secret_key` | — | Votre clé secrète d’API. En écriture seule, stockée chiffrée. |
| `partner_tag` | — | Votre identifiant de suivi Associates. |
| `marketplace` | `www.amazon.com` | La place de marché Amazon à laquelle appartient votre compte. |
| `button_text` | "Buy on Amazon" | Le libellé du bouton d’achat. |
| `show_disclosure_footer` | désactivé | Affiche aussi la mention dans le pied de page du site. |
| `disclosure_text` | le texte standard | La mention, vérifiée comme décrit ci-dessus. |
| `price_cache_hours` | `24` | Durée d’affichage d’un prix récupéré (1 à 24 heures). |
| `click_retention_days` | `90` | Durée de conservation des clics enregistrés (1 à 3 650 jours). |

## Ce qu’un import conserve {#what-an-import-keeps}

Importez par ASIN (un à la fois ou jusqu’à dix ensemble, chacun avec son propre résultat), ou cherchez sur Amazon et importez depuis les résultats. Un produit importé conserve son titre (que vous pouvez modifier), le lien Amazon avec votre identifiant de suivi, l’adresse de l’image principale, le prix et l’heure à laquelle ce prix a été récupéré. L’image est affichée depuis Amazon, pas copiée sur votre site.

## Sur la boutique {#on-the-storefront}

- **Bouton d’achat** : il passe d’abord par votre site, qui compte le clic, puis envoie le visiteur sur la page Amazon du produit. Seule une adresse sécurisée d’une place de marché Amazon est suivie.
- **Prix** : affiché avec « Prix vérifié » et l’heure à laquelle il a été récupéré. Une fois plus ancien que le réglage `price_cache_hours`, il est remplacé par « Voir le prix actuel sur Amazon » ; un article qu’Amazon indique comme indisponible affiche « Actuellement indisponible sur Amazon ».
- **Image** : l’image Amazon est utilisée quand le produit n’a pas d’image propre.

## Points de terminaison de l’API REST {#rest-api-endpoints}

Toutes les routes exigent un administrateur. Celles marquées **clés** répondent `409 not_connected` tant que le module n’est pas connecté.

| Méthode | Chemin | Clés | Description |
| --- | --- | --- | --- |
| GET | `/amazon-affiliates/status` | | Connecté ou non, les clés définies et la place de marché. |
| DELETE | `/amazon-affiliates/credentials` | | Efface les deux clés stockées. |
| POST | `/amazon-affiliates/credentials/verify` |  | Vérifie auprès d’Amazon les clés enregistrées. |
| POST | `/amazon-affiliates/import` | clés | Importe un ASIN (`asin`) ou jusqu’à dix (`asins`). |
| DELETE | `/amazon-affiliates/products/{id}` |  | Retire le lien Amazon d’un produit importé. |
| GET | `/amazon-affiliates/search` | clés | Cherche sur Amazon par mots-clés, rayon et page. |
| GET | `/amazon-affiliates/products` | | Vos produits importés. |
| POST | `/amazon-affiliates/products/{id}/refresh` | clés | Actualise tout de suite le prix d’un produit. |
| GET | `/amazon-affiliates/report` | | Clics par produit sur une période. |
| GET | `/amazon-affiliates/settings` | | Lit les réglages. |
| PUT / PATCH / POST | `/amazon-affiliates/settings` | | Met à jour les réglages. |

## Schéma de base de données {#database-schema}

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_amazon_clicks` | Une ligne par clic vers Amazon : produit, ASIN et heure. |

## Tâches en arrière-plan {#background-jobs}

| Tâche | Rôle |
| --- | --- |
| `PriceRefreshJob` | Toutes les heures, actualise jusqu’à dix produits dont le prix est plus ancien que la fenêtre de cache. Ne fait rien tant que le module n’est pas connecté. |
| `ClickCleanupJob` | Supprime les clics enregistrés plus anciens que `click_retention_days`. |

Les deux sont déprogrammées quand le module est désactivé ; les produits importés et les clics enregistrés restent.

## Limites des droits {#entitlement-limits}

Le droit est une autorisation unique, accordée ou non. Sans `amazon-affiliates`, le module reste verrouillé et rien de ce qui précède ne se charge.

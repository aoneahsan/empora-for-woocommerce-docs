---
id: digital-downloads
title: "Téléchargements numériques améliorés"
description: "Remplacez les URL de téléchargement de WooCommerce par des liens à jeton qui portent leur propre limite et leur propre expiration, avec un journal de chaque tentative et une révocation possible depuis l’API d’administration."
keywords:
  - woocommerce digital downloads
  - download limits
  - secure download links
  - download expiry
format: md
---
## Présentation {#overview}

Le module Téléchargements numériques améliorés remplace les URL de téléchargement de WooCommerce par ses propres liens à jeton. Chaque ligne téléchargeable d’une commande payée reçoit un lien, avec sa propre limite de téléchargements et sa propre expiration ; chaque tentative est vérifiée et journalisée ; et un lien peut être réinitialisé ou révoqué depuis l’API d’administration.

Il s’adresse aux boutiques qui vendent des fichiers et veulent des limites par lien, une expiration, une trace de qui a téléchargé quoi et, si besoin, une restriction par adresse IP.

## Disponibilité {#availability}

| Élément | Valeur |
| --- | --- |
| Clé du module | `digital_downloads` |
| Niveau | Premium |
| Clé de droit | `digital_downloads` |
| Onglet d’administration | `downloads`, dans **Opérations** |
| Option d’activation | `aiowc_module_enabled_digital_downloads` (désactivée tant que vous ne l’activez pas) |
| Espace de noms REST | `aiowc/v1` |

Activer le module crée les trois tables ci-dessous, enregistre les valeurs par défaut et planifie les deux tâches.

## Réglages {#settings}

Stockés dans la ligne d’option groupée `aiowc_dd_settings` ; les anciennes options par clé `aiowc_dd_<key>` sont migrées à la première lecture.

| Nom dans l’API | Clé stockée | Valeur par défaut | Signification |
| --- | --- | --- | --- |
| `defaultDownloadLimit` | `default_download_limit` | `3` | Nombre de téléchargements autorisés par lien émis. |
| `defaultExpiryDays` | `default_expiry_days` | `7` | Nombre de jours pendant lesquels un nouveau lien reste valide. |
| `enableIpRestriction` | `enable_ip_restriction` | `false` | Applique les règles d’adresse IP du lien et le plafond d’adresses IP distinctes. |
| `maxIpsPerDownload` | `max_ips_per_download` | `2` | Nombre d’adresses IP distinctes depuis lesquelles un lien peut servir. `0` signifie illimité. |
| `enableDownloadLogging` | `enable_download_logging` | `true` | Écrit une ligne de journal pour chaque tentative, autorisée ou refusée. |
| `cleanupDays` | `cleanup_days` | `90` | Âge à partir duquel les lignes du journal sont supprimées. |
| `linkTokenLength` | `link_token_length` | `32` | Longueur du jeton généré. |
| `forceDownload` | `force_download` | `true` | Envoie le fichier par le chemin de téléchargement forcé de WooCommerce quand il est local ; sinon, redirige vers lui. |
| `enableSecureLinks` | `enable_secure_links` | `true` | Fait pointer Mon compte et les e-mails de commande vers l’URL à jeton. Désactivé, ce sont les URL de WooCommerce qui reviennent ; les liens déjà émis continuent de fonctionner. |
| `redirectAfterDownload` | `redirect_after_download` | `false` | Sert une page intermédiaire qui lance le téléchargement, puis envoie le client vers `redirect_url`. |
| `redirectUrl` | `redirect_url` | `''` | Adresse vers laquelle la page intermédiaire envoie le client. Vérifiée avec `wp_validate_redirect()` à l’enregistrement et à chaque utilisation. |
| `enablePdfWatermark` | `enable_pdf_watermark` | `false` | Appose `watermark_text` sur chaque page d’un PDF téléchargé. **Édition premium uniquement** (voir plus bas). |
| `watermarkText` | `watermark_text` | `Licensed to {customer_email} - order {order_number} - {date}` | Le texte apposé ; variables `{customer_email}`, `{order_number}`, `{date}`, coupé à 200 caractères. |

La lecture des réglages renvoie aussi deux informations en lecture seule pour l’écran d’administration : `watermarkAvailable` (indique si cette version contient les outils PDF) et `watermarkFallbacks` (les téléchargements servis sans filigrane, option `aiowc_dd_watermark_fallbacks`).

### Redirection après le téléchargement {#redirect-after-download}

Une réponse ne peut pas à la fois envoyer un fichier et changer de page : quand `redirect_after_download` est activé, l’URL à jeton sert donc d’abord une petite page. Celle-ci lance le vrai téléchargement dans un cadre masqué, puis passe à `redirect_url` au bout d’environ quatre secondes ; les deux étapes existent aussi sous forme de simples liens, si bien que rien ne dépend des scripts. La vraie URL de téléchargement porte un nonce lié au jeton du lien et, tant que la fonction est activée, le code qui sert le fichier refuse le jeton sans ce nonce : la page ne peut donc pas être court-circuitée. La page ne compte pas comme un téléchargement ; le téléchargement qu’elle lance compte, une fois. Une adresse refusée par `wp_validate_redirect()` (ni ce site, ni un hôte de `allowed_redirect_hosts`) n’est pas utilisée.

### Filigrane PDF (édition premium) {#pdf-watermarking-premium-edition}

Le filigrane utilise FPDI + FPDF (`setasign/fpdi`), livrés uniquement dans la version premium. La version du noyau gratuit ne les inclut pas : son écran d’administration masque le réglage et indique que le filigrane fait partie de l’édition premium. Quand il est activé, un téléchargement de `.pdf` **local** est servi sous la forme d’une **copie** filigranée construite en mémoire ; le fichier d’origine est seulement lu, et les fichiers distants sont servis sans filigrane.

🔴 **Limite :** l’analyseur open source de FPDI ne sait pas lire un PDF dont la table de références croisées est un flux compressé (courant depuis PDF 1.5), ni un fichier chiffré ou endommagé. Un tel fichier est servi **sans filigrane** (le téléchargement n’échoue jamais), l’échec est journalisé, et l’écran d’administration indique combien de téléchargements ont été servis ainsi, avec le conseil d’enregistrer le fichier en PDF 1.4. Lever cette limite demande le module commercial PDF-Parser de setasign.

## Fonctionnement d’un téléchargement {#how-a-download-works}

1. Sur `woocommerce_order_status_completed` ou `woocommerce_payment_complete`, une ligne de lien est émise par ligne téléchargeable, avec sa limite tirée de `default_download_limit` et son expiration de `default_expiry_days`.
2. `woocommerce_customer_available_downloads` est filtré pour que Mon compte et les e-mails de commande pointent vers l’URL à jeton, `?aiowc_download=<token>`, et non vers celle de WooCommerce.
3. Sur `template_redirect` (priorité 5), une requête qui porte cette variable est servie. Le jeton doit correspondre à `[a-f0-9]{16,128}` ; un jeton inconnu donne une 404.
4. Le lien est évalué dans cet ordre : actif, non expiré, sous sa limite de téléchargements et, quand la restriction par IP est activée, autorisé par les règles d’adresse IP du lien et sous le plafond d’adresses IP distinctes.
5. Un refus est journalisé (quand la journalisation est activée) et reçoit une réponse 403 avec un message précis : expiré, limite atteinte, ou non autorisé depuis cet emplacement.
6. Une requête autorisée écrit une ligne de journal `started`, incrémente le nombre de téléchargements, marque la ligne `completed`, déclenche `aiowc_secure_download_served` et livre le fichier par `WC_Download_Handler`.
7. Sur `woocommerce_order_status_refunded` ou `woocommerce_order_status_cancelled`, les liens de la commande sont révoqués.

L’envoi du fichier passe par `WC_Download_Handler::download_file_force()` pour un fichier local quand `force_download` est activé, et par `download_file_redirect()` sinon. Si WooCommerce est inactif, la requête est refusée avec une erreur 500 au lieu d’être servie.

## Écran d’administration {#admin-screen}

L’onglet **Téléchargements** liste les autorisations de téléchargement actives (client, produit, téléchargements restants et expiration de l’accès), avec une commande d’actualisation. Il lit `GET /downloads/permissions` et renvoie à l’écran de modification de la commande pour changer une autorisation. Une carte de réglages, en dessous, modifie tous les réglages ci-dessus, y compris la redirection et, dans l’édition premium, le filigrane.

## Points de terminaison de l’API REST {#rest-api-endpoints}

Toutes les routes sont dans `aiowc/v1` et exigent `manage_woocommerce`, plus un nonce REST pour les requêtes authentifiées par cookie. Le chemin côté client est l’URL à jeton ci-dessus, pas une route REST.

| Méthode | Chemin | Rôle | Arguments requis |
| --- | --- | --- | --- |
| GET | `/downloads/permissions` | Liste les liens émis ; accepte `page`, `per_page`, `order_id`, `user_id`. | – |
| GET | `/downloads/links/{id}/logs` | Journal des tentatives d’un lien ; accepte `page`, `per_page`. | `id` |
| POST | `/downloads/links/{id}/reset` | Remet à zéro le nombre de téléchargements utilisés d’un lien. | `id` |
| POST | `/downloads/links/{id}/revoke` | Révoque un lien. | `id` |
| GET | `/downloads/stats/{product_id}` | Statistiques de téléchargement d’un produit. | `product_id` |
| GET | `/downloads/settings` | Lit les réglages ci-dessus. | – |
| PUT / PATCH / POST | `/downloads/settings` | Met à jour les réglages ci-dessus. | – |

## Intégration à WooCommerce {#woocommerce-integration}

| Hook | Priorité | Ce que fait le module |
| --- | --- | --- |
| `woocommerce_order_status_completed` | 10 | Émet un lien à jeton par ligne téléchargeable. |
| `woocommerce_payment_complete` | 10 | Idem, pour les passerelles qui terminent le paiement sans changer l’état de la commande. |
| `woocommerce_order_status_refunded` | 10 | Révoque les liens de la commande. |
| `woocommerce_order_status_cancelled` | 10 | Révoque les liens de la commande. |
| `woocommerce_customer_available_downloads` | 20 | Réécrit les URL de téléchargement de Mon compte et des e-mails vers l’URL à jeton. |
| `template_redirect` | 5 | Sert `?aiowc_download=<token>`. |

Après un envoi réussi, le module déclenche `aiowc_secure_download_served` avec la ligne du lien et l’adresse IP qui a fait la demande ; un autre code peut s’y accrocher.

## Schéma de base de données {#database-schema}

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_download_links` | Une ligne par lien émis : commande, produit, identifiant du téléchargement, jeton, limite, nombre utilisé, expiration, indicateur d’activité. |
| `{prefix}aiowc_download_logs` | Chaque tentative : lien, utilisateur, commande, produit, adresse IP, agent utilisateur, état, chemin du fichier et motif de l’échec. |
| `{prefix}aiowc_download_restrictions` | Les règles d’adresse IP par lien, consultées seulement tant que `enableIpRestriction` est activé. |

Aucune route d’administration ne permet de modifier les lignes de restriction : la table est lue par le contrôle d’accès, mais on n’y écrit qu’en dehors de l’API REST de ce module.

## Tâches en arrière-plan {#background-jobs}

| Hook | Fréquence | Travail |
| --- | --- | --- |
| `aiowc_digital_downloads_expire_links` | Toutes les heures | Marque les liens dont l’expiration est passée. |
| `aiowc_digital_downloads_cleanup` | Tous les jours | Supprime les lignes du journal plus anciennes que `cleanupDays` (1 jour minimum). |

## Limites des droits {#entitlement-limits}

`digital_downloads` est une autorisation accordée ou non, sans quota côté licence. Les limites que rencontre un client (téléchargements par lien, jours de validité, adresses IP distinctes) sont toutes des réglages de la boutique.

## Contrôle de santé {#health-check}

Le module signale un avertissement quand ses tables manquent ou que WooCommerce est inactif ; sinon, il indique qu’il fonctionne normalement.

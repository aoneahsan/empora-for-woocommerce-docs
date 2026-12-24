---
id: invoicing
title: "Factures PDF et bordereaux d’expédition"
description: "Numérotez et conservez une facture ou un bon de préparation pour chaque commande WooCommerce à partir d’un modèle, avec un lien dans les e-mails de commande et dans Mon compte."
keywords:
  - woocommerce pdf invoice
  - packing slip
  - invoice numbering
  - order documents
format: md
---
## Présentation {#overview}

Le module de facturation numérote et conserve les documents d’une commande (une facture, une note de crédit, un bordereau d’expédition ou un bon de livraison) construits à partir d’un modèle, et donne au client un lien vers la facture dans les e-mails de commande et dans Mon compte. L’équipe de la boutique génère, liste, consulte et supprime les documents depuis l’écran d’administration.

Il s’adresse aux boutiques qui ont besoin d’un document numéroté par commande, avec leurs propres coordonnées d’entreprise, leur numéro fiscal et leur mise en page.

## Ce que produit le module {#what-the-module-produces}

Un document s’ouvre en **PDF**, créé sur votre propre serveur avec Dompdf, livré avec l’édition premium. Les clients l’ouvrent depuis Mon compte et les e-mails de commande, l’équipe depuis l’onglet Factures et l’écran de la commande. Il montre votre logo, votre adresse et votre numéro fiscal, les articles, la livraison, les taxes et le total, ainsi que la date d’émission.

Un document qui contient du texte en arabe, en ourdou, en hébreu, en hindi ou dans une autre écriture indienne, en thaï, en chinois, en japonais ou en coréen s’ouvre plutôt comme une page web, car les polices du PDF ne composent pas correctement ces écritures. Le navigateur l’imprime ou l’enregistre en PDF avec les bonnes lettres.

Une copie HTML de chaque document est conservée dans `wp-content/uploads/aiowc-invoices/`. Le dossier est fermé par un fichier `.htaccess` et les noms de fichiers ne peuvent pas être devinés : les copies restent donc privées, même sur les serveurs qui ignorent `.htaccess`.

## Disponibilité {#availability}

| Élément | Valeur |
| --- | --- |
| Clé du module | `invoicing` |
| Niveau | Premium |
| Clé de droit | `invoicing` |
| Onglet d’administration | `invoicing`, dans **Opérations** |
| Option d’activation | `aiowc_module_enabled_invoicing` (désactivée tant que vous ne l’activez pas) |
| Espace de noms REST | `aiowc/v1` |

Activer le module crée les deux tables ci-dessous, enregistre les valeurs par défaut et planifie les deux tâches.

## Réglages {#settings}

Stockés dans la ligne d’option groupée `aiowc_inv_settings` ; les anciennes options clé par clé `aiowc_inv_<key>` sont migrées à la première lecture.

| Nom dans l’API | Clé stockée | Valeur par défaut | Signification |
| --- | --- | --- | --- |
| `companyName` | `company_name` | titre du site | Nom de l’entreprise imprimé sur le document. |
| `companyAddress` | `company_address` | vide | Bloc d’adresse de l’entreprise. |
| `companyLogoUrl` | `company_logo_url` | vide | Logo affiché sur le document. |
| `taxNumber` | `tax_number` | vide | Numéro fiscal ou numéro de TVA. |
| `invoicePrefix` | `invoice_prefix` | `INV-` | Préfixe des numéros générés. |
| `nextInvoiceNumber` | `next_invoice_number` | `1` | Le prochain numéro de la séquence. |
| `templateId` | `template_id` | `0` | Un modèle à vous, pris dans la table des modèles ; `0` désigne le document intégré. |
| `autoAttachEmail` | `auto_attach_email` | `true` | Indique si un lien vers la facture est ajouté aux e-mails de commande envoyés au client. |
| `paperSize` | `paper_size` | `a4` | Format de papier du PDF, A4 ou US Letter. |

## Écrans d’administration {#admin-screens}

L’onglet **Factures** comporte deux sous-onglets :

| Sous-onglet | Ce qu’il propose |
| --- | --- |
| **Factures** | La liste des factures avec ses filtres, la génération pour une commande, la consultation et la suppression. |
| **Réglages** | Un formulaire pour les coordonnées de l’entreprise, la numérotation et les réglages d’e-mail ci-dessus. |

L’écran de commande de WooCommerce comporte aussi un encadré de facturation. Il liste les documents de la commande, les ouvre et génère l’un des quatre types.

## Points de terminaison de l’API REST {#rest-api-endpoints}

Toutes les routes sont dans `aiowc/v1`. « Gestion » signifie `manage_woocommerce`, plus un nonce REST pour les requêtes authentifiées par cookie.

| Méthode | Chemin | Rôle | Arguments requis | Permission |
| --- | --- | --- | --- | --- |
| POST | `/invoicing/generate` | Génère un document pour une commande ; `type` choisit entre facture, note de crédit, bordereau d’expédition et bon de livraison. | `order_id` | Gestion |
| GET | `/invoicing/invoices` | Liste les documents ; accepte `page`, `per_page`, `type`, `status`, `order_id`, `search`. | – | Gestion |
| GET | `/invoicing/invoices/{id}` | Lit la fiche d’un document. | `id` | Gestion |
| DELETE | `/invoicing/invoices/{id}` | Supprime la fiche et le fichier stocké. | `id` | Gestion |
| GET | `/invoicing/invoices/{id}/download` | Renvoie le document : `html`, et `pdf` en base64, ou `null` quand il s’ouvre comme une page web. | `id` | Voir ci-dessous |
| GET | `/invoicing/overview` | Les compteurs de la vue d’ensemble de l’administration. | – | Gestion |
| GET | `/invoicing/settings` | Lit les réglages ci-dessus. | – | Gestion |
| PUT / PATCH / POST | `/invoicing/settings` | Met à jour les réglages ci-dessus. | – | Gestion |

La route de téléchargement a son propre contrôle : un utilisateur qui a `manage_woocommerce` est autorisé ; sinon, l’appelant doit être connecté, et la facture doit exister et concerner une commande qui lui appartient. Un appelant anonyme est refusé avec une erreur 401, une facture introuvable avec une erreur 404, et une facture liée à la commande de quelqu’un d’autre avec une erreur 403.

## Intégration à WooCommerce {#woocommerce-integration}

| Hook | Ce que fait le module |
| --- | --- |
| `woocommerce_email_after_order_table` | Ajoute un lien vers la facture dans les e-mails de commande envoyés au client, en HTML comme en texte brut. |
| `woocommerce_my_account_my_orders_actions` | Ajoute un bouton d’action pour la facture à la liste des commandes de Mon compte. |
| `woocommerce_order_details_after_order_table` | Affiche une section de téléchargement de la facture sur la page de détail de la commande, uniquement pour le client de cette commande. |
| `template_redirect` | Sert `?aiowc_invoice=<id>&key=<order key>`. |

Le lien n’est ajouté à l’e-mail que si `autoAttachEmail` est activé, uniquement dans les e-mails destinés au client (jamais dans la copie envoyée à l’administrateur), et seulement pour les e-mails client de commande terminée, de commande en cours, de facture et de commande en attente. Il pointe vers le premier document non annulé de type `invoice` pour cette commande.

L’adresse de consultation publique prend l’identifiant de la facture et la clé de commande WooCommerce. La clé de commande fait office d’identifiant secret et elle est comparée avec `hash_equals` ; un appelant qui a `manage_woocommerce` ou le client de la commande est autorisé. Une facture ou une commande introuvable renvoie une erreur 404.

## Schéma de base de données {#database-schema}

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_invoices` | Une ligne par document : commande, numéro, type, état, chemin du fichier stocké, total, total des taxes, devise, date d’émission. |
| `{prefix}aiowc_invoice_templates` | Les modèles de documents. |

## Tâches en arrière-plan {#background-jobs}

Ce sont deux actions récurrentes d’Action Scheduler, dans le groupe `aiowc-invoicing`.

| Hook | Intervalle | Travail |
| --- | --- | --- |
| `aiowc_invoice_cleanup` | Toutes les semaines | Supprime les documents de plus de 365 jours. La durée de conservation est fixée dans la tâche ; ce n’est pas un réglage. |
| `aiowc_invoice_number_reset` | Tous les jours | Une fois par année civile, ajoute la nouvelle année devant le préfixe de facture et remet le numéro suivant à 1. |

Une facture est générée automatiquement quand une commande passe en cours ou terminée, sauf si elle en a déjà une. Cela suit le réglage `autoAttachEmail` : s’il est désactivé, les factures ne sont créées que si quelqu’un les demande.

## Limites des droits {#entitlement-limits}

`invoicing` est une autorisation accordée ou non, sans plafond côté licence sur le nombre de documents. La conservation est bornée par les 365 jours fixés dans la tâche de nettoyage.

## Contrôle de santé {#health-check}

Le module signale un avertissement quand ses tables manquent, quand WooCommerce est inactif ou quand le répertoire de stockage des factures n’est pas accessible en écriture ; sinon, il indique qu’il fonctionne normalement.

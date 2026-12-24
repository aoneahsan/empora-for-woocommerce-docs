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

Le module de facturation numérote et conserve un document par commande (une facture ou un bordereau d’expédition) construit à partir d’un modèle, et donne au client un lien vers ce document dans les e-mails de commande et dans Mon compte. L’équipe de la boutique génère, liste, consulte et supprime les documents depuis l’écran d’administration.

Il s’adresse aux boutiques qui ont besoin d’un document numéroté par commande, avec leurs propres coordonnées d’entreprise, leur numéro fiscal et leur mise en page.

## Ce que produit le module {#what-the-module-produces}

Les documents sont générés et stockés en **HTML**, et non sous forme de fichiers PDF. `InvoiceGenerator` effectue le rendu du modèle, écrit le résultat dans `wp-content/uploads/aiowc-invoices/<year>/<month>/<invoice-number>.html` et enregistre ce chemin dans la colonne `pdf_path` de la ligne de la facture. La route de téléchargement renvoie le HTML rendu dans le corps de sa réponse.

Il existe à part un `PdfGeneratorService` qui effectuerait le rendu avec TCPDF ou Dompdf, et écrirait du HTML si aucune des deux n’est présente. Aucune de ces bibliothèques n’est une dépendance déclarée de l’extension, et aucun chemin de code livré n’appelle ce service : le générateur comme les routes REST utilisent le chemin HTML décrit plus haut. Le manifeste du module consigne les deux classes manquantes comme un problème connu.

Le répertoire est protégé dès sa création par un `.htaccess` qui en interdit l’accès et par un `index.php` vide : sur un hébergement Apache, les documents ne sont donc pas servis directement depuis le dossier des téléversements.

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
| `templateId` | `template_id` | `0` | Modèle utilisé ; `0` désigne le modèle intégré. |
| `autoAttachEmail` | `auto_attach_email` | `true` | Indique si un lien vers la facture est ajouté aux e-mails de commande envoyés au client. |
| `paperSize` | `paper_size` | `a4` | Format enregistré. Seul le service PDF inutilisé le lit : il n’a donc aucun effet sur le HTML produit. |

## Écrans d’administration {#admin-screens}

L’onglet **Factures** comporte deux sous-onglets :

| Sous-onglet | Ce qu’il propose |
| --- | --- |
| **Factures** | La liste des factures avec ses filtres, la génération pour une commande, la consultation et la suppression. |
| **Réglages** | Un formulaire pour les coordonnées de l’entreprise, la numérotation et les réglages d’e-mail ci-dessus. |

Une boîte méta de commande existe dans le code (`Frontend/OrderHandler.php`, avec des gestionnaires `admin_post` pour générer et consulter), mais elle n’est jamais enregistrée : le module n’initialise que les gestionnaires de l’e-mail et du compte client. Dans cette version, l’écran de modification de commande de WooCommerce ne propose donc aucune commande liée aux factures.

## Points de terminaison de l’API REST {#rest-api-endpoints}

Toutes les routes sont dans `aiowc/v1`. « Gestion » signifie `manage_woocommerce`, plus un nonce REST pour les requêtes authentifiées par cookie.

| Méthode | Chemin | Rôle | Arguments requis | Permission |
| --- | --- | --- | --- | --- |
| POST | `/invoicing/generate` | Génère un document pour une commande ; `type` choisit entre facture et bordereau d’expédition. | `order_id` | Gestion |
| GET | `/invoicing/invoices` | Liste les documents ; accepte `page`, `per_page`, `type`, `status`, `order_id`, `search`. | – | Gestion |
| GET | `/invoicing/invoices/{id}` | Lit la fiche d’un document. | `id` | Gestion |
| DELETE | `/invoicing/invoices/{id}` | Supprime la fiche et le fichier stocké. | `id` | Gestion |
| GET | `/invoicing/invoices/{id}/download` | Renvoie le document rendu. | `id` | Voir ci-dessous |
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

`AutoGenerateJob` existe dans le module mais n’est jamais instancié ni enregistré : les documents ne sont donc pas générés automatiquement lors d’un changement d’état de commande. La génération passe par un appel délibéré à `POST /invoicing/generate`.

## Limites des droits {#entitlement-limits}

`invoicing` est une autorisation accordée ou non, sans plafond côté licence sur le nombre de documents. La conservation est bornée par les 365 jours fixés dans la tâche de nettoyage.

## Contrôle de santé {#health-check}

Le module signale un avertissement quand ses tables manquent, quand WooCommerce est inactif ou quand le répertoire de stockage des factures n’est pas accessible en écriture ; sinon, il indique qu’il fonctionne normalement.

---
id: email-automation
title: "E-mails et automatisations"
description: "Personnalisez les modèles d’e-mails transactionnels et lancez des automatisations qui réagissent aux événements de commande, de client, de panier et de stock, avec des règles, des délais et des actions."
keywords:
  - woocommerce email templates
  - marketing automation
  - order email workflow
  - email branding
format: md
---
## Objectif {#goal}

Offrir aux propriétaires de boutique des modèles d’e-mail personnalisables et des automatisations pour entretenir la relation client, à la manière d’AutomateWoo.

## Clé de droit {#entitlement-key}

`email_automation`

## Formules concernées {#available-plans}

- Professional
- Business
- Enterprise

## Fonctionnalités {#features}

### Système de modèles d’e-mail {#email-template-system}

- Personnalisation du profil de marque :
  - Logo, couleurs (principale, secondaire, texte, arrière-plan)
  - Typographie (police, texte du pied de page)
  - Liens vers les réseaux sociaux (Facebook, Twitter, Instagram, LinkedIn, YouTube, Pinterest)
  - CSS personnalisé
- Éditeur de modèles :
  - Objet, titre, corps (HTML + texte brut)
  - Variables dynamiques avec aperçu en direct
  - Envoi d’un e-mail de test
- Remplacement des e-mails WooCommerce :
  - Interrupteur pour utiliser des modèles personnalisés dans les e-mails transactionnels
  - Prise en charge des e-mails de commande, des e-mails client et des e-mails système

### Moteur d’automatisations {#workflow-engine}

- Éditeur visuel d’automatisations
- Déclencheurs :
  - Événements de commande (créée, en cours, terminée, annulée, remboursée, en attente)
  - Événements client (inscription, première commande)
  - Panier abandonné
  - Retour en stock
- Conditions et règles :
  - Rôle du client, total de la commande, sous-total du panier
  - Produit, catégorie ou étiquette dans la commande
  - Devise, pays de livraison ou de facturation
  - Nouveau client, nombre de commandes, total dépensé
  - Type de correspondance : ALL (toutes) ou ANY (au moins une)
- Actions :
  - Envoyer un e-mail (au client, à l’administrateur ou à un destinataire personnalisé)
  - Ajouter ou retirer une étiquette client
  - Ajouter une note client ou une note de commande
  - Créer un coupon (pourcentage, remise fixe sur le panier, remise fixe sur le produit)
  - Délai (minutes, heures, jours)
  - Changer l’état de la commande

### Récupération des paniers abandonnés {#abandoned-cart-recovery}

- Détection automatique des paniers (60 minutes d’inactivité ou plus)
- Suivi des paniers par session, utilisateur et e-mail
- Déclencheurs d’automatisations de relance
- Suivi de l’état de récupération

### Tâches en arrière-plan {#background-jobs}

- `aiowc_ea_detect_abandoned_carts` : toutes les 15 minutes
- `aiowc_ea_run_workflow_action` : exécution des actions différées
- `aiowc_ea_cleanup_logs` : nettoyage quotidien des journaux (conservation de 30 jours)

## Tables de base de données {#database-tables}

| Table | Rôle |
| --- | --- |
| `aiowc_email_brand_profile` | Configuration du style de la marque |
| `aiowc_email_templates` | Contenu des modèles d’e-mail |
| `aiowc_workflows` | Définitions des automatisations |
| `aiowc_workflow_logs` | Historique d’exécution |
| `aiowc_abandoned_carts` | Suivi des paniers |
| `aiowc_workflow_executions` | Suivi d’idempotence |

## Interface d’administration {#admin-ui}

### Onglets {#tabs}

1. **Modèles** : éditeur du profil de marque, liste et éditeur des modèles, aperçu
2. **Automatisations** : liste des automatisations, éditeur visuel (déclencheur, règles, actions)
3. **Journaux** : historique d’exécution avec filtres et vue détaillée
4. **Diagnostics** : contrôles de santé du système, outils de nettoyage

## Points de terminaison de l’API REST {#rest-api-endpoints}

| Méthode | Point de terminaison | Description |
| --- | --- | --- |
| GET | `/email-automation/overview` | Statistiques du tableau de bord |
| GET/PUT | `/email-automation/brand-profile` | Réglages de la marque |
| GET | `/email-automation/templates` | Liste des modèles |
| GET/PUT | `/email-automation/templates/:id` | Un modèle |
| POST | `/email-automation/templates/:id/reset` | Rétablit le modèle par défaut |
| GET/POST | `/email-automation/workflows` | Liste ou crée des automatisations |
| GET/PUT/DELETE | `/email-automation/workflows/:id` | Une automatisation |
| POST | `/email-automation/workflows/:id/toggle` | Active ou désactive |
| POST | `/email-automation/workflows/:id/duplicate` | Duplique une automatisation |
| GET | `/email-automation/logs` | Journaux paginés |
| GET | `/email-automation/logs/:id` | Détail d’une entrée du journal |
| POST | `/email-automation/preview` | Aperçu du HTML de l’e-mail |
| POST | `/email-automation/send-test` | Envoie un e-mail de test |
| GET | `/email-automation/diagnostics` | Contrôles de santé |
| POST | `/email-automation/cleanup` | Nettoyage manuel |

## Structure des fichiers {#file-structure}

```
includes/Modules/EmailAutomation/
├── EmailAutomationModule.php
├── Schema/DatabaseSchema.php
├── DTO/
│   ├── BrandProfile.php
│   ├── EmailTemplate.php
│   ├── Workflow.php
│   ├── WorkflowAction.php
│   ├── WorkflowRule.php
│   └── WorkflowLog.php
├── Repository/
│   ├── BrandProfileRepository.php
│   ├── EmailTemplateRepository.php
│   ├── WorkflowRepository.php
│   ├── WorkflowLogRepository.php
│   └── AbandonedCartRepository.php
├── Service/
│   ├── EmailRenderer.php
│   ├── TemplateOverrideService.php
│   ├── PlaceholderResolver.php
│   ├── TriggerRegistry.php
│   ├── RuleEvaluator.php
│   ├── ActionExecutor.php
│   ├── WorkflowEngine.php
│   ├── IdempotencyService.php
│   ├── AbandonedCartDetector.php
│   └── DiagnosticsService.php
├── Rest/EmailAutomationRest.php
├── Frontend/EmailPreviewHandler.php
└── Jobs/
    ├── AbandonedCartDetectorJob.php
    ├── WorkflowRunnerJob.php
    └── LogCleanupJob.php
```

## Événements d’observabilité {#observability-events}

| Événement | Propriétés |
| --- | --- |
| `email_template_updated` | templateKey |
| `email_test_sent` | templateKey, recipient |
| `workflow_created` | triggerType, actionsCount |
| `workflow_toggled` | workflowId, enabled |
| `workflow_trigger_fired` | triggerType, workflowId |
| `workflow_action_executed` | actionType, success |
| `abandoned_cart_detected` | cartTotal, hasEmail |

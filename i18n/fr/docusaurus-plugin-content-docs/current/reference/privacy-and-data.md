---
id: privacy-and-data
title: "Confidentialité et traitement des données"
description: "Exactement quelles données Empora for WooCommerce envoie, vers quels points de terminaison et dans quelles conditions, et ce qui ne quitte jamais votre site."
keywords:
  - empora privacy
  - woocommerce gdpr
  - plugin data handling
  - third party endpoints
sidebar_position: 5
---

# Confidentialité et traitement des données

Cette page reprend la déclaration de confidentialité de l’extension elle-même (la version de référence est livrée dans le `readme.txt` de l’extension et publiée sur [empora.aoneahsan.com/privacy](https://empora.aoneahsan.com/privacy)). Le principe : **les données de votre boutique restent sur votre site**, sauf si vous activez vous-même une intégration qui les envoie ailleurs.

## Ce qui ne quitte jamais votre site {#what-never-leaves-your-site}

Les données personnelles des clients, le détail des commandes, votre catalogue de produits et les réglages de votre boutique sont stockés sur votre propre installation WordPress et ne sont **jamais** transmis aux serveurs de l’auteur. Les seules données de clients ou de commandes qui quittent votre site sont celles que vous envoyez vous-même par une intégration tierce que vous activez (par exemple, la synchronisation d’une commande avec Klaviyo).

## 1. Activation et validation de la licence (premium uniquement) {#1-license-activation--validation-premium-only}

- **Point de terminaison :** `https://empora-api.aoneahsan.com`
- **Quand :** uniquement quand un administrateur active une licence dans **Empora → Formule**, et lors des revalidations programmées.
- **Données envoyées :** clé de licence, URL du site, nom du site, version de WordPress, version de WooCommerce, version de PHP, version de l’extension.
- **Pourquoi :** pour vérifier la licence et déterminer les modules premium que ce site peut activer.
- **Pour refuser :** ne saisissez pas de clé de licence. Sans clé, l’extension ne fait aucun appel ici et le noyau gratuit fonctionne entièrement.

## 2. Envoi de fichiers et de médias (fonctions premium uniquement) {#2-file--media-uploads-premium-features-only}

- **Point de terminaison :** `https://fileshub.zaions.com`
- **De quoi il s’agit :** FilesHub, un **produit associé exploité par Zaions**, la même organisation qui publie Empora, et non un fournisseur tiers. Il conserve les médias qu’un module premium génère ou qu’un administrateur envoie, et il expédie les e-mails transactionnels de l’extension.
- **Quand :** uniquement quand un administrateur utilise une fonction qui envoie des médias : factures PDF, images de cartes cadeaux ou pièces jointes d’import et d’export. Rien n’est envoyé avec le noyau gratuit, et rien n’est envoyé en arrière-plan.
- **Données envoyées :** le fichier que vous choisissez d’envoyer, plus un jeton d’authentification qui identifie le site. Aucune fiche client et aucune donnée de commande ne passent par ce chemin.
- **Pour refuser :** n’activez pas les modules premium qui envoient des fichiers. Ils sont désactivés par défaut.

### Les pages marque blanche et de vérification du site web {#the-websites-white-label-and-verify-pages}

Il s’agit ici du site web, pas de l’extension. Les [pages marque blanche](https://empora.aoneahsan.com/white-label) et la [page de vérification](https://empora.aoneahsan.com/verify-license) récupèrent, depuis votre navigateur, les prix, les devis et les vérifications de licence auprès de notre service de licences : votre adresse IP et ces requêtes parviennent donc à ce service. Lancer un paiement ouvre notre page de paiement, avec les coordonnées du virement, et vous payez par virement bancaire Wise. La [Politique de confidentialité](https://empora.aoneahsan.com/privacy) du site web (section 2.6) indique ce que conserve la commande d’un acheteur en marque blanche.

## 3. Intégrations tierces propres à chaque module (désactivées par défaut) {#3-per-module-third-party-integrations-off-by-default}

Elles restent désactivées tant que vous n’activez pas le module et ne configurez pas ses identifiants. Ce qui est envoyé dépend du module :

| Intégration | Point de terminaison | Données |
| --- | --- | --- |
| Square | `connect.squareup.com` | Synchronisation des produits et des stocks. |
| Klaviyo | `a.klaviyo.com` | Événements clients et commandes. |
| Google Listings & Ads | Google | Synchronisation du flux de produits. |
| Taux du multidevise | exchangerate-api.com / openexchangerates.org | Uniquement la liste des codes de devise, aucune donnée de la boutique. |
| Connexion par réseau social | Fournisseurs OAuth | Échange OAuth standard, quand un client choisit ce mode de connexion. |
| SMS | Twilio (etc.) | Corps du message et numéro du destinataire, uniquement quand les SMS sont activés. |

## 4. Télémétrie et statistiques d’utilisation {#4-telemetry--analytics}

Cette version ne comprend **aucune** statistique d’utilisation intégrée. Si une télémétrie est ajoutée plus tard, elle sera désactivée par défaut, ne s’activera qu’avec votre accord, et sera déclarée ici ainsi que dans l’extension.

## 5. Applications que vous connectez à votre compte Empora (aucune tant que vous n’en ajoutez pas) {#5-apps-you-connect-to-your-empora-account-off-until-you-add-one}

Il s’agit ici de votre compte Empora, pas de l’extension. Une [clé d’accès](../developers/access-keys.md), un [assistant connecté](../developers/assistants.md) comme Claude ou ChatGPT, ou une [adresse de webhook](../developers/webhooks.md) ne reçoit que les parties de votre compte que vous cochez : vos licences, les sites sur lesquels elles sont activées, votre formule, et vos connexions de boutique avec les totaux qu’affiche votre Vue d’ensemble. Les clés de licence, les clés WooCommerce derrière une connexion de boutique, les données de carte et tout ce qui concerne vos clients ne sont jamais envoyés, quoi que vous cochiez. Chacun transmet les données à qui le fait fonctionner : l’éditeur de l’assistant, ou votre propre serveur. Aucun n’existe tant que vous ne l’avez pas ajouté, et le supprimer l’arrête immédiatement.

## RGPD et conformité {#gdpr--compliance-notes}

- Comme les données de la boutique et des clients restent sur votre site, vous en demeurez le responsable du traitement.
- Lorsque vous activez une intégration, ce fournisseur agit comme sous-traitant (ou comme responsable de traitement à part entière) pour les données que vous lui envoyez : consultez les conditions de chaque fournisseur.
- Mentionnez toutes les intégrations activées dans la politique de confidentialité de votre boutique, pour que les informations données à vos clients correspondent à la réalité.

## Sources de référence {#canonical-sources}

- Politique de confidentialité de l’extension : incluse dans `readme.txt` et publiée sur [empora.aoneahsan.com/privacy](https://empora.aoneahsan.com/privacy).
- Politique de confidentialité de l’auteur : [zaions.com/privacy](https://zaions.com/privacy).

## Voir aussi {#related}

- [API de licence](/reference/license-api)
- [FAQ](/faq)

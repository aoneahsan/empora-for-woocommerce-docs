---
id: license-api
title: "API de licence : comment l’extension s’active"
sidebar_label: "API de licence"
description: "Les routes de licence qu’appelle l’extension Empora pour activer, vérifier et libérer un site, comment une clé est liée à l’URL d’un site et quels modules débloque chaque réponse."
keywords:
  - empora license api
  - license activation endpoint
  - woocommerce license validation
sidebar_position: 4
---

# API de licence

L’**API de licence** est le contrat entre l’extension Empora installée sur une boutique et le serveur de licences du backend. Elle régit la façon dont une licence est liée à un site, et les modules premium que ce site peut activer.

L’extension appelle ces points de terminaison pour vous : cette page documente le contrat par souci de transparence, et pour quiconque héberge lui-même le serveur de licences ou l’audite.

URL de base : `https://empora-api.aoneahsan.com/api`. Ces points de terminaison destinés à l’extension sont soumis à une limite de débit et s’identifient par la clé de licence et l’URL du site (et non par un jeton utilisateur).

## Points de terminaison {#endpoints}

| Méthode | Chemin | Rôle |
|---|---|---|
| `POST` | `/v1/licenses/activate` | Lie cette clé de licence à l’URL de ce site. Compte dans la limite de sites de la formule. Renvoie la formule et la liste des droits. |
| `POST` | `/v1/licenses/validate` | Revérifie que la licence est toujours valide pour ce site et actualise les droits. S’exécute selon un calendrier. |
| `POST` | `/v1/licenses/deactivate` | Détache ce site de la licence, ce qui libère une place. |

## Déroulement de l’activation {#activation-flow}

```mermaid
sequenceDiagram
  participant P as Extension Empora
  participant S as Serveur de licences
  P->>S: POST /v1/licenses/activate { key, siteUrl }
  S-->>P: { plan, maxSites, entitlements[] }
  Note over P: Enregistre les droits et débloque les modules premium
  loop à intervalles réguliers
    P->>S: POST /v1/licenses/validate { key, siteUrl }
    S-->>P: { valid, entitlements[] }
  end
  P->>S: POST /v1/licenses/deactivate { key, siteUrl }
  S-->>P: { released: true }
```

## Ce que contrôlent les droits {#what-entitlements-control}

La réponse contient une **liste des droits** : l’ensemble des identifiants de modules premium que cette licence débloque. L’extension s’en sert pour :

- afficher et rendre activables exactement ces modules premium dans la grille **Modules** ;
- masquer ou désactiver les modules que la formule n’inclut pas ;
- rester à jour quand vous passez à une formule supérieure ou inférieure (le prochain `validate` actualise la liste).

## Décompte des sites {#site-counting}

L’activation lie la licence à l’**URL de votre site**. Chaque site actif compte dans le `maxSites` de la formule. Pour déplacer une licence vers un nouveau site, désactivez un ancien site (depuis l’écran **Formule** de l’extension ou le tableau de bord de votre compte) pour libérer une place.

## Comportement en cas d’échec {#failure-behaviour}

- Si le serveur est injoignable, l’extension conserve les **derniers droits connus** pendant un délai de grâce, pour qu’une panne passagère ne désactive pas vos fonctions premium en pleine journée.
- Une réponse définitive `invalid`/`deactivated` désactive les modules premium ; le noyau gratuit n’est jamais concerné.

## Note sur l’auto-hébergement {#self-hosting-note}

Le serveur de licences est le backend Laravel du monorepo d’Empora. Si vous l’hébergez vous-même, faites pointer l’URL de base de mise à jour et de licence de l’extension vers votre déploiement, et conservez le contrat de points de terminaison décrit ci-dessus.

## Voir aussi {#related}

- [Activer votre licence](/getting-started/activating-your-license)
- [API REST](/reference/rest-api)

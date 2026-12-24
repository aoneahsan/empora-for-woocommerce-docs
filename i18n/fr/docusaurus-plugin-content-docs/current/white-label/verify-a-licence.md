---
id: verify-a-licence
title: "Vérifier une licence Empora"
description: "Vérifiez une licence Empora en marque blanche sur la page de vérification, avec la clé du certificat ou le domaine où elle tourne, et lisez ce que signifie chaque réponse."
slug: /white-label/verify-a-licence
sidebar_position: 5
last_update:
  date: 2026-11-14
keywords:
  - empora white label
  - white-label woocommerce plugin
  - verify licence key
---

# Vérifier une licence

Chacun peut vérifier un déploiement en marque blanche sur la [page de vérification](https://empora.aoneahsan.com/verify-license). La vérification est effectuée par notre service de licences.

## Par clé {#by-key}

Saisissez la clé figurant sur le certificat. La réponse est l’une des suivantes :

| Réponse | Signification |
| --- | --- |
| Licence active | Payée, mise en place et en vigueur |
| Payée, en cours de mise en place | Le paiement est confirmé ; le déploiement n’est pas encore en ligne |
| Révoquée | La licence a été utilisée hors de ses conditions et n’est plus en vigueur |
| Aucune licence ne porte cette clé | La clé est bien formée, mais inconnue |
| Ce n’est pas le format d’une clé Empora | Le texte n’est pas du tout une clé |

## Par domaine {#by-domain}

Saisissez l’adresse sur laquelle tourne un déploiement. Notre service de licences lit `https://<domain>/.well-known/empora-white-label-license.json` et vérifie la clé qui y est indiquée. Il indique si le domaine détient une licence, désigne une licence prévue pour un autre domaine, ne sert aucun fichier, ou n’a pas pu être joint.

## Ce qu’affiche une vérification {#what-a-check-shows}

Le titulaire de la licence, ses domaines et ses parties, sa date de délivrance et la date jusqu’à laquelle elle reçoit des mises à jour. Jamais d’e-mail, de numéro de téléphone, de prix ni de clé privée.

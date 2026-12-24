---
id: setup
title: "Mettre en place un déploiement en marque blanche"
description: "Comment un Empora en marque blanche est préparé quand vous payez par virement Wise : vous envoyez votre domaine et votre marque, nous créons la version et son fichier de licence."
slug: /white-label/setup
sidebar_position: 3
last_update:
  date: 2026-11-14
keywords:
  - empora white label
  - white-label woocommerce plugin
  - white label setup
---

# Mettre en place votre déploiement

Rien ici ne vous demande de faire tourner un serveur. Nous nous chargeons de la mise en place ; vous nous envoyez ce qui ne peut venir que de vous.

1. **Vous payez par virement Wise.** Le bouton de paiement ouvre notre page de paiement dans le même onglet, avec les coordonnées du virement. Vous effectuez le virement et vous nous en donnez la référence ; une fois le virement confirmé, notre service de licences délivre votre licence et vous envoie par e-mail sa clé et un certificat.
2. **Votre marque.** Nous vous écrivons pour recueillir le nom de votre produit, votre logo, vos couleurs et le domaine sur lequel tournera le tableau de bord.
3. **Votre domaine.** Vous faites pointer le domaine vers l’adresse que nous vous donnons. Le DNS reste entre vos mains ; nous ne pouvons pas le modifier à votre place.
4. **Le build.** Nous construisons le tableau de bord et l’extension à votre marque, et nous déployons le tableau de bord sur votre domaine.
5. **Le fichier de licence.** Le déploiement sert `/.well-known/empora-white-label-license.json`, qui désigne votre licence. À partir de là, la clé apparaît comme active sur la [page de vérification](https://empora.aoneahsan.com/verify-license).

Un déploiement vérifie sa propre licence au démarrage et chaque fois qu’un visiteur revient sur l’onglet. Si notre service de licences est injoignable, il continue de fonctionner et vérifie de nouveau la fois suivante ; il n’est jamais coupé faute de connexion.

---
id: two-factor
title: "Connexion à double authentification"
description: "Activez la connexion en deux étapes sur votre compte Empora, gardez dix codes de secours, approuvez un navigateur pendant 30 jours et reconnectez-vous si vous perdez votre téléphone."
sidebar_position: 6
keywords:
  - empora two-factor
  - empora 2fa
  - empora recovery codes
  - lost authenticator phone
  - empora sign-in security
last_update:
  date: 2026-12-31
---

# Connexion à double authentification

**La double authentification ajoute un code de votre téléphone à chaque connexion à votre compte Empora.** Google
prouve qui vous êtes ; le code prouve que c’est bien vous qui vous connectez maintenant. Elle reste désactivée tant que
vous ne l’activez pas, et se trouve dans votre compte sous
**Paramètres, [Sécurité](https://emporacommerce.com/dashboard/settings?tab=security)**.

Une fois qu’elle est activée, Empora demande aussi un code avant de réafficher une [clé d’accès](./access-keys.md) ou un
[secret de signature](./webhooks.md#adding-an-address), et la page d’autorisation d’un [assistant](./assistants.md) ne s’ouvre qu’une fois que votre connexion a passé la double authentification. Elle protège votre compte Empora, pas votre administration WordPress : la connexion propre à l’extension ne change pas.

## La mettre en place {#setting-it-up}

1. Choisissez **Activer la double authentification**. Si votre dernière connexion Google date de plus de 10 minutes,
   Empora vous demande d’abord de confirmer avec Google, car cela change votre façon de vous connecter.
2. **Scannez le QR code** avec votre application d’authentification. Google Authenticator, Microsoft Authenticator,
   1Password et Authy fonctionnent tous. Si vous ne pouvez pas le scanner, saisissez plutôt dans l’application la clé
   affichée en dessous.
3. **Saisissez les six chiffres** qu’affiche l’application, puis choisissez **Vérifier le code**.
4. **Enregistrez vos dix codes de récupération.** Ils apparaissent une fois le code accepté. Utilisez **Tout copier** ou
   **Télécharger**, qui enregistre `empora-recovery-codes.txt`, puis cochez
   *« J’ai enregistré ces codes ailleurs que sur mon téléphone »*.

La double authentification est activée dès que le code est accepté : enregistrez donc les codes avant de fermer la
fenêtre. Empora vous envoie un e-mail pour signaler son activation. La clé à scanner est conservée 10 minutes ; passé
ce délai, recommencez.

## Se connecter {#signing-in}

Vous vous connectez avec Google comme avant. Empora vous demande ensuite le code à six chiffres que votre application
d’authentification affiche pour Empora.

Après cinq codes d’affilée qui ne correspondent pas, Empora attend 5 minutes avant d’accepter un autre code. Un code de
récupération fonctionne toujours pendant l’attente. Un code qui ne correspond pas vient le plus souvent d’un téléphone
dont l’horloge a dérivé : réglez-le sur l’heure du réseau, puis essayez le code le plus récent.

### Mémoriser un navigateur {#remembering-a-browser}

Sous la zone du code, cochez *« Ne plus demander le code sur ce navigateur pendant 30 jours »* sur un navigateur de
confiance. Ce navigateur se connecte alors avec Google seul pendant 30 jours ; Google est toujours demandé à chaque fois.

- Un navigateur n’est mémorisé qu’après un code de votre téléphone, jamais après un code de récupération, et jamais si
  vous ne cochez pas la case.
- Un navigateur mémorisé ne compte pas comme un code pour afficher les clés et les secrets. Empora en demande toujours
  un.
- **Navigateurs mémorisés**, dans Sécurité, liste chacun avec sa date de mémorisation et la date à laquelle il
  redemandera le code. Avec **Oublier** pour l’un d’eux, ou **Tout oublier**, la prochaine connexion sur ce navigateur
  demande un code.

### Combien de temps vous restez connecté {#staying-signed-in}

Vous restez connecté jusqu’à ce que vous vous déconnectiez, sur le site comme dans l’application.

- **Sur le site**, après deux heures sans activité, un navigateur qui n’est pas mémorisé redemande un code.
- **Dans l’application**, un seul code suffit jusqu’à ce que vous vous y déconnectiez.
- **Se déconnecter** ne concerne que ce navigateur ou ce téléphone. **Se déconnecter partout ailleurs**, dans la page de sécurité, met fin à toutes les autres connexions.

## Codes de récupération {#recovery-codes}

Vous en recevez dix. Chacun compte dix caractères avec un tiret, comme `k7m2q-x9tpa`, et chacun vous connecte une fois
si vous perdez votre téléphone. Empora ne les affiche qu’au moment de leur création et ne conserve qu’une empreinte de
chacun : il ne peut donc pas vous les réafficher, et personne chez Empora non plus.

- En utiliser un vous vaut un e-mail qui indique combien il en reste. Sécurité affiche aussi ce nombre.
- **Créer de nouveaux codes de récupération** demande un code de votre téléphone. L’ancienne série cesse de fonctionner
  dès que la nouvelle est créée.
- Gardez-les ailleurs que sur votre téléphone : dans un gestionnaire de mots de passe, ou imprimés et rangés.

## Un nouveau téléphone {#a-new-phone}

**Passer à un nouveau téléphone** demande d’abord un code du téléphone que vous utilisez maintenant, ou un code de
récupération si ce téléphone n’est plus là. Scannez ensuite la nouvelle clé avec le nouveau téléphone et saisissez son
code. Vos codes de récupération restent les mêmes, et les codes de l’ancien téléphone cessent de fonctionner.

## La désactiver {#turning-it-off}

**Désactiver la double authentification** demande un code de votre téléphone. Ensuite :

- la connexion repasse par Google seul ;
- chaque navigateur mémorisé est oublié ;
- vos codes de récupération cessent de fonctionner ;
- les clés d’accès et les secrets de signature se réaffichent après une simple confirmation Google.

Empora vous envoie un e-mail pour signaler sa désactivation, au cas où ce ne serait pas vous. Vous pouvez la réactiver
à tout moment, avec une nouvelle clé et une nouvelle série de codes.

## Si vous perdez votre téléphone {#losing-your-phone}

1. **Connectez-vous avec un code de récupération.** Sur la page du code, choisissez *Utiliser plutôt un code de récupération*.
2. Dans Sécurité, choisissez **Passer à un nouveau téléphone** en le prouvant avec un deuxième code de récupération,
   ou **Désactiver la double authentification** une fois que vous pouvez de nouveau saisir un code.
3. Choisissez **Créer de nouveaux codes de récupération** une fois le nouveau téléphone en service, car la série que
   vous avez est maintenant plus courte.

Sans téléphone et sans code de récupération restant, écrivez à [aoneahsan@gmail.com](mailto:aoneahsan@gmail.com)
**depuis l’adresse Google avec laquelle vous vous connectez**. Nous vérifions que c’est bien vous avant de réinitialiser
quoi que ce soit.

### Ce que l’assistance peut faire, et ce qu’elle ne peut pas faire {#what-support-can-do}

L’assistance ne peut faire qu’une chose : désactiver la double authentification sur votre compte, après avoir vérifié
que la demande vient de votre adresse Google. Cette réinitialisation exige un motif écrit, qu’Empora conserve dans
l’historique de votre compte avec le nom de la personne qui l’a faite, et Empora vous informe par e-mail qu’elle a eu
lieu. En outre, elle :

- oublie chaque navigateur mémorisé ;
- vous déconnecte partout, ce qui met aussi fin à toutes les [anciennes clés](./access-keys.md#moving-from-older-keys),
  puisqu’elles appartiennent à des connexions ;
- rend vos codes de récupération inutilisables.

Vos clés d’accès `em_pat_`, vos assistants connectés et vos adresses de webhook restent tels quels. Une fois de retour
dans votre compte, réactivez la double authentification avec votre nouveau téléphone.

L’assistance ne peut pas :

- voir vos codes de récupération, car Empora ne conserve qu’une empreinte de chacun ;
- vous créer une nouvelle série, ni transférer la double authentification sur un nouveau téléphone à votre place ;
  c’est à vous de le faire, dans Sécurité ;
- vous montrer une clé d’accès ou un secret de signature.

L’assistance ne réinitialise pas la double authentification sur la foi d’un message qui ne vient pas de votre adresse
Google, quel que soit l’expéditeur annoncé.

## Connexions récentes {#recent-sign-ins}

Sécurité liste les connexions récentes à votre compte : le navigateur, l’heure, et la façon dont chacune est passée
(Google, Google et un code, Google et un code de récupération, ou Google avec un navigateur mémorisé). Rien sur
l’endroit où vous étiez. Chaque connexion et chaque code refusé sont enregistrés.

**Se déconnecter partout ailleurs** met fin d’un coup à toutes les autres connexions de votre compte, dans les autres
navigateurs et applications. Ce navigateur reste connecté.

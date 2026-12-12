---
id: email-customizer
title: "Personnalisation des modèles d’e-mail"
description: "Mettez aux couleurs de votre marque les e-mails que WooCommerce envoie déjà : logo, couleurs, police, taille du texte, blocs de contenu et CSS personnalisé, avec un aperçu sur une commande d’exemple et un e-mail de test envoyé à vous-même."
keywords:
  - woocommerce email customizer
  - woocommerce email template
  - branded order emails
  - woocommerce email logo
format: md
---
## Présentation {#overview}

Le module Personnalisation des modèles d’e-mail change l’apparence des e-mails transactionnels de WooCommerce : le logo, les couleurs, la police, la taille du texte, l’alignement de l’en-tête, les blocs de contenu affichés et leur ordre, et un CSS personnalisé facultatif. Il passe par les hooks et les options d’e-mail de WooCommerce : il s’applique donc aux modèles de WooCommerce comme aux modèles remplacés par un thème.

Le module n’envoie aucun e-mail de lui-même, à part l’e-mail de test qu’un administrateur s’envoie. Il ne crée aucune table dans la base de données.

C’est un module premium. Activez-le depuis **Empora → Modules** dès que votre licence inclut `email-customizer`.

## Disponibilité {#availability}

| Élément | Valeur |
| --- | --- |
| Clé du module | `email-customizer` |
| Niveau | Premium, à partir de la formule **Professional** |
| Clé de droit | `email-customizer` |
| Option d’activation | `aiowc_module_enabled_email-customizer` (désactivée tant que vous ne l’activez pas) |
| Espace de noms REST | `aiowc/v1` |

## Réglages {#settings}

Stockés dans la ligne d’option groupée `aiowc_emc_settings`.

| Réglage | Valeurs |
| --- | --- |
| Préréglage | `classic` (par défaut), `clean` ou `bold`. En choisir un définit ses couleurs, sa police et l’alignement de son en-tête ; chaque champ reste modifiable. |
| Couleurs | Fond de l’en-tête, texte de l’en-tête, fond de la page, texte du corps, accent (boutons et liens), texte des boutons. Valeurs hexadécimales. |
| Police | `system`, `helvetica` (par défaut), `georgia`, `verdana` ou `mono`. |
| Taille du texte | 12 à 20 px (15 par défaut). |
| Alignement de l’en-tête | `left` (par défaut), `center` ou `right`. |
| Blocs | Message d’introduction, récapitulatif de la commande, adresses, bouton et pied de page : chacun peut être désactivé et déplacé. Les images des produits dans le récapitulatif de la commande peuvent être désactivées. |
| Texte du bouton | 40 caractères au maximum (« View your order » par défaut). |
| Texte du pied de page | 200 caractères au maximum. |
| Messages d’introduction | Un par e-mail : en cours, terminée, facture, remboursée, nouveau compte et réinitialisation du mot de passe. 2 000 caractères au maximum ; limités au HTML que WordPress autorise dans les articles. |
| CSS personnalisé | 10 000 octets au maximum, nettoyé avant l’enregistrement (voir plus bas). |

### Logo {#logo}

Téléversez un PNG ou un JPG de 1 Mo au plus et d’au moins 400 px de large. Le fichier est vérifié d’après son contenu, pas son nom. Le SVG est refusé, car de nombreuses applications de messagerie ne l’affichent pas. Le logo est ajouté à votre médiathèque et s’affiche sur 200 px de large au maximum. Retirer le logo le supprime des e-mails et laisse le fichier dans la médiathèque.

### CSS personnalisé {#custom-css}

Le CSS personnalisé se retrouve dans des e-mails que vos clients ouvrent : il est donc nettoyé de tout ce qui n’est pas sûr, à savoir les caractères `<`, les commentaires, `@import`, `expression(`, `behavior:`, `-moz-binding`, `javascript:` et `vbscript:`. Un `url(...)` n’est conservé que pour une adresse `https://`. Ce que l’écran des réglages affiche après l’enregistrement est exactement ce qui s’exécute.

## Ce qui change dans chaque e-mail {#what-changes-in-each-email}

- **Le logo, les couleurs et le texte du pied de page** s’appliquent à tous les e-mails WooCommerce.
- **La police, la taille du texte, l’alignement, la couleur d’accent et le CSS personnalisé** s’appliquent aux e-mails HTML.
- **Les blocs** (leur ordre et leur activation) s’appliquent aux e-mails HTML destinés aux clients. Les e-mails envoyés à la boutique, et tous les e-mails en texte brut, gardent la mise en page standard de WooCommerce, pour qu’aucun détail de commande ne manque.
- Les e-mails sans commande (nouveau compte, réinitialisation du mot de passe) affichent l’introduction après l’en-tête et le bouton au-dessus du pied de page.

## Aperçu et e-mail de test {#preview-and-test-email}

L’aperçu affiche l’e-mail choisi exactement comme WooCommerce l’enverrait, pour une commande d’exemple construite en mémoire et jamais enregistrée. Huit e-mails peuvent être prévisualisés, en HTML ou en texte brut : en cours, terminée, facture, remboursée, en attente, nouveau compte, réinitialisation du mot de passe, et l’e-mail de nouvelle commande destiné à la boutique.

L’e-mail de test part uniquement vers l’adresse de l’administrateur connecté, jamais vers une adresse fournie dans la requête, et il est limité à 5 envois toutes les 10 minutes. Il est envoyé avec `wp_mail()` de WordPress ; si le site ne peut pas envoyer d’e-mails, la réponse le dit et suggère une extension SMTP.

## Points de terminaison de l’API REST {#rest-api-endpoints}

Toutes les routes exigent un administrateur.

| Méthode | Chemin | Rôle |
| --- | --- | --- |
| POST | `/email-customizer/preview` | Affiche un e-mail (`email_type`, `format`) pour une commande d’exemple. |
| POST | `/email-customizer/send-test` | Envoie cet e-mail à votre propre adresse. |
| POST | `/email-customizer/logo` | Téléverse le logo (`file` en multipart). |
| DELETE | `/email-customizer/logo` | Retire le logo des e-mails. |
| GET | `/email-customizer/settings` | Lit les réglages. |
| PUT / PATCH / POST | `/email-customizer/settings` | Met à jour les réglages. Le logo ne se définit que par sa route de téléversement. |

## Limites des droits {#entitlement-limits}

Le droit est une autorisation unique, accordée ou non. Sans `email-customizer`, le module reste verrouillé et les e-mails de WooCommerce gardent leur apparence d’avant.

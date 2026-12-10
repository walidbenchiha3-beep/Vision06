# Publication : TestFlight, App Store, Google Play

## Règles des stores et choix retenu (vérifié le 10/12/2026)
- **Apple, règle 3.1.1** : un abonnement qui débloque des fonctionnalités dans l'app doit passer par l'achat intégré.
  - Depuis mai 2025, sur la **vitrine américaine uniquement** (décision de justice Epic c. Apple), un lien vers un paiement externe est autorisé.
  - Ailleurs, dont l'UE, le paiement externe passe par des droits spécifiques avec commission. Une révision des règles a été annoncée en octobre 2026 ; son texte exact n'a pas pu être confirmé ici, relisez la page officielle avant soumission.
  - Sources : [App Store Review Guidelines](https://developer.apple.com/app-store/review/guidelines/), [TechCrunch, 02/05/2025](https://techcrunch.com/2025/05/02/apple-changes-app-store-rules-to-allow-external-payment-links-in-the-us/), [MacRumors, 01/05/2025](https://www.macrumors.com/2025/05/01/apple-app-store-guidelines-external-links/), [Forums développeurs Apple](https://developer.apple.com/forums/thread/829158).
- **Google Play** : les achats numériques dans l'app doivent utiliser Google Play Billing, sauf programmes de facturation alternative propres à certains pays. Ce point n'a pas été revérifié pendant cette session : relisez la [politique Paiements de Google Play](https://support.google.com/googleplay/android-developer/answer/9858738) avant soumission.
- **Choix retenu** : achats intégrés partout (StoreKit 2 et Play Billing) via **RevenueCat**. C'est conforme dans tous les pays sans droits particuliers. L'essai de 7 jours est géré nativement par les stores, ainsi que la restauration et la résiliation depuis les réglages.
- **Exigences abonnements déjà respectées par l'app** :
  - prix, durée et renouvellement affichés avant l'achat ;
  - liens CGU et confidentialité sur l'écran d'achat ;
  - bouton « Restaurer mes achats » ;
  - gestion de l'abonnement vers les réglages du store ;
  - suppression du compte dans l'app (règle 5.1.1(v)), avec un avertissement que l'abonnement store se résilie séparément.

## Prérequis (coûts : à valider par vous)
| Élément | Coût | Remarque |
|---|---|---|
| Apple Developer Program | 99 $/an | Obligatoire pour TestFlight, l'App Store et Apple Wallet |
| Google Play Console | 25 $ une fois | Obligatoire pour Google Play |
| Expo / EAS | offre gratuite (builds en file d'attente, quota mensuel limité) | Suffisant pour démarrer |
| Supabase, Vercel, RevenueCat, Google Wallet | offres gratuites pour démarrer | Voir `INTEGRATIONS.md` |

Aucun de ces comptes n'a été créé et aucune dépense n'a été engagée.

## Étapes : premier build TestFlight (depuis un ordinateur ou un service CI)
1. `npm i -g eas-cli && eas login` (compte expo.dev gratuit).
2. `cd mobile && eas init` : lie le projet et ajoute `extra.eas.projectId` dans la config.
3. Variables publiques : `eas env:create` pour chaque ligne de `mobile/.env.example`, sur les environnements `preview` et `production`.
4. `eas build -p ios --profile production` : EAS crée automatiquement certificats et profils (connexion au compte Apple demandée).
5. Créez l'app dans App Store Connect (identifiant de bundle `com.visionloyalty.app`), puis renseignez `submit.production.ios.ascAppId` dans `eas.json`.
6. `eas submit -p ios --latest` : le build arrive dans TestFlight après environ 10 à 30 minutes de traitement.
7. Dans TestFlight, ajoutez-vous en testeur interne, puis installez l'app **TestFlight** sur l'iPhone et acceptez l'invitation.
8. Abonnements de test : utilisez un compte Sandbox (App Store Connect > Utilisateurs > Sandbox) et `REVENUECAT_ALLOW_SANDBOX=1` côté serveur.

## Android
1. `eas build -p android --profile preview` produit un APK installable directement pour tester.
2. `eas build -p android --profile production` produit un AAB, puis `eas submit -p android --latest` l'envoie sur la piste de test interne.

## Soumission App Store
- Fiche, mots-clés et textes : `store/fiche-app-store.md`. Captures 6,9" : `store/screenshots/` (1290×2796).
- **Notes pour la revue Apple** : fournissez un compte commerçant de test **réel** (backend configuré) et indiquez que le bouton « Essayer la démo » permet aussi de tout tester sans compte ni paiement.
- **Confidentialité de l'app** (déclarations App Store Connect), données liées à l'utilisateur, pour le fonctionnement de l'app uniquement, sans suivi publicitaire :
  - coordonnées (e-mail, nom) ;
  - identifiants (identifiant utilisateur) ;
  - achats (historique d'abonnement) ;
  - contenu utilisateur (logo, photos de carte).
- Manifeste de confidentialité iOS déjà déclaré dans `app.json` (API à motif requis). Chiffrement : `ITSAppUsesNonExemptEncryption = false` (HTTPS uniquement).
- Catégorie : Économie et entreprise. Classement d'âge : 4+.

## Après publication
- Activez le statut de publication Google Wallet (sortie de `UNDER_REVIEW`).
- Passez `REVENUECAT_ALLOW_SANDBOX` à vide, puis vérifiez `/api/health`.
- Mettez à jour les boutons « bientôt disponible » du site (`web/app/page.tsx`, section `#telecharger`) avec les liens des stores.

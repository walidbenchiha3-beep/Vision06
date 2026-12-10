# Intégrations à configurer

Tout le code est prêt. Chaque intégration absente est signalée honnêtement (HTTP 503 `NON_CONFIGURE`, mention dans l'interface), jamais simulée.
État en direct : `GET /api/health`, qui renvoie uniquement des booléens.

## 1. Supabase (gratuit pour démarrer)
1. Créez un projet sur supabase.com, de préférence en région UE (Francfort ou Paris).
2. Dans *SQL Editor*, exécutez dans l'ordre `supabase/migrations/0001` → `0004`.
3. Dans *Storage*, créez le bucket `branding` (lecture publique : logos et fonds de carte uniquement) en exécutant les lignes commentées en fin de `0003_admin_demo.sql` (écriture réservée aux propriétaires et responsables du commerce).
4. Dans *Authentication > Providers > Email*, activez la confirmation par e-mail. Ajoutez `https://<votre-domaine>/auth/*` et `visionloyalty://` aux URL de redirection.
5. Dans *Authentication > MFA*, activez TOTP (indispensable pour `/admin`).
6. Pour vous déclarer super-admin, exécutez dans le SQL Editor : `insert into platform_admins(user_id, role) values ('<votre user id>', 'owner');`
7. Facultatif, compte de démo serveur : créez un utilisateur, puis exécutez `select setup_demo('<user id>');`.
8. Copiez `SUPABASE_URL`, `SUPABASE_ANON_KEY` et `SUPABASE_SERVICE_ROLE_KEY` dans Vercel (web). L'URL et la clé anonyme vont aussi dans EAS (mobile).

## 2. Hébergement web : Vercel (offre Hobby gratuite pour tester)
- Importez le dépôt, avec `studio/vision-loyalty/web` comme répertoire racine.
- Renseignez les variables de `web/.env.example`. `vercel.json` déclare les tâches planifiées : file Wallet toutes les 10 min, campagnes automatiques chaque jour à 9 h UTC.
- ⚠️ L'offre Hobby limite les crons à une exécution par jour. La fréquence de 10 minutes nécessite l'offre Pro. Ce n'est pas bloquant : les mises à jour Wallet sont déjà poussées instantanément après chaque scan via `/api/wallet/notify`.

## 3. Apple Wallet (compte Apple Developer : 99 $/an, nécessaire de toute façon pour l'App Store)
1. Dans *Certificates, IDs & Profiles > Identifiers*, créez un **Pass Type ID** `pass.com.visionloyalty.card`.
2. Créez le certificat associé : générez un CSR avec Trousseau ou OpenSSL, téléchargez le `.cer`, puis exportez la clé et le certificat en PEM :
   ```bash
   openssl x509 -inform der -in pass.cer -out pass.pem
   openssl pkcs12 -in Certificats.p12 -nocerts -out pass.key      # clé privée (avec phrase secrète)
   curl -O https://www.apple.com/certificateauthority/AppleWWDRCAG4.cer && openssl x509 -inform der -in AppleWWDRCAG4.cer -out wwdr.pem
   base64 -i pass.pem | tr -d '\n'   # → APPLE_PASS_CERT_PEM_B64 (idem pour pass.key et wwdr.pem)
   ```
3. Renseignez `APPLE_PASS_TYPE_ID`, `APPLE_TEAM_ID`, les 3 variables `_B64` et `APPLE_PASS_KEY_PASSPHRASE`.
4. Ce même certificat signe les passes **et** authentifie les notifications APNs. Le service web PassKit (`/api/passkit/v1`) gère l'enregistrement des iPhone et la récupération des passes à jour.
5. Notifications autorisées par Apple : changement de solde (`changeMessage` du champ points) et message de campagne (champ « Message » du verso).
6. Test : ouvrez `/carte/<serial>` sur un iPhone, touchez « Ajouter à Apple Wallet », scannez la carte depuis l'app, et vérifiez la mise à jour sur l'écran verrouillé.

## 4. Google Wallet (gratuit)
1. Sur pay.google.com/business/console, créez un compte émetteur Google Wallet et notez l'**Issuer ID**.
2. Dans Google Cloud, activez l'API « Google Wallet », créez un **compte de service** et une clé JSON.
3. Dans la console Wallet, sous *Users*, invitez l'e-mail du compte de service.
4. Renseignez `GOOGLE_WALLET_ISSUER_ID` et `GOOGLE_SERVICE_ACCOUNT_JSON_B64` (`base64 -i cle.json | tr -d '\n'`).
5. Les classes sont créées en `UNDER_REVIEW`. Demandez l'accès « publishing » dans la console pour la production ; avant cela, seuls les comptes de test peuvent ajouter les cartes.

## 5. RevenueCat + App Store Connect + Google Play Console (abonnements)
Choix d'implémentation : **achats intégrés (StoreKit / Play Billing) via RevenueCat**, voir `PUBLICATION.md` § Règles des stores.
1. **App Store Connect** : créez l'app, un groupe d'abonnements « Vision Loyalty » et 3 abonnements mensuels : `vl_starter_monthly` (9,99 €), `vl_pro_monthly` (19,99 €), `vl_elite_monthly` (29,99 €). Ajoutez à chacun une **offre de lancement gratuite de 7 jours** (nouveaux abonnés éligibles).
2. **Google Play Console** : créez les mêmes 3 abonnements avec une offre d'essai gratuit de 7 jours.
3. **RevenueCat** (offre gratuite pour démarrer, payante au-delà d'un seuil de revenus : vérifiez la grille actuelle sur revenuecat.com/pricing) : créez le projet, connectez les deux stores (clé API App Store Connect et compte de service Play), importez les produits, et créez les entitlements `starter`, `pro`, `elite` ainsi qu'une offering « default ».
4. Créez un webhook vers `https://<domaine>/api/revenuecat` avec l'en-tête d'autorisation `Bearer <REVENUECAT_WEBHOOK_SECRET>`.
5. Mettez les clés publiques `appl_…` et `goog_…` dans `EXPO_PUBLIC_REVENUECAT_*`.
6. L'identifiant RevenueCat de l'acheteur est l'identifiant du commerce (`subscriptions.rc_app_user_id`). Le serveur n'accorde l'accès qu'à réception du webhook.

## 6. Assistant IA (offre Elite, facultatif et payant à l'usage)
- Renseignez `ANTHROPIC_API_KEY` (console.anthropic.com). Le modèle par défaut est `claude-opus-5-5`, modifiable via `ANTHROPIC_MODEL`.
- Le quota de 100 requêtes par mois et par commerce est décompté en base. Seules des statistiques agrégées sont envoyées (aucun nom de client).
- Sans clé, l'écran affiche « Assistant IA non configuré ». Aucune réponse n'est inventée.

## 7. Domaine et e-mails
- Le domaine (ex. `visionloyalty.app`) est à acheter et à pointer vers Vercel. Mettez à jour `PUBLIC_URL`.
- Adresses à créer : `support@`, `contact@`, `privacy@`. Configurez aussi un SMTP personnalisé dans Supabase (Auth > SMTP) pour les e-mails d'authentification en production.
- Complétez les mentions entre crochets dans `mobile/src/lib/legal.ts` (copie dans `web/lib/legal.ts`) et `web/app/mentions-legales/page.tsx`.

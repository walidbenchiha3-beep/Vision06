# Vision Loyalty

Cartes de fidélité numériques (Apple Wallet et Google Wallet) pour les commerces de proximité.
Le commerçant utilise l'application mobile. Ses clients n'installent rien : ils scannent un QR code et ajoutent leur carte au Wallet.

| Dossier | Contenu |
|---|---|
| `mobile/` | App commerçant : Expo SDK 58, React Native 0.88, TypeScript, Expo Router (27 écrans) |
| `web/` | Next.js 16 : site vitrine, inscription client `/c/[code]`, page carte, service web Apple Wallet, Google Wallet, webhooks, super-admin `/admin` |
| `supabase/` | Schéma PostgreSQL, RLS, RPC métier et tests de sécurité |
| `brand/` | Logo vectoriel et script de génération de toutes les icônes |
| `store/` | Captures App Store 6,9" et fiches App Store / Google Play |
| `docs/` | Intégrations à configurer, publication TestFlight / App Store / Google Play |

## Architecture

```
App mobile (Expo) ──RLS──► Supabase (Auth, PostgreSQL, Storage)
      │  JWT                    ▲  service_role
      ▼                         │
Next.js sur Vercel ─────────────┘
  ├─ /c/[code]              inscription client (anti-robot, limitation de débit)
  ├─ /api/wallet/apple      .pkpass signé (certificat Pass Type ID)
  ├─ /api/passkit/v1/...    service web PassKit (enregistrement, mises à jour, APNs)
  ├─ /api/wallet/google     lien « Ajouter à Google Wallet » (JWT RS256)
  ├─ /api/revenuecat        webhook abonnements (seule source de vérité)
  ├─ /api/cron/wallet       file des mises à jour et campagnes automatiques (Vercel Cron)
  └─ /admin                 super-admin (double authentification TOTP obligatoire)
```

### Sécurité côté serveur
- **Isolation stricte des commerces** par Row Level Security sur toutes les tables (`is_member`, `has_role`).
- **Points** : écriture uniquement via la RPC `apply_operation`. Elle verrouille la ligne, applique la clé d'idempotence, le délai anti double scan, le plafond par scan, et exige un responsable et une justification pour tout retrait. Chaque opération est auditée. Aucun accès en écriture direct, même pour le personnel. Un client ne peut jamais se créditer.
- **Offres verrouillées en base** : `effective_plan` / `plan_has` / `require_feature`, limites de clients, d'employés et d'établissements appliquées par déclencheurs et RPC.
- **Abonnements** : modifiables uniquement par le webhook RevenueCat (authentifié et idempotent) ou par le super-admin (journalisé).
- **Super-admin** : `platform_admins` + session `aal2` (MFA) exigée par la base. Journal d'audit non modifiable. Toutes les écritures admin sont journalisées automatiquement.

## Installation locale

```bash
# Base de données : projet Supabase, puis appliquer les migrations dans l'ordre
supabase/migrations/0001_schema.sql … 0004_wallet_billing.sql   # SQL Editor ou « supabase db push »

# App mobile
cd mobile && npm install
cp .env.example .env          # sans valeurs : mode démonstration uniquement
npx expo start                # QR code à scanner avec Expo Go (iPhone/Android)
npm run typecheck && npm test && npx eslint src

# Site + API
cd ../web && npm install
cp .env.example .env.local
npm run dev                   # http://localhost:3000
npm run typecheck && npm test
```

Démo de l'app servie par le site sous `/app` : `cd mobile && npm run export:demo` (génère `web/public/app`).

Variables d'environnement : `web/.env.example` (serveur, contient des secrets) et `mobile/.env.example` (publiques).

## Mode démonstration « Classic Burger 06 »
- Environnement isolé et local, sans paiement : 1 burger ou crousty = 1 point, 10 points = 1 burger offert.
- Données fictives, signalées en permanence par un bandeau « MODE DÉMONSTRATION ».
- Le changement d'offre y est simulé, afin de tester le verrouillage des fonctionnalités.
- Côté serveur, `setup_demo()` crée le même commerce isolé (`is_demo`), exclu du MRR et des statistiques plateforme.

## Tests (résultats du 10/12/2026)
| Suite | Commande | Résultat |
|---|---|---|
| Sécurité et règles métier PostgreSQL (39 vérifications positives + ~25 refus attendus) | `PGHOST=… PGPORT=… bash supabase/tests/run.sh` | ✅ tous passés |
| Moteur de démo (points, idempotence, anti double scan, verrouillage par offre) | `cd mobile && npm test` | ✅ 3/3 |
| Webhook RevenueCat (correspondance événements → statuts) | `cd web && npm test` | ✅ 2/2 |
| Génération et signature `.pkpass` (certificat de test, signature vérifiée par OpenSSL) | `PK_DIR=… npm test` dans `web/` | ✅ |
| TypeScript strict + ESLint (mobile) / TypeScript + build de production (web) | `npm run typecheck`, `npx eslint src`, `npx next build` | ✅ |
| Parcours navigateur (Playwright) : 21 écrans de l'app, site, inscription démo, page carte | — | ✅ aucune erreur console |

Voir `docs/INTEGRATIONS.md` pour ce qui reste à brancher et `docs/PUBLICATION.md` pour les stores.

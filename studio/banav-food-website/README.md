# Banav' Food Cannes — site de commande en ligne

Next.js 16 · TypeScript · Tailwind 4 · Framer Motion. Commande sans compte, envoyée au restaurant par **WhatsApp** (aucun paiement en ligne).

## Lancer en local
```bash
npm install
cp .env.example .env.local   # puis remplir ADMIN_PASSWORD et ADMIN_SESSION_SECRET
npm run dev                  # http://localhost:3000  — admin : /admin
npm test && npm run lint && npm run build
```
Sans Supabase, l'admin enregistre dans `data/config.json` (local uniquement, non versionné).

## Ce qu'il reste à faire (manipulations)
1. **Supabase** (gratuit pour démarrer) : créer un projet, puis dans *SQL Editor* :
   ```sql
   create table public.site_config (id int primary key, data jsonb not null, updated_at timestamptz default now());
   alter table public.site_config enable row level security;   -- aucune politique : accès réservé à la clé service_role (serveur)
   ```
   *Storage* → créer un bucket **public** nommé `images` (photos téléversées depuis l'admin).
2. **Variables d'environnement** sur l'hébergeur (jamais dans le code) :
   | Variable | Valeur |
   |---|---|
   | `NEXT_PUBLIC_SITE_URL` | `https://banavfood.fr` |
   | `ADMIN_PASSWORD` | mot de passe fort du gérant |
   | `ADMIN_SESSION_SECRET` | 64 caractères aléatoires (`openssl rand -hex 32`) |
   | `NEXT_PUBLIC_SUPABASE_URL` | URL du projet Supabase |
   | `SUPABASE_SERVICE_ROLE_KEY` | clé *service_role* (secrète, **sans** préfixe `NEXT_PUBLIC_`) |
3. **Depuis /admin** : numéro WhatsApp officiel, horaires, adresse, téléphone, prix de la pizza boisée, boissons/desserts/accompagnements, zones et frais de livraison, informations légales (raison sociale, SIRET, hébergeur…), photos officielles à la place des visuels marqués « provisoire ».

## Déploiement (usage commercial autorisé)
- **Vercel Pro** (l'offre Hobby gratuite interdit l'usage commercial) : importer le dépôt, *Root Directory* = `studio/banav-food-website`, ajouter les variables, déployer. Chaque déploiement de branche donne une URL d'aperçu ; la mise en production se fait seulement après validation.
- Alternative : **Netlify** (vérifier les conditions de l'offre choisie), même dossier racine, commande `npm run build`.
- **Domaine** `banavfood.fr` : l'ajouter dans l'hébergeur puis créer les enregistrements DNS indiqués chez le registraire.
- **Google Search Console** : ajouter la propriété du domaine, puis soumettre `https://banavfood.fr/sitemap.xml`. Créer aussi la fiche Google Business Profile (SEO local).

## Sécurité
- Admin : mot de passe comparé côté serveur (temps constant), session signée HMAC en cookie `httpOnly`/`SameSite=Strict` (8 h), 8 tentatives max / 15 min, chaque écriture revérifie la session et valide les données (zod).
- La clé Supabase n'est utilisée que côté serveur (`server-only`). En-têtes de sécurité, `/admin`, `/panier`, `/commande` non indexés.
- Les prix sont recalculés à partir de la configuration, jamais depuis le navigateur.

## Contenu
Produits et prix relevés sur la carte officielle. Rien n'est inventé : les informations absentes (prix de la pizza boisée, horaires, numéro, frais de livraison, mentions légales) sont vides et se complètent dans l'admin ; les pages légales affichent « [À compléter] » d'ici là.

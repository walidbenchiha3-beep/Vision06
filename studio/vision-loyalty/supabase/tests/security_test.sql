-- Tests de sécurité et de logique métier. Échoue au premier écart (ON_ERROR_STOP).
\set ON_ERROR_STOP 1
set client_min_messages = warning;

create or replace function pg_temp.expect_error(q text, pattern text) returns void language plpgsql as $$
begin
  execute q;
  raise exception 'ATTENDU ERREUR % — requête acceptée : %', pattern, q;
exception when others then
  if sqlerrm like 'ATTENDU ERREUR%' then raise; end if;
  if sqlerrm !~ pattern then raise exception 'Erreur inattendue pour % : % (attendu %)', q, sqlerrm, pattern; end if;
end $$;
create or replace function pg_temp.ok(cond boolean, label text) returns void language plpgsql as $$
begin if not coalesce(cond, false) then raise exception 'ÉCHEC : %', label; end if; raise notice 'OK  %', label; end $$;
grant execute on all functions in schema pg_temp to public;
set client_min_messages = notice;

insert into auth.users values ('00000000-0000-0000-0000-00000000000a', 'a@test.fr'), ('00000000-0000-0000-0000-00000000000b', 'b@test.fr'),
  ('00000000-0000-0000-0000-00000000000c', 'caissier@test.fr'), ('00000000-0000-0000-0000-0000000000ad', 'admin@vision.fr');
insert into public.platform_admins values ('00000000-0000-0000-0000-0000000000ad', 'owner');

-- ===== Commerçant A crée son commerce =====
set role authenticated;
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated"}';
select public.create_merchant('Snack Alpha', 'snack', 'snack-alpha') as ma \gset
-- ===== Commerçant B =====
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000b","role":"authenticated"}';
select public.create_merchant('Barbier Beta', 'barbier', 'barbier-beta') as mb \gset

-- ===== Sans abonnement : tout est verrouillé =====
reset role;
select enrollment_code as code_a from programs where merchant_id = :'ma' \gset
select pg_temp.expect_error(format('select public.enroll_customer(%L, ''Jean'', ''Dupont'')', :'code_a'), 'PROGRAMME_INDISPONIBLE');
select pg_temp.ok(public.effective_plan(:'ma') is null, 'aucune offre active sans abonnement');

-- Le webhook RevenueCat (service_role) active les abonnements
update subscriptions set plan = 'starter', status = 'trialing', store = 'app_store', current_period_end = now() + interval '7 days' where merchant_id = :'ma';
update subscriptions set plan = 'pro', status = 'active', store = 'play_store', current_period_end = now() + interval '30 days' where merchant_id = :'mb';
select pg_temp.ok(public.effective_plan(:'ma') = 'starter', 'essai Starter actif');

-- Inscription d'un client (serveur uniquement)
select (public.enroll_customer(:'code_a', 'Jean', 'Dupont', 'jean@test.fr')) ->> 'card_id' as card_a \gset
select scan_code as scan_a from cards where id = :'card_a' \gset

-- ===== Le public (anon) ne peut rien faire =====
set role anon;
set request.jwt.claims = '{}';
select pg_temp.expect_error(format('select public.enroll_customer(%L, ''X'', ''Y'')', :'code_a'), 'permission denied');
select pg_temp.expect_error(format('select public.apply_operation(%L, ''earn'', 5, ''cle-anon-123'')', :'card_a'), 'NON_AUTHENTIFIE');
select pg_temp.ok((select count(*) from cards) = 0, 'anon ne voit aucune carte');
select pg_temp.ok((select count(*) from customers) = 0, 'anon ne voit aucun client');

-- ===== Commerçant A : opérations =====
set role authenticated;
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated"}';
select pg_temp.ok((public.lookup_card(:'scan_a') ->> 'balance')::int = 0, 'scan : solde initial 0');
select pg_temp.ok((public.apply_operation(:'card_a', 'earn', 1, 'scan-0001-aaaa') ->> 'balance')::int = 1, 'ajout d''un point');
select pg_temp.ok((public.apply_operation(:'card_a', 'earn', 1, 'scan-0001-aaaa') ->> 'replayed')::boolean, 'requête rejouée : pas de double crédit');
select pg_temp.ok((select balance from cards where id = :'card_a') = 1, 'solde toujours 1 après rejeu');
select pg_temp.expect_error(format('select public.apply_operation(%L, ''earn'', 1, ''scan-0002-bbbb'')', :'card_a'), 'SCAN_TROP_RAPPROCHE');
select pg_temp.expect_error(format('select public.apply_operation(%L, ''earn'', 500, ''scan-0003-cccc'')', :'card_a'), 'POINTS_INVALIDES');
select pg_temp.expect_error(format('select public.apply_operation(%L, ''redeem'', null, ''scan-0004-dddd'')', :'card_a'), 'SOLDE_INSUFFISANT');
select pg_temp.expect_error(format('select public.apply_operation(%L, ''adjust'', -1, ''scan-0005-eeee'')', :'card_a'), 'JUSTIFICATION_REQUISE');
select pg_temp.ok((public.apply_operation(:'card_a', 'adjust', -1, 'scan-0006-ffff', 'Erreur de saisie') ->> 'balance')::int = 0, 'retrait justifié par le propriétaire');
select pg_temp.ok((public.apply_operation(:'card_a', 'earn', 1, 'scan-0007-gggg', null, null, null, null, true) ->> 'balance')::int = 1, 'double scan confirmé par un responsable');
select pg_temp.ok((select count(*) from transactions where card_id = :'card_a') = 3, '3 transactions tracées');

-- Écritures directes interdites : les points ne passent que par la RPC
update cards set balance = 999 where id = :'card_a';
select pg_temp.ok((select balance from cards where id = :'card_a') <> 999, 'mise à jour directe du solde bloquée (RLS)');
select pg_temp.expect_error(format('insert into transactions(merchant_id, card_id, kind, delta, balance_after, idempotency_key) values (%L, %L, ''earn'', 50, 50, ''fraude-1234'')', :'ma', :'card_a'), 'row-level security');
update subscriptions set plan = 'elite', status = 'active' where merchant_id = :'ma';
select pg_temp.ok((select plan from subscriptions where merchant_id = :'ma') = 'starter', 'impossible de s''offrir une offre supérieure');
select pg_temp.expect_error('update audit_log set action = ''x''', 'permission denied');

-- Verrouillage des fonctionnalités Starter
select pg_temp.expect_error(format('insert into promotions(merchant_id, title, starts_at, ends_at) values (%L, ''x'', now(), now() + interval ''1 day'')', :'ma'), 'row-level security');
select pg_temp.expect_error(format('select public.invite_staff(%L, ''caissier@test.fr'', ''cashier'')', :'ma'), 'LIMITE_EMPLOYES:0');
select pg_temp.expect_error(format('insert into campaigns(merchant_id, name, kind, message) values (%L, ''x'', ''broadcast'', ''Bonjour'')', :'ma'), 'row-level security');
select pg_temp.expect_error(format('insert into locations(merchant_id, name) values (%L, ''Deuxième'')', :'ma'), 'LIMITE_ETABLISSEMENTS:1');

-- Statistiques réelles
select pg_temp.ok((public.merchant_stats(:'ma') ->> 'customers')::int = 1 and (public.merchant_stats(:'ma') ->> 'visits')::int = 2, 'statistiques calculées sur les vraies données');
select pg_temp.ok(public.merchant_stats(:'ma') ->> 'retention_rate' = '100.0', 'taux de fidélisation réel (1 client revenu 2 fois = 100 %)');

-- ===== Isolation : B ne voit rien de A =====
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000b","role":"authenticated"}';
select pg_temp.ok((select count(*) from customers where merchant_id = :'ma') = 0, 'B ne voit pas les clients de A');
select pg_temp.ok((select count(*) from transactions where merchant_id = :'ma') = 0, 'B ne voit pas les transactions de A');
select pg_temp.ok((select count(*) from merchants) = 1, 'B ne voit que son commerce');
select pg_temp.expect_error(format('select public.lookup_card(%L)', :'scan_a'), 'CARTE_INCONNUE');
select pg_temp.expect_error(format('select public.apply_operation(%L, ''earn'', 5, ''vol-12345678'')', :'card_a'), 'CARTE_INCONNUE');
select pg_temp.expect_error(format('select public.merchant_stats(%L)', :'ma'), 'ACCES_REFUSE');
update programs set reward_label = 'piraté' where merchant_id = :'ma';
reset role;
select pg_temp.ok((select reward_label from programs where merchant_id = :'ma') <> 'piraté', 'B ne peut pas modifier le programme de A');

-- ===== Pro (B) : promotions et 2 employés =====
set role authenticated;
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000b","role":"authenticated"}';
insert into promotions(merchant_id, title, multiplier, starts_at, ends_at) values (:'mb', 'Double points', 2, now() - interval '1 hour', now() + interval '1 day');
select public.invite_staff(:'mb', 'caissier@test.fr', 'cashier') as tok \gset
select pg_temp.expect_error(format('insert into campaigns(merchant_id, name, kind, message, automated) values (%L, ''x'', ''winback'', ''Revenez'', true)', :'mb'), 'row-level security');
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000c","role":"authenticated"}';
select pg_temp.ok(public.accept_invitation(:'tok') = :'mb'::uuid, 'invitation acceptée par le caissier');
reset role;
select enrollment_code as code_b from programs where merchant_id = :'mb' \gset
select (public.enroll_customer(:'code_b', 'Lina', 'Martin')) ->> 'card_id' as card_b \gset
set role authenticated;
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000c","role":"authenticated"}';
select pg_temp.ok((public.apply_operation(:'card_b', 'earn', 3, 'caisse-000001') ->> 'balance')::int = 6, 'promotion x2 appliquée côté serveur (3 -> 6)');
select pg_temp.expect_error(format('select public.apply_operation(%L, ''adjust'', 50, ''caisse-000002'', ''cadeau'')', :'card_b'), 'DROITS_INSUFFISANTS');
select pg_temp.expect_error(format('select public.apply_operation(%L, ''earn'', 1, ''caisse-000003'', null, null, null, null, true)', :'card_b'), 'SCAN_TROP_RAPPROCHE');
select pg_temp.expect_error(format('select public.invite_staff(%L, ''x@test.fr'', ''cashier'')', :'mb'), 'DROITS_INSUFFISANTS');
select pg_temp.ok((select count(*) from wallet_updates) = 0, 'file Wallet invisible pour les employés');
reset role;
select pg_temp.ok((select count(*) from wallet_updates where card_id = :'card_b') >= 1, 'mise à jour Wallet mise en file après changement de solde');

-- ===== Limite de clients Starter (100) =====
select public.enroll_customer(:'code_a', 'Client', 'N' || g) from generate_series(2, 100) g \g /dev/null
select pg_temp.ok(public.active_customer_count(:'ma') = 100, '100 clients actifs');
select pg_temp.expect_error(format('select public.enroll_customer(%L, ''Client'', ''101'')', :'code_a'), 'LIMITE_CLIENTS');

-- ===== Super-admin : MFA obligatoire =====
set role authenticated;
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated","aal":"aal2"}';
select pg_temp.expect_error('select public.admin_overview()', 'ACCES_REFUSE');
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000ad","role":"authenticated","aal":"aal1"}';
select pg_temp.expect_error('select public.admin_overview()', 'ACCES_REFUSE');
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000ad","role":"authenticated","aal":"aal2"}';
select pg_temp.ok((public.admin_overview() ->> 'mrr_cents')::int = 1999, 'MRR = abonnements payants actifs uniquement (Pro 19,99 €)');
select pg_temp.ok((public.admin_overview() ->> 'trials')::int = 1, '1 essai en cours');
select pg_temp.expect_error(format('select public.admin_set_merchant_status(%L, ''suspended'', ''x'')', :'mb'), 'JUSTIFICATION_REQUISE');
select public.admin_set_merchant_status(:'mb', 'suspended', 'Impayé répété');
reset role;
select pg_temp.ok(public.effective_plan(:'mb') is null, 'commerce suspendu : fonctionnalités coupées');
select pg_temp.ok((select count(*) from audit_log where action like 'admin.%') = 1, 'action admin journalisée');

-- ===== Démo Classic Burger 06 =====
select public.setup_demo('00000000-0000-0000-0000-00000000000a') as demo \gset
select pg_temp.ok(public.effective_plan(:'demo') = 'elite', 'démo isolée avec toutes les fonctionnalités, sans paiement');
select pg_temp.ok((select threshold from programs where merchant_id = :'demo') = 10, 'démo : 10 points = 1 burger offert');

-- ===== 0004 : abonnements RevenueCat, quota IA, horodatage des passes =====
reset role;
select pg_temp.ok(public.apply_billing_event('evt-1', :'ma', 'INITIAL_PURCHASE', 'pro', 'trialing', 'app_store', now() + interval '7 days', true, '{}'), 'webhook : événement appliqué');
select pg_temp.ok(not public.apply_billing_event('evt-1', :'ma', 'INITIAL_PURCHASE', 'pro', 'trialing', 'app_store', now() + interval '7 days', true, '{}'), 'webhook : rejeu ignoré (idempotent)');
select pg_temp.ok((select plan = 'pro' and status = 'trialing' and trial_used from subscriptions where merchant_id = :'ma'), 'abonnement Pro en essai enregistré');
select public.apply_billing_event('evt-2', :'ma', 'EXPIRATION', null, 'expired', null, null, false, '{}') \g /dev/null
select pg_temp.ok(public.effective_plan(:'ma') is null, 'abonnement expiré : fonctionnalités coupées');
select pg_temp.expect_error(format('select public.ai_consume(%L)', :'ma'), 'OFFRE_INSUFFISANTE');
select pg_temp.ok(public.ai_consume(:'demo') = 99, 'quota IA Elite décompté (100/mois)');
update ai_usage set count = 100 where merchant_id = :'demo';
select pg_temp.expect_error(format('select public.ai_consume(%L)', :'demo'), 'QUOTA_IA_ATTEINT');
update cards set updated_at = now() - interval '1 day' where id = :'card_a';
insert into wallet_updates(card_id, reason) values (:'card_a', 'message');
select pg_temp.ok((select updated_at > now() - interval '1 minute' from cards where id = :'card_a'), 'pass horodaté à chaque mise en file');
set role authenticated;
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated","aal":"aal2"}';
select pg_temp.expect_error(format('select public.apply_billing_event(''evt-x'', %L, ''RENEWAL'', ''elite'', ''active'', null, null, false, ''{}'')', :'ma'), 'permission denied');
select pg_temp.expect_error(format('select public.ai_consume(%L)', :'demo'), 'permission denied');
select pg_temp.ok((select count(*) from wallet_registrations) = 0 and (select count(*) from billing_events) = 0, 'appareils Wallet et événements de facturation invisibles côté client');
reset role;

-- ===== Super-admin : écritures directes journalisées =====
set role authenticated;
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000ad","role":"authenticated","aal":"aal2"}';
insert into promo_codes(code, description, plan, free_days) values ('LANCEMENT-2027', 'test', 'pro', 30);
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000ad","role":"authenticated","aal":"aal1"}';
select pg_temp.expect_error('insert into promo_codes(code) values (''FRAUDE-1'')', 'row-level security');
reset role;
select pg_temp.ok((select count(*) from audit_log where action = 'admin.promo_codes.insert' and actor_id = '00000000-0000-0000-0000-0000000000ad') = 1, 'création de code promo journalisée avec son auteur');

\echo TOUS LES TESTS SONT PASSÉS

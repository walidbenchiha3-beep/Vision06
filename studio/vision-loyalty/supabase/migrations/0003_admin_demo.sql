-- =====================================================================
-- Invitations employés, super-administration, démonstration
-- =====================================================================

-- Invitation d'un employé (propriétaire uniquement, limite d'offre vérifiée à l'acceptation par le trigger)
create or replace function public.invite_staff(p_merchant uuid, p_email text, p_role public.staff_role)
returns text language plpgsql security definer set search_path = public as $$
declare t text; lim int;
begin
  if not public.has_role(p_merchant, array['owner']::public.staff_role[]) then raise exception 'DROITS_INSUFFISANTS'; end if;
  if p_role = 'owner' then raise exception 'ROLE_INVALIDE'; end if;
  select max_employees into lim from plans where code = public.effective_plan(p_merchant);
  if public.effective_plan(p_merchant) is null then raise exception 'ABONNEMENT_INACTIF'; end if;
  if lim is not null and (select count(*) from staff where merchant_id = p_merchant and role <> 'owner' and active) >= lim then
    raise exception 'LIMITE_EMPLOYES:%', lim;
  end if;
  insert into staff_invitations(merchant_id, email, role) values (p_merchant, lower(trim(p_email)), p_role) returning token into t;
  perform public.audit(p_merchant, 'staff.invite', 'invitation', p_email, jsonb_build_object('role', p_role));
  return t;
end $$;

create or replace function public.accept_invitation(p_token text) returns uuid
language plpgsql security definer set search_path = public as $$
declare i staff_invitations%rowtype; mail text;
begin
  select email into mail from auth.users where id = auth.uid();
  select * into i from staff_invitations where token = p_token and accepted_at is null and expires_at > now() for update;
  if not found then raise exception 'INVITATION_INVALIDE'; end if;
  if lower(mail) <> i.email then raise exception 'INVITATION_AUTRE_COMPTE'; end if;
  insert into staff(merchant_id, user_id, role) values (i.merchant_id, auth.uid(), i.role)
    on conflict (merchant_id, user_id) do update set role = excluded.role, active = true;
  update staff_invitations set accepted_at = now() where id = i.id;
  perform public.audit(i.merchant_id, 'staff.join', 'staff', auth.uid()::text);
  return i.merchant_id;
end $$;

-- Appliquer un code promotionnel (jours offerts) — vérifié côté serveur
create or replace function public.redeem_promo_code(p_merchant uuid, p_code text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare pc promo_codes%rowtype; s subscriptions%rowtype;
begin
  if not public.has_role(p_merchant, array['owner']::public.staff_role[]) then raise exception 'DROITS_INSUFFISANTS'; end if;
  select * into pc from promo_codes where code = upper(trim(p_code)) and active
     and (valid_until is null or valid_until > now()) and (max_uses is null or uses < max_uses) for update;
  if not found then raise exception 'CODE_INVALIDE'; end if;
  if exists (select 1 from audit_log where merchant_id = p_merchant and action = 'promo.redeem' and entity_id = pc.code) then
    raise exception 'CODE_DEJA_UTILISE';
  end if;
  select * into s from subscriptions where merchant_id = p_merchant for update;
  if s.status in ('active', 'trialing') and s.store in ('app_store', 'play_store') then
    raise exception 'ABONNEMENT_STORE_ACTIF';  -- les jours offerts ne se cumulent pas avec un abonnement store
  end if;
  update subscriptions set plan = coalesce(pc.plan, 'starter'), status = 'active', store = 'promotional',
    current_period_end = greatest(coalesce(current_period_end, now()), now()) + make_interval(days => pc.free_days), updated_at = now()
   where merchant_id = p_merchant;
  update promo_codes set uses = uses + 1 where code = pc.code;
  perform public.audit(p_merchant, 'promo.redeem', 'promo_code', pc.code);
  return jsonb_build_object('plan', coalesce(pc.plan, 'starter'), 'days', pc.free_days);
end $$;

-- ---------- Super-admin ----------
create or replace function public.admin_overview() returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_platform_admin() then raise exception 'ACCES_REFUSE'; end if;
  return jsonb_build_object(
    'merchants', (select count(*) from merchants where not is_demo and status <> 'deleted'),
    'suspended', (select count(*) from merchants where status = 'suspended'),
    'trials', (select count(*) from subscriptions s join merchants m on m.id = s.merchant_id where s.status = 'trialing' and not m.is_demo),
    'active_subs', (select count(*) from subscriptions s join merchants m on m.id = s.merchant_id where s.status in ('active','grace') and s.store in ('app_store','play_store','stripe') and not m.is_demo),
    -- MRR brut (prix publics TTC, avant commission des stores), abonnements payants uniquement
    'mrr_cents', (select coalesce(sum(p.price_cents), 0) from subscriptions s join plans p on p.code = s.plan join merchants m on m.id = s.merchant_id
                   where s.status in ('active','grace') and s.store in ('app_store','play_store','stripe') and not m.is_demo),
    'by_plan', (select coalesce(jsonb_object_agg(plan, n), '{}'::jsonb) from (select s.plan, count(*) n from subscriptions s join merchants m on m.id = s.merchant_id
                   where s.status in ('active','trialing','grace') and not m.is_demo and s.plan is not null group by s.plan) t),
    'signups_30d', (select count(*) from merchants where created_at > now() - interval '30 days' and not is_demo),
    'cancellations_30d', (select count(*) from subscriptions where canceled_at > now() - interval '30 days'),
    'open_tickets', (select count(*) from support_tickets where status in ('open','pending')),
    'open_incidents', (select count(*) from incidents where status <> 'resolved'));
end $$;

create or replace function public.admin_set_merchant_status(p_merchant uuid, p_status public.merchant_status, p_reason text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_platform_admin(array['owner','support']) then raise exception 'ACCES_REFUSE'; end if;
  if p_reason is null or length(trim(p_reason)) < 5 then raise exception 'JUSTIFICATION_REQUISE'; end if;
  update merchants set status = p_status, suspended_reason = case when p_status = 'suspended' then p_reason end where id = p_merchant;
  perform public.audit(p_merchant, 'admin.merchant_status', 'merchant', p_merchant::text, jsonb_build_object('status', p_status, 'reason', p_reason));
end $$;

create or replace function public.admin_grant_plan(p_merchant uuid, p_plan public.plan_code, p_days int, p_reason text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_platform_admin(array['owner']) then raise exception 'ACCES_REFUSE'; end if;
  if p_reason is null or length(trim(p_reason)) < 5 then raise exception 'JUSTIFICATION_REQUISE'; end if;
  update subscriptions set plan = p_plan, status = 'active', store = 'promotional',
    current_period_end = now() + make_interval(days => greatest(1, least(p_days, 365))), updated_at = now() where merchant_id = p_merchant;
  perform public.audit(p_merchant, 'admin.grant_plan', 'subscription', p_merchant::text, jsonb_build_object('plan', p_plan, 'days', p_days, 'reason', p_reason));
end $$;

-- ---------- Démonstration : Classic Burger 06 (isolée, is_demo = true, aucun paiement) ----------
create or replace function public.setup_demo(p_owner uuid) returns uuid
language plpgsql security definer set search_path = public as $$
declare m uuid; pr uuid;
begin
  select id into m from merchants where slug = 'classic-burger-06-demo';
  if found then return m; end if;
  insert into merchants(owner_id, name, slug, category, is_demo) values (p_owner, 'Classic Burger 06', 'classic-burger-06-demo', 'restaurant', true) returning id into m;
  insert into staff(merchant_id, user_id, role) values (m, p_owner, 'owner');
  insert into subscriptions(merchant_id, plan, status, store) values (m, 'elite', 'active', 'promotional');
  insert into locations(merchant_id, name, address, hours) values (m, 'Classic Burger 06', 'Alpes-Maritimes (démonstration)', 'Démonstration');
  insert into programs(merchant_id, type, threshold, reward_label, earn_rule, business_name, color_bg, color_fg, color_accent, terms, enrollment_code)
    values (m, 'points', 10, '1 burger offert', '1 burger ou crousty acheté = 1 point', 'Classic Burger 06',
            '#120A06', '#FFF6E8', '#FFB020', 'Carte de démonstration. 1 point par burger ou crousty acheté. 10 points = 1 burger offert.', 'classicburger06demo')
    returning id into pr;
  insert into rewards(merchant_id, label, cost) values (m, '1 burger offert', 10);
  return m;
end $$;
revoke all on function public.setup_demo(uuid) from public, anon, authenticated;

grant execute on function public.invite_staff(uuid, text, public.staff_role) to authenticated;
grant execute on function public.accept_invitation(text) to authenticated;
grant execute on function public.redeem_promo_code(uuid, text) to authenticated;
grant execute on function public.admin_overview() to authenticated;
grant execute on function public.admin_set_merchant_status(uuid, public.merchant_status, text) to authenticated;
grant execute on function public.admin_grant_plan(uuid, public.plan_code, int, text) to authenticated;

-- ---------- Stockage (Supabase Storage) : logos et fonds, un dossier par commerce ----------
-- À exécuter sur Supabase (le schéma storage n'existe pas en PostgreSQL nu) :
-- insert into storage.buckets(id, name, public) values ('branding', 'branding', true) on conflict do nothing;
-- create policy branding_write on storage.objects for insert to authenticated
--   with check (bucket_id = 'branding' and public.has_role((storage.foldername(name))[1]::uuid, array['owner','manager']::public.staff_role[]));
-- create policy branding_update on storage.objects for update to authenticated
--   using (bucket_id = 'branding' and public.has_role((storage.foldername(name))[1]::uuid, array['owner','manager']::public.staff_role[]));

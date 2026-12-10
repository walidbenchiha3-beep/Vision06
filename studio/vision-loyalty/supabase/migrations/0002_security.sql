-- =====================================================================
-- Sécurité : helpers, verrouillage par abonnement, RLS, RPC transactionnelles
-- =====================================================================

-- ---------- Helpers (SECURITY DEFINER pour éviter la récursion RLS) ----------
create or replace function public.is_member(m uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from staff s join merchants mm on mm.id = s.merchant_id
                 where s.merchant_id = m and s.user_id = auth.uid() and s.active and mm.status <> 'deleted');
$$;

create or replace function public.has_role(m uuid, roles public.staff_role[]) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from staff s where s.merchant_id = m and s.user_id = auth.uid()
                 and s.active and s.role = any(roles));
$$;

create or replace function public.is_platform_admin(roles text[] default array['owner','support','readonly']) returns boolean
language sql stable security definer set search_path = public as $$
  -- Authentification renforcée obligatoire : session MFA (aal2)
  select exists (select 1 from platform_admins a where a.user_id = auth.uid() and a.role = any(roles))
     and coalesce(auth.jwt() ->> 'aal', 'aal1') = 'aal2';
$$;

-- Offre effective : abonnement actif / essai / délai de grâce, ou commerce de démonstration
create or replace function public.effective_plan(m uuid) returns public.plan_code
language sql stable security definer set search_path = public as $$
  select case
    when mm.status <> 'active' then null
    when mm.is_demo then 'elite'::public.plan_code
    when s.status in ('trialing','active','grace') and (s.current_period_end is null or s.current_period_end > now()) then s.plan
    else null end
  from merchants mm left join subscriptions s on s.merchant_id = mm.id where mm.id = m;
$$;

create or replace function public.plan_has(m uuid, feature text) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select feature = any(p.features)
                     and coalesce((select f.enabled from feature_flags f where f.key = feature), true)
                   from plans p where p.code = public.effective_plan(m)), false);
$$;

create or replace function public.require_feature(m uuid, feature text) returns void
language plpgsql stable security definer set search_path = public as $$
begin
  if public.effective_plan(m) is null then
    raise exception 'ABONNEMENT_INACTIF' using hint = 'Un abonnement actif est nécessaire.';
  end if;
  if not public.plan_has(m, feature) then
    raise exception 'OFFRE_INSUFFISANTE:%', feature using hint = 'Fonctionnalité non incluse dans votre offre.';
  end if;
end $$;

create or replace function public.audit(m uuid, act text, ent text, ent_id text, d jsonb default '{}')
returns void language sql security definer set search_path = public as $$
  insert into audit_log(merchant_id, actor_id, action, entity, entity_id, data) values (m, auth.uid(), act, ent, ent_id, d);
$$;

-- "Clients actifs" = clients non archivés ayant eu une activité (inscription ou visite) sur 90 jours
create or replace function public.active_customer_count(m uuid) returns int
language sql stable security definer set search_path = public as $$
  select count(*)::int from customers c where c.merchant_id = m and not c.archived
    and coalesce(c.last_visit_at, c.created_at) > now() - interval '90 days';
$$;

-- ---------- Limites d'offre (triggers) ----------
create or replace function public.enforce_staff_limit() returns trigger
language plpgsql security definer set search_path = public as $$
declare lim int; n int; pl public.plan_code;
begin
  if new.role = 'owner' then return new; end if;
  pl := public.effective_plan(new.merchant_id);
  if pl is null then raise exception 'ABONNEMENT_INACTIF'; end if;
  select max_employees into lim from plans where code = pl;
  select count(*) into n from staff where merchant_id = new.merchant_id and role <> 'owner' and active
    and (tg_op = 'INSERT' or user_id <> new.user_id);
  if lim is not null and n >= lim then raise exception 'LIMITE_EMPLOYES:%', lim; end if;
  return new;
end $$;
create trigger staff_limit before insert or update of active, role on public.staff
  for each row when (new.active) execute function public.enforce_staff_limit();

create or replace function public.enforce_location_limit() returns trigger
language plpgsql security definer set search_path = public as $$
declare lim int; n int; pl public.plan_code;
begin
  pl := public.effective_plan(new.merchant_id);
  -- le premier établissement est créé avec le commerce, avant tout abonnement
  select count(*) into n from locations where merchant_id = new.merchant_id;
  if n = 0 then return new; end if;
  if pl is null then raise exception 'ABONNEMENT_INACTIF'; end if;
  select max_locations into lim from plans where code = pl;
  if n >= lim then raise exception 'LIMITE_ETABLISSEMENTS:%', lim; end if;
  return new;
end $$;
create trigger location_limit before insert on public.locations for each row execute function public.enforce_location_limit();

-- Personnalisation avancée (image de fond) réservée Pro+
create or replace function public.enforce_program_features() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.background_path is distinct from old.background_path and new.background_path is not null then
    perform public.require_feature(new.merchant_id, 'custom_advanced');
  end if;
  new.updated_at := now();
  return new;
end $$;
create trigger program_features before update on public.programs for each row execute function public.enforce_program_features();

-- Toute modification de carte -> file de mise à jour Wallet
create or replace function public.queue_wallet_update() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into wallet_updates(card_id, reason) values (new.id, 'balance');
  return new;
end $$;
create trigger card_wallet_update after update of balance, status on public.cards for each row execute function public.queue_wallet_update();

create or replace function public.queue_program_wallet_update() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into wallet_updates(card_id, reason) select id, 'design' from cards where program_id = new.id;
  return new;
end $$;
create trigger program_wallet_update after update on public.programs for each row execute function public.queue_program_wallet_update();

-- ---------- RLS ----------
alter table public.plans enable row level security;
alter table public.feature_flags enable row level security;
alter table public.profiles enable row level security;
alter table public.platform_admins enable row level security;
alter table public.merchants enable row level security;
alter table public.subscriptions enable row level security;
alter table public.locations enable row level security;
alter table public.staff enable row level security;
alter table public.staff_invitations enable row level security;
alter table public.programs enable row level security;
alter table public.customers enable row level security;
alter table public.cards enable row level security;
alter table public.rewards enable row level security;
alter table public.transactions enable row level security;
alter table public.promotions enable row level security;
alter table public.campaigns enable row level security;
alter table public.notifications enable row level security;
alter table public.referrals enable row level security;
alter table public.wallet_registrations enable row level security;
alter table public.wallet_updates enable row level security;
alter table public.audit_log enable row level security;
alter table public.support_tickets enable row level security;
alter table public.incidents enable row level security;
alter table public.promo_codes enable row level security;
alter table public.ai_usage enable row level security;

-- Référentiel public en lecture
create policy plans_read on public.plans for select using (true);
create policy flags_read on public.feature_flags for select using (true);
create policy plans_admin on public.plans for all using (public.is_platform_admin(array['owner'])) with check (public.is_platform_admin(array['owner']));
create policy flags_admin on public.feature_flags for all using (public.is_platform_admin(array['owner'])) with check (public.is_platform_admin(array['owner']));

create policy profiles_self on public.profiles for all using (id = auth.uid()) with check (id = auth.uid());
create policy profiles_admin on public.profiles for select using (public.is_platform_admin());
create policy padmin_self on public.platform_admins for select using (user_id = auth.uid());

-- Commerces : lecture membres ; modification propriétaire (nom/catégorie uniquement via RPC)
create policy merchants_read on public.merchants for select using (public.is_member(id) or public.is_platform_admin());
create policy merchants_admin on public.merchants for update using (public.is_platform_admin(array['owner','support']));

create policy subs_read on public.subscriptions for select using (public.is_member(merchant_id) or public.is_platform_admin());
-- aucune écriture client : seuls le webhook RevenueCat (service_role) et le super-admin modifient
create policy subs_admin on public.subscriptions for update using (public.is_platform_admin(array['owner']));

create policy locations_read on public.locations for select using (public.is_member(merchant_id) or public.is_platform_admin());
create policy locations_write on public.locations for insert with check (public.has_role(merchant_id, array['owner']::public.staff_role[]));
create policy locations_update on public.locations for update using (public.has_role(merchant_id, array['owner','manager']::public.staff_role[]));
create policy locations_delete on public.locations for delete using (public.has_role(merchant_id, array['owner']::public.staff_role[]));

create policy staff_read on public.staff for select using (public.is_member(merchant_id) or public.is_platform_admin());
create policy staff_update on public.staff for update using (public.has_role(merchant_id, array['owner']::public.staff_role[]) and role <> 'owner')
  with check (role <> 'owner');
create policy staff_delete on public.staff for delete using (public.has_role(merchant_id, array['owner']::public.staff_role[]) and role <> 'owner');

create policy invit_owner on public.staff_invitations for all
  using (public.has_role(merchant_id, array['owner']::public.staff_role[]))
  with check (public.has_role(merchant_id, array['owner']::public.staff_role[]) and public.plan_has(merchant_id, 'cards'));

create policy programs_read on public.programs for select using (public.is_member(merchant_id) or public.is_platform_admin());
create policy programs_update on public.programs for update using (public.has_role(merchant_id, array['owner','manager']::public.staff_role[]))
  with check (public.has_role(merchant_id, array['owner','manager']::public.staff_role[]));

create policy customers_read on public.customers for select using (public.is_member(merchant_id));
create policy customers_update on public.customers for update using (public.has_role(merchant_id, array['owner','manager']::public.staff_role[]))
  with check (public.has_role(merchant_id, array['owner','manager']::public.staff_role[]));

-- Cartes & transactions : lecture seule pour les membres. Aucune écriture directe (RPC uniquement).
create policy cards_read on public.cards for select using (public.is_member(merchant_id));
create policy tx_read on public.transactions for select using (public.is_member(merchant_id));

create policy rewards_read on public.rewards for select using (public.is_member(merchant_id));
create policy rewards_write on public.rewards for insert with check (public.has_role(merchant_id, array['owner','manager']::public.staff_role[]) and public.plan_has(merchant_id, 'rewards'));
create policy rewards_update on public.rewards for update using (public.has_role(merchant_id, array['owner','manager']::public.staff_role[]));
create policy rewards_delete on public.rewards for delete using (public.has_role(merchant_id, array['owner','manager']::public.staff_role[]));

create policy promos_read on public.promotions for select using (public.is_member(merchant_id));
create policy promos_write on public.promotions for insert with check (public.has_role(merchant_id, array['owner','manager']::public.staff_role[]) and public.plan_has(merchant_id, 'promotions'));
create policy promos_update on public.promotions for update using (public.has_role(merchant_id, array['owner','manager']::public.staff_role[]) and public.plan_has(merchant_id, 'promotions'));
create policy promos_delete on public.promotions for delete using (public.has_role(merchant_id, array['owner','manager']::public.staff_role[]));

create policy campaigns_read on public.campaigns for select using (public.is_member(merchant_id));
create policy campaigns_write on public.campaigns for insert with check (
  public.has_role(merchant_id, array['owner','manager']::public.staff_role[])
  and public.plan_has(merchant_id, 'wallet_notifications')
  and (not automated or public.plan_has(merchant_id, 'automations'))
  and (kind <> 'birthday' or public.plan_has(merchant_id, 'birthday'))
  and (kind <> 'vip' or public.plan_has(merchant_id, 'vip'))
  and (kind <> 'personal' or public.plan_has(merchant_id, 'personal_offers')));
create policy campaigns_update on public.campaigns for update using (public.has_role(merchant_id, array['owner','manager']::public.staff_role[]))
  with check (public.plan_has(merchant_id, 'wallet_notifications') and (not automated or public.plan_has(merchant_id, 'automations')));
create policy campaigns_delete on public.campaigns for delete using (public.has_role(merchant_id, array['owner','manager']::public.staff_role[]));

create policy notif_read on public.notifications for select using (public.is_member(merchant_id));
create policy referrals_read on public.referrals for select using (public.is_member(merchant_id));

create policy audit_read on public.audit_log for select using (public.has_role(merchant_id, array['owner']::public.staff_role[]) or public.is_platform_admin());

create policy tickets_own on public.support_tickets for select using (user_id = auth.uid() or public.is_platform_admin());
create policy tickets_insert on public.support_tickets for insert with check (user_id = auth.uid() and (merchant_id is null or public.is_member(merchant_id)));
create policy tickets_admin on public.support_tickets for update using (public.is_platform_admin(array['owner','support']));

create policy incidents_admin on public.incidents for all using (public.is_platform_admin(array['owner','support'])) with check (public.is_platform_admin(array['owner','support']));
create policy incidents_read on public.incidents for select using (auth.uid() is not null);
create policy promo_admin on public.promo_codes for all using (public.is_platform_admin(array['owner'])) with check (public.is_platform_admin(array['owner']));
create policy ai_read on public.ai_usage for select using (public.is_member(merchant_id));
-- wallet_registrations / wallet_updates : aucune politique => service_role uniquement

-- Le journal d'audit est en ajout seul, même pour les administrateurs
revoke update, delete on public.audit_log from authenticated, anon;

-- ---------- RPC : création du commerce ----------
create or replace function public.create_merchant(p_name text, p_category text, p_slug text)
returns uuid language plpgsql security definer set search_path = public as $$
declare m uuid; uid uuid := auth.uid();
begin
  if uid is null then raise exception 'NON_AUTHENTIFIE'; end if;
  if (select count(*) from merchants where owner_id = uid and status <> 'deleted') >= 5 then
    raise exception 'TROP_DE_COMMERCES';
  end if;
  insert into merchants(owner_id, name, slug, category) values (uid, trim(p_name), lower(p_slug), coalesce(p_category, 'restaurant')) returning id into m;
  insert into staff(merchant_id, user_id, role) values (m, uid, 'owner');
  insert into subscriptions(merchant_id, rc_app_user_id) values (m, m::text);
  insert into locations(merchant_id, name) values (m, trim(p_name));
  insert into programs(merchant_id, business_name) values (m, trim(p_name));
  insert into rewards(merchant_id, label, cost) values (m, 'Une récompense offerte', 10);
  perform public.audit(m, 'merchant.create', 'merchant', m::text, jsonb_build_object('name', p_name));
  return m;
end $$;

-- ---------- RPC : lecture d'une carte scannée ----------
create or replace function public.lookup_card(p_scan_code text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare c record;
begin
  select ca.*, cu.first_name, cu.last_name, cu.vip, p.threshold, p.reward_label, p.type as program_type
    into c from cards ca join customers cu on cu.id = ca.customer_id join programs p on p.id = ca.program_id
   where ca.scan_code = p_scan_code;
  if not found or not public.is_member(c.merchant_id) then raise exception 'CARTE_INCONNUE'; end if;
  return jsonb_build_object('card_id', c.id, 'customer_id', c.customer_id, 'merchant_id', c.merchant_id,
    'first_name', c.first_name, 'last_name', c.last_name, 'vip', c.vip, 'balance', c.balance,
    'threshold', c.threshold, 'reward_label', c.reward_label, 'program_type', c.program_type,
    'status', c.status, 'lifetime_points', c.lifetime_points, 'rewards_redeemed', c.rewards_redeemed);
end $$;

-- ---------- RPC : opération de fidélité (seul chemin d'écriture des points) ----------
-- p_kind : earn | redeem | adjust
-- p_idempotency_key : généré par l'app à chaque scan -> rejouer la requête ne crédite jamais deux fois
create or replace function public.apply_operation(
  p_card_id uuid, p_kind public.tx_kind, p_points int, p_idempotency_key text,
  p_reason text default null, p_reward_id uuid default null, p_amount_cents int default null,
  p_location_id uuid default null, p_force boolean default false)
returns jsonb language plpgsql security definer set search_path = public as $$
declare c cards%rowtype; pr programs%rowtype; rw rewards%rowtype; existing transactions%rowtype;
        delta int; last_earn timestamptz; mult numeric := 1; new_balance int; tx uuid; is_mgr boolean;
begin
  if auth.uid() is null then raise exception 'NON_AUTHENTIFIE'; end if;
  if p_idempotency_key is null or length(p_idempotency_key) < 8 then raise exception 'CLE_IDEMPOTENCE_REQUISE'; end if;

  select * into c from cards where id = p_card_id for update;   -- verrou : opérations sérialisées par carte
  if not found or not public.is_member(c.merchant_id) then raise exception 'CARTE_INCONNUE'; end if;

  -- rejouer une même requête renvoie le résultat initial (protection double envoi)
  select * into existing from transactions where merchant_id = c.merchant_id and idempotency_key = p_idempotency_key;
  if found then
    return jsonb_build_object('transaction_id', existing.id, 'balance', existing.balance_after, 'replayed', true);
  end if;

  perform public.require_feature(c.merchant_id, 'scanner');
  if c.status <> 'active' then raise exception 'CARTE_BLOQUEE'; end if;
  select * into pr from programs where id = c.program_id;
  is_mgr := public.has_role(c.merchant_id, array['owner','manager']::public.staff_role[]);
  if p_location_id is not null and not exists (select 1 from locations where id = p_location_id and merchant_id = c.merchant_id) then
    raise exception 'ETABLISSEMENT_INVALIDE';
  end if;

  if p_kind = 'earn' then
    if p_points is null or p_points < 1 or p_points > pr.max_earn_per_scan then
      raise exception 'POINTS_INVALIDES:%', pr.max_earn_per_scan;
    end if;
    -- anti double scan : un nouveau crédit trop rapproché exige une confirmation d'un responsable
    select max(created_at) into last_earn from transactions where card_id = c.id and kind = 'earn';
    if last_earn is not null and last_earn > now() - make_interval(secs => pr.scan_cooldown_seconds)
       and not (p_force and is_mgr) then
      raise exception 'SCAN_TROP_RAPPROCHE:%', pr.scan_cooldown_seconds;
    end if;
    if public.plan_has(c.merchant_id, 'promotions') then
      select coalesce(max(multiplier), 1) into mult from promotions
       where merchant_id = c.merchant_id and active and now() between starts_at and ends_at;
    end if;
    delta := floor(p_points * mult);
  elsif p_kind = 'redeem' then
    if p_reward_id is not null then
      select * into rw from rewards where id = p_reward_id and merchant_id = c.merchant_id and active;
      if not found then raise exception 'RECOMPENSE_INVALIDE'; end if;
      if rw.vip_only and not exists (select 1 from customers where id = c.customer_id and vip) then raise exception 'RECOMPENSE_VIP'; end if;
      delta := -rw.cost;
    else
      delta := -pr.threshold;
    end if;
    if c.balance + delta < 0 then raise exception 'SOLDE_INSUFFISANT'; end if;
  elsif p_kind = 'adjust' then
    if not is_mgr then raise exception 'DROITS_INSUFFISANTS'; end if;
    if p_reason is null or length(trim(p_reason)) < 3 then raise exception 'JUSTIFICATION_REQUISE'; end if;
    if p_points is null or p_points = 0 or abs(p_points) > 1000 then raise exception 'POINTS_INVALIDES:1000'; end if;
    delta := p_points;
    if c.balance + delta < 0 then raise exception 'SOLDE_INSUFFISANT'; end if;
  else
    raise exception 'OPERATION_INVALIDE';
  end if;

  new_balance := c.balance + delta;
  update cards set balance = new_balance,
    lifetime_points = lifetime_points + greatest(delta, 0) * (case when p_kind = 'earn' then 1 else 0 end),
    rewards_redeemed = rewards_redeemed + (case when p_kind = 'redeem' then 1 else 0 end),
    updated_at = now()
   where id = c.id;
  update customers set last_visit_at = now() where id = c.customer_id;

  insert into transactions(merchant_id, card_id, location_id, staff_user_id, kind, delta, balance_after, reward_id, amount_cents, reason, idempotency_key)
  values (c.merchant_id, c.id, p_location_id, auth.uid(), p_kind, delta, new_balance, p_reward_id, p_amount_cents, nullif(trim(p_reason), ''), p_idempotency_key)
  returning id into tx;

  -- parrainage : récompense le parrain au premier achat du filleul (Pro+)
  if p_kind = 'earn' and public.plan_has(c.merchant_id, 'referral') then
    perform public.reward_referrer(c.customer_id);
  end if;

  perform public.audit(c.merchant_id, 'card.' || p_kind, 'card', c.id::text,
    jsonb_build_object('delta', delta, 'balance', new_balance, 'reason', p_reason, 'forced', p_force and is_mgr));
  return jsonb_build_object('transaction_id', tx, 'balance', new_balance, 'delta', delta, 'replayed', false,
    'reward_available', new_balance >= pr.threshold);
end $$;

create or replace function public.reward_referrer(p_customer uuid) returns void
language plpgsql security definer set search_path = public as $$
declare r referrals%rowtype; rc cards%rowtype;
begin
  select * into r from referrals where referee_customer_id = p_customer and not rewarded for update;
  if not found then return; end if;
  select * into rc from cards where id = r.referrer_card_id for update;
  update cards set balance = balance + 1, lifetime_points = lifetime_points + 1, updated_at = now() where id = rc.id;
  insert into transactions(merchant_id, card_id, kind, delta, balance_after, reason, idempotency_key)
    values (rc.merchant_id, rc.id, 'referral', 1, rc.balance + 1, 'Parrainage', 'ref-' || r.id);
  update referrals set rewarded = true where id = r.id;
end $$;

-- ---------- RPC : inscription d'un client (appelée UNIQUEMENT par le serveur web, service_role) ----------
create or replace function public.enroll_customer(p_enrollment_code text, p_first text, p_last text,
  p_email text default null, p_birthday date default null, p_consent boolean default false, p_referrer_serial text default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare pr programs%rowtype; lim int; cu uuid; ca cards%rowtype; ref cards%rowtype; pl public.plan_code;
begin
  select * into pr from programs where enrollment_code = p_enrollment_code and active;
  if not found then raise exception 'PROGRAMME_INCONNU'; end if;
  pl := public.effective_plan(pr.merchant_id);
  if pl is null then raise exception 'PROGRAMME_INDISPONIBLE'; end if;
  select max_active_customers into lim from plans where code = pl;
  if lim is not null and public.active_customer_count(pr.merchant_id) >= lim then raise exception 'LIMITE_CLIENTS'; end if;

  insert into customers(merchant_id, first_name, last_name, email, birthday, marketing_consent)
    values (pr.merchant_id, trim(p_first), trim(p_last), nullif(lower(trim(p_email)), ''), p_birthday, coalesce(p_consent, false))
    returning id into cu;
  insert into cards(merchant_id, program_id, customer_id) values (pr.merchant_id, pr.id, cu) returning * into ca;

  if p_referrer_serial is not null and public.plan_has(pr.merchant_id, 'referral') then
    select * into ref from cards where serial = p_referrer_serial and merchant_id = pr.merchant_id;
    if found then
      update customers set referred_by_card = ref.id where id = cu;
      insert into referrals(merchant_id, referrer_card_id, referee_customer_id) values (pr.merchant_id, ref.id, cu);
    end if;
  end if;
  insert into audit_log(merchant_id, action, entity, entity_id) values (pr.merchant_id, 'customer.enroll', 'card', ca.id::text);
  return jsonb_build_object('card_id', ca.id, 'serial', ca.serial, 'merchant_id', pr.merchant_id);
end $$;

-- ---------- RPC : statistiques réelles ----------
create or replace function public.merchant_stats(p_merchant uuid, p_days int default 30)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare since timestamptz := now() - make_interval(days => least(greatest(p_days, 1), 365)); res jsonb;
begin
  if not public.is_member(p_merchant) then raise exception 'ACCES_REFUSE'; end if;
  select jsonb_build_object(
    'customers', (select count(*) from customers where merchant_id = p_merchant and not archived),
    'new_customers', (select count(*) from customers where merchant_id = p_merchant and created_at >= since),
    'active_customers', public.active_customer_count(p_merchant),
    'points_distributed', (select coalesce(sum(delta), 0) from transactions where merchant_id = p_merchant and delta > 0 and created_at >= since),
    'rewards_redeemed', (select count(*) from transactions where merchant_id = p_merchant and kind = 'redeem' and created_at >= since),
    'visits', (select count(*) from transactions where merchant_id = p_merchant and kind = 'earn' and created_at >= since),
    -- fidélisation : part des clients ayant au moins 2 visites sur la période, parmi ceux ayant au moins 1 visite
    'retention_rate', (select case when count(*) = 0 then null else round(100.0 * count(*) filter (where n >= 2) / count(*), 1) end
        from (select card_id, count(*) n from transactions where merchant_id = p_merchant and kind = 'earn' and created_at >= since group by card_id) t),
    'visit_frequency', (select case when count(distinct card_id) = 0 then null else round(count(*)::numeric / count(distinct card_id), 2) end
        from transactions where merchant_id = p_merchant and kind = 'earn' and created_at >= since),
    'daily', (select coalesce(jsonb_agg(jsonb_build_object('day', d::date, 'visits', coalesce(v, 0), 'new', coalesce(nw, 0)) order by d), '[]'::jsonb)
        from generate_series(date_trunc('day', since), date_trunc('day', now()), interval '1 day') d
        left join (select date_trunc('day', created_at) dd, count(*) v from transactions where merchant_id = p_merchant and kind = 'earn' and created_at >= since group by 1) a on a.dd = d
        left join (select date_trunc('day', created_at) dd, count(*) nw from customers where merchant_id = p_merchant and created_at >= since group by 1) b on b.dd = d),
    'empty', not exists (select 1 from transactions where merchant_id = p_merchant)
  ) into res;
  return res;
end $$;

-- ---------- RPC : suppression du compte (exigence App Store 5.1.1(v)) ----------
create or replace function public.delete_my_account() returns void
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'NON_AUTHENTIFIE'; end if;
  update merchants set status = 'deleted' where owner_id = uid;
  insert into audit_log(actor_id, action, entity, entity_id) values (uid, 'account.delete', 'user', uid::text);
  -- la suppression définitive de auth.users et des données est faite par le serveur (route /api/account/delete)
  delete from staff where user_id = uid and role <> 'owner';
end $$;

-- ---------- Droits d'exécution ----------
revoke all on function public.enroll_customer(text, text, text, text, date, boolean, text) from public, anon, authenticated;
revoke all on function public.reward_referrer(uuid) from public, anon, authenticated;
revoke all on function public.audit(uuid, text, text, text, jsonb) from public, anon, authenticated;
revoke all on function public.enforce_staff_limit() from public, anon, authenticated;
grant execute on function public.create_merchant(text, text, text) to authenticated;
grant execute on function public.lookup_card(text) to authenticated;
grant execute on function public.apply_operation(uuid, public.tx_kind, int, text, text, uuid, int, uuid, boolean) to authenticated;
grant execute on function public.merchant_stats(uuid, int) to authenticated;
grant execute on function public.delete_my_account() to authenticated;

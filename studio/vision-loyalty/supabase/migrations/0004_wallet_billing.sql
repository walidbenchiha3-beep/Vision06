-- =====================================================================
-- Vision Loyalty — 0004 : passes Wallet, abonnements RevenueCat, quota IA
-- =====================================================================

-- Message promotionnel affiché sur le pass (champ avec changeMessage => notification autorisée par Apple)
alter table public.cards add column if not exists wallet_message text check (length(wallet_message) <= 300);
alter table public.cards add column if not exists wallet_message_at timestamptz;

-- Horodatage du pass : toute mise en file (solde, design, message) rafraîchit updated_at,
-- utilisé par le service web PassKit (passesUpdatedSince / Last-Modified).
create or replace function public.touch_card_on_wallet_update() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update cards set updated_at = now() where id = new.card_id;
  return new;
end $$;
drop trigger if exists wallet_update_touch on public.wallet_updates;
create trigger wallet_update_touch after insert on public.wallet_updates for each row execute function public.touch_card_on_wallet_update();
create index if not exists wallet_updates_pending on public.wallet_updates(card_id) where processed_at is null;
create index if not exists wallet_registrations_device on public.wallet_registrations(device_library_id, pass_type_id);

-- Idempotence des webhooks RevenueCat
create table if not exists public.billing_events (
  id text primary key,
  merchant_id uuid references public.merchants(id) on delete set null,
  type text not null,
  payload jsonb not null,
  received_at timestamptz not null default now()
);
alter table public.billing_events enable row level security;
create policy billing_admin on public.billing_events for select using (public.is_platform_admin());

-- Application d'un événement d'abonnement (service_role uniquement, appelé par le webhook)
create or replace function public.apply_billing_event(p_event_id text, p_merchant uuid, p_type text, p_plan public.plan_code,
  p_status public.sub_status, p_store text, p_period_end timestamptz, p_trial boolean, p_payload jsonb)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  insert into billing_events(id, merchant_id, type, payload) values (p_event_id, p_merchant, p_type, p_payload)
    on conflict (id) do nothing;
  if not found then return false; end if; -- déjà traité
  update subscriptions set
    plan = coalesce(p_plan, plan),
    status = p_status,
    store = coalesce(p_store, store),
    current_period_end = coalesce(p_period_end, current_period_end),
    trial_used = trial_used or coalesce(p_trial, false),
    canceled_at = case when p_type in ('CANCELLATION', 'EXPIRATION') then now() when p_type = 'UNCANCELLATION' then null else canceled_at end,
    updated_at = now()
  where merchant_id = p_merchant;
  insert into audit_log(merchant_id, action, entity, entity_id, data)
    values (p_merchant, 'subscription.' || lower(p_type), 'subscription', p_merchant::text,
            jsonb_build_object('plan', p_plan, 'status', p_status, 'store', p_store));
  return true;
end $$;

-- Quota mensuel de l'assistant IA : consommation atomique (service_role uniquement)
create or replace function public.ai_consume(p_merchant uuid) returns int
language plpgsql security definer set search_path = public as $$
declare q int; n int; mth date := date_trunc('month', now())::date;
begin
  if not public.plan_has(p_merchant, 'ai_assistant') then raise exception 'OFFRE_INSUFFISANTE'; end if;
  select ai_monthly_quota into q from plans where code = public.effective_plan(p_merchant);
  insert into ai_usage(merchant_id, month, count) values (p_merchant, mth, 1)
    on conflict (merchant_id, month) do update set count = ai_usage.count + 1 where ai_usage.count < coalesce(q, 0)
    returning count into n;
  if n is null then raise exception 'QUOTA_IA_ATTEINT'; end if;
  return coalesce(q, 0) - n;
end $$;

-- Rendu de l'unité consommée si l'appel au fournisseur IA échoue
create or replace function public.ai_refund(p_merchant uuid) returns void
language sql security definer set search_path = public as $$
  update ai_usage set count = greatest(count - 1, 0) where merchant_id = p_merchant and month = date_trunc('month', now())::date;
$$;

revoke all on function public.apply_billing_event(text, uuid, text, public.plan_code, public.sub_status, text, timestamptz, boolean, jsonb) from public, anon, authenticated;
revoke all on function public.ai_consume(uuid) from public, anon, authenticated;
revoke all on function public.ai_refund(uuid) from public, anon, authenticated;
revoke all on function public.touch_card_on_wallet_update() from public, anon, authenticated;

-- Journal d'audit automatique des modifications faites par le super-admin sur les tables de plateforme
create or replace function public.audit_platform_change() returns trigger
language plpgsql security definer set search_path = public as $$
declare rec jsonb := to_jsonb(coalesce(new, old));
begin
  insert into audit_log(merchant_id, actor_id, action, entity, entity_id, data)
  values (case when tg_table_name = 'support_tickets' then (rec ->> 'merchant_id')::uuid end, auth.uid(),
          'admin.' || tg_table_name || '.' || lower(tg_op), tg_table_name,
          coalesce(rec ->> 'id', rec ->> 'code', rec ->> 'key'), rec - 'body');
  return coalesce(new, old);
end $$;
revoke all on function public.audit_platform_change() from public, anon, authenticated;
do $$ declare t text; begin
  foreach t in array array['promo_codes', 'feature_flags', 'incidents', 'plans'] loop
    execute format('drop trigger if exists %I_audit on public.%I', t, t);
    execute format('create trigger %I_audit after insert or update or delete on public.%I for each row execute function public.audit_platform_change()', t, t);
  end loop;
end $$;
drop trigger if exists support_tickets_audit on public.support_tickets;
create trigger support_tickets_audit after update on public.support_tickets for each row execute function public.audit_platform_change();

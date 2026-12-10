-- =====================================================================
-- VISION LOYALTY — schéma principal (PostgreSQL / Supabase)
-- Isolation stricte par commerce (RLS), verrouillage des fonctionnalités
-- par abonnement côté serveur, points attribués uniquement via RPC.
-- =====================================================================
create extension if not exists pgcrypto;

-- ---------- Types ----------
create type public.plan_code as enum ('starter', 'pro', 'elite');
create type public.sub_status as enum ('none', 'trialing', 'active', 'grace', 'past_due', 'canceled', 'expired');
create type public.staff_role as enum ('owner', 'manager', 'cashier');
create type public.program_type as enum ('points', 'stamps', 'amount');
create type public.tx_kind as enum ('earn', 'redeem', 'adjust', 'bonus', 'referral');
create type public.merchant_status as enum ('active', 'suspended', 'deleted');
create type public.ticket_status as enum ('open', 'pending', 'resolved', 'closed');

-- ---------- Offres (référentiel, modifiable par le super-admin) ----------
create table public.plans (
  code public.plan_code primary key,
  name text not null,
  price_cents int not null,
  max_active_customers int,          -- null = illimité (usage raisonnable)
  max_locations int not null,
  max_employees int,                  -- comptes employés hors propriétaire ; null = illimité
  ai_monthly_quota int not null default 0,
  features text[] not null default '{}'
);

insert into public.plans values
 ('starter', 'Starter', 999, 100, 1, 0, 0,
  array['cards','wallet','qr','scanner','rewards','history','stats_basic']),
 ('pro', 'Pro', 1999, 1000, 1, 2, 0,
  array['cards','wallet','qr','scanner','rewards','history','stats_basic',
        'wallet_notifications','birthday','referral','stats_advanced','csv_export',
        'custom_advanced','promotions','segments']),
 ('elite', 'Elite', 2999, null, 3, null, 100,
  array['cards','wallet','qr','scanner','rewards','history','stats_basic',
        'wallet_notifications','birthday','referral','stats_advanced','csv_export',
        'custom_advanced','promotions','segments',
        'no_branding','automations','vip','personal_offers','ai_assistant','stats_per_location','priority_support']);

-- Interrupteurs globaux gérés par le super-admin (ex. couper une fonctionnalité en cas d'incident)
create table public.feature_flags (
  key text primary key,
  enabled boolean not null default true,
  description text not null default ''
);

-- ---------- Comptes ----------
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  created_at timestamptz not null default now()
);

create table public.platform_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('owner', 'support', 'readonly')),
  created_at timestamptz not null default now()
);

-- ---------- Commerces ----------
create table public.merchants (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id),
  name text not null check (length(name) between 2 and 80),
  slug text not null unique check (slug ~ '^[a-z0-9-]{3,60}$'),
  category text not null default 'restaurant',
  is_demo boolean not null default false,
  status public.merchant_status not null default 'active',
  suspended_reason text,
  created_at timestamptz not null default now()
);
create index on public.merchants(owner_id);

create table public.subscriptions (
  merchant_id uuid primary key references public.merchants(id) on delete cascade,
  plan public.plan_code,
  status public.sub_status not null default 'none',
  store text check (store in ('app_store', 'play_store', 'promotional', 'stripe')),
  rc_app_user_id text unique,
  trial_used boolean not null default false,
  current_period_end timestamptz,
  canceled_at timestamptz,
  updated_at timestamptz not null default now()
);

create table public.locations (
  id uuid primary key default gen_random_uuid(),
  merchant_id uuid not null references public.merchants(id) on delete cascade,
  name text not null,
  address text not null default '',
  phone text not null default '',
  hours text not null default '',
  created_at timestamptz not null default now()
);
create index on public.locations(merchant_id);

create table public.staff (
  merchant_id uuid not null references public.merchants(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.staff_role not null,
  location_id uuid references public.locations(id) on delete set null,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  primary key (merchant_id, user_id)
);
create index on public.staff(user_id);

create table public.staff_invitations (
  id uuid primary key default gen_random_uuid(),
  merchant_id uuid not null references public.merchants(id) on delete cascade,
  email text not null,
  role public.staff_role not null check (role <> 'owner'),
  token text not null unique default encode(gen_random_bytes(24), 'hex'),
  expires_at timestamptz not null default now() + interval '7 days',
  accepted_at timestamptz
);

-- ---------- Programmes et cartes ----------
create table public.programs (
  id uuid primary key default gen_random_uuid(),
  merchant_id uuid not null references public.merchants(id) on delete cascade,
  type public.program_type not null default 'points',
  threshold int not null default 10 check (threshold between 1 and 100000),
  points_per_euro numeric(6,2) not null default 1 check (points_per_euro > 0),
  reward_label text not null default 'Une récompense offerte',
  earn_rule text not null default '1 achat = 1 point',
  terms text not null default '',
  business_name text not null,
  address text not null default '',
  contact text not null default '',
  hours text not null default '',
  color_bg text not null default '#0B0814' check (color_bg ~ '^#[0-9A-Fa-f]{6}$'),
  color_fg text not null default '#FFFFFF' check (color_fg ~ '^#[0-9A-Fa-f]{6}$'),
  color_accent text not null default '#8B5CFF' check (color_accent ~ '^#[0-9A-Fa-f]{6}$'),
  logo_path text,
  background_path text,
  enrollment_code text not null unique default encode(gen_random_bytes(9), 'hex'),
  max_earn_per_scan int not null default 20 check (max_earn_per_scan between 1 and 1000),
  scan_cooldown_seconds int not null default 30 check (scan_cooldown_seconds between 0 and 3600),
  active boolean not null default true,
  updated_at timestamptz not null default now()
);
create unique index programs_one_per_merchant on public.programs(merchant_id);

create table public.customers (
  id uuid primary key default gen_random_uuid(),
  merchant_id uuid not null references public.merchants(id) on delete cascade,
  first_name text not null check (length(first_name) between 1 and 60),
  last_name text not null check (length(last_name) between 1 and 60),
  email text,
  phone text,
  birthday date,
  marketing_consent boolean not null default false,
  tags text[] not null default '{}',
  vip boolean not null default false,
  referred_by_card uuid,
  archived boolean not null default false,
  created_at timestamptz not null default now(),
  last_visit_at timestamptz
);
create index on public.customers(merchant_id, created_at desc);

create table public.cards (
  id uuid primary key default gen_random_uuid(),
  merchant_id uuid not null references public.merchants(id) on delete cascade,
  program_id uuid not null references public.programs(id) on delete cascade,
  customer_id uuid not null unique references public.customers(id) on delete cascade,
  serial text not null unique default encode(gen_random_bytes(12), 'hex'),
  -- Code présent dans le QR du pass : non devinable, ne donne aucun droit au client
  scan_code text not null unique default 'VL1-' || encode(gen_random_bytes(16), 'hex'),
  -- Jeton d'authentification du service web Apple Wallet (PassKit)
  wallet_auth_token text not null default encode(gen_random_bytes(20), 'hex'),
  google_object_id text,
  balance int not null default 0 check (balance >= 0),
  lifetime_points int not null default 0,
  rewards_redeemed int not null default 0,
  status text not null default 'active' check (status in ('active', 'blocked')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.cards(merchant_id);
alter table public.customers add constraint customers_referred_fk foreign key (referred_by_card) references public.cards(id) on delete set null;

create table public.rewards (
  id uuid primary key default gen_random_uuid(),
  merchant_id uuid not null references public.merchants(id) on delete cascade,
  label text not null check (length(label) between 2 and 80),
  cost int not null check (cost > 0),
  vip_only boolean not null default false,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.transactions (
  id uuid primary key default gen_random_uuid(),
  merchant_id uuid not null references public.merchants(id) on delete cascade,
  card_id uuid not null references public.cards(id) on delete cascade,
  location_id uuid references public.locations(id) on delete set null,
  staff_user_id uuid references auth.users(id) on delete set null,
  kind public.tx_kind not null,
  delta int not null check (delta <> 0),
  balance_after int not null,
  reward_id uuid references public.rewards(id) on delete set null,
  amount_cents int,
  reason text,
  idempotency_key text not null,
  created_at timestamptz not null default now(),
  unique (merchant_id, idempotency_key)
);
create index on public.transactions(merchant_id, created_at desc);
create index on public.transactions(card_id, created_at desc);

-- ---------- Marketing ----------
create table public.promotions (
  id uuid primary key default gen_random_uuid(),
  merchant_id uuid not null references public.merchants(id) on delete cascade,
  title text not null,
  body text not null default '',
  multiplier numeric(4,2) not null default 1 check (multiplier between 1 and 5),
  starts_at timestamptz not null,
  ends_at timestamptz not null check (ends_at > starts_at),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.campaigns (
  id uuid primary key default gen_random_uuid(),
  merchant_id uuid not null references public.merchants(id) on delete cascade,
  name text not null,
  kind text not null check (kind in ('broadcast', 'birthday', 'winback', 'vip', 'personal')),
  segment jsonb not null default '{}'::jsonb,
  message text not null check (length(message) <= 300),
  automated boolean not null default false,
  status text not null default 'draft' check (status in ('draft', 'scheduled', 'sent', 'paused')),
  scheduled_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  merchant_id uuid not null references public.merchants(id) on delete cascade,
  campaign_id uuid references public.campaigns(id) on delete set null,
  card_id uuid references public.cards(id) on delete cascade,
  title text not null,
  body text not null,
  channel text not null default 'wallet',
  status text not null default 'queued' check (status in ('queued', 'sent', 'failed')),
  created_at timestamptz not null default now(),
  sent_at timestamptz
);

create table public.referrals (
  id uuid primary key default gen_random_uuid(),
  merchant_id uuid not null references public.merchants(id) on delete cascade,
  referrer_card_id uuid not null references public.cards(id) on delete cascade,
  referee_customer_id uuid not null unique references public.customers(id) on delete cascade,
  rewarded boolean not null default false,
  created_at timestamptz not null default now()
);

-- ---------- Wallet ----------
create table public.wallet_registrations (
  device_library_id text not null,
  push_token text not null,
  pass_type_id text not null,
  serial text not null references public.cards(serial) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (device_library_id, pass_type_id, serial)
);

-- File d'attente des mises à jour de pass (points modifiés -> push APNs / mise à jour Google)
create table public.wallet_updates (
  id bigserial primary key,
  card_id uuid not null references public.cards(id) on delete cascade,
  reason text not null,
  created_at timestamptz not null default now(),
  processed_at timestamptz
);

-- ---------- Plateforme ----------
create table public.audit_log (
  id bigserial primary key,
  merchant_id uuid references public.merchants(id) on delete set null,
  actor_id uuid,
  action text not null,
  entity text not null,
  entity_id text,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index on public.audit_log(merchant_id, created_at desc);

create table public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  merchant_id uuid references public.merchants(id) on delete set null,
  user_id uuid references auth.users(id) on delete set null,
  subject text not null check (length(subject) between 3 and 120),
  body text not null check (length(body) between 3 and 4000),
  status public.ticket_status not null default 'open',
  priority text not null default 'normal' check (priority in ('normal', 'high')),
  created_at timestamptz not null default now()
);

create table public.incidents (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  severity text not null check (severity in ('minor', 'major', 'critical')),
  status text not null default 'investigating' check (status in ('investigating', 'monitoring', 'resolved')),
  details text not null default '',
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);

create table public.promo_codes (
  code text primary key check (code ~ '^[A-Z0-9-]{3,30}$'),
  description text not null default '',
  plan public.plan_code,
  free_days int not null default 0 check (free_days between 0 and 365),
  max_uses int,
  uses int not null default 0,
  valid_until timestamptz,
  active boolean not null default true
);

create table public.ai_usage (
  merchant_id uuid not null references public.merchants(id) on delete cascade,
  month date not null,
  count int not null default 0,
  primary key (merchant_id, month)
);

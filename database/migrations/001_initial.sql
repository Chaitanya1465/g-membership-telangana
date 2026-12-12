create extension if not exists "pgcrypto";

create type user_role as enum ('customer', 'gym-owner', 'admin');
create type city_name as enum ('Hyderabad', 'Warangal');
create type gym_status as enum ('pending', 'approved', 'suspended');
create type subscription_status as enum ('pending', 'active', 'cancelled', 'expired');

create table users (
  id uuid primary key default gen_random_uuid(),
  entra_subject text unique,
  role user_role not null,
  name text not null,
  phone text,
  email text,
  created_at timestamptz not null default now()
);

create table gyms (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references users(id),
  name text not null,
  city city_name not null,
  area text not null,
  status gym_status not null default 'pending',
  facilities jsonb not null default '[]',
  rating numeric(2,1) not null default 0,
  created_at timestamptz not null default now()
);

create table partner_applications (
  id uuid primary key default gen_random_uuid(),
  gym_id uuid not null references gyms(id),
  status text not null default 'pending',
  documents_private_blobs jsonb not null default '[]',
  submitted_at timestamptz not null default now()
);

create table plans (
  id uuid primary key default gen_random_uuid(),
  duration text not null check (duration in ('monthly','quarterly','six-month','yearly')),
  name text not null,
  price_paise bigint not null check (price_paise >= 0),
  city city_name not null,
  active boolean not null default true,
  unique (duration, city)
);

create table subscriptions (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references users(id),
  plan_id uuid not null references plans(id),
  status subscription_status not null default 'pending',
  starts_at timestamptz,
  ends_at timestamptz,
  price_paise bigint not null,
  created_at timestamptz not null default now()
);

create table payments (
  id uuid primary key default gen_random_uuid(),
  subscription_id uuid not null references subscriptions(id),
  provider_reference text,
  provider_event_id text unique,
  status text not null,
  amount_paise bigint not null,
  raw_payload_redacted boolean not null default true,
  created_at timestamptz not null default now()
);

create table visits (
  id uuid primary key default gen_random_uuid(),
  gym_id uuid not null references gyms(id),
  customer_id uuid not null references users(id),
  method text not null check (method in ('qr','manual')),
  checked_in_at timestamptz not null default now(),
  qr_claim_hash text
);

create table audit_events (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references users(id),
  action text not null,
  entity_type text not null,
  entity_id uuid,
  metadata jsonb not null default '{}',
  created_at timestamptz not null default now()
);

create index visits_gym_checked_at_idx on visits(gym_id, checked_in_at desc);
create index subscriptions_customer_status_idx on subscriptions(customer_id, status);

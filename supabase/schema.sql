-- =====================================================================
-- SOO — multi-city delivery platform schema
-- Run in the Supabase SQL editor (or `supabase db reset` with the CLI).
-- Money is stored in minor units (cents) as integers.
-- =====================================================================

create extension if not exists "pgcrypto";

-- ---------- enums -----------------------------------------------------
do $$ begin
  create type app_role as enum ('customer', 'rider', 'merchant', 'admin');
exception when duplicate_object then null; end $$;

do $$ begin
  create type city_status as enum ('active', 'coming_soon');
exception when duplicate_object then null; end $$;

do $$ begin
  create type service_kind as enum ('food', 'grocery', 'shopping', 'courier');
exception when duplicate_object then null; end $$;

do $$ begin
  create type store_kind as enum ('restaurant', 'grocery', 'shop');
exception when duplicate_object then null; end $$;

do $$ begin
  create type order_status as enum (
    'pending', 'confirmed', 'preparing', 'ready_for_pickup',
    'rider_assigned', 'picked_up', 'on_the_way', 'delivered', 'cancelled'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type payment_method as enum ('cash', 'mobile_money', 'card');
exception when duplicate_object then null; end $$;

do $$ begin
  create type payment_status as enum ('pending', 'paid', 'refunded', 'failed');
exception when duplicate_object then null; end $$;

do $$ begin
  create type promo_kind as enum ('percent', 'amount', 'free_delivery');
exception when duplicate_object then null; end $$;

do $$ begin
  create type ticket_status as enum ('open', 'pending', 'resolved');
exception when duplicate_object then null; end $$;

-- ---------- reference data -------------------------------------------
create table if not exists public.cities (
  id            text primary key,
  slug          text not null unique,
  name          text not null,
  country       text not null,
  code          text not null default 'SO',
  currency_code text not null default 'USD',
  currency_symbol text not null default '$',
  timezone      text not null default 'Africa/Mogadishu',
  status        city_status not null default 'coming_soon',
  lat           numeric(9,6),
  lng           numeric(9,6),
  base_fee_cents      integer not null default 100,
  per_km_fee_cents    integer not null default 25,
  min_order_cents     integer not null default 300,
  max_radius_km       integer not null default 12,
  free_delivery_over_cents integer,
  services      service_kind[] not null default '{food,grocery,shopping,courier}',
  supports_courier boolean not null default true,
  launch_note   text,
  created_at    timestamptz not null default now()
);

create table if not exists public.delivery_zones (
  id               text primary key,
  city_id          text not null references public.cities(id) on delete cascade,
  name             text not null,
  fee_cents        integer not null default 100,
  min_order_cents  integer not null default 300,
  eta_minutes      integer not null default 25,
  radius_km        numeric(5,1) not null default 4,
  created_at       timestamptz not null default now()
);
create index if not exists delivery_zones_city_idx on public.delivery_zones(city_id);

create table if not exists public.categories (
  id        text primary key,
  slug      text not null unique,
  name      text not null,
  service   service_kind not null,
  icon      text,
  sort      integer not null default 0,
  created_at timestamptz not null default now()
);

-- ---------- identity --------------------------------------------------
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  role        app_role not null default 'customer',
  full_name   text,
  phone       text,
  city_id     text references public.cities(id),
  avatar_url  text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table if not exists public.merchants (
  id            text primary key,
  owner_id      uuid references public.profiles(id) on delete set null,
  name          text not null,
  phone         text,
  city_id       text not null references public.cities(id),
  commission_pct numeric(5,2) not null default 15,
  status        text not null default 'pending' check (status in ('active','pending','suspended')),
  created_at    timestamptz not null default now()
);

create table if not exists public.stores (
  id              text primary key,
  merchant_id     text references public.merchants(id) on delete cascade,
  city_id         text not null references public.cities(id),
  slug            text not null unique,
  name            text not null,
  tagline         text,
  description     text,
  kind            store_kind not null default 'restaurant',
  service         service_kind not null default 'food',
  image_url       text,
  cover_url       text,
  rating          numeric(3,2) not null default 0,
  reviews_count   integer not null default 0,
  prep_minutes    integer not null default 25,
  delivery_fee_cents integer not null default 100,
  min_order_cents integer not null default 300,
  address         text,
  phone           text,
  is_open         boolean not null default true,
  is_featured     boolean not null default false,
  promo_label     text,
  created_at      timestamptz not null default now()
);
create index if not exists stores_city_idx on public.stores(city_id);

create table if not exists public.products (
  id                text primary key,
  store_id          text not null references public.stores(id) on delete cascade,
  category_id       text references public.categories(id),
  slug              text not null unique,
  name              text not null,
  description       text,
  price_cents       integer not null check (price_cents >= 0),
  compare_at_cents  integer,
  image_url         text,
  unit              text,
  is_available      boolean not null default true,
  is_popular        boolean not null default false,
  created_at        timestamptz not null default now()
);
create index if not exists products_store_idx on public.products(store_id);

create table if not exists public.riders (
  id          text primary key,
  profile_id  uuid references public.profiles(id) on delete set null,
  city_id     text not null references public.cities(id),
  zone_id     text references public.delivery_zones(id),
  vehicle     text not null default 'Motorbike',
  status      text not null default 'offline' check (status in ('online','busy','offline')),
  is_verified boolean not null default false,
  rating      numeric(3,2) not null default 5,
  created_at  timestamptz not null default now()
);

create table if not exists public.addresses (
  id         uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  label      text not null default 'Home',
  line1      text not null,
  district   text,
  city_id    text not null references public.cities(id),
  zone_id    text references public.delivery_zones(id),
  landmark   text,
  phone      text,
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists addresses_profile_idx on public.addresses(profile_id);

-- ---------- orders ----------------------------------------------------
create table if not exists public.orders (
  id                uuid primary key default gen_random_uuid(),
  code              text not null unique,
  customer_id       uuid not null references public.profiles(id) on delete restrict,
  city_id           text not null references public.cities(id),
  store_id          text not null references public.stores(id),
  rider_id          text references public.riders(id),
  zone_id           text references public.delivery_zones(id),
  status            order_status not null default 'pending',
  payment_method    payment_method not null default 'cash',
  payment_status    payment_status not null default 'pending',
  subtotal_cents    integer not null check (subtotal_cents >= 0),
  delivery_fee_cents integer not null default 0 check (delivery_fee_cents >= 0),
  discount_cents    integer not null default 0 check (discount_cents >= 0),
  total_cents       integer not null check (total_cents >= 0),
  currency_code     text not null default 'USD',
  address_text      text not null,
  customer_phone    text,
  note              text,
  promo_code        text,
  eta_minutes       integer not null default 30,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);
create index if not exists orders_customer_idx on public.orders(customer_id);
create index if not exists orders_store_idx on public.orders(store_id);
create index if not exists orders_rider_idx on public.orders(rider_id);
create index if not exists orders_status_idx on public.orders(status);

create table if not exists public.order_items (
  id             uuid primary key default gen_random_uuid(),
  order_id       uuid not null references public.orders(id) on delete cascade,
  product_id     text references public.products(id) on delete set null,
  name_snapshot  text not null,
  price_cents    integer not null check (price_cents >= 0),
  quantity       integer not null check (quantity > 0),
  options_label  text
);
create index if not exists order_items_order_idx on public.order_items(order_id);

create table if not exists public.order_events (
  id         bigserial primary key,
  order_id   uuid not null references public.orders(id) on delete cascade,
  status     order_status not null,
  actor_id   uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

create table if not exists public.deliveries (
  id           uuid primary key default gen_random_uuid(),
  order_id     uuid not null unique references public.orders(id) on delete cascade,
  rider_id     text not null references public.riders(id),
  fee_cents    integer not null default 0,
  tip_cents    integer not null default 0,
  accepted_at  timestamptz,
  picked_up_at timestamptz,
  delivered_at timestamptz,
  created_at   timestamptz not null default now()
);

create table if not exists public.promotions (
  id             uuid primary key default gen_random_uuid(),
  code           text not null unique,
  title          text not null,
  subtitle       text,
  kind           promo_kind not null default 'percent',
  value          integer not null default 0,
  min_order_cents integer not null default 0,
  city_id        text references public.cities(id) on delete cascade,
  service        service_kind,
  funder         text not null default 'platform' check (funder in ('platform','merchant')),
  merchant_id    text references public.merchants(id) on delete cascade,
  expires_at     date,
  is_active      boolean not null default true,
  created_at     timestamptz not null default now()
);

create table if not exists public.payments (
  id          uuid primary key default gen_random_uuid(),
  order_id    uuid not null references public.orders(id) on delete cascade,
  provider    text not null default 'cash',
  status      payment_status not null default 'pending',
  amount_cents integer not null default 0,
  reference   text,
  created_at  timestamptz not null default now()
);

create table if not exists public.refunds (
  id          uuid primary key default gen_random_uuid(),
  order_id    uuid not null references public.orders(id) on delete cascade,
  amount_cents integer not null default 0,
  reason      text,
  status      text not null default 'pending' check (status in ('pending','approved','rejected','completed')),
  created_at  timestamptz not null default now()
);

create table if not exists public.support_tickets (
  id          uuid primary key default gen_random_uuid(),
  order_id    uuid references public.orders(id) on delete set null,
  customer_id uuid references public.profiles(id) on delete set null,
  subject     text not null,
  body        text,
  channel     text not null default 'in_app',
  priority    text not null default 'Medium',
  status      ticket_status not null default 'open',
  created_at  timestamptz not null default now()
);

create table if not exists public.platform_settings (
  id              integer primary key default 1 check (id = 1),
  platform_name   text not null default 'SOO',
  support_email   text,
  support_phone   text,
  default_city_id text references public.cities(id),
  default_commission_pct numeric(5,2) not null default 15,
  cash_enabled    boolean not null default true,
  mobile_money_enabled boolean not null default false,
  card_enabled    boolean not null default false,
  auto_assign     boolean not null default true,
  updated_at      timestamptz not null default now()
);

-- ---------- helpers ---------------------------------------------------
-- security definer + fixed search_path so policies can read profiles
-- without recursing through profiles' own RLS.
create or replace function public.current_role_of() returns app_role
language sql stable security definer set search_path = public as $$
  select coalesce((select role from public.profiles where id = auth.uid()), 'customer'::app_role);
$$;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

create or replace function public.current_merchant_id() returns text
language sql stable security definer set search_path = public as $$
  select id from public.merchants where owner_id = auth.uid() limit 1;
$$;

create or replace function public.current_rider_id() returns text
language sql stable security definer set search_path = public as $$
  select id from public.riders where profile_id = auth.uid() limit 1;
$$;

create or replace function public.owns_store(p_store text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.stores s
    where s.id = p_store and s.merchant_id = public.current_merchant_id()
  );
$$;

create or replace function public.owns_order(p_order uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.orders o
    where o.id = p_order
      and (
        o.customer_id = auth.uid()
        or public.owns_store(o.store_id)
        or o.rider_id = public.current_rider_id()
      )
  );
$$;

-- new auth user -> profile (role is always customer; admins promote explicitly)
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, phone, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data ->> 'phone',
    'customer'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- keep updated_at fresh
create or replace function public.touch_updated_at() returns trigger
language plpgsql as $$
begin new.updated_at = now(); return new; end;
$$;

drop trigger if exists profiles_touch on public.profiles;
create trigger profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();

drop trigger if exists orders_touch on public.orders;
create trigger orders_touch before update on public.orders
  for each row execute function public.touch_updated_at();

-- every status change is recorded
create or replace function public.log_order_status() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if (tg_op = 'UPDATE' and new.status <> old.status) or tg_op = 'INSERT' then
    insert into public.order_events (order_id, status, actor_id)
    values (new.id, new.status, auth.uid());
  end if;
  return new;
end;
$$;

drop trigger if exists orders_status_log on public.orders;
create trigger orders_status_log after insert or update of status on public.orders
  for each row execute function public.log_order_status();

-- orders always belong to the authenticated customer, and money is computed server-side
create or replace function public.guard_order_write() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then
    raise exception 'authentication required';
  end if;
  if tg_op = 'INSERT' then
    new.customer_id := auth.uid();
    new.total_cents := greatest(0, new.subtotal_cents + new.delivery_fee_cents - new.discount_cents);
    new.status := 'pending';
  end if;
  return new;
end;
$$;

drop trigger if exists orders_guard on public.orders;
create trigger orders_guard before insert or update on public.orders
  for each row execute function public.guard_order_write();

-- ---------- row level security ---------------------------------------
alter table public.cities            enable row level security;
alter table public.delivery_zones    enable row level security;
alter table public.categories        enable row level security;
alter table public.profiles          enable row level security;
alter table public.merchants         enable row level security;
alter table public.stores            enable row level security;
alter table public.products          enable row level security;
alter table public.riders            enable row level security;
alter table public.addresses         enable row level security;
alter table public.orders            enable row level security;
alter table public.order_items       enable row level security;
alter table public.order_events      enable row level security;
alter table public.deliveries        enable row level security;
alter table public.promotions        enable row level security;
alter table public.payments          enable row level security;
alter table public.refunds           enable row level security;
alter table public.support_tickets   enable row level security;
alter table public.platform_settings enable row level security;

-- public catalogue: readable, writable by admins only
drop policy if exists cities_read on public.cities;
create policy cities_read on public.cities for select using (true);
drop policy if exists cities_admin on public.cities;
create policy cities_admin on public.cities for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists zones_read on public.delivery_zones;
create policy zones_read on public.delivery_zones for select using (true);
drop policy if exists zones_admin on public.delivery_zones;
create policy zones_admin on public.delivery_zones for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists categories_read on public.categories;
create policy categories_read on public.categories for select using (true);
drop policy if exists categories_admin on public.categories;
create policy categories_admin on public.categories for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists stores_read on public.stores;
create policy stores_read on public.stores for select using (true);
drop policy if exists stores_owner_write on public.stores;
create policy stores_owner_write on public.stores for update
  using (public.is_admin() or merchant_id = public.current_merchant_id())
  with check (public.is_admin() or merchant_id = public.current_merchant_id());
drop policy if exists stores_admin_insert on public.stores;
create policy stores_admin_insert on public.stores for insert with check (public.is_admin());

drop policy if exists products_read on public.products;
create policy products_read on public.products for select using (true);
drop policy if exists products_owner_write on public.products;
create policy products_owner_write on public.products for all
  using (public.is_admin() or public.owns_store(store_id))
  with check (public.is_admin() or public.owns_store(store_id));

drop policy if exists promos_read on public.promotions;
create policy promos_read on public.promotions for select using (is_active or public.is_admin());
drop policy if exists promos_admin on public.promotions;
create policy promos_admin on public.promotions for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists promos_merchant on public.promotions;
create policy promos_merchant on public.promotions for insert
  with check (merchant_id = public.current_merchant_id());

-- profiles: self only, admins everything
drop policy if exists profiles_self_read on public.profiles;
create policy profiles_self_read on public.profiles for select using (id = auth.uid() or public.is_admin());
drop policy if exists profiles_self_update on public.profiles;
create policy profiles_self_update on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());
drop policy if exists profiles_admin_all on public.profiles;
create policy profiles_admin_all on public.profiles for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists merchants_read on public.merchants;
create policy merchants_read on public.merchants for select
  using (status = 'active' or owner_id = auth.uid() or public.is_admin());
drop policy if exists merchants_self_update on public.merchants;
create policy merchants_self_update on public.merchants for update
  using (owner_id = auth.uid() or public.is_admin()) with check (owner_id = auth.uid() or public.is_admin());
drop policy if exists merchants_admin_insert on public.merchants;
create policy merchants_admin_insert on public.merchants for insert with check (public.is_admin() or owner_id = auth.uid());

drop policy if exists riders_read on public.riders;
create policy riders_read on public.riders for select
  using (profile_id = auth.uid() or public.is_admin() or public.current_merchant_id() is not null);
drop policy if exists riders_self_update on public.riders;
create policy riders_self_update on public.riders for update
  using (profile_id = auth.uid() or public.is_admin()) with check (profile_id = auth.uid() or public.is_admin());

drop policy if exists addresses_owner on public.addresses;
create policy addresses_owner on public.addresses for all
  using (profile_id = auth.uid() or public.is_admin())
  with check (profile_id = auth.uid() or public.is_admin());

-- orders: customer sees own, merchant sees own store, rider sees assigned, admin all
drop policy if exists orders_read on public.orders;
create policy orders_read on public.orders for select
  using (
    customer_id = auth.uid()
    or public.owns_store(store_id)
    or rider_id = public.current_rider_id()
    or public.is_admin()
  );

drop policy if exists orders_customer_insert on public.orders;
create policy orders_customer_insert on public.orders for insert
  with check (customer_id = auth.uid());

drop policy if exists orders_update on public.orders;
create policy orders_update on public.orders for update
  using (
    public.is_admin()
    or public.owns_store(store_id)
    or rider_id = public.current_rider_id()
  )
  with check (
    public.is_admin()
    or public.owns_store(store_id)
    or rider_id = public.current_rider_id()
  );

drop policy if exists order_items_read on public.order_items;
create policy order_items_read on public.order_items for select using (public.owns_order(order_id));
drop policy if exists order_items_insert on public.order_items;
create policy order_items_insert on public.order_items for insert
  with check (exists (select 1 from public.orders o where o.id = order_id and o.customer_id = auth.uid()));

drop policy if exists order_events_read on public.order_events;
create policy order_events_read on public.order_events for select using (public.owns_order(order_id));

drop policy if exists deliveries_read on public.deliveries;
create policy deliveries_read on public.deliveries for select
  using (
    rider_id = public.current_rider_id()
    or public.is_admin()
    or exists (select 1 from public.orders o where o.id = order_id and public.owns_store(o.store_id))
  );
drop policy if exists deliveries_rider_write on public.deliveries;
create policy deliveries_rider_write on public.deliveries for update
  using (rider_id = public.current_rider_id() or public.is_admin())
  with check (rider_id = public.current_rider_id() or public.is_admin());

drop policy if exists payments_read on public.payments;
create policy payments_read on public.payments for select using (public.owns_order(order_id));
drop policy if exists refunds_read on public.refunds;
create policy refunds_read on public.refunds for select using (public.owns_order(order_id));
drop policy if exists refunds_admin on public.refunds;
create policy refunds_admin on public.refunds for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists tickets_read on public.support_tickets;
create policy tickets_read on public.support_tickets for select
  using (customer_id = auth.uid() or public.is_admin());
drop policy if exists tickets_insert on public.support_tickets;
create policy tickets_insert on public.support_tickets for insert
  with check (customer_id = auth.uid() or public.is_admin());
drop policy if exists tickets_admin_update on public.support_tickets;
create policy tickets_admin_update on public.support_tickets for update
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists settings_admin on public.platform_settings;
create policy settings_admin on public.platform_settings for all using (public.is_admin()) with check (public.is_admin());

-- ---------- storage ------------------------------------------------
-- Create two buckets in the dashboard (or via CLI), then apply:
--   store-images  (public read, merchant/admin write to own folder)
--   documents     (private, owner read, admin read)
-- insert into storage.buckets (id, name, public) values ('store-images','store-images', true)
--   on conflict (id) do nothing;
-- insert into storage.buckets (id, name, public) values ('documents','documents', false)
--   on conflict (id) do nothing;

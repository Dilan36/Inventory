-- Furniture inventory: core schema, RLS, and realtime setup.
-- Run this once in the Supabase SQL editor (or via `supabase db push`).

create extension if not exists pgcrypto;

create table if not exists categories (
  id uuid primary key default gen_random_uuid(),
  name text unique not null,
  created_at timestamptz not null default now()
);

create table if not exists vendors (
  id uuid primary key default gen_random_uuid(),
  name text unique not null,
  created_at timestamptz not null default now()
);

create table if not exists items (
  id uuid primary key default gen_random_uuid(),
  vendor text not null,
  quantity integer not null default 0,
  image_url text,
  category text not null,
  sku text unique not null,
  description text,
  finish text,
  notes text,
  suggested_sell_price numeric,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists items_set_updated_at on items;
create trigger items_set_updated_at
  before update on items
  for each row
  execute function set_updated_at();

-- Row Level Security: public read-only. All writes go through server-side
-- API routes using the service role key, which bypasses RLS entirely.
alter table categories enable row level security;
alter table vendors enable row level security;
alter table items enable row level security;

create policy "public read categories" on categories
  for select using (true);

create policy "public read vendors" on vendors
  for select using (true);

create policy "public read items" on items
  for select using (true);

-- Realtime: let clients subscribe to stock/item changes.
alter publication supabase_realtime add table items;

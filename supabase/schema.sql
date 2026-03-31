create table if not exists public.app_settings (
  id text primary key,
  name text not null default '',
  phone text not null default '',
  address text not null default '',
  upi_id text not null default '',
  logo text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.bills (
  id text primary key,
  bill_number text not null unique,
  date date not null,
  customer_name text not null default '',
  customer_address text not null default '',
  customer_phone text not null default '',
  subtotal numeric(12,2) not null default 0,
  status text not null check (status in ('paid', 'unpaid')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.bill_items (
  id text primary key,
  bill_id text not null references public.bills(id) on delete cascade,
  description text not null default '',
  quantity numeric(12,2) not null default 0,
  price numeric(12,2) not null default 0,
  total numeric(12,2) not null default 0,
  position integer not null default 0
);

create table if not exists public.quotations (
  id text primary key,
  quote_number text not null unique,
  date date not null,
  customer_name text not null default '',
  customer_address text not null default '',
  customer_phone text not null default '',
  subtotal numeric(12,2) not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.quotation_items (
  id text primary key,
  quotation_id text not null references public.quotations(id) on delete cascade,
  sr_no integer not null default 1,
  description_gujarati text not null default '',
  quantity numeric(12,2) not null default 0,
  price numeric(12,2) not null default 0,
  total numeric(12,2) not null default 0,
  position integer not null default 0
);

create index if not exists bill_items_bill_id_idx on public.bill_items (bill_id, position);
create index if not exists quotation_items_quotation_id_idx on public.quotation_items (quotation_id, position);

alter table public.app_settings enable row level security;
alter table public.bills enable row level security;
alter table public.bill_items enable row level security;
alter table public.quotations enable row level security;
alter table public.quotation_items enable row level security;

drop policy if exists "public access app_settings" on public.app_settings;
create policy "public access app_settings"
on public.app_settings
for all
using (true)
with check (true);

drop policy if exists "public access bills" on public.bills;
create policy "public access bills"
on public.bills
for all
using (true)
with check (true);

drop policy if exists "public access bill_items" on public.bill_items;
create policy "public access bill_items"
on public.bill_items
for all
using (true)
with check (true);

drop policy if exists "public access quotations" on public.quotations;
create policy "public access quotations"
on public.quotations
for all
using (true)
with check (true);

drop policy if exists "public access quotation_items" on public.quotation_items;
create policy "public access quotation_items"
on public.quotation_items
for all
using (true)
with check (true);

insert into public.app_settings (id)
values ('default')
on conflict (id) do nothing;

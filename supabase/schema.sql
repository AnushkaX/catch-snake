-- ============================================================
-- SnakeCatch — Supabase PostgreSQL Schema
-- Run this in Supabase SQL Editor: https://supabase.com/dashboard
-- ============================================================
--
-- IMPORTANT — Before running this SQL:
--
--   1. Go to Supabase Dashboard → Authentication → Providers → Email
--   2. Turn OFF "Confirm email" (toggle it to disabled)
--
--   This allows catchers to register and immediately appear in the
--   directory without waiting for an email confirmation link.
--   You can re-enable it later once you add a proper email flow.
--
-- ============================================================

-- Enable UUID generation (already available in Supabase by default)
create extension if not exists "uuid-ossp";


-- ============================================================
-- TABLE: catchers
-- ============================================================
create table public.catchers (
  id               uuid        default gen_random_uuid() primary key,
  user_id          uuid        references auth.users(id) on delete cascade not null,

  -- Personal info
  name             text        not null check (char_length(name) >= 2 and char_length(name) <= 100),
  phone            text        not null check (char_length(phone) >= 7 and char_length(phone) <= 20),

  -- Location
  city             text        not null check (char_length(city) >= 1 and char_length(city) <= 1000),
  district         text        not null,
  province         text        not null,

  -- Experience & charges
  experience_years integer     not null default 0 check (experience_years >= 0 and experience_years <= 50),
  charge_type      text        not null check (charge_type in ('free', 'paid')),
  charge_amount    numeric(10, 2) check (
                     (charge_type = 'free' and charge_amount is null) or
                     (charge_type = 'paid' and charge_amount > 0)
                   ),

  -- Metadata
  bio              text        check (char_length(bio) <= 300),
  is_available     boolean     not null default true,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),

  -- Prevent duplicate profiles per user
  unique (user_id)
);

-- Useful indexes for search and filter queries
create index catchers_district_idx    on public.catchers (district);
create index catchers_city_idx        on public.catchers (city);
create index catchers_province_idx    on public.catchers (province);
create index catchers_charge_type_idx on public.catchers (charge_type);
create index catchers_charge_amt_idx  on public.catchers (charge_amount);
create index catchers_available_idx   on public.catchers (is_available);
create index catchers_user_id_idx     on public.catchers (user_id);


-- ============================================================
-- TRIGGER: auto-update `updated_at` on row changes
-- ============================================================
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger catchers_updated_at
  before update on public.catchers
  for each row
  execute function public.handle_updated_at();


-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- Anyone can read all catchers (public directory).
-- Only the owner can insert / update / delete their own row.
-- ============================================================
alter table public.catchers enable row level security;

-- Public read
create policy "Public: anyone can view catchers"
  on public.catchers
  for select
  using (true);

-- Authenticated insert (one profile per user enforced by unique constraint)
create policy "Owner: insert own profile"
  on public.catchers
  for insert
  with check (auth.uid() = user_id);

-- Authenticated update (own row only)
create policy "Owner: update own profile"
  on public.catchers
  for update
  using (auth.uid() = user_id);

-- Authenticated delete (own row only)
create policy "Owner: delete own profile"
  on public.catchers
  for delete
  using (auth.uid() = user_id);


-- ============================================================
-- OPTIONAL: Full-text search index on name + city + district
-- Useful if you add server-side search later.
-- ============================================================
alter table public.catchers
  add column if not exists search_vector tsvector
    generated always as (
      to_tsvector('simple',
        coalesce(name, '') || ' ' ||
        coalesce(city, '') || ' ' ||
        coalesce(district, '') || ' ' ||
        coalesce(province, '')
      )
    ) stored;

create index catchers_search_idx on public.catchers using gin (search_vector);


-- ============================================================
-- SAMPLE DATA (optional — remove before production)
-- Uncomment the block below to seed a few test entries.
-- These require real auth.users rows; for testing, create
-- accounts first via Supabase Auth, then adjust user_id values.
-- ============================================================

/*
insert into public.catchers
  (user_id, name, phone, city, district, province, experience_years, charge_type, charge_amount, bio, is_available)
values
  (
    '00000000-0000-0000-0000-000000000001',
    'Kasun Perera', '+94 77 123 4567',
    'Nugegoda', 'Colombo', 'Western Province',
    8, 'free', null,
    'Experienced catcher covering entire Colombo district. Available 24/7.',
    true
  ),
  (
    '00000000-0000-0000-0000-000000000002',
    'Nimal Fernando', '+94 71 987 6543',
    'Kandy', 'Kandy', 'Central Province',
    12, 'paid', 2500,
    'Specialist in venomous species. Certified wildlife handler.',
    true
  ),
  (
    '00000000-0000-0000-0000-000000000003',
    'Amali Silva', '+94 76 555 1234',
    'Galle', 'Galle', 'Southern Province',
    5, 'free', null,
    null,
    true
  );
*/

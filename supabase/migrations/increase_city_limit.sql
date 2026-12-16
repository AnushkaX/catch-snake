-- Allow catchers to list many more cities/towns (stored comma-separated).
-- Run this in the Supabase SQL Editor on an existing database.
alter table public.catchers
  drop constraint if exists catchers_city_check;

alter table public.catchers
  add constraint catchers_city_check
  check (char_length(city) >= 1 and char_length(city) <= 1000);

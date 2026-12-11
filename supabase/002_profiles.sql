-- HEAL accounts: one profile per signed-in person.
-- Run in Supabase: SQL Editor -> New query -> paste -> Run. Safe to run once.
--
-- Sign-in itself is handled by Supabase Auth (phone or email one-time codes).
-- This table holds what HEAL needs to know about each account.
-- Phone and email are copied from the verified sign-in, never typed by the browser.

create table if not exists public.profiles (
  id                  uuid primary key references auth.users (id) on delete cascade,
  role                text not null check (role in ('patient','doctor','hospital','pharmacy','lab','hmo','responder')),
  full_name           text not null check (char_length(full_name) between 2 and 120),
  phone               text,
  email               text,
  state               text not null check (state in ('Enugu','Akwa Ibom','Another state')),
  facility            text check (facility is null or char_length(facility) between 2 and 160),
  contact_consent     boolean not null default false,
  accepted_terms      boolean not null check (accepted_terms),
  verification_status text not null default 'pending'
                      check (verification_status in ('not_required','pending','verified','rejected')),
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),
  -- Organisations must name their facility; patients and doctors may leave it empty.
  constraint facility_required check (role in ('patient','doctor') or facility is not null)
);

-- Fill in the trusted fields on insert, and keep updated_at current.
create or replace function public.profiles_before_write()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  u auth.users%rowtype;
begin
  if tg_op = 'INSERT' then
    select * into u from auth.users where id = new.id;
    new.phone := case when u.phone is null or u.phone = '' then null
                      when left(u.phone, 1) = '+' then u.phone
                      else '+' || u.phone end;
    new.email := nullif(u.email, '');
    -- Patients need no checks; every provider starts "pending" until HEAL verifies their licence.
    new.verification_status := case when new.role = 'patient' then 'not_required' else 'pending' end;
    new.created_at := now();
  else
    -- Role, contact details and verification can't be changed from the browser.
    new.role := old.role;
    new.phone := old.phone;
    new.email := old.email;
    new.verification_status := old.verification_status;
    new.created_at := old.created_at;
  end if;
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists profiles_before_write on public.profiles;
create trigger profiles_before_write
  before insert or update on public.profiles
  for each row execute function public.profiles_before_write();

-- Row-level security: people can only see and edit their own profile.
alter table public.profiles enable row level security;

revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant insert (id, role, full_name, state, facility, contact_consent, accepted_terms) on public.profiles to authenticated;
grant update (full_name, state, facility, contact_consent) on public.profiles to authenticated;

drop policy if exists "Read own profile" on public.profiles;
create policy "Read own profile" on public.profiles
  for select to authenticated using (id = (select auth.uid()));

drop policy if exists "Create own profile" on public.profiles;
create policy "Create own profile" on public.profiles
  for insert to authenticated with check (id = (select auth.uid()));

drop policy if exists "Update own profile" on public.profiles;
create policy "Update own profile" on public.profiles
  for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- No delete policy: deleting the sign-in account (auth.users) removes the profile too.

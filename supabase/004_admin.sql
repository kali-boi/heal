-- HEAL admins: see every member, verify providers, and preview every dashboard.
-- Run in Supabase: SQL Editor -> New query -> paste -> Run. Needs 002 and 003 first.
--
-- Admins can read members' account details (name, role, facility, contact, status)
-- but never patients' clinical records: there is no admin policy on patients,
-- health_items, access_grants or access_log.
--
-- To make someone an admin, they first sign up on the site, then you run
-- (with their email):
--
--   insert into public.admins (user_id)
--   select id from auth.users where email = 'person@example.com';
--
-- Admin rights can only be given or removed here in the SQL Editor, never from the app.

create table if not exists public.admins (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.admins enable row level security;
revoke all on public.admins from anon, authenticated;

-- True when the signed-in person is an admin. Used by policies and the app.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- Admins can read every profile (account details only).
drop policy if exists "Admins read all profiles" on public.profiles;
create policy "Admins read all profiles" on public.profiles
  for select to authenticated using ((select public.is_admin()));

-- ---------------------------------------------------------------------------
-- Verification: only through admin_set_verification(), which checks the caller
-- is an admin and records the decision.
-- ---------------------------------------------------------------------------
create table if not exists public.admin_actions (
  id          uuid primary key default gen_random_uuid(),
  admin_id    uuid references auth.users (id) on delete set null,
  target_id   uuid references public.profiles (id) on delete cascade,
  action      text not null,
  note        text check (note is null or char_length(note) <= 500),
  created_at  timestamptz not null default now()
);

create index if not exists admin_actions_target on public.admin_actions (target_id, created_at desc);

alter table public.admin_actions enable row level security;
revoke all on public.admin_actions from anon, authenticated;
grant select on public.admin_actions to authenticated;

drop policy if exists "Admins read actions" on public.admin_actions;
create policy "Admins read actions" on public.admin_actions
  for select to authenticated using ((select public.is_admin()));

-- Let the profile trigger accept a verification change only when this function asks.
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
    new.verification_status := case when new.role = 'patient' then 'not_required' else 'pending' end;
    new.created_at := now();
  else
    new.role := old.role;
    new.phone := old.phone;
    new.email := old.email;
    if coalesce(current_setting('heal.admin_verifying', true), '') <> 'on' then
      new.verification_status := old.verification_status;
    end if;
    new.created_at := old.created_at;
  end if;
  new.updated_at := now();
  return new;
end;
$$;

create or replace function public.admin_set_verification(target uuid, new_status text, note text default null)
returns public.profiles
language plpgsql
security definer
set search_path = ''
as $$
declare
  result public.profiles;
begin
  if not public.is_admin() then
    raise exception 'Only HEAL admins can do this' using errcode = '42501';
  end if;
  if new_status not in ('pending','verified','rejected') then
    raise exception 'Unknown status';
  end if;
  perform set_config('heal.admin_verifying', 'on', true);
  update public.profiles
     set verification_status = new_status
   where id = target and role <> 'patient'
  returning * into result;
  perform set_config('heal.admin_verifying', 'off', true);
  if result.id is null then
    raise exception 'No provider account with that id';
  end if;
  insert into public.admin_actions (admin_id, target_id, action, note)
  values (auth.uid(), target, 'set_verification:' || new_status, nullif(trim(note), ''));
  return result;
end;
$$;

revoke all on function public.admin_set_verification(uuid, text, text) from public, anon;
grant execute on function public.admin_set_verification(uuid, text, text) to authenticated;

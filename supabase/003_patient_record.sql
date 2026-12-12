-- HEAL patient record: HEAL ID, health items, emergency card, consent and access log.
-- Run in Supabase: SQL Editor -> New query -> paste -> Run. Needs 002_profiles.sql first.
--
-- Patients can read their whole record and edit what they added themselves.
-- Items added by doctors, pharmacies or labs (later) can't be changed by the patient.

-- ---------------------------------------------------------------------------
-- HEAL ID: "HL" + 10 digits. The last digit is a Luhn check digit, so a
-- mistyped ID is caught before it's looked up.
-- ---------------------------------------------------------------------------
create or replace function public.new_heal_id()
returns text
language plpgsql
volatile
set search_path = ''
as $$
declare
  body text;
  candidate text;
  total int;
  d int;
  i int;
begin
  loop
    body := '';
    for i in 1..9 loop
      body := body || floor(random() * 10)::int::text;
    end loop;
    if left(body, 1) = '0' then continue; end if;
    -- Luhn check digit over the 9 digits.
    total := 0;
    for i in 1..9 loop
      d := substr(body, 10 - i, 1)::int;
      if i % 2 = 1 then d := d * 2; if d > 9 then d := d - 9; end if; end if;
      total := total + d;
    end loop;
    candidate := 'HL' || body || ((10 - total % 10) % 10)::text;
    exit when not exists (select 1 from public.patients where heal_id = candidate);
  end loop;
  return candidate;
end;
$$;

-- ---------------------------------------------------------------------------
-- patients: one row per patient profile, made automatically.
-- ---------------------------------------------------------------------------
create table if not exists public.patients (
  id                 uuid primary key references public.profiles (id) on delete cascade,
  heal_id            text not null unique check (heal_id ~ '^HL[1-9][0-9]{9}$'),
  date_of_birth      date check (date_of_birth is null or date_of_birth between '1900-01-01' and current_date),
  sex                text check (sex in ('female','male')),
  language           text not null default 'English' check (language in ('English','Pidgin','Igbo','Ibibio','Hausa','Yoruba')),
  blood_group        text check (blood_group in ('A+','A-','B+','B-','AB+','AB-','O+','O-')),
  genotype           text check (genotype in ('AA','AS','AC','SS','SC','CC')),
  ec_name            text check (ec_name is null or char_length(ec_name) between 2 and 120),
  ec_phone           text check (ec_phone is null or ec_phone ~ '^\+?[0-9 ()-]{7,20}$'),
  ec_relation        text check (ec_relation is null or char_length(ec_relation) <= 60),
  -- What a verified emergency responder may see without asking.
  show_blood_group   boolean not null default true,
  show_allergies     boolean not null default true,
  show_conditions    boolean not null default true,
  show_medications   boolean not null default true,
  show_contact       boolean not null default true,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

create or replace function public.patients_before_write()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'UPDATE' then
    new.id := old.id;
    new.heal_id := old.heal_id;       -- a HEAL ID is for life
    new.created_at := old.created_at;
  end if;
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists patients_before_write on public.patients;
create trigger patients_before_write
  before insert or update on public.patients
  for each row execute function public.patients_before_write();

-- Make the patient row (and HEAL ID) as soon as a patient profile exists.
create or replace function public.profiles_make_patient()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.role = 'patient' then
    insert into public.patients (id, heal_id) values (new.id, public.new_heal_id())
    on conflict (id) do nothing;
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_make_patient on public.profiles;
create trigger profiles_make_patient
  after insert on public.profiles
  for each row execute function public.profiles_make_patient();

-- Patients who signed up before this file was run.
insert into public.patients (id, heal_id)
select p.id, public.new_heal_id()
from public.profiles p
where p.role = 'patient' and not exists (select 1 from public.patients x where x.id = p.id);

alter table public.patients enable row level security;
revoke all on public.patients from anon, authenticated;
grant select on public.patients to authenticated;
grant update (date_of_birth, sex, language, blood_group, genotype, ec_name, ec_phone, ec_relation,
              show_blood_group, show_allergies, show_conditions, show_medications, show_contact)
  on public.patients to authenticated;

drop policy if exists "Patient reads own row" on public.patients;
create policy "Patient reads own row" on public.patients
  for select to authenticated using (id = (select auth.uid()));

drop policy if exists "Patient updates own row" on public.patients;
create policy "Patient updates own row" on public.patients
  for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- ---------------------------------------------------------------------------
-- health_items: allergies, conditions, medicines and notes.
-- Every item says who added it and when.
-- ---------------------------------------------------------------------------
create table if not exists public.health_items (
  id             uuid primary key default gen_random_uuid(),
  patient_id     uuid not null references public.patients (id) on delete cascade,
  kind           text not null check (kind in ('allergy','condition','medication','note')),
  title          text not null check (char_length(title) between 2 and 120),
  detail         text check (detail is null or char_length(detail) <= 1000),
  severity       text check (severity in ('mild','moderate','severe')),
  status         text not null default 'active' check (status in ('active','past')),
  source         text not null default 'patient' check (source in ('patient','provider')),
  added_by       uuid references public.profiles (id) on delete set null,
  added_by_name  text,
  facility       text,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create index if not exists health_items_patient on public.health_items (patient_id, kind, created_at desc);

create or replace function public.health_items_before_write()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    -- A patient adding to their own record: mark it as patient-added.
    if new.patient_id = auth.uid() then
      new.source := 'patient';
      new.added_by := auth.uid();
      new.added_by_name := (select full_name from public.profiles where id = auth.uid());
      new.facility := null;
    end if;
    new.created_at := now();
  else
    new.patient_id := old.patient_id;
    new.kind := old.kind;
    new.source := old.source;
    new.added_by := old.added_by;
    new.added_by_name := old.added_by_name;
    new.facility := old.facility;
    new.created_at := old.created_at;
  end if;
  if new.kind <> 'allergy' then new.severity := null; end if;
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists health_items_before_write on public.health_items;
create trigger health_items_before_write
  before insert or update on public.health_items
  for each row execute function public.health_items_before_write();

alter table public.health_items enable row level security;
revoke all on public.health_items from anon, authenticated;
grant select, delete on public.health_items to authenticated;
grant insert (patient_id, kind, title, detail, severity, status) on public.health_items to authenticated;
grant update (title, detail, severity, status) on public.health_items to authenticated;

drop policy if exists "Patient reads own items" on public.health_items;
create policy "Patient reads own items" on public.health_items
  for select to authenticated using (patient_id = (select auth.uid()));

drop policy if exists "Patient adds own items" on public.health_items;
create policy "Patient adds own items" on public.health_items
  for insert to authenticated with check (patient_id = (select auth.uid()));

drop policy if exists "Patient edits own patient-added items" on public.health_items;
create policy "Patient edits own patient-added items" on public.health_items
  for update to authenticated
  using (patient_id = (select auth.uid()) and source = 'patient')
  with check (patient_id = (select auth.uid()) and source = 'patient');

drop policy if exists "Patient deletes own patient-added items" on public.health_items;
create policy "Patient deletes own patient-added items" on public.health_items
  for delete to authenticated using (patient_id = (select auth.uid()) and source = 'patient');

-- ---------------------------------------------------------------------------
-- access_grants: who asked to see the record, and the patient's answer.
-- Providers will create requests in a later step; patients answer them here.
-- ---------------------------------------------------------------------------
create table if not exists public.access_grants (
  id            uuid primary key default gen_random_uuid(),
  patient_id    uuid not null references public.patients (id) on delete cascade,
  grantee_id    uuid references public.profiles (id) on delete set null,
  grantee_name  text not null,
  grantee_role  text not null,
  facility      text,
  reason        text,
  scope         text not null default 'visit' check (scope in ('visit','until_removed')),
  status        text not null default 'pending' check (status in ('pending','active','declined','removed','expired')),
  requested_at  timestamptz not null default now(),
  decided_at    timestamptz,
  expires_at    timestamptz
);

create index if not exists access_grants_patient on public.access_grants (patient_id, status, requested_at desc);

-- Patients can only move a request forward: approve or decline a pending one, or remove an active one.
create or replace function public.access_grants_patient_update()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if not (
    (old.status = 'pending' and new.status in ('active','declined')) or
    (old.status = 'active' and new.status = 'removed')
  ) then
    raise exception 'That change is not allowed';
  end if;
  if old.status = 'pending' and new.status = 'active' then
    new.scope := coalesce(new.scope, old.scope);
    new.expires_at := case when new.scope = 'visit' then now() + interval '24 hours' else null end;
  else
    new.scope := old.scope;
    new.expires_at := old.expires_at;
  end if;
  new.id := old.id; new.patient_id := old.patient_id; new.grantee_id := old.grantee_id;
  new.grantee_name := old.grantee_name; new.grantee_role := old.grantee_role;
  new.facility := old.facility; new.reason := old.reason; new.requested_at := old.requested_at;
  new.decided_at := now();
  return new;
end;
$$;

drop trigger if exists access_grants_patient_update on public.access_grants;
create trigger access_grants_patient_update
  before update on public.access_grants
  for each row execute function public.access_grants_patient_update();

alter table public.access_grants enable row level security;
revoke all on public.access_grants from anon, authenticated;
grant select on public.access_grants to authenticated;
grant update (status, scope) on public.access_grants to authenticated;

drop policy if exists "Patient reads own grants" on public.access_grants;
create policy "Patient reads own grants" on public.access_grants
  for select to authenticated using (patient_id = (select auth.uid()));

drop policy if exists "Patient answers own grants" on public.access_grants;
create policy "Patient answers own grants" on public.access_grants
  for update to authenticated using (patient_id = (select auth.uid())) with check (patient_id = (select auth.uid()));

-- ---------------------------------------------------------------------------
-- access_log: every look at a record, including emergency looks.
-- Written by the system when providers or responders open a record (later).
-- Patients can read their own log; nobody can edit or delete it from the app.
-- ---------------------------------------------------------------------------
create table if not exists public.access_log (
  id           uuid primary key default gen_random_uuid(),
  patient_id   uuid not null references public.patients (id) on delete cascade,
  viewer_id    uuid references public.profiles (id) on delete set null,
  viewer_name  text not null,
  viewer_role  text not null,
  facility     text,
  kind         text not null default 'record' check (kind in ('record','emergency')),
  viewed_at    timestamptz not null default now()
);

create index if not exists access_log_patient on public.access_log (patient_id, viewed_at desc);

alter table public.access_log enable row level security;
revoke all on public.access_log from anon, authenticated;
grant select on public.access_log to authenticated;

drop policy if exists "Patient reads own log" on public.access_log;
create policy "Patient reads own log" on public.access_log
  for select to authenticated using (patient_id = (select auth.uid()));

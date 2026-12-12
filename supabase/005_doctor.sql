-- HEAL doctor app: find a patient, ask for access, open the record, write notes, prescribe.
-- Run in Supabase: SQL Editor -> New query -> paste -> Run. Needs 002, 003 and 004 first.
--
-- Doctors never read patient tables directly. Everything goes through the functions
-- below, which check that:
--   * the caller is a doctor HEAL has verified, and
--   * the patient has approved access that hasn't ended.
-- Every time a doctor opens a record, it's written to the patient's access log.

-- ---------------------------------------------------------------------------
-- Prescriptions
-- ---------------------------------------------------------------------------
create table if not exists public.prescriptions (
  id               uuid primary key default gen_random_uuid(),
  patient_id       uuid not null references public.patients (id) on delete cascade,
  prescriber_id    uuid references public.profiles (id) on delete set null,
  prescriber_name  text not null,
  facility         text,
  medicine         text not null check (char_length(medicine) between 2 and 120),
  dose             text check (dose is null or char_length(dose) <= 120),
  frequency        text check (frequency is null or char_length(frequency) <= 120),
  duration         text check (duration is null or char_length(duration) <= 60),
  instructions     text check (instructions is null or char_length(instructions) <= 500),
  status           text not null default 'sent' check (status in ('sent','dispensed','not_in_stock','cancelled')),
  created_at       timestamptz not null default now()
);

create index if not exists prescriptions_patient on public.prescriptions (patient_id, created_at desc);

alter table public.prescriptions enable row level security;
revoke all on public.prescriptions from anon, authenticated;
grant select on public.prescriptions to authenticated;

drop policy if exists "Patient reads own prescriptions" on public.prescriptions;
create policy "Patient reads own prescriptions" on public.prescriptions
  for select to authenticated using (patient_id = (select auth.uid()));

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------

-- The signed-in doctor's profile, if HEAL has verified them. Otherwise an error.
create or replace function public.verified_doctor()
returns public.profiles
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  d public.profiles;
begin
  select * into d from public.profiles where id = auth.uid();
  if d.id is null or d.role <> 'doctor' then
    raise exception 'Only doctors can do this' using errcode = '42501';
  end if;
  if d.verification_status <> 'verified' then
    raise exception 'HEAL has not verified your account yet' using errcode = '42501';
  end if;
  return d;
end;
$$;

-- Has this patient given the signed-in user access that's still running?
create or replace function public.has_record_access(p uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.access_grants g
    where g.patient_id = p and g.grantee_id = auth.uid() and g.status = 'active'
      and (g.expires_at is null or g.expires_at > now())
  );
$$;

-- "Ngozi Okafor" or "Dr Ngozi Okafor" -> "Dr. Ngozi Okafor"
create or replace function public.doctor_label(n text)
returns text
language sql
immutable
as $$ select 'Dr. ' || regexp_replace(trim(n), '^dr\.?\s+', '', 'i') $$;

-- Patient age in years, from date of birth.
create or replace function public.age_years(dob date)
returns int
language sql
immutable
as $$ select case when dob is null then null else extract(year from age(dob))::int end $$;

-- ---------------------------------------------------------------------------
-- Find a patient: by HEAL ID (spaces and case ignored) or phone number.
-- Before access, a doctor sees only the name, HEAL ID, age and sex.
-- ---------------------------------------------------------------------------
create or replace function public.find_patient(q text)
returns table (
  patient_id uuid, full_name text, heal_id text, age int, sex text,
  access text, expires_at timestamptz
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  me public.profiles := public.verified_doctor();
  id_q text := upper(regexp_replace(coalesce(q, ''), '[^0-9A-Za-z]', '', 'g'));
  digits text := regexp_replace(coalesce(q, ''), '[^0-9]', '', 'g');
  phone_q text;
begin
  if left(id_q, 2) <> 'HL' and length(digits) = 10 and left(digits, 1) <> '0' then
    id_q := 'HL' || digits;  -- typed without the HL
  end if;
  phone_q := case
    when digits ~ '^0[789][01][0-9]{8}$' then '+234' || substr(digits, 2)
    when digits ~ '^234[789][01][0-9]{8}$' then '+' || digits
    when digits ~ '^[789][01][0-9]{8}$' then '+234' || digits
    else null end;

  return query
  select pt.id, pr.full_name, pt.heal_id, public.age_years(pt.date_of_birth), pt.sex,
         coalesce((
           select case
             when g.status = 'active' and (g.expires_at is null or g.expires_at > now()) then 'active'
             when g.status = 'pending' then 'pending'
             else 'none' end
           from public.access_grants g
           where g.patient_id = pt.id and g.grantee_id = me.id
           order by g.requested_at desc limit 1
         ), 'none'),
         (select g.expires_at from public.access_grants g
           where g.patient_id = pt.id and g.grantee_id = me.id and g.status = 'active'
           order by g.requested_at desc limit 1)
  from public.patients pt
  join public.profiles pr on pr.id = pt.id
  where (id_q ~ '^HL[0-9]{10}$' and pt.heal_id = id_q)
     or (phone_q is not null and pr.phone = phone_q)
  limit 5;
end;
$$;

-- ---------------------------------------------------------------------------
-- Ask a patient for access. The patient answers in their app.
-- ---------------------------------------------------------------------------
create or replace function public.request_record_access(p uuid, why text default null)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  me public.profiles := public.verified_doctor();
  existing uuid;
  new_id uuid;
begin
  if not exists (select 1 from public.patients where id = p) then
    raise exception 'No patient with that id';
  end if;
  if public.has_record_access(p) then
    raise exception 'You already have access';
  end if;
  select id into existing from public.access_grants
   where patient_id = p and grantee_id = me.id and status = 'pending';
  if existing is not null then
    return existing;  -- don't send the same request twice
  end if;
  insert into public.access_grants (patient_id, grantee_id, grantee_name, grantee_role, facility, reason)
  values (p, me.id, public.doctor_label(me.full_name), 'doctor', me.facility, nullif(left(trim(why), 200), ''))
  returning id into new_id;
  return new_id;
end;
$$;

-- ---------------------------------------------------------------------------
-- The doctor's patients: every request they've made, newest first.
-- ---------------------------------------------------------------------------
create or replace function public.my_patients()
returns table (
  grant_id uuid, patient_id uuid, full_name text, heal_id text, age int, sex text,
  status text, scope text, requested_at timestamptz, decided_at timestamptz, expires_at timestamptz
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  me public.profiles;
begin
  select * into me from public.profiles where id = auth.uid() and role = 'doctor';
  if me.id is null then
    raise exception 'Only doctors can do this' using errcode = '42501';
  end if;
  return query
  select g.id, g.patient_id, pr.full_name, pt.heal_id, public.age_years(pt.date_of_birth), pt.sex,
         case when g.status = 'active' and g.expires_at is not null and g.expires_at <= now() then 'expired' else g.status end,
         g.scope, g.requested_at, g.decided_at, g.expires_at
  from public.access_grants g
  join public.patients pt on pt.id = g.patient_id
  join public.profiles pr on pr.id = g.patient_id
  where g.grantee_id = me.id
  order by g.requested_at desc;
end;
$$;

-- ---------------------------------------------------------------------------
-- Open a record. Needs active access. Logs the look (once per 30 minutes per doctor).
-- ---------------------------------------------------------------------------
create or replace function public.open_patient_record(p uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  me public.profiles := public.verified_doctor();
  result jsonb;
begin
  if not public.has_record_access(p) then
    raise exception 'The patient has not given you access' using errcode = '42501';
  end if;

  if not exists (
    select 1 from public.access_log
     where patient_id = p and viewer_id = me.id and viewed_at > now() - interval '30 minutes'
  ) then
    insert into public.access_log (patient_id, viewer_id, viewer_name, viewer_role, facility, kind)
    values (p, me.id, public.doctor_label(me.full_name), 'doctor', me.facility, 'record');
  end if;

  select jsonb_build_object(
    'patient', jsonb_build_object(
      'id', pt.id, 'full_name', pr.full_name, 'heal_id', pt.heal_id,
      'date_of_birth', pt.date_of_birth, 'age', public.age_years(pt.date_of_birth), 'sex', pt.sex,
      'blood_group', pt.blood_group, 'genotype', pt.genotype, 'state', pr.state,
      'ec_name', pt.ec_name, 'ec_phone', pt.ec_phone, 'ec_relation', pt.ec_relation
    ),
    'items', coalesce((
      select jsonb_agg(to_jsonb(i) - 'patient_id' - 'added_by' order by i.created_at desc)
      from public.health_items i where i.patient_id = p
    ), '[]'::jsonb),
    'prescriptions', coalesce((
      select jsonb_agg(to_jsonb(rx) - 'patient_id' - 'prescriber_id' order by rx.created_at desc)
      from public.prescriptions rx where rx.patient_id = p
    ), '[]'::jsonb),
    'access', (
      select jsonb_build_object('scope', g.scope, 'expires_at', g.expires_at)
      from public.access_grants g
      where g.patient_id = p and g.grantee_id = me.id and g.status = 'active'
      order by g.requested_at desc limit 1
    )
  ) into result
  from public.patients pt join public.profiles pr on pr.id = pt.id
  where pt.id = p;

  return result;
end;
$$;

-- ---------------------------------------------------------------------------
-- Write to the record. Needs active access. Marked as from this doctor.
-- ---------------------------------------------------------------------------
create or replace function public.add_clinical_item(p uuid, item_kind text, item_title text, item_detail text default null, item_severity text default null)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  me public.profiles := public.verified_doctor();
  new_id uuid;
begin
  if not public.has_record_access(p) then
    raise exception 'The patient has not given you access' using errcode = '42501';
  end if;
  if item_kind not in ('allergy','condition','note') then
    raise exception 'Unknown kind';
  end if;
  perform set_config('heal.provider_writing', 'on', true);
  insert into public.health_items (patient_id, kind, title, detail, severity, source, added_by, added_by_name, facility)
  values (p, item_kind, trim(item_title), nullif(trim(item_detail), ''),
          case when item_kind = 'allergy' then item_severity else null end,
          'provider', me.id, public.doctor_label(me.full_name), me.facility)
  returning id into new_id;
  perform set_config('heal.provider_writing', 'off', true);
  return new_id;
end;
$$;

create or replace function public.prescribe(p uuid, rx_medicine text, rx_dose text default null, rx_frequency text default null,
                                            rx_duration text default null, rx_instructions text default null)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  me public.profiles := public.verified_doctor();
  new_id uuid;
  how text;
begin
  if not public.has_record_access(p) then
    raise exception 'The patient has not given you access' using errcode = '42501';
  end if;
  insert into public.prescriptions (patient_id, prescriber_id, prescriber_name, facility, medicine, dose, frequency, duration, instructions)
  values (p, me.id, public.doctor_label(me.full_name), me.facility, trim(rx_medicine), nullif(trim(rx_dose), ''),
          nullif(trim(rx_frequency), ''), nullif(trim(rx_duration), ''), nullif(trim(rx_instructions), ''))
  returning id into new_id;

  -- Also list it under the patient's current medicines.
  how := concat_ws(', ', nullif(trim(rx_dose), ''), nullif(trim(rx_frequency), ''), nullif(trim(rx_duration), ''));
  perform set_config('heal.provider_writing', 'on', true);
  insert into public.health_items (patient_id, kind, title, detail, source, added_by, added_by_name, facility)
  values (p, 'medication', trim(rx_medicine), nullif(how, ''), 'provider', me.id, public.doctor_label(me.full_name), me.facility);
  perform set_config('heal.provider_writing', 'off', true);
  return new_id;
end;
$$;

-- Keep provider-written items as written: the patient trigger only overrides
-- source and author for the patient's own inserts.
create or replace function public.health_items_before_write()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    if coalesce(current_setting('heal.provider_writing', true), '') <> 'on' then
      -- Inserts from the app: only patients, into their own record.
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

-- Who may call what.
revoke all on function public.verified_doctor() from public, anon;
revoke all on function public.has_record_access(uuid) from public, anon;
revoke all on function public.find_patient(text) from public, anon;
revoke all on function public.request_record_access(uuid, text) from public, anon;
revoke all on function public.my_patients() from public, anon;
revoke all on function public.open_patient_record(uuid) from public, anon;
revoke all on function public.add_clinical_item(uuid, text, text, text, text) from public, anon;
revoke all on function public.prescribe(uuid, text, text, text, text, text) from public, anon;

grant execute on function public.find_patient(text) to authenticated;
grant execute on function public.request_record_access(uuid, text) to authenticated;
grant execute on function public.my_patients() to authenticated;
grant execute on function public.open_patient_record(uuid) to authenticated;
grant execute on function public.add_clinical_item(uuid, text, text, text, text) to authenticated;
grant execute on function public.prescribe(uuid, text, text, text, text, text) to authenticated;
grant execute on function public.has_record_access(uuid) to authenticated;

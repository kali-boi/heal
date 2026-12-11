-- HEAL public site: waitlist sign-ups and contact messages.
-- Run once in the Supabase dashboard: SQL Editor -> New query -> paste -> Run.
--
-- Security model: the website (using the publishable key, role "anon") can only
-- INSERT rows. It cannot read, change or delete anything. You read the data in
-- the dashboard's Table Editor, which uses admin access.
-- No health information is collected by these forms.

create table if not exists public.waitlist (
  id              uuid primary key default gen_random_uuid(),
  created_at      timestamptz not null default now(),
  role            text not null check (role in ('patient','doctor','hospital','pharmacy','lab','hmo','responder')),
  name            text not null check (char_length(name) between 2 and 120),
  phone           text not null check (phone ~ '^[+0-9 ()-]{7,20}$'),
  email           text check (email is null or (char_length(email) <= 200 and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$')),
  facility        text check (facility is null or char_length(facility) <= 200),
  state           text not null check (state in ('Enugu','Akwa Ibom','Another state')),
  contact_consent boolean not null check (contact_consent),
  -- Providers must give a work email (doctors don't need a facility).
  constraint provider_email check (role in ('patient') or email is not null),
  constraint provider_facility check (role in ('patient','doctor') or facility is not null)
);

create table if not exists public.contact_messages (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  topic       text not null check (topic in ('general','support','demo','sales','hmo','partner','privacy')),
  name        text not null check (char_length(name) between 2 and 120),
  role        text not null check (role in ('patient','doctor','hospital','pharmacy','lab','hmo','responder','other')),
  phone       text not null check (phone ~ '^[+0-9 ()-]{7,20}$'),
  email       text check (email is null or (char_length(email) <= 200 and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$')),
  message     text not null check (char_length(message) between 5 and 4000),
  handled     boolean not null default false
);

alter table public.waitlist enable row level security;
alter table public.contact_messages enable row level security;

-- Website visitors may add rows, nothing else.
revoke all on public.waitlist, public.contact_messages from anon, authenticated;
grant insert (role, name, phone, email, facility, state, contact_consent) on public.waitlist to anon, authenticated;
grant insert (topic, name, role, phone, email, message) on public.contact_messages to anon, authenticated;

drop policy if exists "website can join waitlist" on public.waitlist;
create policy "website can join waitlist" on public.waitlist
  for insert to anon, authenticated with check (true);

drop policy if exists "website can send messages" on public.contact_messages;
create policy "website can send messages" on public.contact_messages
  for insert to anon, authenticated with check (true);

create index if not exists waitlist_created_at_idx on public.waitlist (created_at desc);
create index if not exists contact_messages_created_at_idx on public.contact_messages (created_at desc);

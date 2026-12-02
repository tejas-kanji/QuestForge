-- =====================================================================
-- Custom auth schema (username + password login) for Supabase Postgres
-- Run in the Supabase SQL editor, or save as a migration.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 0. Helpers
-- ---------------------------------------------------------------------

-- Keeps updated_at fresh on every UPDATE
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------
-- 0.1. ENFORCE SESSION LIMIT
-- ---------------------------------------------------------------------

create or replace function public.enforce_session_limit()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  max_sessions constant int := 3;
begin
  perform pg_advisory_xact_lock(hashtextextended(new.user_id::text, 0));

  update public.sessions
  set revoked_at = now(),
      revoked_reason = 'session_limit'
  where id in (
    select id
    from public.sessions
    where user_id = new.user_id
      and revoked_at is null
      and expires_at > now()
    order by created_at desc
    offset max_sessions - 1   -- keep newest 2, new row makes 3
  );

  return new;
end;
$$;

-- ---------------------------------------------------------------------
-- 1. USERS (the auth account; username is the login identifier)
-- ---------------------------------------------------------------------
create table public.users (
  id                  uuid primary key default gen_random_uuid(),
  username            text not null,
  password_hash       text not null,                      -- Argon2id PHC string, never the password
  email               text null,                          -- optional, notifications only
  email_verified_at   timestamptz null,                   -- null = not verified (default)
  is_authorized       boolean not null default false,     -- admin must flip to true
  role                text not null default 'user',
  disabled_at         timestamptz null,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),

  constraint users_username_format check (username ~ '^[a-z0-9_]{3,20}$'),
  constraint users_email_lowercase check (email is null or email = lower(email)),
  constraint users_email_not_blank check (email is null or length(btrim(email)) > 0),
  constraint users_role_valid check (role in ('user', 'admin')),
  constraint users_verified_needs_email check (email_verified_at is null or email is not null)
);

create unique index users_username_key on public.users (username);

create unique index users_email_key
  on public.users (email)
  where email is not null;

create trigger users_set_updated_at
  before update on public.users
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- 2. SESSIONS
-- ---------------------------------------------------------------------
create table public.sessions (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references public.users (id) on delete cascade,
  token_hash   text not null unique,                      -- SHA-256 of the httpOnly cookie value
  expires_at   timestamptz not null,
  revoked_at   timestamptz null,
  revoked_reason text null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create index sessions_user_id_idx    on public.sessions (user_id);
create index sessions_expires_at_idx on public.sessions (expires_at);

create trigger sessions_enforce_session_limit
  before insert on public.sessions
  for each row execute function public.enforce_session_limit();

create trigger sessions_set_updated_at
  before update on public.sessions
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- 3. PROFILES (1:1 with users; display_name may change anytime in the app)
-- ---------------------------------------------------------------------
create table public.profiles (
  id                    uuid primary key references public.users (id) on delete cascade,
  display_name          text not null,
  avatar_url            text null,
  bio                   text null,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now(),

  constraint profiles_display_name_len check (char_length(btrim(display_name)) between 1 and 50),
  constraint profiles_bio_len check (bio is null or char_length(bio) <= 500)
);

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- 3.1. AUTO-CREATE PROFILE ON SIGNUP
-- Login username lives on users; profiles.display_name starts as that username.
-- ---------------------------------------------------------------------

create or replace function public.create_profile_for_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, btrim(new.username))
  on conflict (id) do nothing;

  return new;
end;
$$;

create trigger users_create_profile
  after insert on public.users
  for each row
  execute function public.create_profile_for_new_user();

-- One-time backfill if users existed before this trigger:
-- insert into public.profiles (id, display_name)
-- select u.id, u.username
-- from public.users u
-- left join public.profiles p on p.id = u.id
-- where p.id is null;

-- ---------------------------------------------------------------------
-- 4. LOCK DOWN THE SUPABASE DATA API
-- These tables hold password hashes and session tokens. Supabase exposes
-- the public schema via PostgREST using the anon/authenticated roles, so:
--   * enable RLS with NO policies  -> those roles get zero rows
--   * revoke table privileges      -> belt and braces
-- Your Next.js server connects with the service role key or a direct
-- Postgres connection string (both bypass RLS). Never ship either to the browser.
-- ---------------------------------------------------------------------
alter table public.users    enable row level security;
alter table public.sessions enable row level security;
alter table public.profiles enable row level security;

revoke all on public.users    from anon, authenticated;
revoke all on public.sessions from anon, authenticated;
revoke all on public.profiles from anon, authenticated;

-- ---------------------------------------------------------------------
-- 5. FIRST ADMIN (run manually after the account has signed up)
-- ---------------------------------------------------------------------
-- update public.users
--    set is_authorized = true, role = 'admin'
--  where username = 'your_username';

-- ---------------------------------------------------------------------
-- 6. MIGRATION (existing projects that had deleted_at / username_changed_at)
-- ---------------------------------------------------------------------
-- drop index if exists public.users_username_active_key;
-- drop index if exists public.users_email_active_key;
-- alter table public.users drop column if exists deleted_at;
-- alter table public.profiles drop column if exists username_changed_at;
-- create unique index if not exists users_username_key on public.users (username);
-- create unique index if not exists users_email_key on public.users (email) where email is not null;

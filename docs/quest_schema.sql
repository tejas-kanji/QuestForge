-- =====================================================================
-- Quests schema: quests (main quests + sub-quests) and quest_steps
-- Builds on the custom auth schema (public.users, public.set_updated_at()).
-- Run in the Supabase SQL editor, or save as a migration.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. QUESTS
-- A main quest has parent_quest_id = null.
-- A sub-quest points at its main quest (one level of nesting only).
-- ---------------------------------------------------------------------
create table public.quests (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null references public.users (id) on delete cascade,
  parent_quest_id  uuid null references public.quests (id) on delete cascade,
  status           text not null default 'pending',
  title            text not null,
  description      text null,
  tags             text[] not null default '{}',
  start_date       timestamptz null,
  end_date         timestamptz null,
  completed_at     timestamptz null,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),

  constraint quests_status_valid check (
    status in ('draft', 'pending', 'in_progress', 'completed', 'failed', 'archived')
  ),
  constraint quests_title_len check (char_length(btrim(title)) between 1 and 200),
  constraint quests_description_len check (description is null or char_length(description) <= 2000),
  constraint quests_dates_order check (
    start_date is null or end_date is null or end_date >= start_date
  ),
  constraint quests_not_own_parent check (parent_quest_id is null or parent_quest_id <> id)
);

create index quests_user_status_idx on public.quests (user_id, status);
create index quests_parent_idx      on public.quests (parent_quest_id);
create index quests_tags_idx        on public.quests using gin (tags);

-- ---------------------------------------------------------------------
-- 1.1. HIERARCHY RULES
--   * a sub-quest's parent must exist, belong to the same user,
--     and must itself be a main quest (max one level of nesting)
--   * a quest that already has sub-quests cannot become a sub-quest
-- ---------------------------------------------------------------------
create or replace function public.enforce_quest_hierarchy()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  parent_user_id   uuid;
  parent_parent_id uuid;
begin
  if new.parent_quest_id is null then
    return new;
  end if;

  select q.user_id, q.parent_quest_id
    into parent_user_id, parent_parent_id
  from public.quests q
  where q.id = new.parent_quest_id;

  if not found then
    raise exception 'Parent quest does not exist';
  end if;

  if parent_parent_id is not null then
    raise exception 'Sub-quests cannot be nested more than one level deep';
  end if;

  if parent_user_id <> new.user_id then
    raise exception 'A sub-quest must belong to the same user as its parent quest';
  end if;

  if exists (select 1 from public.quests c where c.parent_quest_id = new.id) then
    raise exception 'A quest that has sub-quests cannot itself become a sub-quest';
  end if;

  return new;
end;
$$;

create trigger quests_enforce_hierarchy
  before insert or update of parent_quest_id, user_id on public.quests
  for each row execute function public.enforce_quest_hierarchy();

-- ---------------------------------------------------------------------
-- 1.2. completed_at follows status automatically
-- ---------------------------------------------------------------------
create or replace function public.set_quest_completed_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.status = 'completed' then
    if tg_op = 'INSERT' or old.status is distinct from 'completed' then
      new.completed_at := coalesce(new.completed_at, now());
    end if;
  else
    new.completed_at := null;
  end if;
  return new;
end;
$$;

create trigger quests_set_completed_at
  before insert or update of status on public.quests
  for each row execute function public.set_quest_completed_at();

create trigger quests_set_updated_at
  before update on public.quests
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- 2. QUEST STEPS
-- Ordered checklist items inside a quest, each worth some points.
-- completed_at is null until the step is done.
-- ---------------------------------------------------------------------
create table public.quest_steps (
  id            uuid primary key default gen_random_uuid(),
  quest_id      uuid not null references public.quests (id) on delete cascade,
  position      integer not null,
  type          text not null default 'text',
  content       text not null,
  points        integer not null default 0,
  completed_at  timestamptz null,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),

  constraint quest_steps_type_valid check (type in ('text')),
  constraint quest_steps_content_len check (char_length(btrim(content)) between 1 and 500),
  constraint quest_steps_points_range check (points >= 0),
  constraint quest_steps_position_positive check (position >= 1),

  -- deferrable so you can reorder steps inside one transaction
  constraint quest_steps_position_unique
    unique (quest_id, position) deferrable initially deferred
);

create index quest_steps_quest_idx on public.quest_steps (quest_id);

create trigger quest_steps_set_updated_at
  before update on public.quest_steps
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- 3. PROGRESS VIEW
-- total_points is derived, so it can never disagree with the steps.
-- For a main quest it includes the steps of its sub-quests.
-- ---------------------------------------------------------------------
create or replace view public.quest_progress
with (security_invoker = true) as
select
  q.id                                                              as quest_id,
  q.user_id,
  coalesce(sum(s.points), 0)::int                                   as total_points,
  coalesce(sum(s.points) filter (where s.completed_at is not null), 0)::int as earned_points,
  count(s.id)::int                                                  as total_steps,
  count(s.completed_at)::int                                        as completed_steps
from public.quests q
left join public.quests c
       on c.id = q.id or c.parent_quest_id = q.id
left join public.quest_steps s
       on s.quest_id = c.id
group by q.id, q.user_id;

-- ---------------------------------------------------------------------
-- 4. LOCK DOWN THE SUPABASE DATA API
-- Same approach as the auth tables: RLS on, no policies, no grants.
-- Only your Next.js server (secret key) reads and writes these tables,
-- and every query must be scoped by the user id from the session.
-- ---------------------------------------------------------------------
alter table public.quests      enable row level security;
alter table public.quest_steps enable row level security;

revoke all on public.quests         from anon, authenticated;
revoke all on public.quest_steps    from anon, authenticated;
revoke all on public.quest_progress from anon, authenticated;

-- ---------------------------------------------------------------------
-- 5. EXAMPLE DATA
-- Creates a main quest with two sub-quests for an existing user.
-- Change 'your_username' below. If that user does not exist, nothing runs.
-- Points in each sub-quest add up to 100.
-- ---------------------------------------------------------------------
do $$
declare
  v_user_id uuid;
  v_main    uuid;
  v_morning uuid;
  v_evening uuid;
begin
  select id into v_user_id from public.users where username = 'tejas';

  if v_user_id is null then
    raise notice 'Example skipped: user "tejas" not found';
    return;
  end if;

  -- Main quest
  insert into public.quests (user_id, status, title, description, tags, start_date, end_date)
  values (
    v_user_id, 'in_progress', 'Get fit in January',
    'Build a consistent workout habit over the month.',
    array['fitness', 'health'],
    '2026-01-01', '2026-01-31'
  )
  returning id into v_main;

  -- Sub-quest 1: morning workouts
  insert into public.quests (user_id, parent_quest_id, status, title, description, tags, start_date, end_date)
  values (
    v_user_id, v_main, 'in_progress', 'Complete 5 morning workouts',
    'Complete 5 morning workouts to improve your health and fitness.',
    array['fitness', 'morning', 'workout'],
    '2026-01-01', '2026-01-31'
  )
  returning id into v_morning;

  insert into public.quest_steps (quest_id, position, content, points, completed_at) values
    (v_morning, 1, 'Wake up at 6:00 AM',            10, now()),
    (v_morning, 2, 'Complete the morning workout',  70, null),
    (v_morning, 3, 'Take a shower',                 10, null),
    (v_morning, 4, 'Log your workout in the app',   10, null);

  -- Sub-quest 2: evening workouts
  insert into public.quests (user_id, parent_quest_id, status, title, description, tags, start_date, end_date)
  values (
    v_user_id, v_main, 'pending', 'Complete 5 evening workouts',
    'Complete 5 evening workouts to stay consistent after work.',
    array['fitness', 'evening', 'workout'],
    '2026-01-01', '2026-01-31'
  )
  returning id into v_evening;

  insert into public.quest_steps (quest_id, position, content, points) values
    (v_evening, 1, 'Pack your gym bag',              10),
    (v_evening, 2, 'Complete the evening workout',   70),
    (v_evening, 3, 'Stretch and cool down',          10),
    (v_evening, 4, 'Log your workout in the app',    10);
end;
$$;

-- ---------------------------------------------------------------------
-- 6. HANDY QUERIES (run with the service role from your server code)
-- ---------------------------------------------------------------------
-- A user's main quests with progress:
--   select q.*, p.total_points, p.earned_points, p.total_steps, p.completed_steps
--   from public.quests q
--   join public.quest_progress p on p.quest_id = q.id
--   where q.user_id = $1 and q.parent_quest_id is null
--   order by q.created_at desc;
--
-- Sub-quests of one main quest (always include user_id in the filter):
--   select * from public.quests
--   where parent_quest_id = $1 and user_id = $2
--   order by created_at;
--
-- Steps of one quest, in order:
--   select s.* from public.quest_steps s
--   join public.quests q on q.id = s.quest_id
--   where s.quest_id = $1 and q.user_id = $2
--   order by s.position;
--
-- Complete a step (only if it belongs to this user):
--   update public.quest_steps s
--   set completed_at = now()
--   where s.id = $1
--     and s.completed_at is null
--     and exists (select 1 from public.quests q where q.id = s.quest_id and q.user_id = $2);
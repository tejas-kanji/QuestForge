-- quest_steps: ordered checklist rows for a quest.
-- Keep QUEST_STEP_TYPES in lib/data/quests/types.ts aligned with quest_steps_type_valid.

create table if not exists public.quest_steps (
  id uuid not null default gen_random_uuid(),
  quest_id uuid not null,
  position integer not null,
  type text not null default 'text'::text,
  content text not null,
  points integer not null default 0,
  completed_at timestamptz null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint quest_steps_pkey primary key (id),
  constraint quest_steps_position_unique unique (quest_id, position) deferrable initially deferred,
  constraint quest_steps_quest_id_fkey foreign key (quest_id) references quests (id) on delete cascade,
  constraint quest_steps_type_valid check (type = 'text'::text),
  constraint quest_steps_position_positive check (position >= 1),
  constraint quest_steps_points_range check (points >= 0),
  constraint quest_steps_content_len check (
    char_length(btrim(content)) >= 1
    and char_length(btrim(content)) <= 500
  )
);

create index if not exists quest_steps_quest_idx on public.quest_steps (quest_id);

drop trigger if exists quest_steps_set_updated_at on public.quest_steps;
create trigger quest_steps_set_updated_at
  before update on public.quest_steps
  for each row execute function public.set_updated_at();
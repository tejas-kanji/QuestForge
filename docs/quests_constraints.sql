-- Keep the status list identical to QUEST_STATUSES in lib/data/quests/types.ts.
-- quests.user_id already references users.id. Do not add that foreign key again.
-- Run in the Supabase SQL editor. This repo has no database URL, so the app cannot apply it.

alter table public.quests
  drop constraint if exists quests_status_valid;

alter table public.quests
  add constraint quests_status_valid
  check (
    status in (
      'pending',
      'in_progress',
      'in_review',
      'completed',
      'archived'
    )
  );

create index if not exists quests_user_id_created_at_idx
  on public.quests (user_id, created_at desc);

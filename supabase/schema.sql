-- FDE Path Academy: database for login-based progress.
-- Run once in Supabase: SQL Editor > New query > paste > Run.

create table if not exists public.progress (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.generated_lessons (
  user_id    uuid not null references auth.users(id) on delete cascade,
  lesson_id  text not null,
  content    jsonb not null,
  created_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);

alter table public.progress enable row level security;
alter table public.generated_lessons enable row level security;

-- Each signed-in learner can only read and write their own rows.
create policy "learners read own progress"   on public.progress for select to authenticated using ((select auth.uid()) = user_id);
create policy "learners insert own progress" on public.progress for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "learners update own progress" on public.progress for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "learners read own lessons"    on public.generated_lessons for select to authenticated using ((select auth.uid()) = user_id);
create policy "learners insert own lessons"  on public.generated_lessons for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "learners update own lessons"  on public.generated_lessons for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

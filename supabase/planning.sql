-- Technology site: teacher planning (each class's year plan, units on tasks and exams, private documents).
-- Paste this whole file into the Supabase SQL Editor and press Run. Safe to run again.
-- It needs schema.sql and exams.sql to have been run first.

-- ---------- each class's year plan: when each unit of work starts, and notes ----------
create table if not exists public.class_plans (
  class_id uuid not null references public.classes(id) on delete cascade,
  unit_id text not null,                 -- matches an id in data/units.js, e.g. 'electronics-1'
  starts date,
  done boolean not null default false,
  notes text,
  updated_at timestamptz not null default now(),
  primary key (class_id, unit_id)
);
alter table public.class_plans enable row level security;
drop policy if exists cp_teacher on public.class_plans;
create policy cp_teacher on public.class_plans for all using (teaches(class_id)) with check (teaches(class_id));
grant select, insert, update, delete on public.class_plans to authenticated;

-- ---------- tag tasks and exams with the unit they belong to ----------
alter table public.tasks add column if not exists unit text;
alter table public.exams add column if not exists unit text;

-- ---------- private documents: subject plan, units of work, schemes of work ----------
-- A private storage folder that only signed-in teachers can list, open, upload to or delete from.
insert into storage.buckets (id, name, public) values ('planning', 'planning', false)
  on conflict (id) do nothing;
drop policy if exists planning_teachers on storage.objects;
create policy planning_teachers on storage.objects for all to authenticated
  using (bucket_id = 'planning' and public.is_teacher())
  with check (bucket_id = 'planning' and public.is_teacher());

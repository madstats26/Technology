-- Technology site: database for sign-in, progress, tasks and battle results.
-- Paste this whole file into the Supabase SQL Editor and press Run (once).
-- Safe to run again: it only creates what's missing.
-- Data protection: create the project in the EU (Ireland, eu-west-1) region.

create extension if not exists pgcrypto;

-- ---------- tables ----------
create table if not exists public.teachers (
  uid uuid primary key references auth.users on delete cascade,
  name text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.classes (
  id uuid primary key default gen_random_uuid(),
  teacher uuid not null references public.teachers(uid) on delete cascade,
  name text not null,
  year text not null default '1',          -- '1','2','3','ty','5','6'
  created_at timestamptz not null default now()
);

create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  class_id uuid references public.classes(id) on delete set null,
  name text not null,
  email text unique,                       -- school Microsoft email, lower case
  code text unique,                        -- sign-in code, upper case, e.g. BLUE-GEAR-42
  created_at timestamptz not null default now()
);

create table if not exists public.student_logins (
  uid uuid primary key references auth.users on delete cascade,
  student_id uuid not null references public.students(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.progress (
  student_id uuid primary key references public.students(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,   -- the student's saved site data
  stamps jsonb not null default '{}'::jsonb, -- when each item last changed
  updated_at timestamptz not null default now()
);

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes(id) on delete cascade,
  title text not null,
  url text,
  note text,
  due date,
  created_at timestamptz not null default now()
);

create table if not exists public.task_done (
  task_id uuid not null references public.tasks(id) on delete cascade,
  student_id uuid not null references public.students(id) on delete cascade,
  done_at timestamptz not null default now(),
  primary key (task_id, student_id)
);

create table if not exists public.battle_results (
  id uuid primary key default gen_random_uuid(),
  class_id uuid references public.classes(id) on delete cascade,
  title text,
  results jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

-- Optional: only allow Microsoft accounts from these email domains (e.g. 'stjosephs.ie').
create table if not exists public.allowed_domains (domain text primary key);

-- ---------- helper functions ----------
create or replace function public.my_student() returns uuid
language sql stable security definer set search_path = public as $$
  select student_id from student_logins where uid = auth.uid()
$$;

create or replace function public.my_class() returns uuid
language sql stable security definer set search_path = public as $$
  select s.class_id from student_logins l join students s on s.id = l.student_id where l.uid = auth.uid()
$$;

create or replace function public.is_teacher() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from teachers where uid = auth.uid())
$$;

create or replace function public.teaches(c uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from classes where id = c and teacher = auth.uid())
$$;

create or replace function public.whoami() returns json
language sql stable security definer set search_path = public as $$
  select coalesce(
    (select json_build_object('role','teacher','name',t.name) from teachers t where t.uid = auth.uid()),
    (select json_build_object('role','student','name',s.name,'student_id',s.id,'class_id',s.class_id,'class_name',c.name,'year',c.year)
       from student_logins l join students s on s.id = l.student_id left join classes c on c.id = s.class_id
      where l.uid = auth.uid()),
    json_build_object('role', null)
  )
$$;

-- A student signs in with the code their teacher gave them.
create or replace function public.claim_code(c text) returns json
language plpgsql security definer set search_path = public as $$
declare s students;
begin
  if auth.uid() is null then raise exception 'Not signed in'; end if;
  select * into s from students where code = upper(trim(c));
  if not found then raise exception 'That code was not found. Check it with your teacher.'; end if;
  insert into student_logins(uid, student_id) values (auth.uid(), s.id)
    on conflict (uid) do update set student_id = excluded.student_id;
  insert into progress(student_id) values (s.id) on conflict do nothing;
  return whoami();
end $$;

-- A student signs in with their school Microsoft account: link by email, or add them to the list.
create or replace function public.claim_email() returns json
language plpgsql security definer set search_path = public as $$
declare e text := lower(coalesce(auth.jwt() ->> 'email', '')); s students; n text;
begin
  if auth.uid() is null then raise exception 'Not signed in'; end if;
  if is_teacher() then return whoami(); end if;
  if e = '' then raise exception 'This account has no email address.'; end if;
  if exists (select 1 from allowed_domains) and split_part(e, '@', 2) not in (select domain from allowed_domains) then
    raise exception 'Please sign in with your school Microsoft account.';
  end if;
  select * into s from students where email = e;
  if not found then
    n := coalesce(auth.jwt() -> 'user_metadata' ->> 'full_name', auth.jwt() -> 'user_metadata' ->> 'name', split_part(e, '@', 1));
    insert into students(name, email) values (n, e) returning * into s;
  end if;
  insert into student_logins(uid, student_id) values (auth.uid(), s.id)
    on conflict (uid) do update set student_id = excluded.student_id;
  insert into progress(student_id) values (s.id) on conflict do nothing;
  return whoami();
end $$;

revoke all on function public.claim_code(text), public.claim_email() from public, anon;
grant execute on function public.claim_code(text), public.claim_email(), public.whoami(),
  public.my_student(), public.my_class(), public.is_teacher(), public.teaches(uuid) to authenticated;

-- ---------- row level security: who can see and change what ----------
alter table public.teachers enable row level security;
alter table public.classes enable row level security;
alter table public.students enable row level security;
alter table public.student_logins enable row level security;
alter table public.progress enable row level security;
alter table public.tasks enable row level security;
alter table public.task_done enable row level security;
alter table public.battle_results enable row level security;
alter table public.allowed_domains enable row level security;

drop policy if exists t_self on public.teachers;
create policy t_self on public.teachers for select using (uid = auth.uid());

drop policy if exists c_teacher on public.classes;
create policy c_teacher on public.classes for all using (teacher = auth.uid()) with check (teacher = auth.uid() and is_teacher());
drop policy if exists c_student on public.classes;
create policy c_student on public.classes for select using (id = my_class());

drop policy if exists s_teacher on public.students;
create policy s_teacher on public.students for all
  using (is_teacher() and (class_id is null or teaches(class_id)))
  with check (is_teacher() and (class_id is null or teaches(class_id)));
drop policy if exists s_self on public.students;
create policy s_self on public.students for select using (id = my_student());

drop policy if exists p_self on public.progress;
create policy p_self on public.progress for all using (student_id = my_student()) with check (student_id = my_student());
drop policy if exists p_teacher on public.progress;
create policy p_teacher on public.progress for select
  using (exists (select 1 from students s where s.id = progress.student_id and is_teacher() and (s.class_id is null or teaches(s.class_id))));

drop policy if exists k_teacher on public.tasks;
create policy k_teacher on public.tasks for all using (teaches(class_id)) with check (teaches(class_id));
drop policy if exists k_student on public.tasks;
create policy k_student on public.tasks for select using (class_id = my_class());

drop policy if exists d_self on public.task_done;
create policy d_self on public.task_done for all using (student_id = my_student())
  with check (student_id = my_student() and exists (select 1 from tasks t where t.id = task_id and t.class_id = my_class()));
drop policy if exists d_teacher on public.task_done;
create policy d_teacher on public.task_done for select using (exists (select 1 from tasks t where t.id = task_id and teaches(t.class_id)));

drop policy if exists b_teacher on public.battle_results;
create policy b_teacher on public.battle_results for all using (teaches(class_id)) with check (teaches(class_id));

grant select, insert, update, delete on public.classes, public.students, public.progress, public.tasks,
  public.task_done, public.battle_results to authenticated;
grant select on public.teachers to authenticated;

-- ---------- make yourself the teacher ----------
-- 1. Sign in on the site once with your school Microsoft account (account.html).
-- 2. Then run this line here, with your own email address:
-- insert into public.teachers(uid, name) select id, 'Mr Madden' from auth.users where email = 'your.email@school.ie' on conflict do nothing;
-- delete from public.students where email = 'your.email@school.ie';   -- removes the student entry your first sign-in made

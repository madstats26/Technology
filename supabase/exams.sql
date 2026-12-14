-- Technology site: exams (online exams that mark themselves, and paper exams you enter marks for).
-- Paste this whole file into the Supabase SQL Editor and press Run (once).
-- Safe to run again: it only creates what's missing and replaces the functions.
-- It needs the main schema.sql to have been run first.

-- ---------- tables ----------
create table if not exists public.exams (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes(id) on delete cascade,
  title text not null,
  kind text not null default 'online' check (kind in ('online','paper')),
  max_marks numeric not null default 0,
  due date,
  questions jsonb not null default '[]'::jsonb, -- online exams: the questions, WITHOUT answers
  students uuid[] not null default '{}',       -- who the exam is assigned to
  released boolean not null default false,     -- students see their result once this is true
  created_at timestamptz not null default now()
);

-- The answer key lives in its own table so students can never read it.
create table if not exists public.exam_keys (
  exam_id uuid primary key references public.exams(id) on delete cascade,
  key jsonb not null default '[]'::jsonb
);

create table if not exists public.exam_results (
  exam_id uuid not null references public.exams(id) on delete cascade,
  student_id uuid not null references public.students(id) on delete cascade,
  answers jsonb,                    -- online exams: what the student answered
  marks jsonb,                      -- online exams: marks for each question (null = still to be marked)
  score numeric,                    -- total mark
  needs_marking boolean not null default false,
  submitted_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (exam_id, student_id)
);

-- Added later: an optional window when an online exam can be sat. Safe to run on an existing database.
alter table public.exams add column if not exists opens_at timestamptz;
alter table public.exams add column if not exists closes_at timestamptz;

-- ---------- a student's own exams ----------
-- Lists the exams assigned to the signed-in student. Questions are only sent while the exam
-- is still to do; marks, answers and the correct answers only once the teacher releases results.
create or replace function public.my_exams() returns json
language sql stable security definer set search_path = public as $$
  select coalesce(json_agg(x order by x.due nulls last, x.created_at), '[]'::json) from (
    select e.id, e.title, e.kind, e.max_marks, e.due, e.created_at, e.released, e.opens_at, e.closes_at, now() as server_now,
      case when e.kind = 'online' and r.submitted_at is null
            and (e.opens_at is null or now() >= e.opens_at)
            and (e.closes_at is null or now() <= e.closes_at + interval '10 minutes') then e.questions
           when e.released then e.questions end as questions,
      r.submitted_at,
      case when e.released then r.score end as score,
      case when e.released then r.marks end as marks,
      case when e.released then r.answers end as answers,
      case when e.released then (select k.key from exam_keys k where k.exam_id = e.id) end as key
    from exams e
    left join exam_results r on r.exam_id = e.id and r.student_id = my_student()
    where my_student() = any(e.students)
      and (e.kind = 'online' or e.released)
  ) x
$$;

-- A student hands in an online exam. It is marked here, on the server, against the answer key.
-- Question types: 'mcq' (answer = option number), 'num' (answer = number, with optional tolerance),
-- 'text' (answer = list of accepted answers) and 'written' (the teacher marks it).
create or replace function public.submit_exam(e uuid, ans jsonb) returns json
language plpgsql security definer set search_path = public as $$
declare
  s uuid := my_student(); ex exams; k jsonb; qn jsonb; kk jsonb; a jsonb;
  marks jsonb := '[]'::jsonb; total numeric := 0; pending boolean := false; m numeric; i int; got numeric;
begin
  if s is null then raise exception 'Sign in first.'; end if;
  select * into ex from exams where id = e and s = any(students) and kind = 'online';
  if not found then raise exception 'That exam was not found.'; end if;
  if ex.opens_at is not null and now() < ex.opens_at then raise exception 'This exam isn''t open yet.'; end if;
  -- 10 minutes' grace after closing, so answers being handed in at the bell still count
  if ex.closes_at is not null and now() > ex.closes_at + interval '10 minutes' then raise exception 'This exam has closed.'; end if;
  if exists (select 1 from exam_results where exam_id = e and student_id = s and submitted_at is not null) then
    raise exception 'You have already handed in this exam.';
  end if;
  select key into k from exam_keys where exam_id = e;
  k := coalesce(k, '[]'::jsonb);
  for i in 0 .. coalesce(jsonb_array_length(ex.questions), 0) - 1 loop
    qn := ex.questions -> i; kk := k -> i; a := ans -> i;
    m := coalesce((qn ->> 'm')::numeric, 1);
    got := 0;
    if qn ->> 'type' = 'written' then
      got := null; pending := true;
    elsif a is null or a = 'null'::jsonb or kk is null then
      got := 0;
    elsif qn ->> 'type' = 'mcq' then
      if (a #>> '{}') = (kk ->> 'a') then got := m; end if;
    elsif qn ->> 'type' = 'num' then
      if (a #>> '{}') ~ '^\s*-?[0-9]+(\.[0-9]+)?\s*$' and (kk ->> 'a') ~ '^\s*-?[0-9]+(\.[0-9]+)?\s*$' then
        if abs(trim(a #>> '{}')::numeric - trim(kk ->> 'a')::numeric) <= coalesce((kk ->> 'tol')::numeric, 0) then got := m; end if;
      end if;
    elsif qn ->> 'type' = 'text' then
      if exists (select 1 from jsonb_array_elements_text(coalesce(kk -> 'a', '[]'::jsonb)) t
                 where lower(regexp_replace(trim(t), '\s+', ' ', 'g')) = lower(regexp_replace(trim(a #>> '{}'), '\s+', ' ', 'g'))) then
        got := m;
      end if;
    end if;
    marks := marks || jsonb_build_array(got);
    total := total + coalesce(got, 0);
  end loop;
  insert into exam_results(exam_id, student_id, answers, marks, score, needs_marking, submitted_at, updated_at)
    values (e, s, ans, marks, total, pending, now(), now())
    on conflict (exam_id, student_id) do update
      set answers = excluded.answers, marks = excluded.marks, score = excluded.score,
          needs_marking = excluded.needs_marking, submitted_at = excluded.submitted_at, updated_at = now();
  return json_build_object('submitted', true);
end $$;

revoke all on function public.submit_exam(uuid, jsonb), public.my_exams() from public, anon;
grant execute on function public.submit_exam(uuid, jsonb), public.my_exams() to authenticated;

-- ---------- row level security: only the class's teacher reads or changes exams ----------
alter table public.exams enable row level security;
alter table public.exam_keys enable row level security;
alter table public.exam_results enable row level security;

drop policy if exists x_teacher on public.exams;
create policy x_teacher on public.exams for all using (teaches(class_id)) with check (teaches(class_id));

drop policy if exists xk_teacher on public.exam_keys;
create policy xk_teacher on public.exam_keys for all
  using (exists (select 1 from exams e where e.id = exam_id and teaches(e.class_id)))
  with check (exists (select 1 from exams e where e.id = exam_id and teaches(e.class_id)));

drop policy if exists xr_teacher on public.exam_results;
create policy xr_teacher on public.exam_results for all
  using (exists (select 1 from exams e where e.id = exam_id and teaches(e.class_id)))
  with check (exists (select 1 from exams e where e.id = exam_id and teaches(e.class_id)));

-- Students get no direct access to these tables: they use my_exams() and submit_exam() above.
grant select, insert, update, delete on public.exams, public.exam_keys, public.exam_results to authenticated;

-- ============================================================
-- Believers Bootcamp — Database Schema
-- ============================================================

-- Enable UUID generation
create extension if not exists "uuid-ossp";

-- ============================================================
-- 1. TEAMS — Church teams students can join
-- ============================================================
create table public.teams (
  id uuid primary key default uuid_generate_v4(),
  name text not null unique,
  description text,
  created_at timestamptz not null default now()
);

-- Seed default teams
insert into public.teams (name, description) values
  ('Worship', 'Worship and praise team'),
  ('Media', 'Media, sound, and visuals team'),
  ('Ushering', 'Ushering and hospitality team'),
  ('Technical', 'Technical and IT support team'),
  ('Follow-Up', 'Follow-up and discipleship team'),
  ('Drama', 'Drama and creative arts team'),
  ('Children', 'Children''s ministry team'),
  ('Protocol', 'Protocol and event management team'),
  ('Prayer', 'Prayer and intercession team');

-- ============================================================
-- 2. COHORTS — Groups of students per session
-- ============================================================
create table public.cohorts (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  start_date date not null,
  end_date date,
  status text not null default 'active' check (status in ('active', 'completed', 'upcoming')),
  created_at timestamptz not null default now()
);

-- ============================================================
-- 3. ADMISSION NUMBER SEQUENCE
-- ============================================================
create sequence public.admission_number_seq start 1;

-- ============================================================
-- 4. STUDENTS — Core student records
-- ============================================================
create table public.students (
  id uuid primary key default uuid_generate_v4(),
  admission_number text not null unique,
  first_name text not null,
  last_name text not null,
  phone text,
  email text,
  address text,
  gender text check (gender in ('Male', 'Female')),
  date_of_birth date,
  team_id uuid references public.teams(id) on delete set null,
  cohort_id uuid references public.cohorts(id) on delete set null,
  accountability_score numeric(5,2) not null default 0 check (accountability_score >= 0 and accountability_score <= 10),
  test_score numeric(5,2) not null default 0 check (test_score >= 0 and test_score <= 30),
  exam_score numeric(5,2) not null default 0 check (exam_score >= 0 and exam_score <= 60),
  assessment_total numeric(5,2) generated always as (accountability_score + test_score + exam_score) stored,
  eligible_to_graduate boolean generated always as ((accountability_score + test_score + exam_score) >= 60) stored,
  graduated boolean not null default false,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Index for fast lookups
create index idx_students_cohort on public.students(cohort_id);
create index idx_students_admission on public.students(admission_number);
create index idx_students_name on public.students(first_name, last_name);

-- ============================================================
-- 5. AUTO-GENERATE ADMISSION NUMBERS
-- ============================================================
create or replace function public.generate_admission_number()
returns trigger as $$
declare
  seq_val integer;
  year_str text;
begin
  seq_val := nextval('public.admission_number_seq');
  year_str := to_char(now(), 'YYYY');
  new.admission_number := 'BB-' || year_str || '-' || lpad(seq_val::text, 3, '0');
  return new;
end;
$$ language plpgsql;

create trigger trg_student_admission_number
  before insert on public.students
  for each row
  when (new.admission_number is null or new.admission_number = '')
  execute function public.generate_admission_number();

-- ============================================================
-- 6. AUTO-UPDATE updated_at
-- ============================================================
create or replace function public.update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger trg_students_updated_at
  before update on public.students
  for each row
  execute function public.update_updated_at();

-- ============================================================
-- 7. ATTENDANCE WEEKS — 5 weeks per cohort
-- ============================================================
create table public.attendance_weeks (
  id uuid primary key default uuid_generate_v4(),
  cohort_id uuid not null references public.cohorts(id) on delete cascade,
  week_number integer not null check (week_number between 1 and 5),
  week_date date,
  label text,
  created_at timestamptz not null default now(),
  unique (cohort_id, week_number)
);

-- ============================================================
-- 8. ATTENDANCE RECORDS — Per student, per week
-- ============================================================
create table public.attendance_records (
  id uuid primary key default uuid_generate_v4(),
  student_id uuid not null references public.students(id) on delete cascade,
  week_id uuid not null references public.attendance_weeks(id) on delete cascade,
  present boolean not null default false,
  marked_by uuid,
  marked_at timestamptz not null default now(),
  unique (student_id, week_id)
);

create index idx_attendance_student on public.attendance_records(student_id);
create index idx_attendance_week on public.attendance_records(week_id);

-- ============================================================
-- 9. AUTO-CREATE 5 WEEKS WHEN A COHORT IS CREATED
-- ============================================================
create or replace function public.auto_create_attendance_weeks()
returns trigger as $$
begin
  for i in 1..5 loop
    insert into public.attendance_weeks (cohort_id, week_number, label)
    values (new.id, i, 'Week ' || i);
  end loop;
  return new;
end;
$$ language plpgsql;

create trigger trg_cohort_create_weeks
  after insert on public.cohorts
  for each row
  execute function public.auto_create_attendance_weeks();

-- ============================================================
-- 10. ROW LEVEL SECURITY
-- ============================================================
alter table public.teams enable row level security;
alter table public.cohorts enable row level security;
alter table public.students enable row level security;
alter table public.attendance_weeks enable row level security;
alter table public.attendance_records enable row level security;

-- Allow authenticated users full access (admins only use this app)
create policy "Authenticated users can manage teams"
  on public.teams for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

create policy "Authenticated users can manage cohorts"
  on public.cohorts for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

create policy "Authenticated users can manage students"
  on public.students for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

create policy "Authenticated users can manage attendance weeks"
  on public.attendance_weeks for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

create policy "Authenticated users can manage attendance records"
  on public.attendance_records for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- ============================================================
-- 11. HELPFUL VIEWS
-- ============================================================

-- Student with team and cohort names
create or replace view public.students_full as
select
  s.*,
  t.name as team_name,
  c.name as cohort_name,
  c.status as cohort_status,
  s.assessment_total >= 60 as passed_assessment
from public.students s
left join public.teams t on t.id = s.team_id
left join public.cohorts c on c.id = s.cohort_id;

-- Attendance summary per student per cohort
create or replace view public.attendance_summary as
select
  s.id as student_id,
  s.admission_number,
  s.first_name,
  s.last_name,
  c.id as cohort_id,
  c.name as cohort_name,
  count(ar.id) filter (where ar.present = true) as weeks_present,
  count(ar.id) as weeks_recorded,
  round(
    case
      when count(ar.id) = 0 then 0
      else (count(ar.id) filter (where ar.present = true)::numeric / count(ar.id)::numeric) * 100
    end, 1
  ) as attendance_percentage
from public.students s
join public.cohorts c on c.id = s.cohort_id
left join public.attendance_weeks aw on aw.cohort_id = c.id
left join public.attendance_records ar on ar.student_id = s.id and ar.week_id = aw.id
group by s.id, s.admission_number, s.first_name, s.last_name, c.id, c.name;

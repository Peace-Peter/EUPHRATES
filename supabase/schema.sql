-- EUPHRATES Academy database
-- Run this whole file once in Supabase: SQL Editor > New query > paste > Run.
-- Safe to run again: it only adds what is missing.

create extension if not exists pgcrypto;

-- ---------- Profiles (one per login) ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  role text not null default 'student' check (role in ('student','admin')),
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, lower(new.email), coalesce(new.raw_user_meta_data->>'full_name', ''))
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

-- ---------- Courses and lessons ----------
create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  subtitle text,
  description text,
  outcomes text,          -- "What you'll learn", one point per line
  for_who text,           -- "Who this course is for", one point per line
  requirements text,      -- one point per line
  level text default 'Beginner',
  audience text default 'Business users',
  cover_title text,       -- short text on the generated cover, e.g. "Asset Accounting"
  cover_tag text,         -- small text on the cover, e.g. "S/4HANA Public Cloud"
  cover_url text,         -- optional cover image URL (https)
  price_kobo bigint not null default 0,   -- price in kobo: ₦1 = 100 kobo
  published boolean not null default false,
  position int not null default 0,
  created_at timestamptz not null default now()
);
alter table public.courses add column if not exists outcomes text;
alter table public.courses add column if not exists for_who text;
alter table public.courses add column if not exists requirements text;
alter table public.courses add column if not exists cover_title text;
alter table public.courses add column if not exists cover_tag text;
alter table public.courses add column if not exists cover_url text;

create table if not exists public.lessons (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  position int not null default 0,
  section text default 'Lessons',   -- chapter name
  title text not null,
  bunny_video_id text,              -- Bunny Stream video ID
  duration_min int,
  content text,                     -- lesson text under the video
  is_preview boolean not null default false,  -- free preview before buying
  created_at timestamptz not null default now()
);
create index if not exists lessons_course_idx on public.lessons(course_id, position);

-- ---------- Enrolments, progress, payments ----------
create table if not exists public.enrollments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  source text not null default 'purchase' check (source in ('purchase','manual')),
  created_at timestamptz not null default now(),
  unique (user_id, course_id)
);

create table if not exists public.lesson_progress (
  user_id uuid not null references public.profiles(id) on delete cascade,
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  completed_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);

create table if not exists public.payments (
  reference text primary key,
  user_id uuid not null references public.profiles(id),
  course_id uuid not null references public.courses(id),
  amount_kobo bigint not null,
  status text not null default 'pending' check (status in ('pending','success','failed')),
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- ---------- Row level security ----------
-- Visitors can read published courses and lesson titles. Everything that grants
-- access or touches money is written on the server with the service role key.
alter table public.profiles enable row level security;
alter table public.courses enable row level security;
alter table public.lessons enable row level security;
alter table public.enrollments enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.payments enable row level security;

drop policy if exists "own profile" on public.profiles;
create policy "own profile" on public.profiles for select using (id = auth.uid() or public.is_admin());

drop policy if exists "published courses" on public.courses;
create policy "published courses" on public.courses for select using (published or public.is_admin());

drop policy if exists "lessons of published courses" on public.lessons;
create policy "lessons of published courses" on public.lessons for select
  using (exists (select 1 from public.courses c where c.id = course_id and (c.published or public.is_admin())));

drop policy if exists "own enrollments" on public.enrollments;
create policy "own enrollments" on public.enrollments for select using (user_id = auth.uid() or public.is_admin());

drop policy if exists "own progress read" on public.lesson_progress;
create policy "own progress read" on public.lesson_progress for select using (user_id = auth.uid() or public.is_admin());

drop policy if exists "own payments" on public.payments;
create policy "own payments" on public.payments for select using (user_id = auth.uid() or public.is_admin());

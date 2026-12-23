-- Run in Supabase SQL Editor
create table if not exists public.profiles (id uuid primary key references auth.users(id) on delete cascade, email text, name text, role text default 'seeker', phone text, location text default 'Lagos', skills text default 'React, Design', bio text, cv text, email_notif boolean default true, sms_notif boolean default false, job_alerts boolean default true, public_profile boolean default true, dark boolean default false, email_verified boolean default false, created_at timestamptz default now());
create table if not exists public.jobs (id bigint generated always as identity primary key, title text not null, company text not null, category text, location text, type text, salary numeric, posted text default 'Just now', views int default 1, featured boolean default false, tags text[], description text, requirements text[], recruiter_id uuid, created_at timestamptz default now());
create table if not exists public.applications (id bigint generated always as identity primary key, job_id bigint references public.jobs(id) on delete cascade, seeker_id uuid, seeker_name text, role text, location text, skills text, phone text, cv text, status text default 'New', created_at timestamptz default now());
alter table public.profiles enable row level security;
alter table public.jobs enable row level security;
alter table public.applications enable row level security;
create policy "public read jobs" on public.jobs for select using (true);
create policy "recruiter insert jobs" on public.jobs for insert with check (true);
create policy "public read profiles" on public.profiles for select using (true);
create policy "own profile" on public.profiles for all using (auth.uid()=id);
create policy "public read applications" on public.applications for select using (true);
create policy "insert applications" on public.applications for insert with check (true);
create policy "update applications" on public.applications for update using (true);
-- Realtime for jobs
alter publication supabase_realtime add table public.jobs;

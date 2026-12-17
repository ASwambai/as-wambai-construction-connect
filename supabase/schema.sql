
-- AS Wambai Construction Connect
-- Starter database structure

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  phone text,
  account_type text not null
    check (account_type in ('client', 'worker')),
  created_at timestamptz default now()
);

create table public.worker_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  trade text not null,
  description text,
  years_experience integer default 0,
  approval_status text not null default 'pending'
    check (approval_status in ('pending', 'approved', 'rejected')),
  created_at timestamptz default now()
);

create table public.portfolio (
  id uuid primary key default gen_random_uuid(),
  worker_id uuid not null references public.worker_profiles(id) on delete cascade,
  image_path text,
  description text,
  created_at timestamptz default now()
);

create table public.jobs (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.profiles(id),
  service_type text not null,
  description text not null,
  location text,
  status text not null default 'open',
  created_at timestamptz default now()
);

create table public.quotes (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.jobs(id) on delete cascade,
  worker_id uuid not null references public.worker_profiles(id),
  amount numeric(12,2) not null,
  message text,
  created_at timestamptz default now()
);

-- Enable row-level security
alter table public.profiles enable row level security;
alter table public.worker_profiles enable row level security;
alter table public.portfolio enable row level security;
alter table public.jobs enable row level security;
alter table public.quotes enable row level security;

-- Users can view and update their own profile
create policy "Users view own profile"
on public.profiles for select
using (auth.uid() = id);

create policy "Users update own profile"
on public.profiles for update
using (auth.uid() = id)
with check (auth.uid() = id);

-- Workers can create and view their own worker profile
create policy "Workers view own profile"
on public.worker_profiles for select
using (auth.uid() = id);

create policy "Workers submit profile"
on public.worker_profiles for insert
with check (auth.uid() = id);

-- Clients can create and view their own jobs
create policy "Clients view own jobs"
on public.jobs for select
using (auth.uid() = client_id);

create policy "Clients create jobs"
on public.jobs for insert
with check (auth.uid() = client_id);

-- Workers can view their own quotations
create policy "Workers view own quotes"
on public.quotes for select
using (auth.uid() = worker_id);

create policy "Workers submit quotes"
on public.quotes for insert
with check (auth.uid() = worker_id);

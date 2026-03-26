-- ============================================
-- RUN THIS IN SUPABASE SQL EDITOR
-- ============================================

-- 1. Profiles table
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  email text not null,
  balance numeric default 0,
  demo_balance numeric default 10000,
  status text default 'active' check (status in ('active', 'suspended')),
  created_at timestamptz default now()
);

alter table public.profiles enable row level security;

-- 2. Role system
create type public.app_role as enum ('admin', 'user');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role app_role not null default 'user',
  unique (user_id, role)
);

alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles where user_id = _user_id and role = _role
  )
$$;

-- 3. Transactions table
create table public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  type text not null check (type in ('deposit', 'withdrawal')),
  amount numeric not null,
  method text not null check (method in ('INR', 'USDT', 'TRX')),
  reference_id text default '',
  wallet_address text default '',
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  reject_reason text,
  credits_amount numeric not null,
  created_at timestamptz default now()
);

alter table public.transactions enable row level security;

-- 4. Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    new.email
  );
  insert into public.user_roles (user_id, role) values (new.id, 'user');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 5. RLS Policies

-- Profiles: users read own, admins read all
create policy "Users read own profile" on public.profiles
  for select using (auth.uid() = id);

create policy "Users update own profile" on public.profiles
  for update using (auth.uid() = id);

create policy "Admins read all profiles" on public.profiles
  for select using (public.has_role(auth.uid(), 'admin'));

create policy "Admins update all profiles" on public.profiles
  for update using (public.has_role(auth.uid(), 'admin'));

-- User roles: users read own
create policy "Users read own roles" on public.user_roles
  for select using (auth.uid() = user_id);

-- Transactions: users read/insert own, admins read/update all
create policy "Users read own transactions" on public.transactions
  for select using (auth.uid() = user_id);

create policy "Users insert own transactions" on public.transactions
  for insert with check (auth.uid() = user_id);

create policy "Admins read all transactions" on public.transactions
  for select using (public.has_role(auth.uid(), 'admin'));

create policy "Admins update all transactions" on public.transactions
  for update using (public.has_role(auth.uid(), 'admin'));

-- ============================================
-- DONE! Now register a user, then make them admin:
-- INSERT INTO public.user_roles (user_id, role) VALUES ('<user-uuid>', 'admin');
-- ============================================

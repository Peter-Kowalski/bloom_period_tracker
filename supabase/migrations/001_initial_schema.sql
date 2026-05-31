-- Bloom Period Tracker — initial schema

create extension if not exists "pgcrypto";

-- Profiles (extends auth.users)
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  role text not null default 'owner' check (role in ('owner', 'partner')),
  onboarding_complete boolean not null default false,
  notification_prefs jsonb not null default '{
    "partner_enabled": true,
    "notify_period": true,
    "notify_craving": true,
    "notify_mood": false,
    "share_notes_with_partner": false
  }'::jsonb,
  reminder_prefs jsonb not null default '{
    "hydration": {"enabled": true, "hour": 10},
    "rest": {"enabled": true, "hour": 21},
    "movement": {"enabled": false, "hour": 17},
    "iron": {"enabled": false, "hour": 13}
  }'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Couples / partner linking
create table public.couples (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  invite_code text not null unique,
  created_at timestamptz not null default now()
);

create table public.couple_members (
  couple_id uuid not null references public.couples(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null check (role in ('owner', 'partner')),
  joined_at timestamptz not null default now(),
  primary key (couple_id, user_id),
  unique (user_id)
);

-- Period cycles
create table public.cycle_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  start_date date not null,
  end_date date,
  flow_level text check (flow_level in ('light', 'medium', 'heavy')),
  created_at timestamptz not null default now()
);

create index cycle_events_user_start_idx on public.cycle_events (user_id, start_date desc);

-- Daily logs
create table public.daily_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  log_date date not null,
  on_period boolean not null default false,
  flow_level text check (flow_level in ('light', 'medium', 'heavy')),
  mood smallint check (mood >= 1 and mood <= 5),
  symptoms jsonb not null default '[]'::jsonb,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, log_date)
);

create index daily_logs_user_date_idx on public.daily_logs (user_id, log_date desc);

-- Cravings per log
create table public.log_cravings (
  id uuid primary key default gen_random_uuid(),
  daily_log_id uuid not null references public.daily_logs(id) on delete cascade,
  label text not null,
  custom_text text,
  created_at timestamptz not null default now()
);

create index log_cravings_log_idx on public.log_cravings (daily_log_id);

-- Partner activity feed
create table public.partner_feed (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  actor_id uuid not null references public.profiles(id) on delete cascade,
  event_type text not null check (event_type in ('period', 'craving', 'mood', 'symptom')),
  title text not null,
  body text,
  created_at timestamptz not null default now()
);

create index partner_feed_couple_idx on public.partner_feed (couple_id, created_at desc);

-- Web push subscriptions
create table public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  endpoint text not null,
  p256dh text not null,
  auth text not null,
  created_at timestamptz not null default now(),
  unique (user_id, endpoint)
);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, display_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data->>'role', 'owner')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Updated_at trigger
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_updated_at
  before update on public.profiles
  for each row execute procedure public.set_updated_at();

create trigger daily_logs_updated_at
  before update on public.daily_logs
  for each row execute procedure public.set_updated_at();

-- RLS
alter table public.profiles enable row level security;
alter table public.couples enable row level security;
alter table public.couple_members enable row level security;
alter table public.cycle_events enable row level security;
alter table public.daily_logs enable row level security;
alter table public.log_cravings enable row level security;
alter table public.partner_feed enable row level security;
alter table public.push_subscriptions enable row level security;

-- Helper: is couple partner of owner
create or replace function public.is_couple_partner(viewer_id uuid, owner_id uuid)
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1
    from public.couple_members cm1
    join public.couple_members cm2 on cm1.couple_id = cm2.couple_id
    where cm1.user_id = viewer_id
      and cm2.user_id = owner_id
      and cm1.user_id <> cm2.user_id
  );
$$;

-- Profiles policies
create policy "Users read own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users update own profile"
  on public.profiles for update
  using (auth.uid() = id);

create policy "Partners read owner profile basics"
  on public.profiles for select
  using (public.is_couple_partner(auth.uid(), id));

-- Couples policies
create policy "Owner manages couple"
  on public.couples for all
  using (auth.uid() = owner_id);

create policy "Members read couple"
  on public.couples for select
  using (
    exists (
      select 1 from public.couple_members
      where couple_id = couples.id and user_id = auth.uid()
    )
  );

create policy "Partner join couple via invite"
  on public.couple_members for insert
  with check (auth.uid() = user_id);

create policy "Members read couple_members"
  on public.couple_members for select
  using (
    exists (
      select 1 from public.couple_members cm
      where cm.couple_id = couple_members.couple_id and cm.user_id = auth.uid()
    )
  );

create policy "Users leave couple"
  on public.couple_members for delete
  using (auth.uid() = user_id);

-- Cycle events: owner only write, partner read if linked
create policy "Owner CRUD cycle_events"
  on public.cycle_events for all
  using (auth.uid() = user_id);

create policy "Partner read cycle_events"
  on public.cycle_events for select
  using (public.is_couple_partner(auth.uid(), user_id));

-- Daily logs
create policy "Owner CRUD daily_logs"
  on public.daily_logs for all
  using (auth.uid() = user_id);

create policy "Partner read daily_logs"
  on public.daily_logs for select
  using (public.is_couple_partner(auth.uid(), user_id));

-- Log cravings via daily_logs ownership
create policy "Owner CRUD log_cravings"
  on public.log_cravings for all
  using (
    exists (
      select 1 from public.daily_logs dl
      where dl.id = log_cravings.daily_log_id and dl.user_id = auth.uid()
    )
  );

create policy "Partner read log_cravings"
  on public.log_cravings for select
  using (
    exists (
      select 1 from public.daily_logs dl
      where dl.id = log_cravings.daily_log_id
        and public.is_couple_partner(auth.uid(), dl.user_id)
    )
  );

-- Partner feed
create policy "Members read partner_feed"
  on public.partner_feed for select
  using (
    exists (
      select 1 from public.couple_members
      where couple_id = partner_feed.couple_id and user_id = auth.uid()
    )
  );

create policy "Owner insert partner_feed"
  on public.partner_feed for insert
  with check (auth.uid() = actor_id);

-- Push subscriptions
create policy "Users manage own push_subscriptions"
  on public.push_subscriptions for all
  using (auth.uid() = user_id);

-- Allow partners to look up couple by invite code (anon can't; authenticated partner joining)
create policy "Authenticated read couples by invite for join"
  on public.couples for select
  using (auth.uid() is not null);

-- Muhasaba — initial schema
-- Run this in the Supabase SQL editor (or via supabase db push)

-- ============================================================
-- DEEDS
-- Records each good deed, sin, or neutral note a user logs.
-- ============================================================
create table if not exists deeds (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references auth.users(id) on delete cascade not null,
  date        date not null default current_date,
  type        text not null check (type in ('good', 'sin', 'neutral')),
  category    text not null,
  title       text not null,
  notes       text,
  created_at  timestamptz not null default now()
);

create index deeds_user_date on deeds (user_id, date);

-- ============================================================
-- REFLECTIONS
-- One row per user per day — iman level + journal fields.
-- ============================================================
create table if not exists reflections (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references auth.users(id) on delete cascade not null,
  date        date not null,
  iman_level  smallint check (iman_level between 1 and 5),
  summary     text,
  gratitude   text,
  intention   text,
  created_at  timestamptz not null default now(),
  unique (user_id, date)
);

create index reflections_user_date on reflections (user_id, date);

-- ============================================================
-- ROW LEVEL SECURITY
-- Each user can only read/write their own rows.
-- ============================================================
alter table deeds      enable row level security;
alter table reflections enable row level security;

create policy "users_own_deeds"
  on deeds for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "users_own_reflections"
  on reflections for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

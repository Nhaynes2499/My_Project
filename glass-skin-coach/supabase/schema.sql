-- Glass Skin Coach — Supabase Schema
-- Run this in the Supabase SQL editor

-- ─── Extensions ───────────────────────────────────────────────────────────────
create extension if not exists "uuid-ossp";

-- ─── Weekly Schedule ──────────────────────────────────────────────────────────
create table if not exists weekly_schedule (
  id               uuid primary key default uuid_generate_v4(),
  week_start_date  date not null unique,   -- always a Monday
  monday_routine   text not null,
  tuesday_routine  text not null,
  wednesday_routine text not null,
  thursday_routine text not null,
  friday_routine   text not null,
  saturday_routine text not null,
  sunday_routine   text not null,
  created_at       timestamptz default now()
);

-- Index for fast lookup by week
create index if not exists idx_weekly_schedule_week_start
  on weekly_schedule (week_start_date desc);

-- ─── Notifications Log ────────────────────────────────────────────────────────
create table if not exists notifications_log (
  id             uuid primary key default uuid_generate_v4(),
  date           date not null,
  time           text not null,            -- 'AM' | 'PM'
  routine_type   text not null,            -- 'AM' | 'Retinol' | 'Salicylic Acid' | 'Recovery'
  message_sent   text not null,
  onesignal_id   text,                     -- OneSignal notification ID returned by API
  success        boolean default true,
  created_at     timestamptz default now()
);

create index if not exists idx_notifications_log_date
  on notifications_log (date desc);

-- ─── Device Registrations (OneSignal player IDs) ──────────────────────────────
create table if not exists device_registrations (
  id            uuid primary key default uuid_generate_v4(),
  player_id     text not null unique,      -- OneSignal player/subscription ID
  user_agent    text,
  registered_at timestamptz default now()
);

-- ─── Row-Level Security ───────────────────────────────────────────────────────
-- All tables are server-side only; disable direct client write access.
alter table weekly_schedule enable row level security;
alter table notifications_log enable row level security;
alter table device_registrations enable row level security;

-- Public read access for the dashboard (anon key is safe for reads)
create policy "Public can read weekly_schedule"
  on weekly_schedule for select using (true);

create policy "Public can read notifications_log"
  on notifications_log for select using (true);

-- Device registrations: anyone can insert their own player ID
create policy "Public can insert device_registrations"
  on device_registrations for insert with check (true);

create policy "Public can read device_registrations"
  on device_registrations for select using (true);

-- Only service role can write schedule / log (enforced via SUPABASE_SERVICE_ROLE_KEY in API routes)

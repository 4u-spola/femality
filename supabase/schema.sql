-- Femality — Esquema SQL para Supabase (PostgreSQL)
-- Ejecuta este script en el SQL Editor de tu proyecto Supabase.

create extension if not exists "pgcrypto";

-- 1. Perfil y etapa actual
create table if not exists public.femality_profiles (
  device_id text primary key,
  user_id uuid references auth.users(id) on delete set null,
  stage text not null default 'ciclo-regular',
  uses_contraceptives boolean not null default false,
  contraceptive_type text not null default 'Pastillas',
  contraceptive_brand text not null default '',
  contraceptive_schedule text not null default '',
  contraceptive_notes text not null default '',
  contraceptive_reminder boolean not null default false,
  contraceptive_next_date text not null default '18 de diciembre',
  pad_brand text not null default 'Algodón Orgánico · Flujo medio',
  pad_details text not null default 'Paquete verde salvia de 12 unidades, sin fragancia ni blanqueadores.',
  pad_wings boolean not null default true,
  relief_treatments text[] not null default array[
    'Bolsa de agua tibia en el abdomen durante 15–20 minutos.',
    'Infusión tibia de manzanilla o salvia sin cafeína.',
    'Ambiente tranquilo, luz suave y descanso sin prisas.'
  ],
  updated_at timestamptz not null default now()
);

-- 2. Registros diarios (ánimo y síntomas por fecha YYYY-MM-DD)
create table if not exists public.femality_daily_logs (
  id uuid primary key default gen_random_uuid(),
  device_id text not null references public.femality_profiles(device_id) on delete cascade,
  log_date text not null,
  stage_mode text not null default 'ciclo-regular',
  moods text[] not null default '{}',
  symptoms text[] not null default '{}',
  updated_at timestamptz not null default now(),
  unique(device_id, log_date, stage_mode)
);

-- 3. Días de regla y anotaciones del calendario
create table if not exists public.femality_calendar_entries (
  id uuid primary key default gen_random_uuid(),
  device_id text not null references public.femality_profiles(device_id) on delete cascade,
  entry_date text not null,
  is_period_day boolean not null default false,
  note text not null default '',
  updated_at timestamptz not null default now(),
  unique(device_id, entry_date)
);

-- 4. Visitas médicas
create table if not exists public.femality_medical_visits (
  id uuid primary key default gen_random_uuid(),
  device_id text not null references public.femality_profiles(device_id) on delete cascade,
  visit_date text not null,
  display_datetime text not null,
  title text not null,
  notes text not null default '',
  created_at timestamptz not null default now()
);

-- 5. Permisos granulares para compartir (todo apagado por defecto)
create table if not exists public.femality_share_settings (
  id uuid primary key default gen_random_uuid(),
  device_id text not null references public.femality_profiles(device_id) on delete cascade,
  recipient text not null check (recipient in ('Pareja', 'Mamá o Papá', 'Amiga')),
  share_fechas boolean not null default false,
  share_toallas boolean not null default false,
  share_anticonceptivos boolean not null default false,
  share_tratamientos boolean not null default false,
  share_visitas boolean not null default false,
  updated_at timestamptz not null default now(),
  unique(device_id, recipient)
);

-- Migraciones idempotentes para proyectos existentes
alter table public.femality_profiles
  add column if not exists uses_contraceptives boolean not null default false,
  add column if not exists contraceptive_type text not null default 'Pastillas',
  add column if not exists contraceptive_brand text not null default '',
  add column if not exists contraceptive_schedule text not null default '',
  add column if not exists contraceptive_notes text not null default '';

alter table public.femality_share_settings
  add column if not exists share_anticonceptivos boolean not null default false;

-- Row Level Security (RLS)
alter table public.femality_profiles enable row level security;
alter table public.femality_daily_logs enable row level security;
alter table public.femality_calendar_entries enable row level security;
alter table public.femality_medical_visits enable row level security;
alter table public.femality_share_settings enable row level security;

-- Políticas de acceso por device_id (header x-femality-device-id) o usuario autenticado
drop policy if exists "Femality profiles access" on public.femality_profiles;
create policy "Femality profiles access"
  on public.femality_profiles
  for all
  using (
    auth.uid() = user_id
    or device_id = current_setting('request.headers', true)::json->>'x-femality-device-id'
  )
  with check (
    auth.uid() = user_id
    or device_id = current_setting('request.headers', true)::json->>'x-femality-device-id'
  );

drop policy if exists "Femality daily logs access" on public.femality_daily_logs;
create policy "Femality daily logs access"
  on public.femality_daily_logs
  for all
  using (
    device_id = current_setting('request.headers', true)::json->>'x-femality-device-id'
  )
  with check (
    device_id = current_setting('request.headers', true)::json->>'x-femality-device-id'
  );

drop policy if exists "Femality calendar entries access" on public.femality_calendar_entries;
create policy "Femality calendar entries access"
  on public.femality_calendar_entries
  for all
  using (
    device_id = current_setting('request.headers', true)::json->>'x-femality-device-id'
  )
  with check (
    device_id = current_setting('request.headers', true)::json->>'x-femality-device-id'
  );

drop policy if exists "Femality medical visits access" on public.femality_medical_visits;
create policy "Femality medical visits access"
  on public.femality_medical_visits
  for all
  using (
    device_id = current_setting('request.headers', true)::json->>'x-femality-device-id'
  )
  with check (
    device_id = current_setting('request.headers', true)::json->>'x-femality-device-id'
  );

drop policy if exists "Femality share settings access" on public.femality_share_settings;
create policy "Femality share settings access"
  on public.femality_share_settings
  for all
  using (
    device_id = current_setting('request.headers', true)::json->>'x-femality-device-id'
  )
  with check (
    device_id = current_setting('request.headers', true)::json->>'x-femality-device-id'
  );

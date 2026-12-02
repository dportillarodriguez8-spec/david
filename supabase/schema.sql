-- ─────────────────────────────────────────────────────────────
-- STUDYVERSE · Esquema de Supabase
-- Ejecuta este script en: Supabase → SQL Editor → New query → Run
-- ─────────────────────────────────────────────────────────────

-- Un documento JSON por usuario con todo su progreso (perfil, exámenes,
-- flashcards, calendario, conversaciones, logros…).
create table if not exists public.user_data (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Seguridad a nivel de fila: cada usuario solo puede ver y modificar SUS datos.
alter table public.user_data enable row level security;

drop policy if exists "user_data_select_own" on public.user_data;
create policy "user_data_select_own" on public.user_data
  for select using (auth.uid() = user_id);

drop policy if exists "user_data_insert_own" on public.user_data;
create policy "user_data_insert_own" on public.user_data
  for insert with check (auth.uid() = user_id);

drop policy if exists "user_data_update_own" on public.user_data;
create policy "user_data_update_own" on public.user_data
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "user_data_delete_own" on public.user_data;
create policy "user_data_delete_own" on public.user_data
  for delete using (auth.uid() = user_id);

-- Límite de tamaño razonable por usuario (5 MB) para evitar abusos.
alter table public.user_data drop constraint if exists user_data_size;
alter table public.user_data add constraint user_data_size check (pg_column_size(data) < 5 * 1024 * 1024);

-- ─────────────────────────────────────────────────────────────
-- Eliminación de cuenta desde la app (exigido por App Store y Google Play).
-- Borra al usuario que hace la llamada; sus datos de user_data se borran en cascada.
-- SECURITY DEFINER permite borrar en auth.users, pero solo la fila de auth.uid().
-- ─────────────────────────────────────────────────────────────
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'No autenticado';
  end if;
  delete from auth.users where id = auth.uid();
end;
$$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;

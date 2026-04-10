create extension if not exists pgcrypto;

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null default 'afazeres',
  kind text not null default 'texto' check (kind in ('texto', 'imagem', 'misto')),
  content_text text,
  image_data text,
  progress numeric not null default 0,
  paint_data jsonb not null default '[]'::jsonb,
  status text not null default 'pendente' check (status in ('pendente', 'arquivado')),
  x numeric not null default 20,
  y numeric not null default 20,
  rotation numeric not null default 0,
  z_index integer not null default 1,
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists tasks_set_updated_at on public.tasks;
create trigger tasks_set_updated_at
before update on public.tasks
for each row
execute function public.set_updated_at();

alter table public.tasks enable row level security;

drop policy if exists "tasks_public_read" on public.tasks;
create policy "tasks_public_read"
on public.tasks
for select
using (true);

drop policy if exists "tasks_public_insert" on public.tasks;
create policy "tasks_public_insert"
on public.tasks
for insert
with check (true);

drop policy if exists "tasks_public_update" on public.tasks;
create policy "tasks_public_update"
on public.tasks
for update
using (true)
with check (true);

drop policy if exists "tasks_public_delete" on public.tasks;
create policy "tasks_public_delete"
on public.tasks
for delete
using (true);

do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'tasks'
  ) then
    alter publication supabase_realtime add table public.tasks;
  end if;
end $$;

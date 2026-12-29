begin;
create table if not exists public.gymatlas_accounts (
  user_id uuid primary key references auth.users(id) on delete cascade,
  records jsonb not null default '{}' check (jsonb_typeof(records) = 'object'),
  revision integer not null default 1
);
alter table public.gymatlas_accounts enable row level security;
revoke all on public.gymatlas_accounts from public, anon, authenticated;
grant select, insert, update on public.gymatlas_accounts to authenticated;
drop policy if exists own_records on public.gymatlas_accounts;
create policy own_records on public.gymatlas_accounts for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
commit;

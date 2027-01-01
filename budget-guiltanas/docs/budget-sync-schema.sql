create table public.budget_sync_states (
  user_id uuid primary key references auth.users(id) on delete cascade,
  revision bigint not null default 1 check (revision between 1 and 9007199254740991),
  payload jsonb not null check (jsonb_typeof(payload) = 'object' and payload ? 'currentAccounts' and payload ? 'savings' and octet_length(payload::text) <= 4000000),
  updated_at timestamptz not null default now()
);
alter table public.budget_sync_states enable row level security;
revoke all on table public.budget_sync_states from public, anon, authenticated;
grant select on table public.budget_sync_states to authenticated;
grant insert (user_id,payload) on table public.budget_sync_states to authenticated;
grant update (payload) on table public.budget_sync_states to authenticated;
create policy budget_sync_select on public.budget_sync_states for select to authenticated
  using ((select auth.uid()) = user_id and coalesce((select (auth.jwt()->>'is_anonymous')::boolean),false)=false);
create policy budget_sync_insert on public.budget_sync_states for insert to authenticated
  with check ((select auth.uid()) = user_id and coalesce((select (auth.jwt()->>'is_anonymous')::boolean),false)=false);
create policy budget_sync_update on public.budget_sync_states for update to authenticated
  using ((select auth.uid()) = user_id and coalesce((select (auth.jwt()->>'is_anonymous')::boolean),false)=false)
  with check ((select auth.uid()) = user_id and coalesce((select (auth.jwt()->>'is_anonymous')::boolean),false)=false);
create function public.budget_sync_touch() returns trigger
  language plpgsql security invoker set search_path = '' as $$
begin
  new.revision := old.revision + 1;
  new.updated_at := pg_catalog.clock_timestamp();
  return new;
end;
$$;
revoke all on function public.budget_sync_touch() from public, anon, authenticated;
create trigger budget_sync_touch_before_update
  before update on public.budget_sync_states for each row execute function public.budget_sync_touch();
alter publication supabase_realtime add table public.budget_sync_states;

-- Dedicated QG project. Only the server edge function may access rows.
create table public.qg_sync_households (
 id uuid primary key,
 token_hash text not null check (token_hash ~ '^[0-9a-f]{64}$'),
 revision bigint not null check (revision between 1 and 9007199254740991),
 iv text not null check (length(iv)=16),
 ciphertext text not null check (length(ciphertext) between 22 and 4000000),
 initial_iv text not null check (length(initial_iv)=16),
 initial_ciphertext text not null check (length(initial_ciphertext) between 22 and 4000000),
 updated_at timestamptz not null default now()
);
alter table public.qg_sync_households enable row level security;
revoke all on public.qg_sync_households from public, anon, authenticated;
grant select, update on public.qg_sync_households to service_role;
-- Intentionally no anon/authenticated row policies. No INSERT, DELETE or list endpoint.

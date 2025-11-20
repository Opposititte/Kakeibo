-- Create the table that mirrors profile-scoped local storage in Supabase.
create table if not exists public.profile_documents (
  user_id uuid references auth.users (id) on delete cascade,
  profile_id text not null,
  storage_key text not null,
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default timezone('utc', now()),
  primary key (user_id, profile_id, storage_key)
);

alter table public.profile_documents enable row level security;

do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'profile_documents'
      and policyname = 'Users manage their own profile documents'
  ) then
    create policy "Users manage their own profile documents"
      on public.profile_documents
      for all
      using (auth.uid() = user_id)
      with check (auth.uid() = user_id);
  end if;
end
$$;

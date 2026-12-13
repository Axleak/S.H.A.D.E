create table if not exists public.page_comments (
    id uuid primary key default gen_random_uuid(),
    page_slug text not null check (length(page_slug) between 1 and 160),
    subject text not null check (length(trim(subject)) between 1 and 160),
    body text not null check (length(trim(body)) between 1 and 5000),
    role text not null constraint page_comments_role_length_check
        check (length(trim(role)) between 1 and 40),
    user_id uuid references auth.users(id) on delete set null,
    created_at timestamptz not null default now()
);

alter table public.page_comments
    add column if not exists role text not null default 'Other';

alter table public.page_comments
    alter column user_id drop not null;

do $$
begin
    if not exists (
        select 1
        from pg_constraint
        where conname = 'page_comments_role_length_check'
          and conrelid = 'public.page_comments'::regclass
    ) then
        alter table public.page_comments
            add constraint page_comments_role_length_check
            check (length(trim(role)) between 1 and 40);
    end if;
end
$$;

create index if not exists page_comments_page_created_idx
    on public.page_comments (page_slug, created_at desc);

alter table public.page_comments enable row level security;

drop policy if exists "Anyone can read page comments" on public.page_comments;
create policy "Anyone can read page comments"
    on public.page_comments for select
    to anon, authenticated
    using (true);

drop policy if exists "Users can create their own page comments" on public.page_comments;
drop policy if exists "Anyone can create page comments" on public.page_comments;
create policy "Anyone can create page comments"
    on public.page_comments for insert
    to anon, authenticated
    with check (user_id is null);

drop policy if exists "Users can update their own page comments" on public.page_comments;
do $$
declare
    delete_policy record;
begin
    for delete_policy in
        select policyname
        from pg_policies
        where schemaname = 'public'
          and tablename = 'page_comments'
          and cmd = 'DELETE'
    loop
        execute format('drop policy %I on public.page_comments', delete_policy.policyname);
    end loop;
end
$$;

create policy "Anyone can delete page comments"
    on public.page_comments for delete
    to anon, authenticated
    using (true);

revoke insert on public.page_comments from anon, authenticated;
revoke insert (page_slug, subject, body, user_id) on public.page_comments from authenticated;
revoke update on public.page_comments from anon, authenticated;
revoke update (subject, body) on public.page_comments from authenticated;
revoke delete on public.page_comments from anon, authenticated;

grant select on public.page_comments to anon, authenticated;
grant insert (page_slug, subject, body, role) on public.page_comments to anon, authenticated;
grant delete on public.page_comments to anon, authenticated;

do $$
begin
    if not exists (
        select 1
        from pg_publication_tables
        where pubname = 'supabase_realtime'
          and schemaname = 'public'
          and tablename = 'page_comments'
    ) then
        alter publication supabase_realtime add table public.page_comments;
    end if;
end
$$;

select column_name
from information_schema.columns
where table_schema = 'public'
  and table_name = 'page_comments'
  and column_name in ('role', 'user_id');
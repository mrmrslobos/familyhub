-- Enable extensions
create extension if not exists pgcrypto;
create extension if not exists pg_trgm;

-- Helper: is current user a member of family?
create or replace function public.is_member_of_family(fam uuid)
returns boolean language sql stable as $$
  select exists (
    select 1 from public.members m
    where m.family_id = fam and m.user_id = auth.uid()
  );
$$;

-- Helper: does current user have role in family?
create or replace function public.has_role_in_family(fam uuid, roles text[])
returns boolean language sql stable as $$
  select exists (
    select 1 from public.members m
    where m.family_id = fam and m.user_id = auth.uid()
      and m.role = any(roles)
  );
$$;

-- Families
create table public.families (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz not null default now()
);

-- Members
create table public.members (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  family_id uuid not null references public.families(id) on delete cascade,
  role text not null check (role in ('owner','parent','child')),
  display_name text not null,
  avatar_url text,
  created_at timestamptz not null default now(),
  unique (user_id, family_id)
);
create index on public.members(family_id);
create index on public.members(user_id);

-- Lists
create table public.lists (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  name text not null,
  type text not null check (type in ('todo','shopping','packing','custom')),
  created_at timestamptz not null default now()
);
create index on public.lists(family_id);

-- List Items
create table public.list_items (
  id uuid primary key default gen_random_uuid(),
  list_id uuid not null references public.lists(id) on delete cascade,
  content text not null,
  qty numeric,
  is_done boolean not null default false,
  created_at timestamptz not null default now()
);
create index on public.list_items(list_id);

-- Tasks
create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  title text not null,
  notes text,
  due_at timestamptz,
  priority text check (priority in ('low','med','high')) default 'med',
  status text check (status in ('todo','doing','done','blocked')) default 'todo',
  assignees uuid[] not null default '{}',
  list_id uuid references public.lists(id) on delete set null,
  recurrence jsonb,
  created_by uuid references public.members(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.tasks(family_id);
create index on public.tasks(due_at);
create index on public.tasks using gist (title gist_trgm_ops);

-- Auto updated_at
create or replace function set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end; $$;
create trigger trg_tasks_updated_at before update on public.tasks
for each row execute procedure set_updated_at();

-- Events
create table public.events (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  title text not null,
  description text,
  starts_at timestamptz not null,
  ends_at timestamptz,
  location text,
  all_day boolean not null default false,
  created_by uuid references public.members(id),
  attendees uuid[] not null default '{}',
  reminders jsonb,
  created_at timestamptz not null default now()
);
create index on public.events(family_id);
create index on public.events(starts_at);

-- Devotions
create table public.devotions (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  title text not null,
  verse_ref text,
  content_md text not null,
  tags text[] not null default '{}',
  created_by uuid references public.members(id),
  created_at timestamptz not null default now()
);
create index on public.devotions(family_id);
create index on public.devotions using gist (title gist_trgm_ops);

-- Budgets
create table public.budgets (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  name text not null,
  period text not null check (period in ('monthly','weekly','annual')),
  currency text not null default 'AUD',
  starts_on date not null,
  ends_on date,
  created_at timestamptz not null default now()
);
create index on public.budgets(family_id);

create table public.budget_categories (
  id uuid primary key default gen_random_uuid(),
  budget_id uuid not null references public.budgets(id) on delete cascade,
  name text not null,
  limit_cents integer not null default 0
);
create index on public.budget_categories(budget_id);

create table public.budget_txns (
  id uuid primary key default gen_random_uuid(),
  budget_id uuid not null references public.budgets(id) on delete cascade,
  category_id uuid references public.budget_categories(id) on delete set null,
  amount_cents integer not null,
  type text not null check (type in ('expense','income')),
  merchant text,
  notes text,
  occurred_at timestamptz not null,
  created_at timestamptz not null default now()
);
create index on public.budget_txns(budget_id);
create index on public.budget_txns(category_id);
create index on public.budget_txns(occurred_at);

-- Meals & Plans
create table public.meals (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  name text not null,
  serves int,
  notes text,
  created_by uuid references public.members(id),
  created_at timestamptz not null default now()
);
create index on public.meals(family_id);

create table public.meal_plan (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  week_start date not null,
  created_at timestamptz not null default now()
);
create index on public.meal_plan(family_id);

create table public.meal_plan_items (
  id uuid primary key default gen_random_uuid(),
  meal_plan_id uuid not null references public.meal_plan(id) on delete cascade,
  day int not null check (day between 0 and 6),
  meal_type text not null check (meal_type in ('breakfast','lunch','dinner','snack')),
  meal_id uuid references public.meals(id) on delete set null,
  created_at timestamptz not null default now()
);
create index on public.meal_plan_items(meal_plan_id);

-- Chat
create table public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  sender_id uuid not null references public.members(id) on delete cascade,
  content text not null,
  attachments jsonb,
  created_at timestamptz not null default now()
);
create index on public.chat_messages(family_id, created_at desc);

-- AI Suggestions
create table public.ai_suggestions (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  feature text not null check (feature in ('tasks','budget','meals','devotions')),
  input jsonb not null,
  output jsonb not null,
  created_at timestamptz not null default now()
);
create index on public.ai_suggestions(family_id, created_at);

-- Push Tokens
create table public.push_tokens (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  token text not null,
  platform text,
  updated_at timestamptz not null default now(),
  unique(user_id, token)
);

-- RLS
alter table public.families enable row level security;
alter table public.members enable row level security;
alter table public.tasks enable row level security;
alter table public.lists enable row level security;
alter table public.list_items enable row level security;
alter table public.events enable row level security;
alter table public.devotions enable row level security;
alter table public.budgets enable row level security;
alter table public.budget_categories enable row level security;
alter table public.budget_txns enable row level security;
alter table public.meals enable row level security;
alter table public.meal_plan enable row level security;
alter table public.meal_plan_items enable row level security;
alter table public.chat_messages enable row level security;
alter table public.ai_suggestions enable row level security;
alter table public.push_tokens enable row level security;

-- Policies
-- Families: create new; view only if member; update only owner/parent
create policy "families_insert" on public.families
  for insert to authenticated with check (true);
create policy "families_select" on public.families
  for select using (is_member_of_family(id));
create policy "families_update" on public.families
  for update using (has_role_in_family(id, array['owner','parent']));
create policy "families_delete" on public.families
  for delete using (has_role_in_family(id, array['owner']));

-- Members: visible within same family; insert by owner/parent; update own member row or by owner/parent
create policy "members_select" on public.members
  for select using (is_member_of_family(family_id));
create policy "members_insert" on public.members
  for insert with check (has_role_in_family(family_id, array['owner','parent']));
create policy "members_update" on public.members
  for update using (has_role_in_family(family_id, array['owner','parent']) or user_id = auth.uid());
create policy "members_delete" on public.members
  for delete using (has_role_in_family(family_id, array['owner']));

-- Generic family-bound tables
do $$
declare t record;
begin
  for t in
    select unnest(array[
      'tasks','lists','list_items','events','devotions',
      'budgets','budget_categories','budget_txns',
      'meals','meal_plan','meal_plan_items',
      'chat_messages','ai_suggestions'
    ]) as tbl
  loop
    execute format($p$
      create policy %I_select on public.%I
        for select using (
          case
            when %I = 'list_items' then is_member_of_family((select l.family_id from public.lists l where l.id = list_id))
            when %I = 'budget_categories' then is_member_of_family((select b.family_id from public.budgets b where b.id = budget_id))
            when %I = 'budget_txns' then is_member_of_family((select b.family_id from public.budgets b where b.id = budget_id))
            when %I = 'meal_plan_items' then is_member_of_family((select mp.family_id from public.meal_plan mp where mp.id = meal_plan_id))
            else is_member_of_family(family_id)
          end
        );
    $p$, t.tbl, t.tbl, t.tbl, t.tbl, t.tbl, t.tbl);

    execute format($p$
      create policy %I_mutate on public.%I
        for all using (
          case
            when %I = 'list_items' then is_member_of_family((select l.family_id from public.lists l where l.id = list_id))
            when %I = 'budget_categories' then is_member_of_family((select b.family_id from public.budgets b where b.id = budget_id))
            when %I = 'budget_txns' then is_member_of_family((select b.family_id from public.budgets b where b.id = budget_id))
            when %I = 'meal_plan_items' then is_member_of_family((select mp.family_id from public.meal_plan mp where mp.id = meal_plan_id))
            else is_member_of_family(family_id)
          end
        ) with check (
          case
            when %I = 'list_items' then is_member_of_family((select l.family_id from public.lists l where l.id = list_id))
            when %I = 'budget_categories' then is_member_of_family((select b.family_id from public.budgets b where b.id = budget_id))
            when %I = 'budget_txns' then is_member_of_family((select b.family_id from public.budgets b where b.id = budget_id))
            when %I = 'meal_plan_items' then is_member_of_family((select mp.family_id from public.meal_plan mp where mp.id = meal_plan_id))
            else is_member_of_family(family_id)
          end
        );
    $p$, t.tbl||'_mutate', t.tbl, t.tbl, t.tbl, t.tbl, t.tbl, t.tbl, t.tbl, t.tbl, t.tbl);
  end loop;
end$$;

-- Push tokens policies
create policy "push_tokens_rw" on public.push_tokens
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());
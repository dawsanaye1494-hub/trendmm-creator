-- TrendMM Creator initial schema
-- Apply with: supabase db push (after linking a Supabase project)

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  preferred_language text not null default 'en' check (preferred_language in ('en', 'my')),
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.creator_workspaces (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null default 'My Creator Workspace',
  niche text,
  target_audience text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.workspace_members (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.creator_workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'viewer' check (role in ('owner', 'admin', 'editor', 'viewer')),
  created_at timestamptz not null default now(),
  unique (workspace_id, user_id)
);

create table if not exists public.creator_preferences (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null unique references public.creator_workspaces(id) on delete cascade,
  preferred_language text not null default 'my' check (preferred_language in ('my', 'en', 'both')),
  content_formats jsonb not null default '[]'::jsonb,
  preferred_platforms jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.social_accounts (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.creator_workspaces(id) on delete cascade,
  platform text not null check (platform in ('youtube', 'facebook', 'tiktok', 'instagram')),
  external_id text,
  display_name text,
  username text,
  status text not null default 'not_connected' check (status in ('not_connected', 'pending', 'connected', 'permission_required', 'expired', 'error')),
  scopes jsonb not null default '[]'::jsonb,
  connected_at timestamptz,
  last_synced_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (workspace_id, platform, external_id)
);

-- OAuth access/refresh tokens must be kept in protected server-side secret storage,
-- not in this client-readable database table.
create table if not exists public.social_posts (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.creator_workspaces(id) on delete cascade,
  social_account_id uuid references public.social_accounts(id) on delete set null,
  platform text not null check (platform in ('youtube', 'facebook', 'tiktok', 'instagram')),
  external_id text not null,
  post_type text,
  title text,
  caption_original text,
  caption_normalized text,
  language text,
  permalink text,
  thumbnail_url text,
  published_at timestamptz,
  source_data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  unique (platform, external_id)
);

create table if not exists public.metric_snapshots (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.social_posts(id) on delete cascade,
  captured_at timestamptz not null default now(),
  views bigint,
  reach bigint,
  impressions bigint,
  likes bigint,
  comments bigint,
  shares bigint,
  saves bigint,
  created_at timestamptz not null default now()
);

create table if not exists public.account_snapshots (
  id uuid primary key default gen_random_uuid(),
  social_account_id uuid not null references public.social_accounts(id) on delete cascade,
  captured_at timestamptz not null default now(),
  followers bigint,
  following bigint,
  media_count bigint
);

create table if not exists public.tracked_topics (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.creator_workspaces(id) on delete cascade,
  keyword text not null,
  normalized_keyword text,
  language text check (language in ('my', 'en', 'mixed', 'unknown')),
  category text,
  created_at timestamptz not null default now(),
  unique (workspace_id, keyword)
);

create table if not exists public.trend_observations (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.creator_workspaces(id) on delete cascade,
  keyword text not null,
  period_start timestamptz not null,
  period_end timestamptz not null,
  platform text,
  mention_count integer,
  engagement_count bigint,
  growth_rate numeric(10,4),
  trend_score numeric(5,2) check (trend_score between 0 and 100),
  sample_size integer,
  coverage text,
  confidence text,
  source_type text not null default 'demo' check (source_type in ('demo', 'public', 'authorized', 'licensed')),
  created_at timestamptz not null default now(),
  check (period_end > period_start)
);

create table if not exists public.content_ideas (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.creator_workspaces(id) on delete cascade,
  topic_id uuid references public.tracked_topics(id) on delete set null,
  title text not null,
  description text,
  platform text,
  language text not null default 'my' check (language in ('my', 'en', 'both')),
  format text,
  hook text,
  hashtags jsonb not null default '[]'::jsonb,
  status text not null default 'saved' check (status in ('suggested', 'saved', 'drafted', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.content_drafts (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.creator_workspaces(id) on delete cascade,
  idea_id uuid references public.content_ideas(id) on delete set null,
  title text not null,
  language text not null default 'my' check (language in ('my', 'en', 'both')),
  script jsonb not null default '{}'::jsonb,
  caption text,
  status text not null default 'draft' check (status in ('draft', 'ready', 'published', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.content_calendar (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.creator_workspaces(id) on delete cascade,
  draft_id uuid references public.content_drafts(id) on delete set null,
  title text not null,
  platform text check (platform in ('youtube', 'facebook', 'tiktok', 'instagram')),
  scheduled_at timestamptz not null,
  status text not null default 'planned' check (status in ('planned', 'draft', 'published', 'cancelled')),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.content_analysis (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.social_posts(id) on delete cascade unique,
  sentiment text check (sentiment in ('positive', 'neutral', 'negative', 'uncertain')),
  confidence numeric(5,4) check (confidence between 0 and 1),
  detected_language text,
  keywords jsonb not null default '[]'::jsonb,
  topics jsonb not null default '[]'::jsonb,
  analyzed_at timestamptz not null default now()
);

create table if not exists public.sync_jobs (
  id uuid primary key default gen_random_uuid(),
  social_account_id uuid not null references public.social_accounts(id) on delete cascade,
  status text not null default 'queued' check (status in ('queued', 'running', 'completed', 'failed', 'cancelled')),
  started_at timestamptz,
  finished_at timestamptz,
  error_message text,
  records_synced integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.creator_workspaces(id) on delete cascade,
  type text not null,
  title text not null,
  message text not null,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_workspaces_owner on public.creator_workspaces(owner_id);
create index if not exists idx_workspace_members_user on public.workspace_members(user_id);
create index if not exists idx_social_accounts_workspace on public.social_accounts(workspace_id);
create index if not exists idx_social_posts_workspace_published on public.social_posts(workspace_id, published_at desc);
create index if not exists idx_social_posts_account on public.social_posts(social_account_id);
create index if not exists idx_metric_snapshots_post_time on public.metric_snapshots(post_id, captured_at desc);
create index if not exists idx_account_snapshots_account_time on public.account_snapshots(social_account_id, captured_at desc);
create index if not exists idx_trend_observations_workspace_period on public.trend_observations(workspace_id, period_start desc);
create index if not exists idx_calendar_workspace_time on public.content_calendar(workspace_id, scheduled_at);
create index if not exists idx_notifications_workspace_created on public.notifications(workspace_id, created_at desc);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at before update on public.profiles for each row execute function public.set_updated_at();
create trigger workspaces_set_updated_at before update on public.creator_workspaces for each row execute function public.set_updated_at();
create trigger preferences_set_updated_at before update on public.creator_preferences for each row execute function public.set_updated_at();
create trigger social_accounts_set_updated_at before update on public.social_accounts for each row execute function public.set_updated_at();
create trigger content_ideas_set_updated_at before update on public.content_ideas for each row execute function public.set_updated_at();
create trigger content_drafts_set_updated_at before update on public.content_drafts for each row execute function public.set_updated_at();
create trigger content_calendar_set_updated_at before update on public.content_calendar for each row execute function public.set_updated_at();

-- SECURITY DEFINER avoids recursive RLS evaluation when checking workspace membership.
create or replace function public.can_access_workspace(target_workspace uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.creator_workspaces w
    where w.id = target_workspace and w.owner_id = auth.uid()
  ) or exists (
    select 1 from public.workspace_members m
    where m.workspace_id = target_workspace and m.user_id = auth.uid()
  );
$$;

revoke all on function public.can_access_workspace(uuid) from public;
grant execute on function public.can_access_workspace(uuid) to authenticated;

alter table public.profiles enable row level security;
alter table public.creator_workspaces enable row level security;
alter table public.workspace_members enable row level security;
alter table public.creator_preferences enable row level security;
alter table public.social_accounts enable row level security;
alter table public.social_posts enable row level security;
alter table public.metric_snapshots enable row level security;
alter table public.account_snapshots enable row level security;
alter table public.tracked_topics enable row level security;
alter table public.trend_observations enable row level security;
alter table public.content_ideas enable row level security;
alter table public.content_drafts enable row level security;
alter table public.content_calendar enable row level security;
alter table public.content_analysis enable row level security;
alter table public.sync_jobs enable row level security;
alter table public.notifications enable row level security;

create policy "profiles_select_own" on public.profiles for select to authenticated using (id = auth.uid());
create policy "profiles_insert_own" on public.profiles for insert to authenticated with check (id = auth.uid());
create policy "profiles_update_own" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

create policy "workspace_select_member" on public.creator_workspaces for select to authenticated using (public.can_access_workspace(id));
create policy "workspace_insert_owner" on public.creator_workspaces for insert to authenticated with check (owner_id = auth.uid());
create policy "workspace_update_owner" on public.creator_workspaces for update to authenticated using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy "workspace_delete_owner" on public.creator_workspaces for delete to authenticated using (owner_id = auth.uid());

create policy "members_select_workspace" on public.workspace_members for select to authenticated using (public.can_access_workspace(workspace_id));
create policy "members_manage_owner" on public.workspace_members for all to authenticated using (exists (select 1 from public.creator_workspaces w where w.id = workspace_id and w.owner_id = auth.uid())) with check (exists (select 1 from public.creator_workspaces w where w.id = workspace_id and w.owner_id = auth.uid()));

create policy "preferences_workspace_access" on public.creator_preferences for all to authenticated using (public.can_access_workspace(workspace_id)) with check (public.can_access_workspace(workspace_id));
create policy "social_accounts_workspace_access" on public.social_accounts for all to authenticated using (public.can_access_workspace(workspace_id)) with check (public.can_access_workspace(workspace_id));
create policy "social_posts_workspace_access" on public.social_posts for all to authenticated using (public.can_access_workspace(workspace_id)) with check (public.can_access_workspace(workspace_id));
create policy "tracked_topics_workspace_access" on public.tracked_topics for all to authenticated using (public.can_access_workspace(workspace_id)) with check (public.can_access_workspace(workspace_id));
create policy "trend_observations_workspace_access" on public.trend_observations for all to authenticated using (public.can_access_workspace(workspace_id)) with check (public.can_access_workspace(workspace_id));
create policy "content_ideas_workspace_access" on public.content_ideas for all to authenticated using (public.can_access_workspace(workspace_id)) with check (public.can_access_workspace(workspace_id));
create policy "content_drafts_workspace_access" on public.content_drafts for all to authenticated using (public.can_access_workspace(workspace_id)) with check (public.can_access_workspace(workspace_id));
create policy "content_calendar_workspace_access" on public.content_calendar for all to authenticated using (public.can_access_workspace(workspace_id)) with check (public.can_access_workspace(workspace_id));
create policy "notifications_workspace_access" on public.notifications for all to authenticated using (public.can_access_workspace(workspace_id)) with check (public.can_access_workspace(workspace_id));

create policy "metric_snapshots_workspace_access" on public.metric_snapshots for all to authenticated
using (exists (select 1 from public.social_posts p where p.id = post_id and public.can_access_workspace(p.workspace_id)))
with check (exists (select 1 from public.social_posts p where p.id = post_id and public.can_access_workspace(p.workspace_id)));

create policy "account_snapshots_workspace_access" on public.account_snapshots for all to authenticated
using (exists (select 1 from public.social_accounts a where a.id = social_account_id and public.can_access_workspace(a.workspace_id)))
with check (exists (select 1 from public.social_accounts a where a.id = social_account_id and public.can_access_workspace(a.workspace_id)));

create policy "content_analysis_workspace_access" on public.content_analysis for all to authenticated
using (exists (select 1 from public.social_posts p where p.id = post_id and public.can_access_workspace(p.workspace_id)))
with check (exists (select 1 from public.social_posts p where p.id = post_id and public.can_access_workspace(p.workspace_id)));

create policy "sync_jobs_workspace_access" on public.sync_jobs for all to authenticated
using (exists (select 1 from public.social_accounts a where a.id = social_account_id and public.can_access_workspace(a.workspace_id)))
with check (exists (select 1 from public.social_accounts a where a.id = social_account_id and public.can_access_workspace(a.workspace_id)));

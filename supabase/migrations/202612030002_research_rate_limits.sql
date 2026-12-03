-- Per-client rate limits for the public auto-research Edge Function.
-- No rows are readable or writable from browser roles. The Edge Function uses service_role.

create table if not exists public.research_rate_limits (
  bucket_key text primary key,
  window_started_at timestamptz not null default now(),
  request_count integer not null default 0,
  updated_at timestamptz not null default now()
);

alter table public.research_rate_limits enable row level security;
revoke all on table public.research_rate_limits from public, anon, authenticated;

create or replace function public.consume_research_rate_limit(
  p_bucket_key text,
  p_max_requests integer,
  p_window_seconds integer
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  current_count integer;
begin
  if p_max_requests < 1 or p_window_seconds < 1 then
    raise exception 'Rate limit parameters must be positive';
  end if;

  insert into public.research_rate_limits (
    bucket_key, window_started_at, request_count, updated_at
  )
  values (p_bucket_key, now(), 1, now())
  on conflict (bucket_key) do update
  set
    window_started_at = case
      when public.research_rate_limits.window_started_at
        <= now() - make_interval(secs => p_window_seconds)
      then now()
      else public.research_rate_limits.window_started_at
    end,
    request_count = case
      when public.research_rate_limits.window_started_at
        <= now() - make_interval(secs => p_window_seconds)
      then 1
      else public.research_rate_limits.request_count + 1
    end,
    updated_at = now()
  returning request_count into current_count;

  return current_count <= p_max_requests;
end;
$$;

revoke all on function public.consume_research_rate_limit(text, integer, integer)
  from public, anon, authenticated;
grant execute on function public.consume_research_rate_limit(text, integer, integer)
  to service_role;

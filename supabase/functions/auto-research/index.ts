import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

type ResearchSource = 'web' | 'youtube' | 'facebook' | 'tiktok';
type TimeRange = 'day' | 'week' | 'month' | 'year' | 'any';

type RequestBody = {
  query?: string;
  region?: 'MM' | 'GLOBAL';
  timeRange?: TimeRange;
  sources?: ResearchSource[];
};

type TavilyResult = {
  title?: string;
  url?: string;
  content?: string;
  score?: number;
  published_date?: string | null;
};

type TavilyResponse = {
  answer?: string | null;
  results?: TavilyResult[];
  response_time?: number;
  error?: string;
  detail?: { error?: string };
  usage?: { credits?: number };
};

const allowedOrigins = new Set([
  'https://dawsanaye1494-hub.github.io',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
]);

const sourceConfig: Record<ResearchSource, { label: string; domains?: string[] }> = {
  web: { label: 'Open web' },
  youtube: { label: 'YouTube', domains: ['youtube.com', 'youtu.be'] },
  facebook: { label: 'Facebook', domains: ['facebook.com', 'fb.watch'] },
  tiktok: { label: 'TikTok', domains: ['tiktok.com'] },
};

function headersFor(origin: string | null) {
  const safeOrigin = origin && allowedOrigins.has(origin) ? origin : 'https://dawsanaye1494-hub.github.io';
  return {
    'Access-Control-Allow-Origin': safeOrigin,
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin',
  };
}

function json(data: unknown, status: number, headers: Record<string, string>) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...headers, 'Content-Type': 'application/json; charset=utf-8' },
  });
}

async function sha256(value: string) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest)).map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

function validSource(value: unknown): value is ResearchSource {
  return value === 'web' || value === 'youtube' || value === 'facebook' || value === 'tiktok';
}

function validTimeRange(value: unknown): value is TimeRange {
  return value === 'day' || value === 'week' || value === 'month' || value === 'year' || value === 'any';
}

async function searchSource(
  apiKey: string,
  source: ResearchSource,
  query: string,
  region: 'MM' | 'GLOBAL',
  timeRange: TimeRange,
) {
  const config = sourceConfig[source];
  const requestBody: Record<string, unknown> = {
    query: region === 'MM' ? `${query} Myanmar` : query,
    topic: 'general',
    search_depth: 'basic',
    max_results: 5,
    include_answer: true,
    include_raw_content: false,
    include_usage: true,
  };

  if (config.domains) requestBody.include_domains = config.domains;
  if (region === 'MM') requestBody.country = 'myanmar';
  if (timeRange !== 'any') requestBody.time_range = timeRange;

  const response = await fetch('https://api.tavily.com/search', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(requestBody),
    signal: AbortSignal.timeout(25_000),
  });

  const payload = await response.json() as TavilyResponse;
  if (!response.ok) {
    throw new Error(payload.detail?.error || payload.error || `Search provider returned HTTP ${response.status}.`);
  }

  const results = (payload.results ?? [])
    .filter((item) => {
      if (typeof item.url !== 'string' || typeof item.title !== 'string') return false;
      try {
        const parsed = new URL(item.url);
        if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false;
        if (!config.domains) return true;
        const host = parsed.hostname.toLowerCase();
        return config.domains.some((domain) => host === domain || host.endsWith('.' + domain));
      } catch {
        return false;
      }
    })
    .map((item) => ({
      title: String(item.title).slice(0, 300),
      url: String(item.url),
      content: String(item.content ?? '').slice(0, 1800),
      score: typeof item.score === 'number' ? item.score : null,
      publishedAt: item.published_date ?? null,
    }));

  return {
    source,
    label: config.label,
    answer: typeof payload.answer === 'string' ? payload.answer.slice(0, 4000) : null,
    results,
    resultCount: results.length,
    creditsUsed: typeof payload.usage?.credits === 'number' ? payload.usage.credits : null,
  };
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get('Origin');
  const corsHeaders = headersFor(origin);

  if (req.method === 'OPTIONS') {
    if (origin && !allowedOrigins.has(origin)) {
      return json({ error: 'Origin is not allowed.' }, 403, corsHeaders);
    }
    return new Response('ok', { headers: corsHeaders });
  }

  if (req.method !== 'POST') return json({ error: 'Method not allowed.' }, 405, corsHeaders);
  if (!origin || !allowedOrigins.has(origin)) return json({ error: 'Origin is not allowed.' }, 403, corsHeaders);

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY');
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  const tavilyKey = Deno.env.get('TAVILY_API_KEY');
  if (!supabaseUrl || !anonKey || !serviceRoleKey) {
    return json({ error: 'Supabase Edge Function secrets are incomplete. Configure the Supabase project secrets.' }, 503, corsHeaders);
  }
  if (!tavilyKey) {
    return json({ error: 'Auto Research is not configured yet. Add TAVILY_API_KEY to Supabase Edge Function secrets.' }, 503, corsHeaders);
  }

  if (req.headers.get('apikey') !== anonKey) {
    return json({ error: 'A valid Supabase public API key is required.' }, 401, corsHeaders);
  }

  let body: RequestBody;
  try {
    body = await req.json() as RequestBody;
  } catch {
    return json({ error: 'Request body must be valid JSON.' }, 400, corsHeaders);
  }

  const query = typeof body.query === 'string' ? body.query.trim() : '';
  if (query.length < 2 || query.length > 200) {
    return json({ error: 'Enter a research topic between 2 and 200 characters.' }, 400, corsHeaders);
  }

  const region = body.region === 'GLOBAL' ? 'GLOBAL' : 'MM';
  const timeRange = validTimeRange(body.timeRange) ? body.timeRange : 'month';
  const requestedSources = Array.isArray(body.sources) ? body.sources : ['web', 'youtube', 'facebook', 'tiktok'];
  const sources = [...new Set(requestedSources.filter(validSource))];
  if (sources.length === 0 || sources.length > 4) {
    return json({ error: 'Select at least one supported research source.' }, 400, corsHeaders);
  }

  const ip = req.headers.get('cf-connecting-ip')
    ?? req.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
    ?? 'shared-client';
  const ipHash = await sha256(ip);
  const admin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const [hourLimit, dayLimit] = await Promise.all([
    admin.rpc('consume_research_rate_limit', {
      p_bucket_key: `auto-research:hour:${ipHash}`,
      p_max_requests: 5,
      p_window_seconds: 3600,
    }),
    admin.rpc('consume_research_rate_limit', {
      p_bucket_key: `auto-research:day:${ipHash}`,
      p_max_requests: 20,
      p_window_seconds: 86400,
    }),
  ]);

  if (hourLimit.error || dayLimit.error) {
    return json({ error: 'Research rate-limit storage is unavailable. Apply migration 202612030002 before retrying.' }, 503, corsHeaders);
  }
  if (hourLimit.data !== true || dayLimit.data !== true) {
    return json({ error: 'Research limit reached for this network: up to 5 searches per hour and 20 per day. Please try later.' }, 429, corsHeaders);
  }

  const searches = await Promise.all(sources.map(async (source) => {
    try {
      return await searchSource(tavilyKey, source, query, region, timeRange);
    } catch (error) {
      return {
        source,
        label: sourceConfig[source].label,
        answer: null,
        results: [],
        resultCount: 0,
        error: error instanceof Error ? error.message : 'This source could not be searched.',
      };
    }
  }));

  const totalResults = searches.reduce((sum, search) => sum + search.resultCount, 0);
  const totalCredits = searches.reduce((sum, search) => sum + (typeof search.creditsUsed === 'number' ? search.creditsUsed : 0), 0);
  return json({
    query,
    region,
    timeRange,
    researchedAt: new Date().toISOString(),
    totalResults,
    totalCredits,
    searches,
    coverageNote: 'These are public pages found in a web search index. Search coverage is incomplete and changes over time. Results do not include private groups, private accounts, all platform posts, or private creator analytics.',
    sourceNote: 'YouTube, Facebook and TikTok entries are publicly indexed pages on those domains, not direct platform firehose/API access.',
  }, 200, corsHeaders);
});

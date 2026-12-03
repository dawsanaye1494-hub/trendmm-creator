const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return Response.json({ error: 'Method not allowed' }, { status: 405, headers: corsHeaders });
  const auth = req.headers.get('Authorization');
  if (!auth) return Response.json({ error: 'Authentication required.' }, { status: 401, headers: corsHeaders });

  // Add an approved AI provider implementation here. The API key belongs in Supabase
  // Edge Function secrets, never in VITE_ environment variables or browser code.
  if (!Deno.env.get('AI_PROVIDER_API_KEY')) {
    return Response.json({ error: 'AI provider is not configured. Use the clearly labelled local demo experience until a provider is configured.' }, { status: 503, headers: corsHeaders });
  }

  return Response.json({ error: 'AI provider adapter is not implemented yet.' }, { status: 501, headers: corsHeaders });
});

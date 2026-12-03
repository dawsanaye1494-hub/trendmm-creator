import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
};

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'GET') return Response.json({ error: 'Method not allowed' }, { status: 405, headers: corsHeaders });

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY');
  const authHeader = req.headers.get('Authorization');
  if (!supabaseUrl || !anonKey || !authHeader) return Response.json({ error: 'Authentication is required.' }, { status: 401, headers: corsHeaders });

  const supabase = createClient(supabaseUrl, anonKey, { global: { headers: { Authorization: authHeader } } });
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) return Response.json({ error: 'Invalid or expired session.' }, { status: 401, headers: corsHeaders });

  // Return presence only. Never return secret values to the client.
  const configured = {
    youtube: Boolean(Deno.env.get('YOUTUBE_CLIENT_ID') && Deno.env.get('YOUTUBE_CLIENT_SECRET')),
    meta: Boolean(Deno.env.get('META_APP_ID') && Deno.env.get('META_APP_SECRET')),
    tiktok: Boolean(Deno.env.get('TIKTOK_CLIENT_KEY') && Deno.env.get('TIKTOK_CLIENT_SECRET')),
    instagram: Boolean(Deno.env.get('INSTAGRAM_APP_ID') && Deno.env.get('INSTAGRAM_APP_SECRET')),
  };

  return Response.json({ configured, note: 'Credential presence does not mean provider approval, OAuth, scopes or API access are complete.' }, { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
});

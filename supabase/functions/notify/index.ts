// deno-lint-ignore-file no-explicit-any
// This edge function sends push notifications to the specified users
// or an entire family. It looks up tokens in the `push_tokens` table
// and then calls the Expo Push API. Failed tokens are cleaned up.

import { serve } from "https://deno.land/std@0.192.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const supabaseUrl = Deno.env.get("SUPABASE_URL");
const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? Deno.env.get("SUPABASE_ANON_KEY");

// initialise supabase client with service role key to read all tokens
const supabase = createClient(supabaseUrl!, serviceRoleKey!);

const handler = async (req: Request): Promise<Response> => {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' },
    });
  }
  let body: any;
  try {
    body = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON body' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }
  const { userIds, familyId, title, body: message, data } = body;
  if (!title || !message) {
    return new Response(JSON.stringify({ error: 'Missing title or body' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }
  try {
    let tokens: string[] = [];
    if (Array.isArray(userIds) && userIds.length > 0) {
      const { data: rows } = await supabase
        .from('push_tokens')
        .select('token')
        .in('user_id', userIds);
      tokens = (rows ?? []).map((r: any) => r.token);
    } else if (familyId) {
      // fetch all member user ids for the family
      const { data: memberRows } = await supabase
        .from('members')
        .select('user_id')
        .eq('family_id', familyId);
      const uids = (memberRows ?? []).map((m: any) => m.user_id);
      const { data: rows } = await supabase
        .from('push_tokens')
        .select('token')
        .in('user_id', uids);
      tokens = (rows ?? []).map((r: any) => r.token);
    }
    if (tokens.length === 0) {
      return new Response(JSON.stringify({ sent: 0 }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    // Construct messages according to Expo Push API
    const messages = tokens.map((token) => ({
      to: token,
      title,
      body: message,
      data: data ?? {},
    }));
    const expoRes = await fetch('https://exp.host/--/api/v2/push/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(messages),
    });
    const expoJson = await expoRes.json();
    // Clean up invalid tokens
    if (Array.isArray(expoJson?.data)) {
      const invalidTokens: string[] = [];
      expoJson.data.forEach((resp: any, idx: number) => {
        if (resp.status === 'error' && resp.details?.error === 'DeviceNotRegistered') {
          invalidTokens.push(tokens[idx]);
        }
      });
      if (invalidTokens.length > 0) {
        await supabase.from('push_tokens').delete().in('token', invalidTokens);
      }
    }
    return new Response(JSON.stringify({ sent: tokens.length }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ error: 'Failed to send notifications', details: String(err) }),
      { status: 500, headers: { 'Content-Type': 'application/json' } },
    );
  }
};

serve(handler);
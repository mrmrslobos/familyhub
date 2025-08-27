// deno-lint-ignore-file no-explicit-any
// Periodic scheduler that finds due tasks, upcoming events and meal prep
// reminders and sends push notifications via the `notify` function.

import { serve } from "https://deno.land/std@0.192.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const supabaseUrl = Deno.env.get('SUPABASE_URL');
const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? Deno.env.get('SUPABASE_ANON_KEY');
const supabase = createClient(supabaseUrl!, serviceRoleKey!);

async function checkDueTasks() {
  // Find tasks due in the next hour
  const now = new Date();
  const soon = new Date(now.getTime() + 60 * 60 * 1000);
  const { data: tasks } = await supabase
    .from('tasks')
    .select('id,family_id,title,due_at')
    .gte('due_at', now.toISOString())
    .lte('due_at', soon.toISOString())
    .neq('status', 'done');
  return tasks ?? [];
}

async function notifyFamilies(familyIds: string[], title: string, body: string) {
  // Invoke the notify function
  for (const famId of familyIds) {
    await fetch(`${supabase.functions.getUrl('notify')}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ familyId: famId, title, body }),
    });
  }
}

const handler = async (_req: Request): Promise<Response> => {
  try {
    const dueTasks = await checkDueTasks();
    const families: Record<string, number> = {};
    dueTasks.forEach((t: any) => {
      families[t.family_id] = (families[t.family_id] || 0) + 1;
    });
    for (const [famId, count] of Object.entries(families)) {
      await notifyFamilies([famId], 'Tasks due soon', `${count} task(s) are due in the next hour`);
    }
    return new Response(JSON.stringify({ tasksChecked: dueTasks.length }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ error: 'Scheduler failed', details: String(err) }),
      { status: 500, headers: { 'Content-Type': 'application/json' } },
    );
  }
};

serve(handler);
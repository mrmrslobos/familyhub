import { createClient } from '@supabase/supabase-js';

/**
 * Seed the database with sample data for demonstration.  This script
 * uses the service role key to bypass RLS and insert rows directly.
 * Make sure the following environment variables are set when running:
 *
 *   EXPO_PUBLIC_SUPABASE_URL
 *   SUPABASE_SERVICE_ROLE_KEY
 */
async function seed() {
  const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    throw new Error('Missing Supabase URL or service role key');
  }
  const supabase = createClient(url, serviceKey);

  // Create a demo family
  const { data: family, error: famErr } = await supabase
    .from('families')
    .insert({ name: 'Demo Family' })
    .select()
    .single();
  if (famErr) throw famErr;
  console.log('Created family', family);

  // In a real script you'd create users via Supabase Auth admin API. For
  // demonstration we assume a single user with auth uid equal to the
  // SUPABASE_SERVICE_ROLE_KEY (this is not secure in production). Adjust
  // as necessary.
  const userId = crypto.randomUUID();
  const { data: member, error: memErr } = await supabase
    .from('members')
    .insert({ user_id: userId, family_id: family.id, role: 'owner', display_name: 'Demo Owner' })
    .select()
    .single();
  if (memErr) throw memErr;
  console.log('Created member', member);

  // Insert some sample tasks
  await supabase.from('tasks').insert([
    {
      family_id: family.id,
      title: 'Buy groceries',
      notes: 'Milk, bread, eggs',
      due_at: new Date(Date.now() + 3600 * 1000).toISOString(),
      priority: 'med',
      assignees: [member.id],
      created_by: member.id,
    },
    {
      family_id: family.id,
      title: 'Walk the dog',
      notes: null,
      due_at: new Date(Date.now() + 7200 * 1000).toISOString(),
      priority: 'low',
      assignees: [member.id],
      created_by: member.id,
    },
  ]);
  console.log('Inserted sample tasks');
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
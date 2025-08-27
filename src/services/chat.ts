import supabase from '../lib/supabase';

export async function fetchMessages() {
  const { data, error } = await supabase
    .from('chat_messages')
    .select('*, members!chat_messages_sender_id_fkey(display_name)')
    .order('created_at', { ascending: true });
  if (error) throw error;
  return data;
}

export async function sendMessage(content: string) {
  const user = supabase.auth.user();
  if (!user) throw new Error('Not authenticated');
  const { data, error } = await supabase
    .from('chat_messages')
    .insert({ family_id: null, sender_id: user.id, content })
    .select()
    .single();
  if (error) throw error;
  return data;
}
import supabase from '../lib/supabase';

export async function fetchEvents() {
  const { data, error } = await supabase.from('events').select('*').order('starts_at', { ascending: true });
  if (error) throw error;
  return data;
}
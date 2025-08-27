import supabase from '../lib/supabase';

export async function fetchDevotions() {
  const { data, error } = await supabase
    .from('devotions')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data;
}
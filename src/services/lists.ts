import supabase from '../lib/supabase';

// Fetch lists for the current family
export async function fetchLists() {
  const { data, error } = await supabase.from('lists').select('*');
  if (error) throw error;
  return data;
}
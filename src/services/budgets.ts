import supabase from '../lib/supabase';

export async function fetchBudgets() {
  const { data, error } = await supabase.from('budgets').select('*').order('created_at', { ascending: false });
  if (error) throw error;
  return data;
}
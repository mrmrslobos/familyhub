import supabase from '../lib/supabase';

export async function fetchMealPlans() {
  const { data, error } = await supabase
    .from('meal_plan')
    .select('*')
    .order('week_start', { ascending: false });
  if (error) throw error;
  return data;
}
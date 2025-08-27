import { createClient } from '@supabase/supabase-js';

// Supabase client initialised with public anon key. Use service
// role key only on the server/edge functions.
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL as string;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY as string;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
export default supabase;
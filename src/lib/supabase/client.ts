import { createBrowserClient } from '@supabase/ssr';

export function createClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://tzvwtmxsaqcqthhnephu.supabase.co';
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'sb_publishable_fy3Dotefm0xFi412nqHr3w_5_cLOp71';

  return createBrowserClient(supabaseUrl, supabaseAnonKey);
}

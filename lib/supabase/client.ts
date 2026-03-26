import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

// During build time, we may not have env vars, so use defaults to prevent build errors
const url = supabaseUrl || 'https://placeholder.supabase.co';
const key = supabaseAnonKey || 'placeholder-key';

// Client for browser/user operations (uses anon key with RLS)
export const supabase = createClient(url, key, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
});

// Admin client for server-side operations (uses service role key, bypasses RLS)
export const supabaseAdmin = createClient(
  url,
  supabaseServiceRoleKey || key,
  {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  }
);

// Runtime validation to warn if running with placeholder credentials
if (typeof window === 'undefined' && url.includes('placeholder')) {
  console.warn(
    'Warning: Supabase credentials not configured. Please set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY environment variables.'
  );
}

// Export types for use in components and functions
export type SupabaseClient = typeof supabase;

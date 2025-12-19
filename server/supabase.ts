import { createClient } from '@supabase/supabase-js';
import type { Database } from '@shared/database.types';

// Server-side Supabase client with service role key for admin operations
// This client bypasses Row Level Security (RLS) policies
// Use this only for server-side operations that require elevated privileges

if (!process.env.VITE_SUPABASE_URL) {
  throw new Error(
    "VITE_SUPABASE_URL must be set. Please set your Supabase project URL in the .env file.",
  );
}

if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
  console.warn(
    "SUPABASE_SERVICE_ROLE_KEY is not set. Some admin operations may not work.",
  );
}

export const supabaseAdmin = createClient<Database>(
  process.env.VITE_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY || '',
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  }
);


import { createClient, type SupabaseClient } from '@supabase/supabase-js';

let cachedPublicClient: SupabaseClient | null = null;
let cachedPublicKey = '';

let cachedServerClient: SupabaseClient | null = null;
let cachedServerKey = '';

export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || '';
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() || '';

  if (!url || !anonKey) return false;
  if (url.includes('your-project-id') || anonKey.includes('your-supabase-anon-key')) {
    return false;
  }

  return url.startsWith('http://') || url.startsWith('https://');
}

export function getPublicSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
  const sig = `${url}|${anonKey}`;

  if (cachedPublicClient && cachedPublicKey === sig) {
    return cachedPublicClient;
  }

  cachedPublicClient = createClient(url, anonKey, {
    auth: { persistSession: false },
  });
  cachedPublicKey = sig;
  return cachedPublicClient;
}

export function getServerSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY &&
    !process.env.SUPABASE_SERVICE_ROLE_KEY.includes('your-supabase-service-role-key')
      ? process.env.SUPABASE_SERVICE_ROLE_KEY
      : process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
  const sig = `${url}|${key}`;

  if (cachedServerClient && cachedServerKey === sig) {
    return cachedServerClient;
  }

  cachedServerClient = createClient(url, key, {
    auth: { persistSession: false },
  });
  cachedServerKey = sig;
  return cachedServerClient;
}

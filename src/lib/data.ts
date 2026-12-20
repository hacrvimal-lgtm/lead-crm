import { getDemoStore } from './demo-store';
import { getServerSupabaseClient, isSupabaseConfigured } from './supabase';
import {
  DEFAULT_ADMIN_SETTINGS,
  DEFAULT_PUBLIC_SETTINGS,
  type GlobalSettings,
  type Lead,
  type PublicSettings,
  type ReviewItem,
} from './types';

export function sanitizePublicSettings(settings: GlobalSettings): PublicSettings {
  const { admin_pin: _omitted, ...publicOnly } = settings;
  return publicOnly;
}

export async function fetchAdminSettings(): Promise<GlobalSettings> {
  if (!isSupabaseConfigured()) {
    return { ...getDemoStore().settings };
  }

  const supabase = getServerSupabaseClient();
  if (!supabase) return { ...DEFAULT_ADMIN_SETTINGS };

  const { data, error } = await supabase
    .from('settings')
    .select('*')
    .eq('id', 1)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to load settings: ${error.message}`);
  }

  if (!data) {
    return { ...DEFAULT_ADMIN_SETTINGS };
  }

  return {
    ...DEFAULT_ADMIN_SETTINGS,
    ...data,
    monthly_target: Number(data.monthly_target ?? DEFAULT_ADMIN_SETTINGS.monthly_target),
  };
}

export async function fetchPublicSettings(): Promise<PublicSettings> {
  if (!isSupabaseConfigured()) {
    return sanitizePublicSettings(getDemoStore().settings);
  }

  const supabase = getServerSupabaseClient();
  if (!supabase) return { ...DEFAULT_PUBLIC_SETTINGS };

  const { data, error } = await supabase
    .from('settings')
    .select(
      'id, brand_logo_url, founder_image_url, youtube_video_url, youtube_position, whatsapp_number, hacker_hub_link, monthly_target, thankyou_paid_msg, thankyou_free_msg'
    )
    .eq('id', 1)
    .maybeSingle();

  if (error || !data) {
    return { ...DEFAULT_PUBLIC_SETTINGS };
  }

  return {
    ...DEFAULT_PUBLIC_SETTINGS,
    ...data,
    monthly_target: Number(data.monthly_target ?? DEFAULT_PUBLIC_SETTINGS.monthly_target),
  };
}

export async function fetchReviews(): Promise<ReviewItem[]> {
  if (!isSupabaseConfigured()) {
    return [...getDemoStore().reviews];
  }

  const supabase = getServerSupabaseClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from('reviews')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`Failed to load reviews: ${error.message}`);
  }

  return (data ?? []) as ReviewItem[];
}

export async function fetchLeads(): Promise<Lead[]> {
  if (!isSupabaseConfigured()) {
    return [...getDemoStore().leads].sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  }

  const supabase = getServerSupabaseClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from('leads')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`Failed to load leads: ${error.message}`);
  }

  return ((data ?? []) as Lead[]).map((lead) => ({
    ...lead,
    paid_amount: Number(lead.paid_amount ?? 0),
  }));
}

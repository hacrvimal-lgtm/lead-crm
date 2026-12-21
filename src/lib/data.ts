import { getDemoStore } from './demo-store';
import { getServerSupabaseClient, isSupabaseConfigured } from './supabase';
import {
  DEFAULT_ADMIN_SETTINGS,
  DEFAULT_FORM_QUESTIONS,
  DEFAULT_PUBLIC_SETTINGS,
  type FormQuestion,
  type GlobalSettings,
  type Lead,
  type PublicSettings,
  type QuestionOption,
  type ReviewItem,
} from './types';

function isMissingTableError(message: string): boolean {
  const lower = message.toLowerCase();
  return (
    lower.includes('schema cache') ||
    lower.includes('does not exist') ||
    lower.includes('could not find the table') ||
    lower.includes('pgrst205') ||
    lower.includes('42p01')
  );
}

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
    if (isMissingTableError(error.message)) {
      console.warn('Supabase `settings` table not found yet; using default admin settings.');
      return { ...DEFAULT_ADMIN_SETTINGS };
    }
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
    console.warn(`Failed to load reviews (${error.message}); returning empty reviews list.`);
    return [];
  }

  return (data ?? []) as ReviewItem[];
}

export async function fetchLeads(): Promise<{ leads: Lead[]; schemaMissing: boolean }> {
  if (!isSupabaseConfigured()) {
    const leads = [...getDemoStore().leads].sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
    return { leads, schemaMissing: false };
  }

  const supabase = getServerSupabaseClient();
  if (!supabase) return { leads: [], schemaMissing: false };

  const { data, error } = await supabase
    .from('leads')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    if (isMissingTableError(error.message)) {
      console.warn('Supabase `leads` table not found yet.');
      return { leads: [], schemaMissing: true };
    }
    throw new Error(`Failed to load leads: ${error.message}`);
  }

  const leads = ((data ?? []) as Lead[]).map((lead) => ({
    ...lead,
    paid_amount: Number(lead.paid_amount ?? 0),
  }));

  return { leads, schemaMissing: false };
}

function normalizeQuestionRow(row: Record<string, unknown>): FormQuestion {
  return {
    id: String(row.id),
    created_at: String(row.created_at ?? new Date().toISOString()),
    step_number: Number(row.step_number ?? 1),
    sort_order: Number(row.sort_order ?? 1),
    field_key: String(row.field_key ?? 'custom'),
    question_text: String(row.question_text ?? ''),
    helper_text: String(row.helper_text ?? ''),
    input_type: (row.input_type as FormQuestion['input_type']) ?? 'text',
    options: Array.isArray(row.options) ? (row.options as QuestionOption[]) : [],
    is_required: row.is_required !== false,
    status: row.status === 'published' ? 'published' : 'draft',
  };
}

export async function fetchFormQuestions(
  publishedOnly = false
): Promise<{ questions: FormQuestion[]; tableMissing: boolean }> {
  if (!isSupabaseConfigured()) {
    const all = [...getDemoStore().questions].sort(
      (a, b) => a.step_number - b.step_number || a.sort_order - b.sort_order
    );
    return {
      questions: publishedOnly ? all.filter((q) => q.status === 'published') : all,
      tableMissing: false,
    };
  }

  const supabase = getServerSupabaseClient();
  if (!supabase) {
    return {
      questions: DEFAULT_FORM_QUESTIONS,
      tableMissing: false,
    };
  }

  let query = supabase
    .from('form_questions')
    .select('*')
    .order('step_number', { ascending: true })
    .order('sort_order', { ascending: true });

  if (publishedOnly) {
    query = query.eq('status', 'published');
  }

  const { data, error } = await query;

  if (error) {
    console.warn(`Supabase form_questions unavailable (${error.message}); using defaults.`);
    return {
      questions: DEFAULT_FORM_QUESTIONS,
      tableMissing: isMissingTableError(error.message),
    };
  }

  const normalized = (data ?? []).map((r) =>
    normalizeQuestionRow(r as Record<string, unknown>)
  );

  if (normalized.length === 0 && publishedOnly) {
    return { questions: DEFAULT_FORM_QUESTIONS, tableMissing: false };
  }

  return { questions: normalized, tableMissing: false };
}

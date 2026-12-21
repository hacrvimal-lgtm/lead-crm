import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/auth';
import { revalidatePublicLanding } from '@/lib/cache';
import { fetchFormQuestions } from '@/lib/data';
import { getDemoStore } from '@/lib/demo-store';
import { getServerSupabaseClient, isSupabaseConfigured } from '@/lib/supabase';
import type { FormQuestion, QuestionInputType, QuestionOption } from '@/lib/types';

export const dynamic = 'force-dynamic';

const VALID_TYPES = new Set<QuestionInputType>([
  'text',
  'phone',
  'options',
  'budget_graph',
  'timeline_meter',
  'boolean',
]);

function sanitizeOptions(raw: unknown): QuestionOption[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item, idx) => {
      if (!item || typeof item !== 'object') return null;
      const obj = item as Record<string, unknown>;
      const label = String(obj.label ?? '').trim();
      const value = String(obj.value ?? label).trim();
      if (!label) return null;
      const option: QuestionOption = {
        id: String(obj.id || `opt-${Date.now()}-${idx}`),
        label,
        value: value || label,
      };
      if (obj.shortLabel !== undefined && String(obj.shortLabel).trim()) {
        option.shortLabel = String(obj.shortLabel).trim();
      }
      if (obj.meterPct !== undefined && Number.isFinite(Number(obj.meterPct))) {
        option.meterPct = Math.max(0, Math.min(100, Number(obj.meterPct)));
      }
      return option;
    })
    .filter((o): o is QuestionOption => Boolean(o));
}

function slugifyFieldKey(text: string): string {
  const base = text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 32);
  return base || `custom_${Date.now()}`;
}

function sortQuestions(list: FormQuestion[]): FormQuestion[] {
  return [...list].sort(
    (a, b) => a.step_number - b.step_number || a.sort_order - b.sort_order
  );
}

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { questions, tableMissing } = await fetchFormQuestions(false);
    return NextResponse.json({ questions, tableMissing });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to load questions';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();

    // Duplicate existing question
    if (body.action === 'duplicate' && typeof body.sourceId === 'string') {
      const { questions } = await fetchFormQuestions(false);
      const source = questions.find((q) => q.id === body.sourceId);
      if (!source) {
        return NextResponse.json({ error: 'Source question not found.' }, { status: 404 });
      }

      const clonedOptions = source.options.map((o, i) => ({
        ...o,
        id: `opt-${Date.now()}-${i}`,
      }));
      const newPayload = {
        step_number: source.step_number,
        sort_order: source.sort_order + 1,
        field_key: `${source.field_key}_copy_${Math.random().toString(36).slice(2, 5)}`,
        question_text: `${source.question_text} (Copy)`,
        helper_text: source.helper_text,
        input_type: source.input_type,
        options: clonedOptions,
        is_required: source.is_required,
        status: 'draft' as const,
      };

      if (!isSupabaseConfigured()) {
        const created: FormQuestion = {
          id: `demo-q-${Date.now()}`,
          created_at: new Date().toISOString(),
          ...newPayload,
        };
        const store = getDemoStore();
        store.questions = sortQuestions([...store.questions, created]);
        revalidatePublicLanding();
        return NextResponse.json({ question: created }, { status: 201 });
      }

      const supabase = getServerSupabaseClient();
      if (!supabase) {
        return NextResponse.json({ error: 'Database unavailable.' }, { status: 500 });
      }

      const { data, error } = await supabase
        .from('form_questions')
        .insert(newPayload)
        .select('*')
        .single();

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }
      revalidatePublicLanding();
      return NextResponse.json({ question: data }, { status: 201 });
    }

    // Create new question
    const question_text = typeof body.question_text === 'string' ? body.question_text.trim() : '';
    const helper_text = typeof body.helper_text === 'string' ? body.helper_text.trim() : '';
    const step_number = Math.max(1, Number(body.step_number) || 2);
    const sort_order = Math.max(1, Number(body.sort_order) || 1);
    const input_type: QuestionInputType = VALID_TYPES.has(body.input_type)
      ? body.input_type
      : 'options';
    const rawKey = typeof body.field_key === 'string' ? body.field_key.trim() : '';
    const field_key = rawKey ? slugifyFieldKey(rawKey) : slugifyFieldKey(question_text);
    const options = sanitizeOptions(body.options);
    const is_required = body.is_required !== false;
    const status: 'draft' | 'published' = body.status === 'published' ? 'published' : 'draft';

    if (!question_text) {
      return NextResponse.json({ error: 'Question text is required.' }, { status: 400 });
    }

    const payload = {
      step_number,
      sort_order,
      field_key,
      question_text,
      helper_text,
      input_type,
      options,
      is_required,
      status,
    };

    if (!isSupabaseConfigured()) {
      const created: FormQuestion = {
        id: `demo-q-${Date.now()}`,
        created_at: new Date().toISOString(),
        ...payload,
      };
      const store = getDemoStore();
      store.questions = sortQuestions([...store.questions, created]);
      return NextResponse.json({ question: created }, { status: 201 });
    }

    const supabase = getServerSupabaseClient();
    if (!supabase) {
      return NextResponse.json({ error: 'Database unavailable.' }, { status: 500 });
    }

    const { data, error } = await supabase
      .from('form_questions')
      .insert(payload)
      .select('*')
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ question: data }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to create question';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function PATCH(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();

    // Bulk Publish All Drafts
    if (body.action === 'publish_all') {
      if (!isSupabaseConfigured()) {
        const store = getDemoStore();
        store.questions = store.questions.map((q) => ({ ...q, status: 'published' }));
        revalidatePublicLanding();
        return NextResponse.json({ questions: sortQuestions(store.questions) });
      }

      const supabase = getServerSupabaseClient();
      if (!supabase) {
        return NextResponse.json({ error: 'Database unavailable.' }, { status: 500 });
      }

      const { error } = await supabase
        .from('form_questions')
        .update({ status: 'published' })
        .eq('status', 'draft');

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }

      const { questions } = await fetchFormQuestions(false);
      revalidatePublicLanding();
      return NextResponse.json({ questions });
    }

    const id = typeof body.id === 'string' ? body.id.trim() : '';
    if (!id) {
      return NextResponse.json({ error: 'Question ID is required.' }, { status: 400 });
    }

    const updates: Record<string, unknown> = {};
    if (body.question_text !== undefined) {
      const text = String(body.question_text).trim();
      if (!text) {
        return NextResponse.json({ error: 'Question text cannot be empty.' }, { status: 400 });
      }
      updates.question_text = text;
    }
    if (body.helper_text !== undefined) updates.helper_text = String(body.helper_text).trim();
    if (body.step_number !== undefined) updates.step_number = Math.max(1, Number(body.step_number) || 1);
    if (body.sort_order !== undefined) updates.sort_order = Math.max(1, Number(body.sort_order) || 1);
    if (body.input_type !== undefined && VALID_TYPES.has(body.input_type)) {
      updates.input_type = body.input_type;
    }
    if (body.options !== undefined) updates.options = sanitizeOptions(body.options);
    if (body.is_required !== undefined) updates.is_required = Boolean(body.is_required);
    if (body.status === 'draft' || body.status === 'published') {
      updates.status = body.status;
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ error: 'No valid fields to update.' }, { status: 400 });
    }

    if (!isSupabaseConfigured()) {
      const store = getDemoStore();
      const idx = store.questions.findIndex((q) => q.id === id);
      if (idx === -1) {
        return NextResponse.json({ error: 'Question not found.' }, { status: 404 });
      }
      store.questions[idx] = { ...store.questions[idx], ...updates };
      store.questions = sortQuestions(store.questions);
      const updated = store.questions.find((q) => q.id === id);
      return NextResponse.json({ question: updated });
    }

    const supabase = getServerSupabaseClient();
    if (!supabase) {
      return NextResponse.json({ error: 'Database unavailable.' }, { status: 500 });
    }

    const { data, error } = await supabase
      .from('form_questions')
      .update(updates)
      .eq('id', id)
      .select('*')
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    revalidatePublicLanding();
    return NextResponse.json({ question: data });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to update question';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id')?.trim();
    if (!id) {
      return NextResponse.json({ error: 'Question ID is required.' }, { status: 400 });
    }

    if (!isSupabaseConfigured()) {
      const store = getDemoStore();
      store.questions = store.questions.filter((q) => q.id !== id);
      revalidatePublicLanding();
      return NextResponse.json({ success: true });
    }

    const supabase = getServerSupabaseClient();
    if (!supabase) {
      return NextResponse.json({ error: 'Database unavailable.' }, { status: 500 });
    }

    const { error } = await supabase.from('form_questions').delete().eq('id', id);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    revalidatePublicLanding();
    return NextResponse.json({ success: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to delete question';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

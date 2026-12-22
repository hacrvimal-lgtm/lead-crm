import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/auth';
import { fetchLeads } from '@/lib/data';
import { getDemoStore } from '@/lib/demo-store';
import { getServerSupabaseClient, isSupabaseConfigured } from '@/lib/supabase';
import { PIPELINE_STATUSES, type PipelineStatus } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { leads, schemaMissing } = await fetchLeads();
    return NextResponse.json({ leads, schemaMissing });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to load leads';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const id = typeof body.id === 'string' ? body.id.trim() : '';
    if (!id) {
      return NextResponse.json({ error: 'Lead ID is required.' }, { status: 400 });
    }

    const updates: Record<string, unknown> = {};

    if (body.pipeline_status !== undefined) {
      if (!(PIPELINE_STATUSES as readonly string[]).includes(body.pipeline_status)) {
        return NextResponse.json({ error: 'Invalid pipeline status.' }, { status: 400 });
      }
      updates.pipeline_status = body.pipeline_status as PipelineStatus;
    }

    if (body.paid_amount !== undefined) {
      const amount = Number(body.paid_amount);
      if (!Number.isFinite(amount) || amount < 0) {
        return NextResponse.json({ error: 'Invalid paid amount.' }, { status: 400 });
      }
      updates.paid_amount = amount;
    }

    if (body.next_followup_date !== undefined) {
      if (body.next_followup_date === null || body.next_followup_date === '') {
        updates.next_followup_date = null;
      } else if (
        typeof body.next_followup_date === 'string' &&
        /^\d{4}-\d{2}-\d{2}$/.test(body.next_followup_date)
      ) {
        updates.next_followup_date = body.next_followup_date;
      } else {
        return NextResponse.json({ error: 'Invalid follow-up date.' }, { status: 400 });
      }
    }

    if (body.call_notes !== undefined) {
      updates.call_notes = typeof body.call_notes === 'string' ? body.call_notes : '';
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ error: 'No valid fields to update.' }, { status: 400 });
    }

    if (!isSupabaseConfigured()) {
      const store = getDemoStore();
      const idx = store.leads.findIndex((l) => l.id === id);
      if (idx === -1) {
        return NextResponse.json({ error: 'Lead not found.' }, { status: 404 });
      }
      store.leads[idx] = { ...store.leads[idx], ...updates };
      return NextResponse.json({ lead: store.leads[idx] });
    }

    const supabase = getServerSupabaseClient();
    if (!supabase) {
      return NextResponse.json({ error: 'Database unavailable.' }, { status: 500 });
    }

    const { data, error } = await supabase
      .from('leads')
      .update(updates)
      .eq('id', id)
      .select('*')
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      lead: { ...data, paid_amount: Number(data.paid_amount ?? 0) },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to update lead';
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
      return NextResponse.json({ error: 'Lead ID is required.' }, { status: 400 });
    }

    if (!isSupabaseConfigured()) {
      const store = getDemoStore();
      const before = store.leads.length;
      store.leads = store.leads.filter((l) => l.id !== id);
      if (store.leads.length === before) {
        return NextResponse.json({ error: 'Lead not found.' }, { status: 404 });
      }
      return NextResponse.json({ success: true });
    }

    const supabase = getServerSupabaseClient();
    if (!supabase) {
      return NextResponse.json({ error: 'Database unavailable.' }, { status: 500 });
    }

    const { error } = await supabase.from('leads').delete().eq('id', id);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to delete lead';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

import { NextResponse } from 'next/server';
import { fetchPublicSettings } from '@/lib/data';
import { getDemoStore } from '@/lib/demo-store';
import {
  classifyLead,
  isPaidBudgetTier,
  normalizeIndianPhone,
} from '@/lib/lead-classifier';
import { getServerSupabaseClient, isSupabaseConfigured } from '@/lib/supabase';
import {
  BUDGET_TIERS,
  LEAD_GOALS,
  STATUS_ROLES,
  TIMELINES,
  type Lead,
} from '@/lib/types';
import { buildLeadThankYouWhatsAppUrl } from '@/lib/whatsapp';

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const city = typeof body.city === 'string' ? body.city.trim() : '';
    const rawPhone = typeof body.phone === 'string' ? body.phone.trim() : '';
    const status_role = typeof body.status_role === 'string' ? body.status_role.trim() : '';
    const goal = typeof body.goal === 'string' ? body.goal.trim() : '';
    const budget_tier = typeof body.budget_tier === 'string' ? body.budget_tier.trim() : '';
    const timeline = typeof body.timeline === 'string' ? body.timeline.trim() : '';
    const has_laptop = Boolean(body.has_laptop);

    if (!name || name.length < 2) {
      return NextResponse.json({ error: 'Please enter your full name.' }, { status: 400 });
    }

    const phone = normalizeIndianPhone(rawPhone);
    if (!phone) {
      return NextResponse.json(
        { error: 'Please enter a valid 10-digit WhatsApp / mobile number.' },
        { status: 400 }
      );
    }

    if (!city || city.length < 2) {
      return NextResponse.json({ error: 'Please enter your city.' }, { status: 400 });
    }

    if (!(STATUS_ROLES as readonly string[]).includes(status_role)) {
      return NextResponse.json({ error: 'Please select your current status.' }, { status: 400 });
    }

    if (!(LEAD_GOALS as readonly string[]).includes(goal)) {
      return NextResponse.json({ error: 'Please select your main goal.' }, { status: 400 });
    }

    if (!(BUDGET_TIERS as readonly string[]).includes(budget_tier)) {
      return NextResponse.json({ error: 'Please select your budget readiness.' }, { status: 400 });
    }

    if (!(TIMELINES as readonly string[]).includes(timeline)) {
      return NextResponse.json({ error: 'Please select your preferred timeline.' }, { status: 400 });
    }

    const lead_tag = classifyLead({ budget_tier, timeline, has_laptop });
    const newLeadPayload = {
      name,
      phone,
      city,
      status_role,
      goal,
      budget_tier,
      timeline,
      has_laptop,
      lead_tag,
      pipeline_status: 'New' as const,
      paid_amount: 0,
      next_followup_date: null,
      call_notes: '',
    };

    let insertedId = '';

    if (!isSupabaseConfigured()) {
      const demoLead: Lead = {
        id: `demo-${Date.now()}`,
        created_at: new Date().toISOString(),
        ...newLeadPayload,
      };
      getDemoStore().leads.unshift(demoLead);
      insertedId = demoLead.id;
    } else {
      const supabase = getServerSupabaseClient();
      if (!supabase) {
        return NextResponse.json({ error: 'Database client unavailable.' }, { status: 500 });
      }

      const { data, error } = await supabase
        .from('leads')
        .insert(newLeadPayload)
        .select('id')
        .single();

      if (error) {
        return NextResponse.json(
          { error: `Could not submit application: ${error.message}` },
          { status: 500 }
        );
      }
      insertedId = data.id;
    }

    const settings = await fetchPublicSettings();
    const isPaid = isPaidBudgetTier(budget_tier);

    return NextResponse.json(
      {
        success: true,
        leadId: insertedId,
        isPaid,
        thankYouMessage: isPaid
          ? settings.thankyou_paid_msg
          : settings.thankyou_free_msg,
        whatsappUrl: isPaid
          ? buildLeadThankYouWhatsAppUrl(settings.whatsapp_number, name, budget_tier)
          : null,
        hackerHubLink: !isPaid ? settings.hacker_hub_link : null,
      },
      { status: 201 }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Invalid request payload';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

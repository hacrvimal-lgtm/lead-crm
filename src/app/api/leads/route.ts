import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { fetchCachedLandingData } from '@/lib/cache';
import { getDemoStore } from '@/lib/demo-store';
import {
  classifyLead,
  isPaidBudgetTier,
  normalizeIndianPhone,
} from '@/lib/lead-classifier';
import { getServerSupabaseClient, isSupabaseConfigured } from '@/lib/supabase';
import type { Lead } from '@/lib/types';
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
    const custom_answers: Record<string, string> =
      body.custom_answers && typeof body.custom_answers === 'object'
        ? Object.fromEntries(
            Object.entries(body.custom_answers)
              .filter(([, v]) => v !== undefined && v !== null)
              .map(([k, v]) => [String(k), String(v).trim()])
          )
        : {};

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

    if (!status_role) {
      return NextResponse.json({ error: 'Please select your current status.' }, { status: 400 });
    }

    if (!goal) {
      return NextResponse.json({ error: 'Please select your main goal.' }, { status: 400 });
    }

    if (!budget_tier) {
      return NextResponse.json({ error: 'Please select your budget readiness.' }, { status: 400 });
    }

    if (!timeline) {
      return NextResponse.json({ error: 'Please select your preferred timeline.' }, { status: 400 });
    }

    const leadId = crypto.randomUUID();
    const lead_tag = classifyLead({ budget_tier, timeline, has_laptop });
    const basePayload = {
      id: leadId,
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

    // Start reading cached settings in parallel (0 Supabase calls when cached)
    const cachedSettingsPromise = fetchCachedLandingData().then((d) => d.settings);

    if (!isSupabaseConfigured()) {
      const demoLead: Lead = {
        created_at: new Date().toISOString(),
        ...basePayload,
        custom_answers,
      };
      getDemoStore().leads.unshift(demoLead);
    } else {
      const supabase = getServerSupabaseClient();
      if (!supabase) {
        return NextResponse.json({ error: 'Database client unavailable.' }, { status: 500 });
      }

      const payloadWithCustom =
        Object.keys(custom_answers).length > 0
          ? { ...basePayload, custom_answers }
          : basePayload;

      // Single lightweight insert (no extra RETURNING/select round-trip)
      let { error } = await supabase.from('leads').insert(payloadWithCustom);

      if (
        error &&
        Object.keys(custom_answers).length > 0 &&
        error.message.toLowerCase().includes('custom_answers')
      ) {
        const retry = await supabase.from('leads').insert(basePayload);
        error = retry.error;
      }

      if (error) {
        return NextResponse.json(
          { error: `Could not submit application: ${error.message}` },
          { status: 500 }
        );
      }
    }

    const settings = await cachedSettingsPromise;
    const isPaid = isPaidBudgetTier(budget_tier);

    return NextResponse.json(
      {
        success: true,
        leadId,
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

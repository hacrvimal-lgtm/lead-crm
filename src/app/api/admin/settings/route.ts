import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/auth';
import { revalidatePublicLanding } from '@/lib/cache';
import { fetchAdminSettings } from '@/lib/data';
import { getDemoStore } from '@/lib/demo-store';
import { normalizeIndianPhone } from '@/lib/lead-classifier';
import { getServerSupabaseClient, isSupabaseConfigured } from '@/lib/supabase';
import { extractYouTubeVideoId } from '@/lib/youtube';

export const dynamic = 'force-dynamic';

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const settings = await fetchAdminSettings();
    return NextResponse.json({ settings });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to load settings';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const updates: Record<string, unknown> = {};

    if (body.admin_pin !== undefined) {
      const pin = String(body.admin_pin).trim();
      if (!/^[0-9]{4}$/.test(pin)) {
        return NextResponse.json(
          { error: 'Admin PIN must be exactly 4 digits.' },
          { status: 400 }
        );
      }
      updates.admin_pin = pin;
    }

    if (body.brand_logo_url !== undefined) {
      updates.brand_logo_url = String(body.brand_logo_url).trim();
    }

    if (body.founder_image_url !== undefined) {
      updates.founder_image_url = String(body.founder_image_url).trim();
    }

    if (body.youtube_video_url !== undefined) {
      const url = String(body.youtube_video_url).trim();
      if (url && !extractYouTubeVideoId(url)) {
        return NextResponse.json(
          { error: 'Please provide a valid YouTube video URL (or leave blank).' },
          { status: 400 }
        );
      }
      updates.youtube_video_url = url;
    }

    if (body.youtube_position !== undefined) {
      if (body.youtube_position !== 'above_form' && body.youtube_position !== 'below_form') {
        return NextResponse.json({ error: 'Invalid YouTube position.' }, { status: 400 });
      }
      updates.youtube_position = body.youtube_position;
    }

    if (body.whatsapp_number !== undefined) {
      const normalized = normalizeIndianPhone(String(body.whatsapp_number));
      if (!normalized) {
        return NextResponse.json(
          { error: 'WhatsApp number must be a valid 10-digit number.' },
          { status: 400 }
        );
      }
      updates.whatsapp_number = normalized;
    }

    if (body.hacker_hub_link !== undefined) {
      updates.hacker_hub_link = String(body.hacker_hub_link).trim();
    }

    if (body.monthly_target !== undefined) {
      const target = Number(body.monthly_target);
      if (!Number.isFinite(target) || target < 0) {
        return NextResponse.json(
          { error: 'Monthly target must be a positive number.' },
          { status: 400 }
        );
      }
      updates.monthly_target = target;
    }

    if (body.thankyou_paid_msg !== undefined) {
      const msg = String(body.thankyou_paid_msg).trim();
      if (!msg) {
        return NextResponse.json(
          { error: 'Paid tier thank-you message cannot be empty.' },
          { status: 400 }
        );
      }
      updates.thankyou_paid_msg = msg;
    }

    if (body.thankyou_free_msg !== undefined) {
      const msg = String(body.thankyou_free_msg).trim();
      if (!msg) {
        return NextResponse.json(
          { error: 'Free tier thank-you message cannot be empty.' },
          { status: 400 }
        );
      }
      updates.thankyou_free_msg = msg;
    }

    if (!isSupabaseConfigured()) {
      const store = getDemoStore();
      store.settings = { ...store.settings, ...updates };
      revalidatePublicLanding();
      return NextResponse.json({ settings: store.settings });
    }

    const supabase = getServerSupabaseClient();
    if (!supabase) {
      return NextResponse.json({ error: 'Database unavailable.' }, { status: 500 });
    }

    const { data, error } = await supabase
      .from('settings')
      .upsert({ id: 1, ...updates }, { onConflict: 'id' })
      .select('*')
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    revalidatePublicLanding();
    return NextResponse.json({
      settings: { ...data, monthly_target: Number(data.monthly_target ?? 200000) },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to save settings';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

import { NextResponse } from 'next/server';
import { fetchPublicSettings, fetchReviews } from '@/lib/data';
import { isSupabaseConfigured } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const [settings, reviews] = await Promise.all([
      fetchPublicSettings(),
      fetchReviews(),
    ]);

    return NextResponse.json({
      settings,
      reviews,
      supabaseConfigured: isSupabaseConfigured(),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to load configuration';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

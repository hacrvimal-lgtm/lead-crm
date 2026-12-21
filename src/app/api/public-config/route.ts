import { NextResponse } from 'next/server';
import { fetchCachedLandingData } from '@/lib/cache';
import { isSupabaseConfigured } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const { settings, reviews, questions } = await fetchCachedLandingData();

    return NextResponse.json(
      {
        settings,
        reviews,
        questions,
        supabaseConfigured: isSupabaseConfigured(),
      },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=3600',
        },
      }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to load configuration';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

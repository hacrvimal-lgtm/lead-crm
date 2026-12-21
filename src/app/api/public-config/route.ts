import { NextResponse } from 'next/server';
import { fetchFormQuestions, fetchPublicSettings, fetchReviews } from '@/lib/data';
import { isSupabaseConfigured } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const [settings, reviews, formData] = await Promise.all([
      fetchPublicSettings(),
      fetchReviews(),
      fetchFormQuestions(true),
    ]);

    return NextResponse.json({
      settings,
      reviews,
      questions: formData.questions,
      supabaseConfigured: isSupabaseConfigured(),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to load configuration';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

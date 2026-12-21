import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/auth';
import { revalidatePublicLanding } from '@/lib/cache';
import { fetchReviews } from '@/lib/data';
import { getDemoStore } from '@/lib/demo-store';
import { getServerSupabaseClient, isSupabaseConfigured } from '@/lib/supabase';
import type { ReviewItem } from '@/lib/types';
import { extractYouTubeVideoId } from '@/lib/youtube';

export const dynamic = 'force-dynamic';

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const reviews = await fetchReviews();
    return NextResponse.json({ reviews });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to load reviews';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const type = body.type;
    const title = typeof body.title === 'string' ? body.title.trim() : '';
    const media_url = typeof body.media_url === 'string' ? body.media_url.trim() : '';

    if (type !== 'screenshot' && type !== 'youtube_short') {
      return NextResponse.json({ error: 'Invalid review type.' }, { status: 400 });
    }
    if (!title) {
      return NextResponse.json({ error: 'Title or student name is required.' }, { status: 400 });
    }
    if (!media_url) {
      return NextResponse.json({ error: 'Media URL is required.' }, { status: 400 });
    }
    if (type === 'youtube_short' && !extractYouTubeVideoId(media_url)) {
      return NextResponse.json(
        { error: 'Please enter a valid YouTube or YouTube Shorts URL.' },
        { status: 400 }
      );
    }

    if (!isSupabaseConfigured()) {
      const review: ReviewItem = {
        id: `demo-review-${Date.now()}`,
        created_at: new Date().toISOString(),
        type,
        title,
        media_url,
      };
      getDemoStore().reviews.unshift(review);
      revalidatePublicLanding();
      return NextResponse.json({ review }, { status: 201 });
    }

    const supabase = getServerSupabaseClient();
    if (!supabase) {
      return NextResponse.json({ error: 'Database unavailable.' }, { status: 500 });
    }

    const { data, error } = await supabase
      .from('reviews')
      .insert({ type, title, media_url })
      .select('*')
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    revalidatePublicLanding();
    return NextResponse.json({ review: data }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to create review';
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
      return NextResponse.json({ error: 'Review ID is required.' }, { status: 400 });
    }

    if (!isSupabaseConfigured()) {
      const store = getDemoStore();
      store.reviews = store.reviews.filter((r) => r.id !== id);
      revalidatePublicLanding();
      return NextResponse.json({ success: true });
    }

    const supabase = getServerSupabaseClient();
    if (!supabase) {
      return NextResponse.json({ error: 'Database unavailable.' }, { status: 500 });
    }

    const { data: existing } = await supabase
      .from('reviews')
      .select('type, media_url')
      .eq('id', id)
      .maybeSingle();

    const { error } = await supabase.from('reviews').delete().eq('id', id);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    if (existing?.type === 'screenshot' && existing.media_url.includes('/assets/')) {
      const pathPart = existing.media_url.split('/assets/')[1];
      if (pathPart) {
        await supabase.storage.from('assets').remove([decodeURIComponent(pathPart)]);
      }
    }

    revalidatePublicLanding();
    return NextResponse.json({ success: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to delete review';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

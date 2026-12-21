import { revalidatePath, revalidateTag, unstable_cache } from 'next/cache';
import { fetchFormQuestions, fetchPublicSettings, fetchReviews } from './data';

export const PUBLIC_LANDING_TAG = 'public-landing';

export function revalidatePublicLanding(): void {
  revalidateTag(PUBLIC_LANDING_TAG);
  revalidatePath('/');
}

/**
 * Serves landing page settings, reviews, and published form questions from
 * Next.js Data Cache (0 Supabase API calls per visit). Automatically refreshed
 * whenever Admin updates Settings, Reviews, or Form Questions.
 */
export const fetchCachedLandingData = unstable_cache(
  async () => {
    const [settings, reviews, formData] = await Promise.all([
      fetchPublicSettings(),
      fetchReviews(),
      fetchFormQuestions(true),
    ]);

    return {
      settings,
      reviews,
      questions: formData.questions,
    };
  },
  ['public-landing-data'],
  {
    tags: [PUBLIC_LANDING_TAG],
    revalidate: 3600,
  }
);

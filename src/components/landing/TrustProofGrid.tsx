import { Award, PlayCircle } from 'lucide-react';
import type { ReviewItem } from '@/lib/types';
import { getYouTubeEmbedUrl } from '@/lib/youtube';

interface TrustProofGridProps {
  reviews: ReviewItem[];
}

export function TrustProofGrid({ reviews }: TrustProofGridProps) {
  if (reviews.length === 0) {
    return (
      <section className="border-t border-gray-200 bg-[#F4F5F7] py-10">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <div className="flex items-center gap-2">
            <Award className="h-5 w-5 text-[#B91C1C]" />
            <h2 className="text-lg font-bold text-[#111315] sm:text-xl">
              Student Outcomes &amp; Verified Feedback
            </h2>
          </div>
          <p className="mt-2 text-sm text-gray-600">
            Verified student voice-note screenshots and YouTube Shorts reviews added in the
            Admin CRM appear here automatically.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="border-t border-gray-200 bg-[#F4F5F7] py-10 sm:py-12">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="mb-6">
          <span className="text-xs font-semibold tracking-wider text-[#B91C1C] uppercase">
            Trust &amp; Social Proof
          </span>
          <h2 className="mt-1 text-xl font-bold text-[#111315] sm:text-2xl">
            Student Feedback &amp; Real Outcomes
          </h2>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {reviews.map((review) => {
            if (review.type === 'youtube_short') {
              const embedUrl = getYouTubeEmbedUrl(review.media_url);
              if (!embedUrl) return null;

              return (
                <div
                  key={review.id}
                  className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm"
                >
                  <div className="relative aspect-[9/16] max-h-[420px] w-full bg-[#111315]">
                    <iframe
                      src={embedUrl}
                      title={review.title}
                      className="absolute inset-0 h-full w-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                  <div className="flex items-center gap-2 border-t border-gray-100 px-4 py-3">
                    <PlayCircle className="h-4 w-4 shrink-0 text-[#B91C1C]" />
                    <p className="truncate text-sm font-semibold text-[#111315]">
                      {review.title}
                    </p>
                  </div>
                </div>
              );
            }

            return (
              <div
                key={review.id}
                className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm"
              >
                <div className="bg-[#F4F5F7]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={review.media_url}
                    alt={review.title}
                    className="h-64 w-full object-contain p-2"
                  />
                </div>
                <div className="border-t border-gray-100 px-4 py-3">
                  <p className="truncate text-sm font-semibold text-[#111315]">
                    {review.title}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

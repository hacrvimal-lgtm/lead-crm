import { Award, PlayCircle } from 'lucide-react';
import type { ReviewItem } from '@/lib/types';
import { getYouTubeEmbedUrl } from '@/lib/youtube';

interface TrustProofGridProps {
  reviews: ReviewItem[];
}

export function TrustProofGrid({ reviews }: TrustProofGridProps) {
  if (reviews.length === 0) {
    return (
      <section className="border-t border-white/10 bg-[#0E1013] py-10">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <div className="rounded-2xl border border-white/10 bg-[#1A1D21] p-6 shadow-md">
            <div className="flex items-center gap-2">
              <Award className="h-5 w-5 text-[#EF4444]" />
              <h2 className="text-lg font-bold text-white sm:text-xl">
                Student Feedback &amp; Results
              </h2>
            </div>
            <p className="mt-2 text-sm text-gray-300">
              Real student screenshots and review videos added in Admin CRM show here.
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="border-t border-white/10 bg-[#0E1013] py-10 sm:py-12">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="mb-6">
          <span className="text-xs font-bold tracking-wider text-[#EF4444] uppercase">
            Student Proof
          </span>
          <h2 className="mt-1 text-xl font-extrabold text-white sm:text-2xl">
            Student Feedback &amp; Results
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
                  className="overflow-hidden rounded-xl border border-white/10 bg-[#1A1D21] shadow-lg transition hover:border-[#DC2626]/50"
                >
                  <div className="relative aspect-[9/16] max-h-[420px] w-full bg-black">
                    <iframe
                      src={embedUrl}
                      title={review.title}
                      className="absolute inset-0 h-full w-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                  <div className="flex items-center gap-2 border-t border-white/10 px-4 py-3">
                    <PlayCircle className="h-4 w-4 shrink-0 text-[#EF4444]" />
                    <p className="truncate text-sm font-semibold text-white">
                      {review.title}
                    </p>
                  </div>
                </div>
              );
            }

            return (
              <div
                key={review.id}
                className="overflow-hidden rounded-xl border border-white/10 bg-[#1A1D21] shadow-lg transition hover:border-[#DC2626]/50"
              >
                <div className="bg-[#111315]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={review.media_url}
                    alt={review.title}
                    loading="lazy"
                    decoding="async"
                    className="h-64 w-full object-contain p-2"
                  />
                </div>
                <div className="border-t border-white/10 px-4 py-3">
                  <p className="truncate text-sm font-semibold text-white">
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

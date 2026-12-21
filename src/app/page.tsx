import { AudienceHighlights } from '@/components/landing/AudienceHighlights';
import { FounderHero } from '@/components/landing/FounderHero';
import { Header } from '@/components/landing/Header';
import { LeadForm } from '@/components/landing/LeadForm';
import { MarqueeBar } from '@/components/landing/MarqueeBar';
import { TrustProofGrid } from '@/components/landing/TrustProofGrid';
import { VideoEmbed } from '@/components/landing/VideoEmbed';
import { fetchFormQuestions, fetchPublicSettings, fetchReviews } from '@/lib/data';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [settings, reviews, formData] = await Promise.all([
    fetchPublicSettings(),
    fetchReviews(),
    fetchFormQuestions(true),
  ]);

  const showVideoAbove = settings.youtube_position !== 'below_form';

  return (
    <div className="flex min-h-screen flex-col bg-[#0E1013] text-white">
      <MarqueeBar />
      <Header brandLogoUrl={settings.brand_logo_url} />

      <main className="flex-1">
        <FounderHero founderImageUrl={settings.founder_image_url} />

        {showVideoAbove && <VideoEmbed youtubeUrl={settings.youtube_video_url} />}

        <LeadForm initialQuestions={formData.questions} />

        {!showVideoAbove && <VideoEmbed youtubeUrl={settings.youtube_video_url} />}

        <AudienceHighlights />

        <TrustProofGrid reviews={reviews} />
      </main>

      <footer className="border-t border-white/10 bg-[#0A0C0E] py-6 text-center text-xs text-gray-400">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          © {new Date().getFullYear()} EV Cyber Academy. Practical Cybersecurity Training.
        </div>
      </footer>
    </div>
  );
}

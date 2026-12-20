import { FounderHero } from '@/components/landing/FounderHero';
import { Header } from '@/components/landing/Header';
import { LeadForm } from '@/components/landing/LeadForm';
import { MarqueeBar } from '@/components/landing/MarqueeBar';
import { TrustProofGrid } from '@/components/landing/TrustProofGrid';
import { VideoEmbed } from '@/components/landing/VideoEmbed';
import { fetchPublicSettings, fetchReviews } from '@/lib/data';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [settings, reviews] = await Promise.all([
    fetchPublicSettings(),
    fetchReviews(),
  ]);

  const showVideoAbove = settings.youtube_position !== 'below_form';

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#111315]">
      <Header brandLogoUrl={settings.brand_logo_url} />

      <main className="flex-1">
        <FounderHero founderImageUrl={settings.founder_image_url} />

        <MarqueeBar />

        {showVideoAbove && <VideoEmbed youtubeUrl={settings.youtube_video_url} />}

        <LeadForm />

        {!showVideoAbove && <VideoEmbed youtubeUrl={settings.youtube_video_url} />}

        <TrustProofGrid reviews={reviews} />
      </main>

      <footer className="border-t border-[#1E2226] bg-[#111315] py-6 text-center text-xs text-gray-400">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          © {new Date().getFullYear()} EV Cyber Academy. Offensive Security &amp; Labs.
        </div>
      </footer>
    </div>
  );
}

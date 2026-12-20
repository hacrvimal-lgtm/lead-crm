import { getYouTubeEmbedUrl } from '@/lib/youtube';

interface VideoEmbedProps {
  youtubeUrl?: string;
}

export function VideoEmbed({ youtubeUrl }: VideoEmbedProps) {
  if (!youtubeUrl) return null;
  const embedUrl = getYouTubeEmbedUrl(youtubeUrl);
  if (!embedUrl) return null;

  return (
    <section className="mx-auto max-w-3xl px-4 py-6 sm:px-6">
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-[#111315] shadow-sm">
        <div className="border-b border-[#1E2226] px-4 py-2.5">
          <p className="text-xs font-semibold tracking-wider text-gray-300 uppercase">
            Strategy Briefing — Watch Before Applying
          </p>
        </div>
        <div className="relative aspect-video w-full bg-black">
          <iframe
            src={embedUrl}
            title="EV Cyber Academy Strategy Briefing"
            className="absolute inset-0 h-full w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      </div>
    </section>
  );
}

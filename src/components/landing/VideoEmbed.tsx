import { PlayCircle } from 'lucide-react';
import { getYouTubeEmbedUrl } from '@/lib/youtube';

interface VideoEmbedProps {
  youtubeUrl?: string;
}

export function VideoEmbed({ youtubeUrl }: VideoEmbedProps) {
  if (!youtubeUrl) return null;
  const embedUrl = getYouTubeEmbedUrl(youtubeUrl);
  if (!embedUrl) return null;

  return (
    <section className="mx-auto max-w-3xl px-4 pt-10 pb-2 sm:px-6">
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#1A1D21] shadow-xl">
        <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
          <PlayCircle className="h-4 w-4 text-[#EF4444]" />
          <p className="text-xs font-bold tracking-wider text-gray-200 uppercase">
            Watch This First
          </p>
        </div>
        <div className="relative aspect-video w-full bg-black">
          <iframe
            src={embedUrl}
            title="EV Cyber Academy Video"
            className="absolute inset-0 h-full w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      </div>
    </section>
  );
}
